import { cachePath, identity, keyOfCache, reserveCache, reserveImport } from './cache.js';
import fs from 'node:fs';
import path from 'node:path';
import { freemem } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
	HttpError,
	checkLink,
	fingerprint,
	managed,
	newId,
	now,
	readJSON,
	writeJSON,
	withLock,
	digest
} from './files.js';
import { ensureCapacity, release, settings, TILE_FILE } from './space.js';
import { bounds, drawShapes, paintPin } from '../marks.js';
import { cleanChanges } from '../history.js';

/** @typedef {import('./core.js').Store} Store */
/** @typedef {import('../types.js').Version} Version */
/** @typedef {import('../types.js').Kind} Kind */
/** @typedef {{folder?:string,asset?:string|null,title?:string|null,mode?:'copy'|'link',stage?:string,areas?:unknown,left?:string,right?:string,summary?:string,changes?:unknown,addresses?:string[],reference?:string,referenceFor?:string,progress?:(n:number)=>void}} ImportOptions */
export const VIDEO_EXT = ['.mp4', '.mov', '.webm', '.m4v'];
export const AUDIO_EXT = ['.wav', '.mp3', '.m4a'];
export const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp'];
export const MIME = {
	'.mp4': 'video/mp4',
	'.mov': 'video/quicktime',
	'.webm': 'video/webm',
	'.m4v': 'video/mp4',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.mp3': 'audio/mpeg',
	'.m4a': 'audio/mp4',
	'.wav': 'audio/wav',
	'.json': 'application/json'
};
const TILE = 1024;
// A staged update reuses the host's native canvas module. No installers or shell scripts run.
const native = createRequire(process.env.REVIEWROOM_INSTALL
	? path.join(process.env.REVIEWROOM_INSTALL, 'package.json')
	: import.meta.url);
/** @returns {typeof import('@napi-rs/canvas')} */
function canvas() {
	return native('@napi-rs/canvas');
}

/** @param {string} name @returns {Kind} */
export function detect(name) {
	const ext = path.extname(name).toLowerCase();
	if (VIDEO_EXT.includes(ext)) return 'video';
	if (IMAGE_EXT.includes(ext)) return 'image';
	if (AUDIO_EXT.includes(ext)) return 'audio';
	throw new HttpError(400, 'Use MP4, MOV, M4V, WebM, PNG, JPEG, WebP, WAV, MP3 or M4A.');
}

/** @param {string} exe */
function available(exe) {
	return spawnSync(exe, ['-version'], { windowsHide: true, timeout: 10000 }).status === 0 ? exe : null;
}
/** @type {{ffmpeg:string|null,ffprobe:string|null}|undefined} */
let installed;
export const ff = () => (installed ??= { ffmpeg: available('ffmpeg'), ffprobe: available('ffprobe') });

/** @param {string} file @param {boolean} [audioOnly] @returns {Partial<Version>} */
export function probe(file, audioOnly = false) {
	// FFmpeg may reject large PNG dimensions before reporting their header.
	if (!audioOnly && /\.png$/i.test(file)) {
		const header = Buffer.alloc(24);
		const fd = fs.openSync(file, 'r');
		try {
			if (fs.readSync(fd, header, 0, 24, 0) === 24 &&
				header.toString('hex', 0, 16) === '89504e470d0a1a0a0000000d49484452')
				return { w: header.readUInt32BE(16), h: header.readUInt32BE(20), codec: 'png' };
		} finally {
			fs.closeSync(fd);
		}
	}
	if (!ff().ffprobe) return {};
	const p = spawnSync(
		'ffprobe',
		[
			'-v',
			'error',
			'-show_entries',
			'stream=codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate,bit_rate:format=duration',
			'-of',
			'json',
			file
		],
		{ encoding: 'utf8', windowsHide: true, timeout: 60000 }
	);
	if (p.status !== 0) return {};
	const data = JSON.parse(p.stdout || '{}');
	const video = data.streams?.find((/** @type {any} */ s) => s.codec_type === 'video');
	const audio = data.streams?.find((/** @type {any} */ s) => s.codec_type === 'audio');
	const [n, d] = String(video?.r_frame_rate || '0/1')
		.split('/')
		.map(Number);
	const fps = n / d;
	return {
		...(!audioOnly && video ? { w: Number(video.width), h: Number(video.height) } : {}),
		...(Number(audio?.bit_rate) > 0 ? { audioBitrate: Number(audio.bit_rate) } : {}),
		...(audio ? { channels: Number(audio.channels), rate: Number(audio.sample_rate) } : {}),
		codec: String((audioOnly ? audio : video)?.codec_name || ''),
		dur: Math.round((Number(data.format?.duration) || 0) * 1000) / 1000,
		...(!audioOnly && fps >= 1 && fps <= 240 ? { fps: Math.round(fps * 1000) / 1000 } : {})
	};
}

