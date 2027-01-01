import { releaseWorkerCache } from './cache.js';
import { makeMeter } from './meter.js';
import { Worker } from 'node:worker_threads';
import path from 'node:path';
import { HttpError, defaultRoot } from './core.js';
import { transcribing } from './transcript.js';

type Task = {
	payload: Record<string, unknown>;
	accept: (data: any) => void;
	reject: (e: Error) => void;
	signal?: AbortSignal;
	progress?: (bytes: number) => void;
};
type Slot = { image?: string; worker: Worker; current?: Task; idle?: NodeJS.Timeout };
const slots = new Set<Slot>();
export const sidebarMeter = makeMeter(() => job({ type: 'meter' }));
const changesStorage = new Set(['segment', 'maintain-cache', 'import', 'generate', 'cleanup', 'cache', 'trash', 'trash-version', 'trash-versions', 'remove',
	'purge', 'restore', 'link-originals', 'use-snapshots', 'release-copies', 'relink']);
const pending: Task[] = [];
// The launcher must also wait for media work that outlives a disconnected client.
(globalThis as typeof globalThis & { __rrJobsBusy?: () => boolean }).__rrJobsBusy =
	() => transcribing() || pending.length > 0 || [...slots].some((slot) => !!slot.current);
type Render = { controller: AbortController; clients: number; result: Promise<Uint8Array | undefined> };
const rendering = new Map<string, Render>();

function start() {
	const worker = new Worker(path.join(process.env.REVIEWROOM_APP || process.cwd(), 'src/lib/server/worker.js'), {
		workerData: { root: defaultRoot() }
	});
	const id=worker.threadId;
	const slot: Slot = { worker };
	slots.add(slot);
	worker.on('message', (msg) => {
		if (typeof msg.progress === 'number') {
			slot.current?.progress?.(msg.progress);
			return;
		}
		if (changesStorage.has(String(slot.current?.payload.type))) sidebarMeter.reset();
		if (msg.ok) slot.current?.accept(msg.result);
		else slot.current?.reject(new HttpError(msg.code, msg.error));
		slot.current = undefined;
		slot.idle = setTimeout(() => {
			slots.delete(slot);
			void worker.terminate();
		}, 30000);
		slot.idle.unref();
		pump();
	});
	worker.on('error', (err) => {
		console.error(err);
		slot.current?.reject(new HttpError(500, 'Media worker failed'));
	});
	worker.on('exit', () => {
		if(slot.current) try { releaseWorkerCache(defaultRoot(),id); } catch { /* Keep uncertain allocations charged. */ }
		slots.delete(slot);
		slot.current?.reject(new HttpError(500, 'Media worker stopped'));
		pump();
	});
	return slot;
}

function pump() {
	while (pending.length) {
		// Keep one image's pyramid on one worker. Other images and unrelated
		// media jobs can continue on the second worker without queue blocking.
		let slot: Slot | undefined, image: string | undefined;
		const index = pending.findIndex(({ payload, signal }) => {
			if (payload.type === 'segment' && [...slots].some(s => s.current?.payload.type === 'segment')) return false;
			const side = payload.type === 'generate' && /^v\d+\.(render|reference)\./.exec(String(payload.name));
			image = side ? [payload.pid, payload.aid, side[0]].join('/') : undefined;
			const owner = image && [...slots].find((s) => s.image === image);
			if (owner && !signal?.aborted) {
				slot = owner;
				return !owner.current;
			}
			slot = [...slots].find((s) => !s.current && !s.image) ||
				[...slots].find((s) => !s.current) || (slots.size < 2 ? start() : undefined);
			return !!slot;
		});
		if (index < 0 || !slot) return;
		const [task] = pending.splice(index, 1);
		if (task.signal?.aborted) {
			task.reject(new HttpError(499, 'Request cancelled'));
			continue;
		}
		clearTimeout(slot.idle);
		if (image || task.payload.type === 'import') slot.image = image;
		slot.current = task;
		slot.worker.postMessage(task.payload);
	}
}

export function job<T = unknown>(payload: Record<string, unknown>, signal?: AbortSignal, progress?: (bytes: number) => void): Promise<T> {
	return new Promise<T>((accept, reject) => {
		if (signal?.aborted) return reject(new HttpError(499, 'Request cancelled'));
		if (pending.length > 16) {
			for (let i = pending.length - 1; i >= 0; i--)
				if (pending[i].signal?.aborted) {
					pending[i].reject(new HttpError(499, 'Request cancelled'));
					pending.splice(i, 1);
				}
		}
		if (pending.length >= 128) return reject(new HttpError(503, 'Media queue busy. Retry shortly.'));
		const task = { payload, accept, reject, signal, progress };
		const idx = pending.findIndex(t => t.payload.type === 'segment' &&
			(payload.type !== 'segment' || Number(payload.priority) < Number(t.payload.priority)));
		if (idx === -1) pending.push(task);
		else pending.splice(idx, 0, task);
		pump();
	});
}

/** One in-flight render per tile or waveform, including concurrent range requests. */
export async function representation(pid: string, aid: string, name: string, signal: AbortSignal,
	segment?: {fast:boolean; version:number; start:number; height:number; priority:number}) {
	const key = pid + '/' + aid + '/' + name;
	let entry = rendering.get(key);
	if (!entry || entry.controller.signal.aborted) {
		const controller = new AbortController();
		const cancel = new Int32Array(new SharedArrayBuffer(4));
		controller.signal.addEventListener('abort', () => Atomics.store(cancel, 0, 1), {once:true});
		const result = job<Uint8Array | undefined>(segment ? { type:'segment', pid, aid, ...segment, cancel } :
			{ type: 'generate', pid, aid, name }, controller.signal);
		entry = { controller, clients: 0, result };
		rendering.set(key, entry);
	}
	const task = entry;
	task.clients++;
	let finished = false;
	const release = () => {
		if (finished) return;
		finished = true;
		signal.removeEventListener('abort', release);
		if (!--task.clients) {
			if (signal.aborted) task.controller.abort();
			if (rendering.get(key) === task) rendering.delete(key);
		}
	};
	if (signal.aborted) release();
	else signal.addEventListener('abort', release, { once: true });
	try {
		return await task.result;
	} finally {
		release();
	}
}
