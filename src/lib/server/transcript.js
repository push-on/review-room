import fs from 'node:fs';
import path from 'node:path';
import { Store } from './core.js';
import { sourceOf } from './media.js';
import { managed, readJSON, writeJSON, HttpError, newId, withLock } from './files.js';
import { ensureCapacity, release, reserve } from './space.js';
import { scribe, phrases, extractAudio } from './scribe.js';
import { appStatus, findScribe, scribeLines, transcribeApp, verifyApp } from './scribe-app.js';
import { canInstall, installScribe } from './scribe-install.js';

/** @typedef {{pid:string, aid:string, v:number}} Target */
/** @typedef {{id:string, started:number, stage:string, provider:string, percent:number|null, error?:string}} State */
/** @typedef {{state:State, controller:AbortController, done:Promise<void>}} Task */
// Keep only progress here. Keys never appear in progress, files, project events or URLs.
const host = /** @type {typeof globalThis & {__rrScribe?:Map<string,Task>}} */ (globalThis);
const tasks = (host.__rrScribe ??= new Map());
export const transcribing = () => [...tasks.values()].some(({ state }) => state.stage !== 'failed');

/** @param {Store} store @param {Target} target */
function locate(store, { pid, aid, v }) {
	if (!Number.isSafeInteger(v) || v < 1) throw new HttpError(400, 'Choose an explicit version.');
	const project = store.snapshot(pid);
	if (!project) throw new HttpError(404, 'Project not found');
	const version = Store.version(Store.asset(project, aid), v);
	if (version.pair || version.image || (version.kind && !['audio', 'video'].includes(version.kind)))
		throw new HttpError(400, 'Transcripts require audio or video.');
	const file = managed(store.root, 'projects', pid, 'media', aid, 'v' + v + '.transcript.json');
	return { file, version };
}

/** @param {Store} store @param {Target} target */
export function transcriptStatus(store, target) {
	const { file } = locate(store, target);
	const task = tasks.get(file)?.state;
	return {
		configured: !!process.env.ELEVENLABS_API_KEY?.trim(),
		app: appStatus(),
		task: task ? { ...task } : null,
		transcript: task && task.stage !== 'failed' ? null : readJSON(file)
	};
}

/** @param {Store} store @param {Target} target @param {unknown} id */
export function cancelTranscript(store, target, id) {
	const { file } = locate(store, target);
	const task = tasks.get(file);
	if (!task || task.state.id !== id) throw new HttpError(409, 'This task has already finished.');
	task.controller.abort();
	return task.done;
}

/** @param {Store} store @param {Target} target @param {Record<string,unknown>} input
 * @param {typeof fetch} [request] */