/** @param {string[]} args @param {number} [limit] */
function ffbytes(args, limit = 96 * 1024 * 1024) {
	const p = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-threads', '2', ...args], {
		windowsHide: true,
		timeout: 300000,
		maxBuffer: limit
	});
	if (p.status !== 0 || !p.stdout?.length)
		throw new HttpError(422, 'Could not decode this media with FFmpeg. Check its format and codec.');
	return p.stdout;
}

/** @param {string} file @param {string} filter @param {number} [t] @param {string} [format] */
function picture(file, filter, t = 0, format = 'png') {
	return ffbytes([
		...(t > 0 ? ['-ss', String(t)] : []),
		'-i',
		file,
		'-frames:v',
		'1',
		...(filter ? ['-vf', filter] : []),
		'-threads',
		'2',
		'-c:v',
		format,
		'-f',
		'image2pipe',
		'pipe:1'
	]);
}

// One decoded original per media worker. A tile must never reopen and rescale
// the entire PNG. Keep half-size steps for antialiasing thin detail at fit.
// The worker pool retires idle workers and releases their native surfaces.
/** @type {{key:string, levels:(import('@napi-rs/canvas').Image|import('@napi-rs/canvas').Canvas)[]}|undefined} */
let decoded;
/** @type {NodeJS.Timeout | undefined} */
let expire;
/** @param {string} source @param {number} w @param {number} h @param {number} level */
function mip(source, w, h, level) {
	const stat = fs.statSync(source);
	const key = JSON.stringify([source, stat.dev, stat.ino, stat.size, stat.mtimeMs, stat.ctimeMs, w, h]);
	const { Image, createCanvas } = canvas();
	if (decoded?.key !== key) {
		decoded = undefined;
		if (w * h > 100_000_000 && freemem() < w * h * 7 + stat.size + 512 * 1024 ** 2)
			throw new HttpError(503, 'Free some memory before opening this large image.');
		const image = new Image();
		image.src = fs.readFileSync(source);
		if (image.width !== w || image.height !== h) throw new HttpError(422, 'Image dimensions changed');
		decoded = { key, levels: [image] };
	}
	// MCP and busy workers can outlive the viewer.
	clearTimeout(expire);
	expire = setTimeout(() => { decoded = undefined; }, 30000).unref();
	const levels = decoded.levels;
	while (levels.length <= level) {
		const previous = levels[levels.length - 1];
		const next = createCanvas(Math.ceil(previous.width / 2), Math.ceil(previous.height / 2));
		const ctx = next.getContext('2d', { colorSpace: 'srgb' });
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(previous, 0, 0, next.width, next.height);
		levels.push(next);
	}
	return levels[level];
}

/** @param {string} source @param {number} w @param {number} h @param {number} level @param {number} index */
function tile(source, w, h, level, index) {
	const width = Math.ceil(w / 2 ** level),
		height = Math.ceil(h / 2 ** level);
	const cols = Math.ceil(width / TILE),
		rows = Math.ceil(height / TILE);
	if (!Number.isSafeInteger(index) || index < 0 || index >= cols * rows)
		throw new HttpError(404, 'Tile outside the image');
	if (w * h >= 2500000 && /\.(png|jpe?g|webp)$/i.test(source)) {
		const image = mip(source, w, h, level);
		const x = (index % cols) * TILE, y = Math.floor(index / cols) * TILE;
		const tw = Math.min(TILE, width - x), th = Math.min(TILE, height - y);
		const out = canvas().createCanvas(cols * rows === 1 ? width : TILE, cols * rows === 1 ? height : TILE);
		const ctx = out.getContext('2d', { colorSpace: 'srgb' });
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(image, x, y, tw, th, 0, 0, tw, th);
		return out.encodeSync('png', { compressionLevel: 1, filters: 16 });
	}
	const filters = ['format=rgba'];
	if (level) filters.push(`scale=${width}:${height}:flags=lanczos`);
	if (cols * rows > 1) {
		const x = (index % cols) * TILE,
			y = Math.floor(index / cols) * TILE;
		filters.push(
			`crop=${Math.min(TILE, width - x)}:${Math.min(TILE, height - y)}:${x}:${y}`,
			`pad=${TILE}:${TILE}:0:0:color=black@0`
		);
	}
	return picture(source, filters.join(','));
}

/** Audio envelopes are small, zoomable and shared with the video track.
 * Decode short blocks into bounded buffers even for hour-long recordings.
 * @param {string} source @param {number} duration @param {number} channels */
