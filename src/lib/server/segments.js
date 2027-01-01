import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { SAFE, HttpError } from './files.js';
import { settings } from './space.js';
import { sourceOf } from './media.js';
import { cachePath, identity, keyOfCache, reserveCache, readCache, maintainCache } from './cache.js';

/** @typedef {import('./core.js').Store} Store */
/** @typedef {{pid:string,aid:string,version:number,start:number,height:number,fast?:boolean,cancel:Int32Array}} Segment */
/** @param {Store} store @param {Segment} request */
function source(store, { pid, aid, version, start, height, fast }) {
	if (
		!SAFE.test(pid) ||
		!SAFE.test(aid) ||
		!Number.isSafeInteger(version) ||
		version < 1 ||
		!Number.isSafeInteger(start) ||
		start < 0 ||
		start % 4 !== 0 ||
		(fast ? height !== 720 : ![720, 1080].includes(height))
	)
		throw new HttpError(400, 'Invalid segment');
	const asset = store.require(pid).assets.find((/** @type {any} */ a) => a.id === aid);
	const v = asset?.versions.find((/** @type {any} */ item) => item.n === version);
	if (!v || v.pair || (v.kind && v.kind !== 'video') || !(start < v.dur))
		throw new HttpError(404, 'Segment unavailable');
	const input = sourceOf(store, pid, aid, v);
	const key = keyOfCache([
		fast ? 'fast-1' : 'avc-2',
		pid,
		aid,
		version,
		v.created,
		identity(input),
		start,
		height
	]);
	return { audio: !!v.channels, input, file: cachePath(store.root, key + '.segment') };
}

// Fast playback copies AAC packets without remixing. Overlay fragments are silent.
/** @param {Store} store @param {Segment} request */
export async function segment(store, request) {
	const { root } = store;
	const { start, height, cancel, fast } = request;
	const cfg = settings(root);
	if (!cfg.cacheEnabled || cfg.playback !== 'auto') throw new HttpError(403, 'Original only');
	const { audio, input, file } = source(store, request);
	const cached = readCache(root, file);
	if (cached) return cached;
	let writer;
	try {
		writer = reserveCache(root, file, 16 * 1024 * 1024);
	} catch (e) {
		if (e instanceof HttpError) throw e;
		throw new HttpError(507, 'Cache unavailable');
	}
	const stopped = () => !!Atomics.load(cancel, 0);
	try {
		if (stopped()) throw new HttpError(499, 'Cancelled');
		const width = height === 1080 ? 1920 : 1280;
		const filter =
			(fast ? 'fps=24,' : '') +
			"scale=w='min(iw," +
			width +
			")':h='min(ih," +
			height +
			")':force_original_aspect_ratio=decrease:force_divisible_by=2:flags=fast_bilinear";
		const child = spawn(
			'ffmpeg',
			[
				'-nostdin',
				'-v',
				'error',
				'-filter_threads',
				'2',
				'-threads',
				fast ? '6' : '4',
				'-ss',
				String(start),
				'-i',
				input,
				...(fast ? ['-ss', '0'] : []),
				'-t',
				'4',
				'-map',
				'0:v:0',
				...(fast && audio ? ['-map', '0:a:0', '-c:a', 'copy', '-bsf:a', 'aac_adtstoasc'] : ['-an']),
				'-sn',
				'-dn',
				'-vf',
				filter,
				'-fps_mode',
				'passthrough',
				'-c:v',
				'libx264',
				'-preset',
				'ultrafast',
				'-threads',
				'2',
				'-crf',
				'25',
				'-pix_fmt',
				'yuv420p',
				'-bf',
				'0',
				'-g',
				'30',
				'-movflags',
				'frag_keyframe+empty_moov+default_base_moof',
				'-f',
				'mp4',
				'pipe:1'
			],
			{ windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], timeout: 45000 }
		);
		const end = once(child, 'close').catch(() => [-1]);
		const timer = setInterval(() => {
			if (stopped()) child.kill();
		}, 80);
		try {
			for await (const chunk of child.stdout) {
				if (stopped()) throw new HttpError(499, 'Cancelled');
				writer.write(chunk);
			}
			if ((await end)[0] !== 0 || stopped()) throw new HttpError(422, 'Segment unavailable');
		} finally {
			clearInterval(timer);
			if (child.exitCode === null) child.kill();
			await end;
		}
		writer.finish(() => !stopped() && source(store, request).file === file);
		const bytes = readCache(root, file);
		if (!bytes) throw new HttpError(507, 'Cache full');
		return bytes;
	} catch (e) {
		writer.cancel();
		if (['ENOSPC', 'EDQUOT'].includes(/** @type {NodeJS.ErrnoException} */ (e).code || ''))
			throw new HttpError(507, 'Cache full');
		throw e;
	} finally {
		try {
			maintainCache(root);
		} catch {
			/* Later maintenance retries locked files. */
		}
	}
}