export function startTranscript(store, target, input, request = fetch) {
	const { file, version } = locate(store, target);
	const provider = input.provider ?? 'elevenlabs';
	if (provider !== 'elevenlabs' && provider !== 'local' && provider !== 'deepgram' && provider !== 'gemini')
		throw new HttpError(400, 'Unknown transcript provider.');
	const api = provider === 'elevenlabs', offline = provider === 'local';
	if (input.consent !== true) throw new HttpError(400, offline
		? 'Confirm local transcription first.' : 'Confirm sending audio to the selected provider first.');
	const install = input.install === true;
	if (install && (!offline || !canInstall())) throw new HttpError(400, 'Setup is only available for local Scribe on Windows x64.');
	const code = input.language ?? '';
	if (typeof code !== 'string' || (code && !/^[a-z]{2,3}$/.test(code)))
		throw new HttpError(400, 'Use a two or three letter language code or leave it empty.');
	let language = code;
	const key = api ? ((typeof input.apiKey === 'string' && input.apiKey.trim()) || process.env.ELEVENLABS_API_KEY?.trim()) : undefined;
	const apps = api ? {} : findScribe();
	let app = offline ? apps.offline : apps.app;
	const model = input.model ?? (api ? 'scribe_v2' : offline ? (app?.accurate ? 'accurate' : 'fast') : provider);
	if (api) {
		if (!key || !/^[\x21-\x7e]{1,512}$/.test(key)) throw new HttpError(400, 'Enter your ElevenLabs API key.');
		if (model !== 'scribe_v2' && model !== 'scribe_v3') throw new HttpError(400, 'Unknown Scribe model.');
	} else {
		if (input.apiKey != null || input.speakers === true)
			throw new HttpError(400, 'API key and speaker fields are only supported by ElevenLabs.');
		if (offline) {
			if (model !== 'accurate' && model !== 'fast') throw new HttpError(400, 'Unknown offline Scribe model.');
			if (!app?.[model] && !(install && !app && model === 'fast'))
				throw new HttpError(409, 'This offline model is not installed. Open Transcript to set up Scribe.');
			if (model === 'fast') {
				language ||= 'en';
				if (!['en', 'de', 'es', 'fr'].includes(language)) throw new HttpError(400, 'Canary supports en, de, es and fr.');
			} else if (language) throw new HttpError(400, 'Parakeet detects the language automatically.');
		} else if (!app || model !== provider) throw new HttpError(409, 'Choose an available Scribe provider.');
	}
	const speakers = input.speakers === true;
	const duration = version.dur;
	if (!Number.isFinite(duration) || duration < 0.1 || version.channels === 0)
		throw new HttpError(422, 'Choose a version with a playable audio track and known duration.');
	const limit = Math.ceil(duration * (api ? 8000 : 32000)) + 131072;
	if (limit > (api ? 5e9 : 4e9)) throw new HttpError(413, 'This audio exceeds the Scribe file limit.');
	const current = tasks.get(file);
	if (current && current.state.stage !== 'failed') throw new HttpError(409, 'Already transcribing this version.');
	if ([...tasks.values()].filter((job) => job.state.stage !== 'failed').length >= 2)
		throw new HttpError(429, 'Two transcripts are running. Wait for one to finish.');
	if (fs.existsSync(file) && input.replace !== true) throw new HttpError(409, 'This version already has a transcript.');
	const source = () => {
		const { version: v } = locate(store, target);
		const name = sourceOf(store, target.pid, target.aid, v);
		const stat = fs.statSync(name, { throwIfNoEntry: false });
		if (!stat?.isFile()) throw new HttpError(409, 'Reconnect the original file to transcribe it.');
		return { name, stamp: [v.created, stat.dev, stat.ino, stat.size, stat.mtimeMs].join('/') };
	};
	const original = source();
	const dir = reserve(store.root, target.pid, limit * (!api && !offline ? 2 : 1), file);
	const controller = new AbortController();
	const signal = controller.signal;
	const timeout = setTimeout(() => controller.abort('timeout'), 60 * 60 * 1000);
	timeout.unref();
	/** @type {State} */
	const state = { id: newId(), started: Date.now(), provider, stage: install && !app ? 'downloading' : 'preparing', percent: 0 };
	function verify() {
		signal.throwIfAborted();
		if (source().stamp !== original.stamp)
			throw new HttpError(409, 'The reviewed file changed. Open this version again.');
	}
	async function run() {
		try {
			if (!api) {
				if (install && !app) {
					await installScribe(signal, (stage, percent) => {
						state.stage = stage;
						state.percent = percent;
					}, request);
					app = findScribe().offline;
				}
				if (!app) throw new HttpError(409, 'Open Transcript to set up Scribe.');
				await verifyApp(app, signal);
				verify();
			}
			state.stage = 'preparing';
			state.percent = 0;
			const audio = path.join(dir, api ? 'audio.mp3' : offline && app?.managed ? 'audio.pcm' : 'audio.wav');
			await extractAudio(original.name, audio, duration, limit, signal, (n) => { state.percent = n; });
			verify();
			state.stage = 'transcribing';
			state.percent = null;
			const result = api
				? await scribe(audio, { key: /** @type {string} */ (key), model: String(model), language: String(language), speakers }, signal, request)
				: await transcribeApp(/** @type {import('./scribe-app.js').ScribeApp} */ (app),
					audio, String(provider), String(model), String(language), signal, (n) => { state.percent = n; });
			verify();
			state.stage = 'saving';
			const transcript = {
				version: target.v, model, provider, created: new Date().toISOString(),
				language: api ? (typeof result?.language_code === 'string' ? result.language_code.slice(0, 12) : language)
					: (typeof result?.lang === 'string' && /^[a-z-]{2,12}$/i.test(result.lang) ? result.lang : language),
				lines: api ? phrases(result, duration, speakers) : scribeLines(result, duration)
			};
			withLock(path.join(store.root, '.lock'), () => {
				verify();
				ensureCapacity(store.root, Buffer.byteLength(JSON.stringify(transcript, null, 1)));
				writeJSON(file, transcript);
			});
			state.stage = 'done';
			state.percent = 100;
		} catch (error) {
			if (signal.aborted && signal.reason !== 'timeout') state.stage = 'cancelled';
			else {
				state.stage = 'failed';
				state.percent = null;
				state.error = signal.aborted ? (offline ? 'Scribe timed out. Try a shorter recording.' : 'Scribe timed out. Check your account before retrying.')
					: error instanceof HttpError ? error.message
					: 'Could not complete transcription. Check the connection and free disk space.';
			}
		} finally {
			clearTimeout(timeout);
			try { release(store.root, dir); } catch { /* Startup recovery reaps abandoned jobs. */ }
			const forget = () => { if (tasks.get(file)?.state === state) tasks.delete(file); };
			if (state.stage === 'failed') setTimeout(forget, 15 * 60 * 1000).unref();
			else forget();
		}
	}
	const task = { state, controller, done: Promise.resolve().then(run) };
	tasks.set(file, task);
	return task;
}