function waveform(source, duration, channels) {
	const count = Math.max(1, Math.min(2, channels));
	const hz = Math.max(1, Math.min(100, Math.floor(100000 / duration)));
	const stride = Math.floor(8000 / hz);
	const bands = Array.from({ length: count }, () => /** @type {number[]} */ ([]));
	let sum = 0,
		samples = 0;
	for (let start = 0; start < duration; start += 300) {
		const pcm = ffbytes(
			[
				'-ss',
				String(start),
				'-i',
				source,
				'-t',
				'300',
				'-vn',
				'-ac',
				String(count),
				'-ar',
				'8000',
				'-f',
				's16le',
				'pipe:1'
			],
			12 * 1024 * 1024
		);
		for (let offset = 0; offset < pcm.length; offset += 2 * stride * count) {
			for (let ch = 0; ch < count; ch++) {
				let max = 0;
				for (
					let p = offset + 2 * ch;
					p < Math.min(pcm.length - 1, offset + 2 * stride * count);
					p += 2 * count
				) {
					const value = Math.abs(pcm.readInt16LE(p)) / 32768;
					max = Math.max(max, value);
					sum += value * value;
					samples++;
				}
				bands[ch].push(Math.round(max * 255));
			}
		}
	}
	return Buffer.from(
		JSON.stringify({
			bands,
			duration,
			rms: Math.round(100 * Math.max(-96, 10 * Math.log10(sum / Math.max(1, samples)))) / 100
		})
	);
}

/** @param {unknown} list @param {number} w @param {number} h */
function focusAreas(list, w, h) {
	if (!Array.isArray(list)) return [];
	return list.slice(0, 20).map(({ label, x, y, width, height }) => {
		if (
			typeof label !== 'string' ||
			!label.trim() ||
			![x, y, width, height].every(Number.isInteger) ||
			x < 0 ||
			y < 0 ||
			width < 1 ||
			height < 1 ||
			x + width > w ||
			y + height > h
		)
			throw new HttpError(400, 'A focus area must be a labeled rectangle inside the image');
		return { label: label.trim().slice(0, 50), x, y, width, height };
	});
}

/** @param {string} source @param {ReturnType<typeof focusAreas>} areas @param {number} [t] @param {boolean} [alpha] */
function poster(source, areas, t = 0, alpha = false) {
	const a = areas[0];
	const crop = a ? `crop=${a.width}:${a.height}:${a.x}:${a.y},` : '';
	if (alpha) return picture(source, `format=rgba,${crop}scale=624:344:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2:color=black@0,format=rgba`);
	const filter = `[0:v]format=rgba,${crop}scale=624:344:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2:color=black@0[img];color=c=0xe6e5e3:s=640x360[bg];[bg][img]overlay=shortest=1`;
	return t < 0
		? ffbytes([
				'-i',
				source,
				'-filter_complex',
				filter,
				'-frames:v',
				'1',
				'-q:v',
				'3',
				'-f',
				'image2pipe',
				'-c:v',
				'mjpeg',
				'pipe:1'
			])
		: picture(source, 'scale=640:640:force_original_aspect_ratio=decrease', t, 'mjpeg');
}

/** @param {Store} store @param {string} pid @param {string} aid @param {Version} v */
function folder(store, pid, aid, v) {
	const dir = managed(store.root, 'projects', pid, 'media', aid);
	return v.pair || v.kind === 'image' ? managed(dir, `v${v.n}.${v.pair ? 'pair' : 'image'}`) : dir;
}

/** @param {Store} store @param {string} pid @param {string} aid @param {Version} v @param {boolean} [reference] */
export function sourceOf(store, pid, aid, v, reference = false) {
	if (v.linked) {
		const records = readJSON(managed(store.root, 'projects', pid, 'media', aid, `v${v.n}.link.json`));
		const ref = records?.[reference ? 'reference' : 'render'];
		if (!ref) throw new HttpError(409, 'This link needs to be reconnected');
		try {
			return checkLink(ref);
		} catch {
			throw new HttpError(409, 'Linked source is missing or changed. Relink it or add a new version.');
		}
	}
	const dir = folder(store, pid, aid, v);
	const f = reference ? v.pair?.reference : v.file;
	if (!f) throw new HttpError(404, 'No reference image');
	return managed(dir, v.pair || v.kind === 'image' ? f.replace(/^v\d+\./, '') : f);
}

/** @param {Store} store @param {string} pid @param {string} aid @param {number} n @param {string} source @param {boolean} [reference] */
export function relink(store, pid, aid, n, source, reference = false) {
	const record = fingerprint(store.root, source);
	return store.edit(pid, (p) => {
		const a = p.assets.find((/** @type {any} */ a) => a.id === aid);
		const v = a?.versions.find((/** @type {any} */ v) => v.n === n);
		if (!v?.linked) throw new HttpError(400, 'Select a linked version');
		const file = managed(store.root, 'projects', pid, 'media', aid, `v${n}.link.json`);
		const links = readJSON(file);
		const side = reference ? 'reference' : 'render';
		if (links?.[side]?.hash !== record.hash)
			throw new HttpError(409, 'Different content. Add this file as a new version.');
		links[side] = record;
		writeJSON(file, links);
		v.activity = now();
	});
}

/** Only immutable managed images can be twins. Read project records instead
 * of walking every preview tile, and stop at the first verified candidate.
 * @param {Store} store @param {string} source @param {boolean} [sameFile] */
function twin(store, source, sameFile = false) {
	const stat = fs.statSync(source, { bigint: true });
	let hash = '';
	for (const pid of store.ids()) {
		const project = store.snapshot(pid);
		for (const a of project?.assets || [])
			for (const v of a.versions) {
				if (v.linked || (!v.pair && !v.image)) continue;
				for (const side of v.pair ? ['render', 'reference'] : ['render']) {
					try {
						const file = sourceOf(store, pid, a.id, v, side === 'reference');
						if (file === source) continue;
						const other = fs.lstatSync(file, { bigint: true, throwIfNoEntry: false });
						if (!other?.isFile() || other.size !== stat.size) continue;
						if (stat.ino && stat.ino === other.ino && stat.dev === other.dev) return { file, side };
						if (sameFile) continue;
						hash ||= digest(source);
						if (hash === digest(file)) return { file, side };
					} catch {
						/* A version may have moved to Trash during this import. */
					}
				}
			}
	}
}

// Look for the same source before reserving any space. Different storage choices
// stay separate so a requested managed copy never depends on a local link.
/** @param {Store} store @param {any} project @param {string} source @param {string} kind
 * @param {boolean} linked @param {number} bytes @param {string} [knownDigest] */
function matchingReference(store, project, source, kind, linked, bytes, knownDigest) {
	const real = linked ? fs.realpathSync(source) : '';
	let hash = knownDigest;
	for (const a of project.assets) {
		for (const v of a.versions) {
			if (!!v.linked !== linked || v.pair || (v.kind || 'video') !== kind || v.size !== bytes) continue;
			// Older managed uploads have no recorded digest. Only check those during
			// preflight. Never hash a large media file while holding the library lock.
			if (!linked && knownDigest && !v.referenceDigest) continue;
			let file;
			try {
				file = sourceOf(store, project.id, a.id, v);
			} catch {
				continue;
			}
			if (
				linked
					? file === real
					: fs.existsSync(file) && (v.referenceDigest ?? digest(file)) === (hash ??= digest(source))
			) {
				return { asset: a.id, version: v.n };
			}
		}
	}
}

/** @param {Store} store @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [opt] */
export function estimate(store, pid, source, name, opt = {}) {
	const project = store.require(pid);
	const kind = opt.reference ? 'pair' : detect(name);
	if (opt.stage && opt.mode === 'link') throw new HttpError(400, 'Open the original on the host to link it.');
	const mode = opt.stage ? 'copy' : opt.mode ?? (project.mode || settings(store.root).mode);
	if (!['copy', 'link'].includes(mode)) throw new HttpError(400, 'Choose copy or link');
	const bytes = fs.statSync(source).size + (opt.reference ? fs.statSync(opt.reference).size : 0);
	if (opt.referenceFor !== undefined) {
		const target = project.assets.find((/** @type {any} */ a) => a.id === opt.referenceFor);
		if (!target) throw new HttpError(404, 'Unknown review asset');
		if (opt.asset || opt.reference || opt.stage || kind === 'audio' || target.versions.at(-1)?.kind === 'audio')
			throw new HttpError(400, 'Provide a separate image or video as the reference');
		const reuse = matchingReference(store, project, source, kind, mode === 'link', bytes);
		if (reuse?.asset === opt.referenceFor) throw new HttpError(400, 'Use a different asset for the reference');
		if (reuse) return { kind, mode, bytes, added: 0, root: store.root, reuse };
	}
	return { kind, mode, bytes, added: mode === 'copy' ? bytes : 0, root: store.root };
}

/** @param {Store} store @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [opt] */
export function ingest(store, pid, source, name, opt = {}) {
	const { kind, mode, bytes, added, reuse } = estimate(store, pid, source, name, opt);
	if (reuse && opt.referenceFor) {
		const attachment = store.addReference(pid, opt.referenceFor, reuse.asset, reuse.version);
		return { asset: reuse.asset, v: reuse.version, attachment };
	}
	const linked = mode === 'link',
		isImage = kind === 'pair' || kind === 'image',
		ext = path.extname(name).toLowerCase();
	const candidates =
		!linked && isImage
			? { render: twin(store, source), reference: opt.reference ? twin(store, opt.reference) : undefined }
			: undefined;
	const saving = [candidates?.render, candidates?.reference].reduce(
		(sum, x) => sum + (x ? fs.statSync(x.file, { throwIfNoEntry: false })?.size || 0 : 0),
		0
	);
	const stage = opt.stage || reserveImport(store.root, pid, Math.max(0, added - saving));
	if (path.dirname(stage) !== path.join(store.root, '.jobs') || (opt.stage && path.dirname(source) !== stage))
		throw new HttpError(400, 'Invalid staging folder');
	const content = path.join(stage, 'content');
	fs.mkdirSync(content);
	try {
		/** @type {Record<string,ReturnType<typeof fingerprint>>} */
		const links = {};
		/** @param {string} input @param {string} side @param {string} suffix */
		const prepare = (input, side, suffix) => {
			if (!fs.statSync(input).isFile() || !fs.statSync(input).size)
				throw new HttpError(400, 'Select a nonempty file');
			if (linked) {
				links[side] = fingerprint(store.root, input, opt.progress);
				return links[side].file;
			}
			const dst = path.join(content, side + suffix);
			const origin = side === 'render' ? candidates?.render : candidates?.reference;
			if (origin) {
				try {
					fs.linkSync(origin.file, dst);
					return dst;
				} catch {
					// Falling back to a copy requires a larger reservation first.
					if (!opt.stage)
						withLock(path.join(store.root, '.lock'), () => {
							const file = managed(stage, 'reserve.json'),
								record = readJSON(file);
							const extra = fs.statSync(input).size;
							ensureCapacity(store.root, extra);
							writeJSON(file, { ...record, total: record.total + extra });
						});
				}
			}
			if (opt.stage) fs.renameSync(input, dst);
			else fs.copyFileSync(input, dst, fs.constants.COPYFILE_EXCL);
			return dst;
		};
		const main = prepare(source, 'render', ext);
		const referenceDigest = opt.referenceFor && !linked ? digest(main) : undefined;
		const ref = opt.reference && prepare(opt.reference, 'reference', '.png');
		const info = probe(main, kind === 'audio');
		const w = info.w || 0,
			h = info.h || 0;
		const areas = focusAreas(opt.areas, w, h);
		const levels = Math.max(0, Math.ceil(Math.log2(Math.max(w, h, 1) / TILE)));
		if (
			kind === 'audio' &&
			(!info.dur || !info.channels || !/^(mp3|aac|alac|pcm_[a-z0-9]+)$/.test(info.codec || ''))
		)
			throw new HttpError(422, 'Audio requires FFmpeg and a valid MP3, PCM WAV or AAC/ALAC M4A file');
		if (kind === 'video' && ff().ffprobe && (!w || !h))
			throw new HttpError(422, 'No video track found. Check the file or import audio instead.');
		if (isImage) {
			if (
				!['png', 'mjpeg', 'webp'].includes(info.codec || '') ||
				!w ||
				!h ||
				w > 32768 ||
				h > 32768 ||
				w * h > 500_000_000
			)
				throw new HttpError(
					422,
					'Invalid or unsupported image. Check the dimensions and FFmpeg installation.'
				);
			if (ref) {
				const other = probe(ref);
				if (info.codec !== 'png' || other.codec !== 'png' || ext !== '.png')
					throw new HttpError(400, 'Both inputs must be PNG images');
				if (other.w !== w || other.h !== h)
					throw new HttpError(400, 'Render and reference must have equal pixel dimensions');
			}
		}
		const changes = cleanChanges(opt.changes, info.dur);
		const summary = String(opt.summary || '')
			.trim()
			.slice(0, 320);
		const addresses = [...new Set(opt.addresses || [])].slice(0, 100);
		// First paint needs only a poster and the coarsest level. Large native tiles
		// and audio peaks are generated lazily on a bounded worker queue.
		const previews = new Map();
		if (isImage) {
			if (w * h >= 2500000) {
				const crop = areas[0] || { x: 0, y: 0, width: w, height: h };
				const small = mip(main, w, h, areas.length ? 0 : levels);
				const card = canvas().createCanvas(640, 360);
				const ctx = card.getContext('2d');
				const scale = Math.min(624 / crop.width, 344 / crop.height);
				const cw = crop.width * scale, ch = crop.height * scale;
				ctx.drawImage(small, crop.x, crop.y, crop.width * small.width / w, crop.height * small.height / h,
					(640 - cw) / 2, (360 - ch) / 2, cw, ch);
				previews.set('poster.png', card.encodeSync('png'));
			} else previews.set('poster.png', poster(main, areas, -1, true));
			for (const [side, file] of [
				['render', main],
				['reference', ref]
			]) {
				if (!file || !side) continue;
				/** @param {number} level @param {number} index */
				const addTile = (level, index) => {
					const leaf = side + '.' + level + '.' + index + '.png';
					previews.set(leaf, tile(file, w, h, level, index));
				};
				addTile(levels, 0);
				if (levels > 0 && w * h < 2500000) {
					for (let i = 0; i < Math.ceil(w / TILE) * Math.ceil(h / TILE); i++) addTile(0, i);
				}
			}
		} else if (kind === 'video' && ff().ffmpeg) {
			try {
				previews.set('poster.jpg', poster(main, [], Math.min(1, (info.dur || 0) / 3)));
			} catch {
				/* Optional for video. */
			}
		}
		for (const record of Object.values(links)) checkLink(record);
		const opened = store.require(pid);
		if (opt.asset && !opened.assets.some((/** @type {any} */ a) => a.id === opt.asset))
			throw new HttpError(404, 'Unknown asset');
		/** @type {[string,string][]} */
		const moved = [];
		try {
			const result = store.edit(pid, (p) => {
				// Recheck under the lock in case another import completed while we probed the file.
				if (opt.referenceFor) {
					const match = matchingReference(store, p, main, kind, linked, bytes, referenceDigest);
					if (match) {
						const attachment = store.attachReference(p, opt.referenceFor, match.asset, match.version);
						return { asset: match.asset, v: match.version, attachment };
					}
				}
				let a = opt.asset ? p.assets.find((/** @type {any} */ a) => a.id === opt.asset) : null;
				if (opt.asset && !a) throw new HttpError(404, 'Unknown asset');
				const parent = a?.versions.at(-1);
				if (parent && (parent.pair ? 'pair' : parent.kind || 'video') !== kind)
					throw new HttpError(400, 'A revision must have the same media type as its asset');
				if (
					addresses.some(
						(cid) => !a || !p.comments.some((/** @type {any} */ c) => c.asset === a.id && c.id === cid)
					)
				)
					throw new HttpError(400, 'Linked notes must belong to this asset');
				if (!a) {
					const title =
						String(opt.title || path.parse(name).name)
							.trim()
							.slice(0, 120) || 'Untitled';
					a = { id: store.assetId(p, title), title, created: now(), versions: [] };
					if (opt.folder) {
						if (!p.folders?.some((/** @type {any} */ f) => f.id === opt.folder))
							throw new HttpError(409, 'Destination folder no longer exists');
						a.folder = opt.folder;
					}
					p.assets.push(a);
				}
				const n = Math.max(a.highest || 0, ...a.versions.map((/** @type {any} */ x) => x.n)) + 1;
				a.highest = n;
				const prefix = `v${n}`,
					dir = managed(store.root, 'projects', pid, 'media', a.id);
				fs.mkdirSync(dir, { recursive: true });
				const v = /** @type {Version} */ ({
					...info,
					n,
					kind,
					linked,
					file: prefix + (isImage ? '.render' : '') + ext,
					name: path.basename(name),
					created: now(),
					size: bytes,
					referenceDigest,
					status: opt.referenceFor ? '' : 'needs-review',
					summary,
					changes,
					addresses,
					parent: parent?.n
				});
				if (isImage) {
					const pyramid = { tile: TILE, levels, areas };
					if (ref)
						v.pair = {
							...pyramid,
							reference: prefix + '.reference.png',
							name: path.basename(opt.reference || ''),
							left: String(opt.left || 'Render').slice(0, 50),
							right: String(opt.right || 'Reference').slice(0, 50)
						};
					else v.image = pyramid;
				} else if (info.channels) v.peaks = prefix + '.peaks.json';
				if (info.fps) a.fps = info.fps;
				a.versions.push(v);
				// Save the new source and its attachment in the same transaction.
				const attachment = opt.referenceFor
					? store.attachReference(p, opt.referenceFor, a.id, n)
					: undefined;
				const bytesNeeded =
					Buffer.byteLength(JSON.stringify(p, null, 1)) + Buffer.byteLength(JSON.stringify(links)) + 1024;
				ensureCapacity(store.root, bytesNeeded);
				/** @param {string} file @param {string} suffix */
				const commit = (file, suffix) => {
					const to = managed(dir, prefix + suffix);
					if (fs.existsSync(to)) throw new HttpError(409, 'A file already exists at that version');
					fs.renameSync(file, to);
					moved.push([file, to]);
				};
				if (linked) {
					writeJSON(path.join(stage, 'link.json'), links);
					commit(path.join(stage, 'link.json'), '.link.json');
				}
				if (previews.has('poster.png')) v.poster = prefix + '.poster.png';
				else if (previews.has('poster.jpg')) v.poster = prefix + '.jpg';
				if (isImage) {
					commit(content, ref ? '.pair' : '.image');
				} else if (!linked) commit(main, ext);
				return { asset: a.id, v: n, ...(attachment && { attachment }) };
			});
			// Preview failures after metadata commit must never roll back an import.
			for (const [leaf, data] of previews) {
				const name = 'v' + result.v + (leaf === 'poster.jpg' && !isImage ? '.jpg' : '.' + leaf);
				try { persistPreview(store, pid, result.asset, name, data); } catch { /* Generate on demand. */ }
			}
			return result;
		} catch (e) {
			for (const [from, to] of moved.reverse()) fs.renameSync(to, from);
			throw e;
		}
	} finally {
		if (!opt.stage) release(store.root, stage);
	}
}

/** Resolve a public media name only if the version still exists and every link
 * needed by this representation is valid. Caller may request lazy generation.
 * @param {Store} store @param {string} pid @param {string} aid @param {string} name @param {any} [project] */
export function locate(store, pid, aid, name, project) {
	const match = /^v([1-9]\d*)\.(.+)$/.exec(name);
	const p = project || store.require(pid);
	const a = p.assets.find((/** @type {any} */ x) => x.id === aid);
	const v = /** @type {Version|undefined} */ (
		a?.versions.find((/** @type {any} */ x) => x.n === Number(match?.[1]))
	);
	if (!match || !v) throw new HttpError(404, 'Unknown media version');
	const still = v.pair || v.image;
	const sub = match[2];
	const piece = TILE_FILE.exec(sub);
	const reference = !!v.pair && (name === v.pair.reference || piece?.[1] === 'reference');
	const input = sourceOf(store, pid, aid, v, reference);
	if (v.linked && v.pair) sourceOf(store, pid, aid, v, !reference);
	let file;
	let generate = '';
	if (name === v.file || name === v.pair?.reference) file = input;
	else if (name === v.poster || (still && v.poster === 'v' + v.n + '.poster.jpg' && sub === 'poster.png')) {
		file = managed(folder(store, pid, aid, v), still ? sub : name);
		generate = 'poster';
	}
	else if (piece && (piece[1] === 'render' || v.pair) && still && +piece[2] <= still.levels) {
		file = managed(folder(store, pid, aid, v), sub);
		generate = 'tile';
	} else if (name === v.peaks || (!still && sub === 'peaks.json' && v.channels !== 0)) {
		file = managed(folder(store, pid, aid, v), name);
		generate = 'peaks';
	} else throw new HttpError(404, 'Unknown media file');
	if (generate && !fs.existsSync(file)) {
		const key = generate === 'tile' ? [identity(input), piece?.slice(2)] :
			[identity(input), pid, aid, name, v.created, v.image?.areas || v.pair?.areas];
		file = cachePath(store.root, keyOfCache(key) + '.' + generate);
	}
	return { v, input, file, generate, piece };
}

/**
 * @param {Store} store @param {string} pid @param {string} aid @param {string} name
 * @param {Buffer} data @param {string} [expected]
 */
function persistPreview(store,pid,aid,name,data,expected) {
	const {file}=locate(store,pid,aid,name);
	if (expected && file!==expected) throw new HttpError(409,'Source changed');
	if (fs.existsSync(file)) return true;
	let writer;
	try {
		writer=reserveCache(store.root,file,data.length);
		writer.write(data);
		writer.finish(()=>locate(store,pid,aid,name).file===file);
		return true;
	} catch {
		writer?.cancel();
		return false;
	}
}

/** @param {Store} store @param {string} pid @param {string} aid @param {string} name */
export function generate(store, pid, aid, name) {
	const { v, input, file, generate: kind, piece } = locate(store, pid, aid, name);
	if (fs.existsSync(file)) return;
	const data = kind === 'tile' && piece
		? tile(input, v.w || 0, v.h || 0, +piece[2], +piece[3])
		: kind === 'peaks' ? waveform(input, v.dur || probe(input).dur || 1, v.channels || 1)
		: kind === 'poster' ? poster(input, v.pair?.areas || v.image?.areas || [],
			v.image || v.pair ? -1 : Math.min(1,(v.dur || 0)/3), name.endsWith('.poster.png')) : null;
	if (!data) throw new HttpError(404, 'Missing media');
	// Maintenance can immediately evict this entry while another job holds a reservation.
	// The requesting reader already owns the generated bytes.
	persistPreview(store, pid, aid, name, data, file);
	return data;
}

/** Render the same shapes and numbered pins as the review canvas. No media is
 * saved in the library. @param {Store} store @param {string} id @param {string} out @param {boolean} [clean] */
export function frame(store, id, out, clean = false) {
	const { p, c } = store.findComment(id);
	const a = p.assets.find((/** @type {any} */ a) => a.id === c.asset);
	const v = /** @type {Version} */ (a.versions.find((/** @type {any} */ v) => v.n === c.v));
	if (v.kind === 'audio')
		throw new HttpError(
			400,
			`Audio note at ${c.t}s${c.end ? '–' + c.end + 's' : ''}. Use the time range in list_comments.`
		);
	const { Image, createCanvas } = canvas();
	const pins = c.pins?.length ? c.pins : c.x != null ? [{ x: c.x, y: c.y }] : [];
	const number =
		p.comments
			.filter((/** @type {any} */ x) => x.asset === a.id && x.v === v.n)
			.sort((/** @type {any} */ x, /** @type {any} */ y) => x.t - y.t || x.created.localeCompare(y.created))
			.indexOf(c) + 1;
	const w = v.w || 1920,
		h = v.h || 1080;
	let x = 0,
		y = 0,
		width = w,
		height = h;
	const points = [
		...pins.map((/** @type {any} */ q) => [q.x, q.y]),
		...c.draw.flatMap((/** @type {any} */ s) => s.pts)
	];
	if ((v.pair || v.image) && points.length && !clean) {
		const box = bounds(points),
			size = Math.ceil(Math.max(1050, (box.right - box.left) * w + 260, (box.bottom - box.top) * h + 260));
		width = Math.min(size, w);
		height = Math.min(size, h);
		x = Math.max(0, Math.min(w - width, Math.round(box.cx * w - width / 2)));
		y = Math.max(0, Math.min(h - height, Math.round(box.cy * h - height / 2)));
	}
	const scale = v.pair
		? 900 / Math.max(width, height)
		: Math.min(1, (clean ? 8192 : 2560) / Math.max(width, height));
	const W = Math.max(1, Math.round(width * scale)),
		H = Math.max(1, Math.round(height * scale));
	const panel = createCanvas(W * (v.pair ? 2 : 1), H);
	const ctx = panel.getContext('2d');
	ctx.fillStyle = '#e6e5e3';
	ctx.fillRect(0, 0, panel.width, H);
	for (const reference of v.pair ? [false, true] : [false]) {
		const source = sourceOf(store, p.id, a.id, v, reference);
		ctx.save();
		ctx.translate(reference ? W : 0, 0);
		ctx.beginPath();
		ctx.rect(0, 0, W, H);
		ctx.clip();
		if ((v.image || v.pair) && w * h >= 2500000) {
			const level = Math.max(0, Math.floor(Math.log2(1 / scale)));
			const image = mip(source, w, h, level);
			const sx = image.width / w, sy = image.height / h;
			ctx.drawImage(image, x * sx, y * sy, width * sx, height * sy, 0, 0, W, H);
		} else {
			const image = new Image();
			const when = v.dur ? Math.min(c.t, Math.max(0, v.dur - 1 / (v.fps || 30))) : 0;
			image.src = picture(source, `format=rgba,crop=${width}:${height}:${x}:${y},scale=${W}:${H}:flags=lanczos`, when);
			ctx.drawImage(image, 0, 0, W, H);
		}
		if (!clean && (!c.side || c.side === 'both' || c.side === (reference ? 'reference' : 'render'))) {
			ctx.translate((-x * W) / width, (-y * H) / height);
			const target = /** @type {CanvasRenderingContext2D} */ (/** @type {unknown} */ (ctx));
			drawShapes(target, c.draw, (w * W) / width, (h * H) / height);
			for (const [i, pin] of pins.entries())
				paintPin(
					target,
					(pin.x * w * W) / width,
					(pin.y * h * H) / height,
					String(number) + (pins.length > 1 ? String.fromCharCode(97 + i) : ''),
					'#ffce54',
					16
				);
		}
		ctx.restore();
	}
	fs.writeFileSync(
		out,
		path.extname(out).toLowerCase() === '.png' ? panel.toBuffer('image/png') : panel.toBuffer('image/jpeg', 94)
	);
	return { file: out, comment: c, project: p.id };
}
