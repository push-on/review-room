import { r as json } from "./exports.js";
import fs, { watchFile } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { a as bounds, c as paintPin, i as TOOLS, n as cleanChanges, o as drawShapes, s as markStyle } from "./history.js";
import { EventEmitter } from "node:events";
import { Worker } from "node:worker_threads";
import { t as building } from "./server.js";
// src/lib/server/files.js
var SAFE = /^[a-z0-9][a-z0-9-]{0,63}$/;
var HttpError = class extends Error {
	/** @param {number} code @param {string} msg */
	constructor(code, msg) {
		super(msg);
		this.code = code;
	}
};
var now = () => {
	const d = /* @__PURE__ */ new Date(), p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
var newId = () => crypto.randomBytes(5).toString("hex");
/** @template T @param {string} file @param {() => T} fn @returns {T} */
function withLock(file, fn) {
	const end = Date.now() + 15e3;
	let fd;
	for (;;) try {
		fd = fs.openSync(file, "wx");
		fs.writeSync(fd, String(process.pid));
		break;
	} catch (e) {
		if (e.code !== "EEXIST") throw e;
		try {
			if (Date.now() - fs.statSync(file).mtimeMs > 6e4 && !alive(Number(fs.readFileSync(file, "utf8")))) fs.unlinkSync(file);
		} catch {}
		if (Date.now() > end) throw new HttpError(503, "the data folder is locked by another process");
		Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15);
	}
	try {
		return fn();
	} finally {
		fs.closeSync(fd);
		try {
			fs.unlinkSync(file);
		} catch {}
	}
}
/** @param {number} pid */
function alive(pid) {
	if (!Number.isInteger(pid) || pid < 1) return false;
	try {
		process.kill(pid, 0);
		return true;
	} catch (e) {
		return e.code !== "ESRCH";
	}
}
/** @param {string} file @param {any} [missing] @returns {any} */
function readJSON(file, missing = null) {
	try {
		return JSON.parse(fs.readFileSync(file, "utf8"));
	} catch (e) {
		if (e.code === "ENOENT") return missing;
		throw e;
	}
}
/** Same-volume atomic replacement. @param {string} file @param {any} value */
function writeJSON(file, value) {
	const tmp = file + "." + newId() + ".tmp";
	try {
		fs.writeFileSync(tmp, JSON.stringify(value, null, 1), {
			mode: 384,
			flag: "wx"
		});
		fs.renameSync(tmp, file);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}
/** @param {string} file */
function digest(file) {
	const hash = crypto.createHash("sha256"), chunk = Buffer.allocUnsafe(1048576);
	const fd = fs.openSync(file, "r");
	try {
		for (;;) {
			const n = fs.readSync(fd, chunk, 0, chunk.length, null);
			if (!n) break;
			hash.update(chunk.subarray(0, n));
		}
	} finally {
		fs.closeSync(fd);
	}
	return hash.digest("hex");
}
/** @param {string} dir */
function entries(dir) {
	try {
		return fs.readdirSync(dir, { withFileTypes: true });
	} catch (e) {
		if (e.code === "ENOENT") return [];
		throw e;
	}
}
/** Never cross a symlink or directory junction when managing library files.
* @param {string} root @param {...string} parts */
function managed(root, ...parts) {
	let here = path.resolve(root);
	for (const part of parts) {
		if (!part || /[\\/:]/.test(part) || part === "." || part === "..") throw new HttpError(400, "Invalid library path");
		here = path.join(here, part);
		if (fs.lstatSync(here, { throwIfNoEntry: false })?.isSymbolicLink()) throw new HttpError(409, "Library links cannot be moved or removed");
	}
	return here;
}
/** @param {string} dir @param {(file:string, stat:fs.Stats)=>void} visit */
function walk(dir, visit) {
	for (const d of entries(dir)) {
		const f = path.join(dir, d.name);
		if (d.isDirectory()) walk(f, visit);
		else if (d.isFile()) {
			const stat = fs.lstatSync(f, { throwIfNoEntry: false });
			if (stat?.isFile()) visit(f, stat);
		}
	}
}
/** Only transient working directories and verified Trash entries are disposable.
* @param {string} root @param {'.jobs'|'trash'} area @param {string} id */
function discard(root, area, id) {
	if (!/^[0-9a-f]{20}$/.test(id)) throw new HttpError(400, "Invalid item ID");
	const dir = managed(root, area, id);
	if (path.dirname(dir) !== path.join(path.resolve(root), area)) throw new HttpError(400, "Unsafe directory");
	fs.rmSync(dir, {
		recursive: true,
		force: true,
		maxRetries: 3
	});
}
/** A stable, private sidecar records where a linked review lives. Only the CLI/MCP
* can register it. Never serialise it into project.json or a response.
* @param {string} root @param {string} source */
function fingerprint(root, source) {
	const file = fs.realpathSync(source);
	const rel = path.relative(fs.realpathSync(root), file);
	if (!rel || !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel)) throw new HttpError(400, "Linked sources must be outside the Review Room data folder");
	const stat = fs.statSync(file);
	if (!stat.isFile()) throw new HttpError(400, "Choose a regular media file");
	const record = {
		file,
		size: stat.size,
		mtime: stat.mtimeMs,
		ctime: stat.ctimeMs,
		ino: stat.ino,
		dev: stat.dev,
		hash: digest(file)
	};
	checkLink(record);
	return record;
}
/** @param {ReturnType<typeof fingerprint>} record @returns {string} */
function checkLink(record) {
	const s = record?.file && fs.lstatSync(record.file, { throwIfNoEntry: false });
	if (!s || !s.isFile() || s.size !== record.size || s.mtimeMs !== record.mtime || s.ctimeMs !== record.ctime || s.ino !== record.ino || s.dev !== record.dev) throw new HttpError(409, "Linked media changed or is missing. Relink the original or import a new version.");
	return record.file;
}
// src/lib/server/space.js
/** @type {import('../types.js').Settings} */
var defaults = {
	limitGB: 0,
	cacheGB: 0,
	freeGB: 0,
	warning: 80,
	mode: "copy",
	cleanup: false,
	inactive: false,
	days: 30,
	purge: false,
	trashDays: 7,
	purgeSince: 0
};
var GB = 1e9;
/** @param {string} root @returns {typeof defaults} */
function settings(root) {
	const saved = readJSON(managed(root, "settings.json"), {});
	const cfg = validate(defaults, saved);
	if (cfg.purge && (!Number.isSafeInteger(saved.purgeSince) || saved.purgeSince <= 0)) cfg.purge = false;
	cfg.purgeSince = cfg.purge ? saved.purgeSince : 0;
	return cfg;
}
/** @param {typeof defaults} old @param {Record<string, unknown>} next */
function validate(old, next) {
	const s = { ...old };
	for (const key of [
		"limitGB",
		"cacheGB",
		"freeGB",
		"warning",
		"days",
		"trashDays"
	]) {
		if (!(key in next)) continue;
		const value = next[key];
		const [min, max] = key === "warning" ? [1, 100] : key.endsWith("GB") ? [0, 1e6] : [1, 36500];
		if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max || !key.endsWith("GB") && !Number.isInteger(value)) throw new HttpError(400, `Invalid ${key} value`);
		s[key] = value;
	}
	for (const key of [
		"cleanup",
		"inactive",
		"purge"
	]) {
		if (!(key in next)) continue;
		if (typeof next[key] !== "boolean") throw new HttpError(400, "Invalid cleanup switch");
		s[key] = next[key];
	}
	if ("mode" in next) {
		if (next.mode !== "copy" && next.mode !== "link") throw new HttpError(400, "Choose copy or link");
		s.mode = next.mode;
	}
	s.purgeSince = s.purge ? old.purge && old.purgeSince || Date.now() : 0;
	return s;
}
/** Regenerable files only. No source files, even when an image is a PNG. */
var TILE_FILE = /^(render|reference)\.(\d+)\.(\d+)\.png$/;
var EXTRA_FILE = /^v\d+\.(peaks\.json|proxy\.mp4)$/;
var POSTER = /^(v\d+\.jpg|poster\.jpg)$/;
/** @param {string} root */
function disk(root) {
	const { bavail, bsize } = fs.statfsSync(root);
	return Math.max(0, bavail * bsize);
}
/** Count live and trashed hard links once, and calculate what each group could really free.
* @param {string} root */
function scan(root) {
	const bytes = {
		media: 0,
		previews: 0,
		trash: 0,
		temporary: 0,
		records: 0
	};
	/** @type {Map<string, number>} */
	const sizes = /* @__PURE__ */ new Map(), reclaim = /* @__PURE__ */ new Map();
	/** @type {Map<string, {keys:string[],bytes:number,links:number,cached:number}>} */
	const shared = /* @__PURE__ */ new Map();
	/** @type {{file:string, stamp:number, size:number, links:number}[]} */
	const cache = [];
	/** @type {Map<string,number>} */
	const jobs = /* @__PURE__ */ new Map();
	let evictable = 0, cacheUsed = 0;
	/** Known media records bound the cache eviction list. A matching suffix in
	* an unrelated folder is never sufficient to make a file expendable. */
	const versions = /* @__PURE__ */ new Map();
	/** @param {string} file @param {fs.Stats} stat */
	const measure = (file, stat) => {
		const depth = path.relative(root, file).split(path.sep).length;
		const [top, pid, media, aid, leaf, nested] = path.relative(root, file).split(path.sep);
		const key = top === "trash" ? "trash/" + pid : top === "projects" && media === "media" && leaf?.match(/^v(\d+)\./) ? pid + "/" + aid + "/" + leaf.split(".")[0].slice(1) : "";
		const name = path.basename(file);
		const kind = versions.get(key);
		const cached = !!kind && top === "projects" && media === "media" && (depth === 6 && (kind === "pair" || kind === "image") && leaf.endsWith("." + kind) && TILE_FILE.test(nested) || depth === 5 && (kind === "video" || kind === "audio") && EXTRA_FILE.test(leaf));
		const category = top === "trash" ? "trash" : top === "tmp" || top === ".jobs" || aid === ".incoming" ? "temporary" : cached || key && POSTER.test(name) ? "previews" : !key || name.endsWith(".json") ? "records" : "media";
		const size = stat.size;
		if (top === ".jobs" && pid) jobs.set(pid, (jobs.get(pid) || 0) + size);
		if (key) sizes.set(key, (sizes.get(key) || 0) + size);
		if (cached) {
			cache.push({
				file,
				stamp: stat.mtimeMs,
				size,
				links: stat.nlink
			});
			if (stat.nlink === 1) {
				evictable += size;
				cacheUsed += size;
			}
		}
		if (stat.nlink > 1 && stat.ino) {
			const exact = fs.lstatSync(file, {
				bigint: true,
				throwIfNoEntry: false
			});
			if (!exact) return;
			const id = exact.dev + ":" + exact.ino;
			const other = shared.get(id);
			if (other) {
				other.keys.push(key);
				if (cached) other.cached++;
				return;
			}
			shared.set(id, {
				keys: [key],
				bytes: size,
				links: stat.nlink,
				cached: cached ? 1 : 0
			});
		} else if (key) reclaim.set(key, (reclaim.get(key) || 0) + size);
		bytes[category] += size;
	};
	for (const entry of entries(root)) if (entry.isFile() && /^(config|settings|cleanup-log|favorites)\.json$/.test(entry.name)) {
		const file = managed(root, entry.name), stat = fs.lstatSync(file, { throwIfNoEntry: false });
		if (stat) measure(file, stat);
	}
	const projects = managed(root, "projects");
	for (const entry of entries(projects)) {
		if (!entry.isDirectory() || !SAFE.test(entry.name)) continue;
		const folder = managed(projects, entry.name);
		const p = readJSON(managed(folder, "project.json"));
		if (!p || p.id !== entry.name || !Array.isArray(p.assets)) continue;
		for (const a of p.assets) for (const v of a.versions || []) versions.set(p.id + "/" + a.id + "/" + v.n, v.pair ? "pair" : v.kind || "video");
		walk(folder, measure);
	}
	for (const name of [
		".jobs",
		"trash",
		"tmp"
	]) walk(managed(root, name), measure);
	/** @type {Map<string,{keys:string[],bytes:number}>} */
	const bundles = /* @__PURE__ */ new Map();
	for (const { keys, bytes: size, links, cached } of shared.values()) {
		if (cached) cacheUsed += size;
		if (cached === links) evictable += size;
		if (keys.length !== links || keys.includes("")) continue;
		const owners = [...new Set(keys)].sort();
		if (owners.length === 1) reclaim.set(owners[0], (reclaim.get(owners[0]) || 0) + size);
		else {
			const id = JSON.stringify(owners);
			const bundle = bundles.get(id) || {
				keys: owners,
				bytes: 0
			};
			bundle.bytes += size;
			bundles.set(id, bundle);
		}
	}
	const used = Object.values(bytes).reduce((a, b) => a + b, 0);
	let reserved = 0;
	const active = /* @__PURE__ */ new Set();
	for (const [id, usedByJob] of jobs) {
		if (!/^[0-9a-f]{20}$/.test(id)) continue;
		const j = readJSON(managed(root, ".jobs", id, "reserve.json"));
		if (!j || !alive(j.process)) continue;
		reserved += Math.max(0, j.total - usedByJob);
		active.add(j.project);
	}
	return {
		bytes,
		used,
		free: disk(root),
		reserved,
		active,
		sizes,
		reclaim,
		bundles: [...bundles.values()],
		cache,
		evictable,
		cacheUsed
	};
}
/** @param {ReturnType<typeof scan>} report @param {typeof defaults} policy @param {number} extra */
function capacity(report, policy, extra) {
	const required = extra + report.reserved;
	const limit = policy.limitGB ? Math.floor(policy.limitGB * GB) - report.used : 1e400;
	return Math.floor(Math.min(limit, report.free - policy.freeGB * GB) - required);
}
/** Caller holds the library lock. @param {string} root @param {ReturnType<typeof scan>} info @param {number} target */
function evict(root, info, target) {
	let freed = 0;
	for (const item of info.cache.sort((a, b) => a.stamp - b.stamp)) {
		if (freed >= target) break;
		const f = managed(root, ...path.relative(root, item.file).split(path.sep));
		const stat = fs.lstatSync(f, { throwIfNoEntry: false });
		if (!stat?.isFile() || stat.mtimeMs !== item.stamp) continue;
		try {
			fs.unlinkSync(f);
			if (stat.nlink === 1) freed += stat.size;
		} catch {}
	}
	return freed;
}
/** Caller holds the library lock. Throws before any original media is committed.
* @param {string} root @param {number} extra @param {number} [cacheBytes] */
function ensureCapacity(root, extra, cacheBytes = 0) {
	const cfg = settings(root);
	if (!Number.isSafeInteger(extra) || extra < 0) throw new HttpError(400, "Invalid reservation size");
	if (cacheBytes && cfg.cacheGB && cacheBytes > cfg.cacheGB * 1e9) return false;
	if (!cfg.limitGB && (!cfg.cacheGB || !cacheBytes)) {
		let pending = 0;
		for (const d of entries(managed(root, ".jobs"))) {
			if (!d.isDirectory() || !/^[0-9a-f]{20}$/.test(d.name)) continue;
			pending += readJSON(managed(root, ".jobs", d.name, "reserve.json"))?.total || 0;
		}
		if (disk(root) > extra + pending + cfg.freeGB * 1e9 + 16777216) return true;
	}
	let info = scan(root);
	const overflow = cfg.cacheGB && cacheBytes ? info.cacheUsed + cacheBytes - cfg.cacheGB * GB : 0;
	const excess = Math.max(overflow, -capacity(info, cfg, extra));
	if (excess > 0 && evict(root, info, excess)) info = scan(root);
	const left = capacity(info, cfg, extra);
	if (left < 0) throw new HttpError(507, `Need ${Math.ceil(-left / 1e6)} MB more space. Link the source, empty Trash or adjust the storage limit.`);
	return !cfg.cacheGB || !cacheBytes || info.cacheUsed + cacheBytes <= cfg.cacheGB * 1e9;
}
/** @param {string} root @param {string} project @param {number} size */
function reserve(root, project, size) {
	return withLock(path.join(root, ".lock"), () => {
		const id = newId() + newId(), dir = managed(root, ".jobs", id);
		const total = size + 1024;
		ensureCapacity(root, total);
		fs.mkdirSync(dir, { recursive: true });
		try {
			writeJSON(path.join(dir, "reserve.json"), {
				project,
				process: process.pid,
				total
			});
		} catch (e) {
			discard(root, ".jobs", id);
			throw e;
		}
		return dir;
	});
}
/** Only release the stage created by this import. @param {string} root @param {string} dir */
function release(root, dir) {
	if (path.dirname(dir) !== path.join(root, ".jobs")) throw new HttpError(400, "Invalid upload directory");
	discard(root, ".jobs", path.basename(dir));
}
// src/lib/server/media.js
/** @typedef {import('./core.js').Store} Store */
/** @typedef {import('../types.js').Version} Version */
/** @typedef {import('../types.js').Kind} Kind */
/** @typedef {{asset?:string|null,title?:string|null,mode?:'copy'|'link',stage?:string,areas?:unknown,left?:string,right?:string,summary?:string,changes?:unknown,addresses?:string[],reference?:string,referenceFor?:string}} ImportOptions */
var VIDEO_EXT = [
	".mp4",
	".mov",
	".webm",
	".m4v"
];
var AUDIO_EXT = [
	".wav",
	".mp3",
	".m4a"
];
var IMAGE_EXT = [
	".png",
	".jpg",
	".jpeg",
	".webp"
];
var MIME = {
	".mp4": "video/mp4",
	".mov": "video/quicktime",
	".webm": "video/webm",
	".m4v": "video/mp4",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".png": "image/png",
	".webp": "image/webp",
	".mp3": "audio/mpeg",
	".m4a": "audio/mp4",
	".wav": "audio/wav",
	".json": "application/json"
};
var TILE = 1024;
var native = createRequire(process.env.REVIEWROOM_INSTALL ? path.join(process.env.REVIEWROOM_INSTALL, "package.json") : import.meta.url);
/** @returns {typeof import('@napi-rs/canvas')} */
function canvas() {
	return native("@napi-rs/canvas");
}
/** @param {string} name @returns {Kind} */
function detect(name) {
	const ext = path.extname(name).toLowerCase();
	if (VIDEO_EXT.includes(ext)) return "video";
	if (IMAGE_EXT.includes(ext)) return "image";
	if (AUDIO_EXT.includes(ext)) return "audio";
	throw new HttpError(400, "Use MP4, MOV, M4V, WebM, PNG, JPEG, WebP, WAV, MP3 or M4A.");
}
/** @param {string} exe */
function available(exe) {
	return spawnSync(exe, ["-version"], {
		windowsHide: true,
		timeout: 1e4
	}).status === 0 ? exe : null;
}
/** @type {{ffmpeg:string|null,ffprobe:string|null}|undefined} */
var installed;
var ff = () => installed ??= {
	ffmpeg: available("ffmpeg"),
	ffprobe: available("ffprobe")
};
/** @param {string} file @param {boolean} [audioOnly] @returns {Partial<Version>} */
function probe(file, audioOnly = false) {
	if (!ff().ffprobe) return {};
	const p = spawnSync("ffprobe", [
		"-v",
		"error",
		"-show_entries",
		"stream=codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate:format=duration",
		"-of",
		"json",
		file
	], {
		encoding: "utf8",
		windowsHide: true,
		timeout: 6e4
	});
	if (p.status !== 0) return {};
	const data = JSON.parse(p.stdout || "{}");
	const video = data.streams?.find((s) => s.codec_type === "video");
	const audio = data.streams?.find((s) => s.codec_type === "audio");
	const [n, d] = String(video?.r_frame_rate || "0/1").split("/").map(Number);
	const fps = n / d;
	return {
		...!audioOnly && video ? {
			w: Number(video.width),
			h: Number(video.height)
		} : {},
		...audio ? {
			channels: Number(audio.channels),
			rate: Number(audio.sample_rate)
		} : {},
		codec: String((audioOnly ? audio : video)?.codec_name || ""),
		dur: Math.round((Number(data.format?.duration) || 0) * 1e3) / 1e3,
		...!audioOnly && fps >= 1 && fps <= 240 ? { fps: Math.round(fps * 1e3) / 1e3 } : {}
	};
}
/** @param {string[]} args @param {number} [limit] */
function ffbytes(args, limit = 0x6000000) {
	const p = spawnSync("ffmpeg", [
		"-nostdin",
		"-v",
		"error",
		"-threads",
		"2",
		...args
	], {
		windowsHide: true,
		timeout: 3e5,
		maxBuffer: limit
	});
	if (p.status !== 0 || !p.stdout?.length) throw new HttpError(422, "Could not decode this media with FFmpeg. Check its format and codec.");
	return p.stdout;
}
/** @param {string} file @param {string} filter @param {number} [t] @param {string} [format] */
function picture(file, filter, t = 0, format = "png") {
	return ffbytes([
		...t > 0 ? ["-ss", String(t)] : [],
		"-i",
		file,
		"-frames:v",
		"1",
		...filter ? ["-vf", filter] : [],
		"-threads",
		"2",
		"-c:v",
		format,
		"-f",
		"image2pipe",
		"pipe:1"
	]);
}
/** @param {string} source @param {number} w @param {number} h @param {number} level @param {number} index */
function tile(source, w, h, level, index) {
	const width = Math.ceil(w / 2 ** level), height = Math.ceil(h / 2 ** level);
	const cols = Math.ceil(width / TILE), rows = Math.ceil(height / TILE);
	if (!Number.isSafeInteger(index) || index < 0 || index >= cols * rows) throw new HttpError(404, "Tile outside the image");
	const filters = ["format=rgba"];
	if (level) filters.push(`scale=${width}:${height}:flags=lanczos`);
	if (cols * rows > 1) {
		const x = index % cols * TILE, y = Math.floor(index / cols) * TILE;
		filters.push(`crop=${Math.min(TILE, width - x)}:${Math.min(TILE, height - y)}:${x}:${y}`, `pad=${TILE}:${TILE}:0:0:color=black@0`);
	}
	return picture(source, filters.join(","));
}
/** @param {unknown} list @param {number} w @param {number} h */
function focusAreas(list, w, h) {
	if (!Array.isArray(list)) return [];
	return list.slice(0, 20).map(({ label, x, y, width, height }) => {
		if (typeof label !== "string" || !label.trim() || ![
			x,
			y,
			width,
			height
		].every(Number.isInteger) || x < 0 || y < 0 || width < 1 || height < 1 || x + width > w || y + height > h) throw new HttpError(400, "A focus area must be a labeled rectangle inside the image");
		return {
			label: label.trim().slice(0, 50),
			x,
			y,
			width,
			height
		};
	});
}
/** @param {string} source @param {ReturnType<typeof focusAreas>} areas @param {number} [t] */
function poster(source, areas, t = 0) {
	const a = areas[0];
	const filter = `[0:v]format=rgba,${a ? `crop=${a.width}:${a.height}:${a.x}:${a.y},` : ""}scale=624:344:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2:color=black@0[img];color=c=0xe6e5e3:s=640x360[bg];[bg][img]overlay=shortest=1`;
	return t < 0 ? ffbytes([
		"-i",
		source,
		"-filter_complex",
		filter,
		"-frames:v",
		"1",
		"-q:v",
		"3",
		"-f",
		"image2pipe",
		"-c:v",
		"mjpeg",
		"pipe:1"
	]) : picture(source, "scale=640:640:force_original_aspect_ratio=decrease", t, "mjpeg");
}
/** @param {Store} store @param {string} pid @param {string} aid @param {Version} v */
function folder(store, pid, aid, v) {
	const dir = managed(store.root, "projects", pid, "media", aid);
	return v.pair || v.kind === "image" ? managed(dir, `v${v.n}.${v.pair ? "pair" : "image"}`) : dir;
}
/** @param {Store} store @param {string} pid @param {string} aid @param {Version} v @param {boolean} [reference] */
function sourceOf(store, pid, aid, v, reference = false) {
	if (v.linked) {
		const ref = readJSON(managed(store.root, "projects", pid, "media", aid, `v${v.n}.link.json`))?.[reference ? "reference" : "render"];
		if (!ref) throw new HttpError(409, "This link needs to be reconnected");
		try {
			return checkLink(ref);
		} catch {
			throw new HttpError(409, "Linked source is missing or changed. Relink it or add a new version.");
		}
	}
	const dir = folder(store, pid, aid, v);
	const f = reference ? v.pair?.reference : v.file;
	if (!f) throw new HttpError(404, "No reference image");
	return managed(dir, v.pair || v.kind === "image" ? f.replace(/^v\d+\./, "") : f);
}
/** Only immutable managed images can be twins. Read project records instead
* of walking every preview tile, and stop at the first verified candidate.
* @param {Store} store @param {string} source @param {boolean} [sameFile] */
function twin(store, source, sameFile = false) {
	const stat = fs.statSync(source, { bigint: true });
	let hash = "";
	for (const pid of store.ids()) {
		const project = store.snapshot(pid);
		for (const a of project?.assets || []) for (const v of a.versions) {
			if (v.linked || !v.pair && !v.image) continue;
			for (const side of v.pair ? ["render", "reference"] : ["render"]) try {
				const file = sourceOf(store, pid, a.id, v, side === "reference");
				if (file === source) continue;
				const other = fs.lstatSync(file, {
					bigint: true,
					throwIfNoEntry: false
				});
				if (!other?.isFile() || other.size !== stat.size) continue;
				if (stat.ino && stat.ino === other.ino && stat.dev === other.dev) return {
					file,
					side
				};
				if (sameFile) continue;
				hash ||= digest(source);
				if (hash === digest(file)) return {
					file,
					side
				};
			} catch {}
		}
	}
}
/** For a managed copy reuse only generated files paired with the very
* same immutable source. Never link to a file outside the library.
* @param {{file:string;side:string}|undefined} origin @param {string} leaf @param {string} dest */
function reuseTile(origin, leaf, dest) {
	if (!origin || !TILE_FILE.test(leaf)) return false;
	const sibling = leaf.replace(/^[^.]+/, origin.side);
	try {
		const file = managed(path.dirname(origin.file), sibling);
		if (fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()) {
			fs.linkSync(file, dest);
			return true;
		}
	} catch {}
	return false;
}
/** @param {Store} store @param {any} project @param {string} source @param {string} kind
* @param {boolean} linked @param {number} bytes @param {string} [knownDigest] */
function matchingReference(store, project, source, kind, linked, bytes, knownDigest) {
	const real = linked ? fs.realpathSync(source) : "";
	let hash = knownDigest;
	for (const a of project.assets) for (const v of a.versions) {
		if (!!v.linked !== linked || v.pair || (v.kind || "video") !== kind || v.size !== bytes) continue;
		if (!linked && knownDigest && !v.referenceDigest) continue;
		let file;
		try {
			file = sourceOf(store, project.id, a.id, v);
		} catch {
			continue;
		}
		if (linked ? file === real : fs.existsSync(file) && (v.referenceDigest ?? digest(file)) === (hash ??= digest(source))) return {
			asset: a.id,
			version: v.n
		};
	}
}
/** @param {Store} store @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [opt] */
function estimate(store, pid, source, name, opt = {}) {
	const project = store.require(pid);
	const kind = opt.reference ? "pair" : detect(name);
	const mode = opt.stage ? "copy" : opt.mode || project.mode || settings(store.root).mode;
	if (!["copy", "link"].includes(mode)) throw new HttpError(400, "Choose copy or link");
	const bytes = fs.statSync(source).size + (opt.reference ? fs.statSync(opt.reference).size : 0);
	if (opt.referenceFor !== void 0) {
		const target = project.assets.find((a) => a.id === opt.referenceFor);
		if (!target) throw new HttpError(404, "Unknown review asset");
		if (opt.asset || opt.reference || opt.stage || kind === "audio" || target.versions.at(-1)?.kind === "audio") throw new HttpError(400, "Provide a separate image or video as the reference");
		const reuse = matchingReference(store, project, source, kind, mode === "link", bytes);
		if (reuse?.asset === opt.referenceFor) throw new HttpError(400, "Use a different asset for the reference");
		if (reuse) return {
			kind,
			mode,
			bytes,
			added: 0,
			root: store.root,
			reuse
		};
	}
	return {
		kind,
		mode,
		bytes,
		added: mode === "copy" ? bytes : 0,
		root: store.root
	};
}
/** @param {Store} store @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [opt] */
function ingest(store, pid, source, name, opt = {}) {
	const { kind, mode, bytes, added, reuse } = estimate(store, pid, source, name, opt);
	if (reuse && opt.referenceFor) {
		const attachment = store.addReference(pid, opt.referenceFor, reuse.asset, reuse.version);
		return {
			asset: reuse.asset,
			v: reuse.version,
			attachment
		};
	}
	const linked = mode === "link", isImage = kind === "pair" || kind === "image", ext = path.extname(name).toLowerCase();
	const candidates = !linked && isImage ? {
		render: twin(store, source),
		reference: opt.reference ? twin(store, opt.reference) : void 0
	} : void 0;
	const saving = [candidates?.render, candidates?.reference].reduce((sum, x) => sum + (x ? fs.statSync(x.file, { throwIfNoEntry: false })?.size || 0 : 0), 0);
	const stage = opt.stage || reserve(store.root, pid, Math.max(0, added - saving));
	if (path.dirname(stage) !== path.join(store.root, ".jobs") || opt.stage && path.dirname(source) !== stage) throw new HttpError(400, "Invalid staging folder");
	const content = path.join(stage, "content");
	fs.mkdirSync(content);
	try {
		/** @type {Record<string,ReturnType<typeof fingerprint>>} */
		const links = {};
		/** @param {string} input @param {string} side @param {string} suffix */
		const prepare = (input, side, suffix) => {
			if (!fs.statSync(input).isFile() || !fs.statSync(input).size) throw new HttpError(400, "Select a nonempty file");
			if (linked) {
				links[side] = fingerprint(store.root, input);
				return links[side].file;
			}
			const dst = path.join(content, side + suffix);
			const origin = side === "render" ? candidates?.render : candidates?.reference;
			if (origin) try {
				fs.linkSync(origin.file, dst);
				return dst;
			} catch {
				if (!opt.stage) withLock(path.join(store.root, ".lock"), () => {
					const file = managed(stage, "reserve.json"), record = readJSON(file);
					const extra = fs.statSync(input).size;
					ensureCapacity(store.root, extra);
					writeJSON(file, {
						...record,
						total: record.total + extra
					});
				});
			}
			if (opt.stage) fs.renameSync(input, dst);
			else fs.copyFileSync(input, dst, fs.constants.COPYFILE_EXCL);
			return dst;
		};
		const main = prepare(source, "render", ext);
		const referenceDigest = opt.referenceFor && !linked ? digest(main) : void 0;
		const ref = opt.reference && prepare(opt.reference, "reference", ".png");
		const info = probe(main, kind === "audio");
		const w = info.w || 0, h = info.h || 0;
		const areas = focusAreas(opt.areas, w, h);
		const levels = Math.max(0, Math.ceil(Math.log2(Math.max(w, h, 1) / TILE)));
		if (kind === "audio" && (!info.dur || !info.channels || !/^(mp3|aac|alac|pcm_[a-z0-9]+)$/.test(info.codec || ""))) throw new HttpError(422, "Audio requires FFmpeg and a valid MP3, PCM WAV or AAC/ALAC M4A file");
		if (kind === "video" && ff().ffprobe && (!w || !h)) throw new HttpError(422, "No video track found. Check the file or import audio instead.");
		if (isImage) {
			if (![
				"png",
				"mjpeg",
				"webp"
			].includes(info.codec || "") || !w || !h || w > 32768 || h > 32768 || w * h > 2e8) throw new HttpError(422, "Invalid or unsupported image. Check the dimensions and FFmpeg installation.");
			if (ref) {
				const other = probe(ref);
				if (info.codec !== "png" || other.codec !== "png" || ext !== ".png") throw new HttpError(400, "Both inputs must be PNG images");
				if (other.w !== w || other.h !== h) throw new HttpError(400, "Render and reference must have equal pixel dimensions");
			}
		}
		const changes = cleanChanges(opt.changes, info.dur);
		const summary = String(opt.summary || "").trim().slice(0, 320);
		const addresses = [...new Set(opt.addresses || [])].slice(0, 100);
		const previews = /* @__PURE__ */ new Map();
		if (isImage) {
			previews.set("poster.jpg", poster(main, areas, -1));
			for (const [side, file] of [["render", main], ["reference", ref]]) {
				if (!file || !side) continue;
				const origin = side === "render" ? candidates?.render : candidates?.reference;
				/** @param {number} level @param {number} index */
				const addTile = (level, index) => {
					const leaf = side + "." + level + "." + index + ".png";
					if (!reuseTile(origin, leaf, path.join(content, leaf))) previews.set(leaf, tile(file, w, h, level, index));
				};
				addTile(levels, 0);
				if (levels > 0 && w * h < 25e5) for (let i = 0; i < Math.ceil(w / TILE) * Math.ceil(h / TILE); i++) addTile(0, i);
			}
		} else if (kind === "video" && ff().ffmpeg) try {
			previews.set("poster.jpg", poster(main, [], Math.min(1, (info.dur || 0) / 3)));
		} catch {}
		for (const record of Object.values(links)) checkLink(record);
		const opened = store.require(pid);
		if (opt.asset && !opened.assets.some((a) => a.id === opt.asset)) throw new HttpError(404, "Unknown asset");
		/** @type {[string,string][]} */
		const moved = [];
		try {
			return store.edit(pid, (p) => {
				if (opt.referenceFor) {
					const match = matchingReference(store, p, main, kind, linked, bytes, referenceDigest);
					if (match) {
						const attachment = store.attachReference(p, opt.referenceFor, match.asset, match.version);
						return {
							asset: match.asset,
							v: match.version,
							attachment
						};
					}
				}
				let a = opt.asset ? p.assets.find((a) => a.id === opt.asset) : null;
				if (opt.asset && !a) throw new HttpError(404, "Unknown asset");
				const parent = a?.versions.at(-1);
				if (parent && (parent.pair ? "pair" : parent.kind || "video") !== kind) throw new HttpError(400, "A revision must have the same media type as its asset");
				if (addresses.some((cid) => !a || !p.comments.some((c) => c.asset === a.id && c.id === cid))) throw new HttpError(400, "Linked notes must belong to this asset");
				if (!a) {
					const title = String(opt.title || path.parse(name).name).trim().slice(0, 120) || "Untitled";
					a = {
						id: store.assetId(p, title),
						title,
						created: now(),
						versions: []
					};
					p.assets.push(a);
				}
				const n = Math.max(a.highest || 0, ...a.versions.map((x) => x.n)) + 1;
				a.highest = n;
				const prefix = `v${n}`, dir = managed(store.root, "projects", pid, "media", a.id);
				fs.mkdirSync(dir, { recursive: true });
				const v = {
					...info,
					n,
					kind,
					linked,
					file: prefix + (isImage ? ".render" : "") + ext,
					name: path.basename(name),
					created: now(),
					size: bytes,
					referenceDigest,
					status: opt.referenceFor ? "" : "needs-review",
					summary,
					changes,
					addresses,
					parent: parent?.n
				};
				if (isImage) {
					const pyramid = {
						tile: TILE,
						levels,
						areas
					};
					if (ref) v.pair = {
						...pyramid,
						reference: prefix + ".reference.png",
						name: path.basename(opt.reference || ""),
						left: String(opt.left || "Render").slice(0, 50),
						right: String(opt.right || "Reference").slice(0, 50)
					};
					else v.image = pyramid;
				} else if (info.channels) v.peaks = prefix + ".peaks.json";
				if (info.fps) a.fps = info.fps;
				a.versions.push(v);
				const attachment = opt.referenceFor ? store.attachReference(p, opt.referenceFor, a.id, n) : void 0;
				const cacheSize = [...previews.entries()].reduce((n, [f, b]) => n + (TILE_FILE.test(f) ? b.length : 0), 0);
				const bytesNeeded = Buffer.byteLength(JSON.stringify(p, null, 1)) + Buffer.byteLength(JSON.stringify(links)) + 1024;
				ensureCapacity(store.root, bytesNeeded);
				let posterData = previews.get("poster.jpg");
				let cache = false;
				if (posterData) try {
					ensureCapacity(store.root, bytesNeeded + posterData.length);
				} catch (err) {
					if (!(err instanceof HttpError && err.code === 507)) throw err;
					posterData = null;
				}
				if (cacheSize) try {
					cache = !!ensureCapacity(store.root, bytesNeeded + (posterData?.length || 0) + cacheSize, cacheSize);
				} catch (err) {
					if (!(err instanceof HttpError && err.code === 507)) throw err;
				}
				/** @param {string} file @param {string} suffix */
				const commit = (file, suffix) => {
					const to = managed(dir, prefix + suffix);
					if (fs.existsSync(to)) throw new HttpError(409, "A file already exists at that version");
					fs.renameSync(file, to);
					moved.push([file, to]);
				};
				if (linked) {
					writeJSON(path.join(stage, "link.json"), links);
					commit(path.join(stage, "link.json"), ".link.json");
				}
				if (posterData) {
					v.poster = prefix + (isImage ? ".poster.jpg" : ".jpg");
					fs.writeFileSync(path.join(content, "poster.jpg"), posterData);
					if (!isImage) commit(path.join(content, "poster.jpg"), ".jpg");
				}
				if (isImage) {
					if (cache) {
						for (const [f, data] of previews) if (TILE_FILE.test(f)) fs.writeFileSync(path.join(content, f), data);
					}
					commit(content, ref ? ".pair" : ".image");
				} else if (!linked) commit(main, ext);
				return {
					asset: a.id,
					v: n,
					...attachment && { attachment }
				};
			});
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
function locate(store, pid, aid, name, project) {
	const match = /^v([1-9]\d*)\.(.+)$/.exec(name);
	const v = (project || store.require(pid)).assets.find((x) => x.id === aid)?.versions.find((x) => x.n === Number(match?.[1]));
	if (!match || !v) throw new HttpError(404, "Unknown media version");
	const still = v.pair || v.image;
	const sub = match[2];
	const piece = TILE_FILE.exec(sub);
	const reference = !!v.pair && (name === v.pair.reference || piece?.[1] === "reference");
	const input = sourceOf(store, pid, aid, v, reference);
	if (v.linked && v.pair) sourceOf(store, pid, aid, v, !reference);
	let file;
	let generate = "";
	if (name === v.file || name === v.pair?.reference) file = input;
	else if (name === v.poster) file = managed(folder(store, pid, aid, v), still ? sub : name);
	else if (piece && (piece[1] === "render" || v.pair) && still && +piece[2] <= still.levels) {
		file = managed(folder(store, pid, aid, v), sub);
		generate = "tile";
	} else if (name === v.peaks || !still && sub === "peaks.json" && v.channels !== 0) {
		file = managed(folder(store, pid, aid, v), name);
		generate = "peaks";
	} else if (!still && v.kind !== "audio" && sub === "proxy.mp4") {
		file = managed(folder(store, pid, aid, v), name);
		generate = "proxy";
	} else throw new HttpError(404, "Unknown media file");
	return {
		v,
		input,
		file,
		generate,
		piece
	};
}
/** Render the same shapes and numbered pins as the review canvas. No media is
* saved in the library. @param {Store} store @param {string} id @param {string} out @param {boolean} [clean] */
function frame(store, id, out, clean = false) {
	const { p, c } = store.findComment(id);
	const a = p.assets.find((a) => a.id === c.asset);
	const v = a.versions.find((v) => v.n === c.v);
	if (v.kind === "audio") throw new HttpError(400, `Audio note at ${c.t}s${c.end ? "–" + c.end + "s" : ""}. Use the time range in list_comments.`);
	const { Image, createCanvas } = canvas();
	const pins = c.pins?.length ? c.pins : c.x != null ? [{
		x: c.x,
		y: c.y
	}] : [];
	const number = p.comments.filter((x) => x.asset === a.id && x.v === v.n).sort((x, y) => x.t - y.t || x.created.localeCompare(y.created)).indexOf(c) + 1;
	const w = v.w || 1920, h = v.h || 1080;
	let x = 0, y = 0, width = w, height = h;
	const points = [...pins.map((q) => [q.x, q.y]), ...c.draw.flatMap((s) => s.pts)];
	if ((v.pair || v.image) && points.length && !clean) {
		const box = bounds(points), size = Math.ceil(Math.max(1050, (box.right - box.left) * w + 260, (box.bottom - box.top) * h + 260));
		width = Math.min(size, w);
		height = Math.min(size, h);
		x = Math.max(0, Math.min(w - width, Math.round(box.cx * w - width / 2)));
		y = Math.max(0, Math.min(h - height, Math.round(box.cy * h - height / 2)));
	}
	const scale = v.pair ? 900 / Math.max(width, height) : Math.min(1, (clean ? 8192 : 2560) / Math.max(width, height));
	const W = Math.max(1, Math.round(width * scale)), H = Math.max(1, Math.round(height * scale));
	const panel = createCanvas(W * (v.pair ? 2 : 1), H);
	const ctx = panel.getContext("2d");
	ctx.fillStyle = "#e6e5e3";
	ctx.fillRect(0, 0, panel.width, H);
	for (const reference of v.pair ? [false, true] : [false]) {
		const source = sourceOf(store, p.id, a.id, v, reference);
		const image = new Image();
		const when = v.dur ? Math.min(c.t, Math.max(0, v.dur - 1 / (v.fps || 30))) : 0;
		image.src = picture(source, `format=rgba,crop=${width}:${height}:${x}:${y},scale=${W}:${H}:flags=lanczos`, when);
		ctx.save();
		ctx.translate(reference ? W : 0, 0);
		ctx.beginPath();
		ctx.rect(0, 0, W, H);
		ctx.clip();
		ctx.drawImage(image, 0, 0, W, H);
		if (!clean && (!c.side || c.side === "both" || c.side === (reference ? "reference" : "render"))) {
			ctx.translate(-x * W / width, -y * H / height);
			const target = ctx;
			drawShapes(target, c.draw, w * W / width, h * H / height);
			for (const [i, pin] of pins.entries()) paintPin(target, pin.x * w * W / width, pin.y * h * H / height, String(number) + (pins.length > 1 ? String.fromCharCode(97 + i) : ""), "#ffce54", 16);
		}
		ctx.restore();
	}
	fs.writeFileSync(out, path.extname(out).toLowerCase() === ".png" ? panel.toBuffer("image/png") : panel.toBuffer("image/jpeg", 94));
	return {
		file: out,
		comment: c,
		project: p.id
	};
}
// src/lib/server/reviews.js
var leasePattern = /^(\d+)-[0-9a-f]{10}-([a-z0-9][a-z0-9-]{0,63})$/;
/** @param {string} root @param {string} pid */
function holdReview(root, pid) {
	if (!SAFE.test(pid)) throw new HttpError(400, "Invalid project");
	const folder = managed(root, ".reviews");
	fs.mkdirSync(folder, { recursive: true });
	const file = managed(folder, process.pid + "-" + newId() + "-" + pid);
	fs.writeFileSync(file, "", {
		flag: "wx",
		mode: 384
	});
	return () => {
		try {
			fs.unlinkSync(file);
		} catch {}
	};
}
/** @param {string} root @param {boolean} [reap] */
function liveReviews(root, reap = false) {
	const folder = managed(root, ".reviews"), result = /* @__PURE__ */ new Set();
	const status = /* @__PURE__ */ new Map();
	for (const entry of entries(folder)) {
		if (!entry.isFile()) continue;
		const match = leasePattern.exec(entry.name);
		if (!match) continue;
		const pid = Number(match[1]);
		if (!status.has(pid)) status.set(pid, alive(pid));
		if (status.get(pid)) result.add(match[2]);
		else if (reap) try {
			fs.unlinkSync(managed(folder, entry.name));
		} catch {}
	}
	return result;
}
// src/lib/server/retention.js
/** @typedef {import('./core.js').Store} Store */
/** @typedef {{pid:string,aid?:string,v?:number}} Target */
/** @typedef {ReturnType<typeof scan>} Scan */
/** @typedef {ReturnType<typeof settings>} Policy */
var DAY = 864e5;
var ITEM = /^[0-9a-f]{20}$/;
var LEGACY = /^\d{4}-\d\d-\d\d-\d\d-\d\d-\d\d-[a-z0-9-]+$/;
/** @param {string} date */
function stamp(date) {
	return date && typeof date === "string" ? Date.parse(date.replace(" ", "T")) : NaN;
}
/** @param {Target} t */
function guard(t) {
	if (typeof t.pid !== "string" || !SAFE.test(t.pid) || t.aid !== void 0 && (typeof t.aid !== "string" || !SAFE.test(t.aid)) || t.v !== void 0 && (!t.aid || !Number.isSafeInteger(t.v) || t.v < 1)) throw new HttpError(400, "Choose a valid project, asset or version");
}
/** @param {Target} t */
var keyOf = (t) => [
	t.pid,
	t.aid,
	t.v
].filter(Boolean).join("/");
/** @param {any} a @param {number} v */
var versionOf = (a, v) => a.versions.find((item) => item.n === v);
/** @param {any} p @param {string} aid */
var assetOf = (p, aid) => p.assets.find((item) => item.id === aid);
/** Protection is inherited, but toggling a parent must leave explicit child flags intact.
* @param {Store} store @param {Target} target @param {boolean} enabled */
function protect(store, target, enabled) {
	guard(target);
	if (typeof enabled !== "boolean") throw new HttpError(400, "Choose a protection setting");
	store.edit(target.pid, (p) => {
		const asset = target.aid ? assetOf(p, target.aid) : null;
		const item = target.v ? asset && versionOf(asset, target.v) : target.aid ? asset : p;
		if (!item) throw new HttpError(404, "No such item");
		item.keep = enabled;
		if (!enabled) item.activity = now();
	});
}
/** Flatten into rows for both policy evaluation and the storage inspector.
* @param {any} p @param {Policy} cfg @param {Set<string>} busy @param {number} time */
function evaluate(p, cfg, busy, time) {
	const pid = p.id;
	const referenced = /* @__PURE__ */ new Set();
	for (const asset of p.assets) for (const ref of asset.references || []) referenced.add(ref.asset + "/" + ref.version);
	const activity = [stamp(p.created), stamp(p.activity || p.updated)];
	/** @type {Map<string,any[]>} */
	const comments = /* @__PURE__ */ new Map();
	for (const c of p.comments) {
		const k = c.asset + "/" + c.v;
		if (!comments.has(k)) comments.set(k, []);
		comments.get(k)?.push(c);
	}
	const rows = [];
	for (const a of p.assets) {
		const aid = a.id;
		for (let i = 0; i < a.versions.length; i++) {
			const v = a.versions[i], next = a.versions[i + 1];
			const notes = comments.get(aid + "/" + v.n) || [];
			const open = notes.filter((c) => c.status === "open").length;
			const events = [stamp(v.created), stamp(v.activity || v.created)];
			if (v.status_at) events.push(stamp(v.status_at));
			if (a.activity) events.push(stamp(a.activity));
			if (next) events.push(stamp(next.created));
			for (const c of notes) {
				events.push(stamp(c.created));
				if (c.edited) events.push(stamp(c.edited));
				if (c.status_at) events.push(stamp(c.status_at));
				if (c.status === "resolved" && !c.status_at) events.push(stamp(p.updated));
				for (const r of c.replies || []) events.push(stamp(r.created));
			}
			const last = events.reduce((a, b) => Math.max(a, b), -1e400);
			activity.push(last);
			const protectedBy = p.keep ? "project" : a.keep ? "asset" : v.keep ? "version" : "";
			const skip = protectedBy ? "Protected " + protectedBy : referenced.has(aid + "/" + v.n) ? "Attached reference" : v.status === "approved" ? "Approved" : open ? "Open notes" : busy.has(pid) ? "Active review or import" : !Number.isFinite(last) ? "Unknown activity" : "";
			const due = next && !skip ? last + cfg.days * DAY : null;
			const target = {
				pid,
				aid,
				v: v.n
			};
			rows.push({
				...target,
				key: keyOf(target),
				project: p.title,
				asset: a.title,
				name: v.name,
				status: v.status,
				kind: v.pair ? "pair" : v.kind || "video",
				linked: !!v.linked,
				sourceBytes: v.size,
				protectedBy,
				keep: !!v.keep,
				assetKeep: !!a.keep,
				projectKeep: !!p.keep,
				last,
				open,
				comments: notes.length,
				latest: !next,
				skip,
				due,
				eligible: due !== null && due <= time
			});
		}
	}
	const last = activity.reduce((a, b) => Math.max(a, b), -1e400);
	const blocked = rows.find((r) => r.skip)?.skip || (!rows.length ? "Empty project" : !Number.isFinite(last) ? "Unknown activity" : "");
	const due = blocked ? null : last + cfg.days * DAY;
	return {
		rows,
		blocked,
		due,
		eligible: cfg.inactive && due !== null && time >= due
	};
}
/** @param {Store} store @param {string} id */
function trashPath(store, id) {
	if (typeof id !== "string" || !ITEM.test(id) && !LEGACY.test(id)) throw new HttpError(400, "Invalid Trash ID");
	return managed(store.root, "trash", id);
}
/** Only known files belonging to the requested version ever enter a removal manifest.
* @param {any} v */
function files(v) {
	const names = v.linked && !v.pair && v.kind !== "image" ? [] : [v.pair ? `v${v.n}.pair` : v.kind === "image" ? `v${v.n}.image` : v.file];
	if (v.poster && !v.pair && v.kind !== "image") names.push(v.poster);
	if (v.linked) names.push(`v${v.n}.link.json`);
	names.push(`v${v.n}.peaks.json`, `v${v.n}.proxy.mp4`);
	return names;
}
/** @param {Store} store @param {any} m @param {boolean} restore */
function transfer(store, m, restore) {
	const dir = trashPath(store, m.id);
	for (const { aid, name } of m.files) {
		if (!SAFE.test(aid) || !/^v\d+\.(?:pair|image|link\.json|peaks\.json|proxy\.mp4|mp4|mov|m4v|webm|jpg|mp3|wav|m4a)$/.test(name)) throw new HttpError(409, "Invalid file in Trash");
		const from = managed(store.root, "projects", m.pid, "media", aid, name);
		const to = managed(dir, "files", aid, name);
		const [src, dst] = restore ? [to, from] : [from, to];
		if (fs.existsSync(dst)) {
			if (fs.existsSync(src)) throw new HttpError(409, "The destination is already occupied");
			continue;
		}
		if (!fs.existsSync(src)) throw new HttpError(409, "A file is missing. No existing review was overwritten.");
		fs.mkdirSync(path.dirname(dst), { recursive: true });
		fs.renameSync(src, dst);
	}
}
/** Remove just the manifest and known empty directories after a successful restore.
* @param {Store} store @param {any} m */
function finishRestore(store, m) {
	const dir = trashPath(store, m.id);
	for (const d of entries(path.join(dir, "files"))) fs.rmdirSync(managed(dir, "files", d.name));
	if (fs.existsSync(path.join(dir, "files"))) fs.rmdirSync(path.join(dir, "files"));
	fs.unlinkSync(path.join(dir, "removed.json"));
	fs.rmdirSync(dir);
}
/** Metadata commit is the journal's decision point. Resume both directions after a crash.
* @param {Store} store @param {any} m */
function recover(store, m) {
	const raw = readJSON(managed(store.root, "projects", m.pid, "project.json"));
	if (!raw) throw new HttpError(409, "Parent record missing. Restore cannot continue.");
	const applied = raw.lastTransfer === m.token;
	const live = m.phase === "restoring" ? applied : !applied;
	transfer(store, m, live);
	if (live) finishRestore(store, m);
	else writeJSON(path.join(trashPath(store, m.id), "removed.json"), {
		...m,
		phase: "stored"
	});
}
/** @param {Store} store @param {Target & {rev?:number}} target @param {number} [time] @param {{daily?:boolean,busy:Set<string>}} [automatic] */
function moveToTrash(store, target, time = Date.now(), automatic) {
	guard(target);
	const { pid, aid, v } = target;
	return withLock(path.join(store.root, ".lock"), () => {
		const p = store.require(pid);
		if (target.rev !== void 0 && (p.rev || 0) !== target.rev) throw new HttpError(409, "The project changed. Review your selection and try again.");
		if (entries(path.join(store.root, ".jobs")).some((d) => d.isDirectory() && readJSON(path.join(store.root, ".jobs", d.name, "reserve.json"))?.project === pid)) throw new HttpError(409, "An import is in progress");
		if (automatic) {
			const policy = settings(store.root);
			if (automatic.daily && !policy.cleanup) throw new HttpError(409, "Cleanup was disabled");
			if (liveReviews(store.root).has(pid)) throw new HttpError(409, "A review just opened");
			const current = evaluate(p, policy, automatic.busy, time);
			if (aid ? !current.rows.find((r) => r.key === keyOf(target))?.eligible : !current.eligible) throw new HttpError(409, "No longer eligible for cleanup");
		}
		const assets = [];
		/** @type {{aid:string,name:string}[]} */
		const moves = [];
		if (p.keep) throw new HttpError(409, "Remove project protection first");
		for (const a of p.assets) {
			if (aid && a.id !== aid) continue;
			const versions = a.versions.filter((x) => !v || v === x.n);
			if (!versions.length) continue;
			if (a.keep || versions.some((x) => x.keep)) throw new HttpError(409, "Remove protection first");
			const highest = Math.max(a.highest || 0, ...a.versions.map((x) => x.n));
			a.highest = highest;
			(p.versionNumbers ||= {})[a.id] = highest;
			assets.push({
				...a,
				versions
			});
			for (const x of versions) for (const name of files(x)) {
				const file = managed(store.root, "projects", pid, "media", a.id, name);
				const stat = fs.lstatSync(file, { throwIfNoEntry: false });
				if (stat && (/\.(image|pair)$/.test(name) ? !stat.isDirectory() : !stat.isFile())) throw new HttpError(409, "Unexpected media entry. Inspect this version before removing it.");
				if (stat) moves.push({
					aid: a.id,
					name
				});
			}
			a.versions = a.versions.filter((x) => v && v !== x.n);
		}
		if (aid && !assets.length) throw new HttpError(404, "No such asset or version");
		const id = newId() + newId(), dir = trashPath(store, id);
		const comments = p.comments.filter((c) => (!aid || c.asset === aid) && (!v || c.v === v));
		const m = {
			format: 3,
			id,
			token: newId(),
			phase: "moving",
			pid,
			removed: time,
			files: moves,
			assets,
			comments,
			project: {
				title: p.title,
				created: p.created
			},
			whole: !aid,
			title: aid ? assets[0].title + (v ? ` · v${v}` : "") : p.title
		};
		p.reserved = [.../* @__PURE__ */ new Set([...p.reserved || [], ...assets.map((a) => a.id)])];
		p.assets = p.assets.filter((a) => a.versions.length);
		p.comments = p.comments.filter((c) => !comments.includes(c));
		if (!aid) p.archived = id;
		p.lastTransfer = m.token;
		fs.mkdirSync(dir, { recursive: true });
		writeJSON(path.join(dir, "removed.json"), m);
		try {
			transfer(store, m, false);
			store._save(p);
			writeJSON(path.join(dir, "removed.json"), {
				...m,
				phase: "stored"
			});
		} catch (e) {
			recover(store, m);
			throw e;
		}
		return id;
	});
}
/** @param {Store} store @param {Record<string,unknown>} options */
function saveSettings(store, options) {
	return withLock(path.join(store.root, ".lock"), () => {
		const next = validate(settings(store.root), options);
		writeJSON(path.join(store.root, "settings.json"), next);
		return next;
	});
}
// src/lib/server/core.js
/** @typedef {import('./media.js').ImportOptions} ImportOptions */
var VERSION = "3.0.10";
var STATUSES = [
	"needs-review",
	"in-progress",
	"changes",
	"approved",
	"rejected"
];
/** @param {string} s @param {Iterable<string>} [taken] */
function slug(s, taken = []) {
	const set = new Set(taken);
	const base = String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "") || "item";
	let out = base, i = 2;
	while (set.has(out)) out = `${base}-${i++}`;
	return out;
}
/** @param {any} v @param {number} [lo] @param {number} [hi] */
function num(v, lo, hi) {
	if (v === null || v === void 0 || v === "") return null;
	let f = Number(v);
	if (!Number.isFinite(f)) return null;
	if (lo !== void 0) f = Math.max(lo, f);
	if (hi !== void 0) f = Math.min(hi, f);
	return f;
}
var Store = class Store {
	/** @param {string} root */
	constructor(root) {
		this.root = path.resolve(root);
		fs.mkdirSync(managed(this.root, "projects"), { recursive: true });
	}
	/** @param {string} pid */
	pdir(pid) {
		if (!SAFE.test(pid)) throw new HttpError(400, "Invalid project ID");
		return managed(this.root, "projects", pid);
	}
	ids() {
		return this.allIds().filter((id) => !!this.snapshot(id));
	}
	allIds() {
		const dir = path.join(this.root, "projects");
		return entries(dir).filter((d) => d.isDirectory() && SAFE.test(d.name) && fs.lstatSync(path.join(dir, d.name, "project.json"), { throwIfNoEntry: false })?.isFile()).map((d) => d.name).sort();
	}
	/** Read-only snapshots for media requests and live events. Edits always read fresh.
	* @type {Map<string,{stamp:string,value:any}>} */
	snapshots = /* @__PURE__ */ new Map();
	/** @param {string} pid @returns {any} */
	snapshot(pid) {
		if (!SAFE.test(pid)) return null;
		const s = fs.statSync(path.join(this.pdir(pid), "project.json"), {
			throwIfNoEntry: false,
			bigint: true
		});
		if (!s) return null;
		const stamp = `${s.ino}:${s.size}:${s.mtimeNs}`;
		const cached = this.snapshots.get(pid);
		if (stamp === cached?.stamp) return cached.value;
		const value = this.load(pid);
		if (this.snapshots.size >= 32) this.snapshots.delete(this.snapshots.keys().next().value || "");
		this.snapshots.set(pid, {
			stamp,
			value
		});
		return value;
	}
	/** @param {string} pid @returns {any} */
	load(pid) {
		if (typeof pid !== "string" || !SAFE.test(pid)) return null;
		const f = managed(this.pdir(pid), "project.json");
		if (!fs.existsSync(f)) return null;
		for (let i = 0;; i++) try {
			const p = readJSON(f);
			return p?.archived ? null : p;
		} catch (e) {
			if (i > 5) throw e;
		}
	}
	/** @param {string} pid */
	require(pid) {
		const p = this.load(pid);
		if (!p) throw new HttpError(404, `no project '${pid}'`);
		return p;
	}
	/** @param {any} p */
	_save(p) {
		const d = this.pdir(p.id);
		fs.mkdirSync(d, { recursive: true });
		p.rev = (p.rev || 0) + 1;
		p.updated = now();
		writeJSON(path.join(d, "project.json"), p);
		this.snapshots.delete(p.id);
	}
	/** Load, change and save one project under the lock. @template T @param {string} pid @param {(p: any) => T} fn @returns {T} */
	edit(pid, fn) {
		return withLock(path.join(this.root, ".lock"), () => {
			const p = this.require(pid);
			const out = fn(p);
			this._save(p);
			return out;
		});
	}
	/** @param {string} name */
	findProject(name) {
		name = String(name || "").trim();
		for (const id of this.ids()) {
			const p = this.load(id);
			if (p && (id === name || String(p.title).toLowerCase() === name.toLowerCase())) return p;
		}
		return null;
	}
	/** @param {any} p @param {string} aid */
	static asset(p, aid) {
		const a = p.assets.find((a) => a.id === aid);
		if (!a) throw new HttpError(404, `no asset '${aid}' in '${p.id}'`);
		return a;
	}
	/** @param {any} a @param {any} [n] */
	static version(a, n) {
		if (!a.versions.length) throw new HttpError(404, "asset has no versions");
		if (!n) return a.versions[a.versions.length - 1];
		const v = a.versions.find((v) => v.n === Number(n));
		if (!v) throw new HttpError(404, `no version ${n}`);
		return v;
	}
	/** @param {string} cid */
	findComment(cid) {
		for (const id of this.ids()) {
			const p = this.load(id);
			const c = p.comments.find((c) => c.id === cid);
			if (c) return {
				p,
				c
			};
		}
		throw new HttpError(404, `no comment '${cid}'`);
	}
	/** @param {string} title */
	create(title) {
		title = String(title || "").trim().slice(0, 120);
		if (!title) throw new HttpError(400, "title required");
		return withLock(path.join(this.root, ".lock"), () => {
			const p = {
				id: slug(title, this.allIds()),
				title,
				created: now(),
				assets: [],
				comments: []
			};
			this._save(p);
			return p;
		});
	}
	/** @param {any} p @param {string} title */
	assetId(p, title) {
		return slug(title, [...p.reserved || [], ...p.assets.map((a) => a.id)]);
	}
	/** Caller holds the project lock. Keep reference history independent of revision numbers.
	* @param {any} p @param {string} target @param {string} source @param {number} [version] */
	attachReference(p, target, source, version) {
		if (target === source) throw new HttpError(400, "Use a different asset for the reference");
		if (version !== void 0 && (!Number.isSafeInteger(version) || version < 1)) throw new HttpError(400, "Choose a positive reference version");
		const a = Store.asset(p, target);
		const v = Store.version(Store.asset(p, source), version);
		if (Store.version(a).kind === "audio" || v.kind === "audio") throw new HttpError(400, "Choose images or videos for comparison");
		/** @type {import('../types.js').AttachedReference[]} */
		const refs = a.references || [];
		const entry = refs.find((item) => item.asset === source && item.version === v.n) ?? {
			id: newId(),
			asset: source,
			version: v.n,
			created: now()
		};
		a.references = [entry, ...refs.filter((item) => item.id !== entry.id)];
		a.referenceEvent = newId();
		a.activity = now();
		return entry;
	}
	/** @param {string} pid @param {string} aid @param {import('../types.js').Version} version */
	checkSource(pid, aid, version) {
		const main = sourceOf(this, pid, aid, version);
		const pair = version.pair && sourceOf(this, pid, aid, version, true);
		if (!version.linked && (!fs.statSync(main, { throwIfNoEntry: false })?.isFile() || pair && !fs.statSync(pair, { throwIfNoEntry: false })?.isFile())) throw new HttpError(404, "Reference media unavailable");
		return {
			file: main,
			...pair ? { reference_file: pair } : {}
		};
	}
	/** @param {string} pid @param {string} target @param {string} source @param {number} [version] */
	addReference(pid, target, source, version) {
		return this.edit(pid, (p) => {
			const entry = this.attachReference(p, target, source, version);
			const v = Store.version(Store.asset(p, source), entry.version);
			this.checkSource(pid, source, v);
			return entry;
		});
	}
	/** @param {string} pid @param {string} target @param {string} id */
	removeReference(pid, target, id) {
		return this.edit(pid, (p) => {
			const a = Store.asset(p, target);
			/** @type {import('../types.js').AttachedReference[]} */
			const refs = a.references || [];
			const entry = refs.find((item) => item.id === id);
			if (!entry) throw new HttpError(404, "No such attachment on this asset. Use list_references for its ID.");
			a.references = refs.filter((item) => item.id !== id);
			a.activity = now();
			return entry;
		});
	}
	/** @param {string} pid @param {string} target */
	listReferences(pid, target) {
		const p = this.require(pid);
		return (Store.asset(p, target).references || []).map((item) => {
			const source = p.assets.find((x) => x.id === item.asset);
			const v = source?.versions.find((x) => x.n === item.version);
			let available = false;
			if (v) try {
				this.checkSource(pid, item.asset, v);
				available = true;
			} catch {}
			return {
				...item,
				title: source?.title,
				name: v?.name,
				kind: v?.pair ? "image" : v?.kind || (v ? "video" : void 0),
				linked: v?.linked,
				available
			};
		});
	}
	/** @param {string} pid @param {string} render @param {string} reference @param {ImportOptions} [o] */
	addPair(pid, render, reference, o = {}) {
		return ingest(this, pid, render, path.basename(render), {
			...o,
			reference
		});
	}
	/** @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [o] */
	addMedia(pid, source, name, o = {}) {
		return ingest(this, pid, source, name, o);
	}
	/** @param {string} pid @param {string} src @param {string} name @param {ImportOptions} [o] */
	addVideo(pid, src, name, o = {}) {
		if (detect(name) !== "video") throw new HttpError(400, "Expected a video");
		return this.addMedia(pid, src, name, o);
	}
	/** @param {string} pid @param {string} aid @param {any} [n] */
	trash(pid, aid, n) {
		return moveToTrash(this, {
			pid,
			aid,
			...n != null ? { v: Number(n) } : {}
		});
	}
	/** @param {string} pid @param {string} aid @param {string} status @param {any} [n] @param {string} [expected] */
	setStatus(pid, aid, status, n, expected) {
		status = !status || status === "none" ? "" : status;
		if (status && !STATUSES.includes(status)) throw new HttpError(400, `status must be one of ${STATUSES.join(", ")} or none`);
		return this.edit(pid, (p) => {
			const v = Store.version(Store.asset(p, aid), n);
			if (expected !== void 0 && (v.status || "") !== expected) throw new HttpError(409, "The review status changed. Check the current status and try again.");
			if (status === "rejected" && v.status !== "rejected") v.beforeRejection = v.status || "";
			else if (status !== "rejected") delete v.beforeRejection;
			v.status = status;
			v.activity = v.status_at = now();
			return v;
		});
	}
	/** @param {string} pid @param {string} aid @param {string} title */
	renameAsset(pid, aid, title) {
		return this.edit(pid, (p) => {
			Store.asset(p, aid).title = String(title || "").trim().slice(0, 120) || aid;
		});
	}
	/** @param {string} pid @param {string} title */
	renameProject(pid, title) {
		title = String(title || "").trim().slice(0, 120);
		if (!title) throw new HttpError(400, "title required");
		return this.edit(pid, (p) => {
			p.title = title;
		});
	}
	/** @param {any} d */
	static cleanDraw(d) {
		const out = [];
		for (const s of Array.isArray(d) ? d.slice(0, 200) : []) {
			if (!s || typeof s !== "object" || !TOOLS.includes(s.tool)) continue;
			const pts = [];
			for (const q of Array.isArray(s.pts) ? s.pts.slice(0, 4e3) : []) {
				if (!Array.isArray(q) || q.length !== 2) continue;
				const x = num(q[0], 0, 1), y = num(q[1], 0, 1);
				if (x !== null && y !== null) pts.push([Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]);
			}
			if (pts.length < 2) continue;
			const c = typeof s.c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(s.c) ? s.c : "#ff3b30";
			const multi = [
				"pen",
				"polygon",
				"highlight"
			].includes(s.tool);
			out.push({
				id: typeof s.id === "string" ? s.id.slice(0, 64) : newId(),
				tool: s.tool,
				c,
				w: num(s.w, .5, 24) ?? 2,
				pts: multi ? pts : [pts[0], pts.at(-1)],
				fill: !!s.fill,
				head: ["both", "start"].includes(s.head) ? s.head : "end",
				opacity: num(s.opacity, .05, 1) ?? 1,
				angle: num(s.angle, -360, 360) ?? 0,
				smooth: num(s.smooth, 0, 1) ?? 0,
				...markStyle(s.tool, s.appearance),
				...s.tool === "text" ? {
					text: String(s.text || "").slice(0, 500),
					font: num(s.font, 8, 160) ?? 28
				} : {},
				...s.tool === "pen" && Array.isArray(s.pressure) ? { pressure: s.pressure.slice(0, pts.length).map((n) => num(n, 0, 1) ?? .5) } : {}
			});
		}
		return out;
	}
	/** Pins: [{x, y, note}] (0-1 frame fractions), up to 20 per comment. @param {any} d */
	static cleanPins(d) {
		const out = [];
		for (const q of Array.isArray(d) ? d.slice(0, 20) : []) {
			const x = num(q?.x, 0, 1), y = num(q?.y, 0, 1);
			if (x === null || y === null) continue;
			out.push({
				id: typeof q.id === "string" ? q.id.slice(0, 64) : newId(),
				x: Math.round(x * 1e6) / 1e6,
				y: Math.round(y * 1e6) / 1e6,
				note: String(q.note || "").trim().slice(0, 500)
			});
		}
		return out;
	}
	/** A comment's pins (older comments only have x/y). @param {any} c @returns {{x: number, y: number, note: string}[]} */
	static pinsOf(c) {
		return c.pins?.length ? c.pins : c.x !== null && c.x !== void 0 ? [{
			x: c.x,
			y: c.y,
			note: ""
		}] : [];
	}
	/** @param {string} pid @param {any} d */
	addComment(pid, d) {
		let pins = Store.cleanPins(d.pins);
		if (!pins.length && num(d.x) !== null && num(d.y) !== null) pins = Store.cleanPins([{
			x: d.x,
			y: d.y
		}]);
		const text = String(d.text || "").trim().slice(0, 5e3);
		const draw = Store.cleanDraw(d.draw);
		if (!text && !draw.length && !pins.length) throw new HttpError(400, "Add a note or mark");
		return this.edit(pid, (p) => {
			const a = Store.asset(p, d.asset), v = Store.version(a, d.v);
			if (v.kind === "audio" && (pins.length || draw.length)) throw new HttpError(400, "Audio notes use a time or range");
			const still = v.pair || v.kind === "image";
			const t = still ? 0 : Math.round((num(d.t, 0, v.dur || void 0) || 0) * 1e3) / 1e3;
			const end = still ? null : num(d.end, 0, v.dur || void 0);
			if (end !== null && end <= t) throw new HttpError(400, "Range end must be later than the start");
			const side = v.pair && ["render", "reference"].includes(d.side) ? d.side : "both";
			v.activity = now();
			const c = {
				id: newId(),
				asset: a.id,
				v: v.n,
				t,
				side,
				...end !== null ? { end } : {},
				x: pins[0]?.x ?? null,
				y: pins[0]?.y ?? null,
				pins,
				draw,
				text,
				author: String(d.author || "Reviewer").trim().slice(0, 40) || "Reviewer",
				status: "open",
				created: now(),
				replies: []
			};
			p.comments.push(c);
			return c;
		});
	}
	/** @param {string} pid @param {string} cid @param {any} d @param {boolean} [canEditAny] */
	patchComment(pid, cid, d, canEditAny = true) {
		return this.edit(pid, (p) => {
			const c = p.comments.find((c) => c.id === cid);
			if (!c) throw new HttpError(404, `no comment '${cid}'`);
			const v = Store.version(Store.asset(p, c.asset), c.v);
			v.activity = now();
			const by = String(d.author || d.by || "").trim().slice(0, 40);
			if (d.status === "open" || d.status === "resolved") {
				c.status = d.status;
				c.status_at = now();
				c.status_by = by || null;
			}
			if ("text" in d || "pins" in d || "draw" in d) {
				if (d.revision && d.revision !== (c.edited || c.created)) throw new HttpError(409, "This note was edited while you were working. Your draft has been kept.");
				if (!canEditAny && by !== c.author) throw new HttpError(403, "only the author can edit this comment");
				(c.history ||= []).push({
					text: c.text,
					edited: c.edited || c.created,
					draw: c.draw,
					pins: c.pins
				});
				if ("text" in d) c.text = String(d.text || "").trim().slice(0, 5e3);
				if ("draw" in d) c.draw = Store.cleanDraw(d.draw);
				if ("pins" in d) {
					c.pins = Store.cleanPins(d.pins);
					c.x = c.pins[0]?.x ?? null;
					c.y = c.pins[0]?.y ?? null;
				}
				if (!c.text && !c.draw.length && !c.pins?.length) throw new HttpError(400, "Add a note or mark");
				if (v.kind === "audio" && (c.draw.length || c.pins?.length)) throw new HttpError(400, "Audio notes use a time or range");
				const previous = Date.parse((c.edited || c.created || "").replace(" ", "T")) || 0;
				c.edited = new Date(Math.max(Date.now(), previous + 1)).toISOString();
			}
			if (d.reply) (c.replies ||= []).push({
				id: newId(),
				author: by || "Guest",
				text: String(d.reply).trim().slice(0, 5e3),
				created: now()
			});
			return c;
		});
	}
	/** @param {string} pid @param {string} cid */
	deleteComment(pid, cid) {
		return this.edit(pid, (p) => {
			const removed = p.comments.find((c) => c.id === cid);
			if (removed) Store.version(Store.asset(p, removed.asset), removed.v).activity = now();
			const n = p.comments.length;
			p.comments = p.comments.filter((c) => c.id !== cid);
			if (p.comments.length === n) throw new HttpError(404, `no comment '${cid}'`);
		});
	}
	/** Send only the requested asset's threads. Always include a lightweight project queue.
	* @param {any} p @param {string|null} [aid] */
	view(p, aid = null) {
		const counts = /* @__PURE__ */ new Map(), unanswered = /* @__PURE__ */ new Map();
		for (const c of p.comments) {
			counts.set(c.asset, (counts.get(c.asset) || 0) + 1);
			if (c.status === "open") unanswered.set(c.asset, (unanswered.get(c.asset) || 0) + 1);
		}
		const queue = p.comments.filter((c) => c.status === "open").map((c) => ({
			id: c.id,
			asset: c.asset,
			v: c.v,
			t: c.t
		}));
		const pinned = /* @__PURE__ */ new Set();
		if (aid) for (const ref of p.assets.find((a) => a.id === aid)?.references || []) pinned.add(ref.asset + ":" + ref.version);
		const assets = p.assets.map((a) => {
			const versions = a.versions.map((version) => {
				const v = version.referenceDigest ? {
					...version,
					referenceDigest: void 0
				} : version;
				if (pinned.has(a.id + ":" + v.n) || v.linked && (aid === null || aid === a.id || version === a.versions.at(-1))) try {
					this.checkSource(p.id, a.id, v);
				} catch {
					return {
						...v,
						unavailable: true
					};
				}
				return v;
			});
			return {
				...a,
				versions,
				open: unanswered.get(a.id) || 0,
				notes: counts.get(a.id) || 0
			};
		});
		return {
			...p,
			assets,
			queue,
			comments: aid === null ? p.comments : p.comments.filter((c) => c.asset === aid)
		};
	}
	/** @param {any} p */
	summary(p) {
		const counts = {
			image: 0,
			audio: 0,
			video: 0,
			pair: 0
		};
		let bytes = 0, versions = 0, protectedMedia = false, needs = 0;
		for (const a of p.assets) {
			const v = a.versions.at(-1);
			if (!v) continue;
			counts[v.pair ? "pair" : v.kind || "video"]++;
			if (v.status === "needs-review") needs++;
			for (const version of a.versions) {
				versions++;
				if (a.keep || version.keep) protectedMedia = true;
				if (!version.linked) bytes += version.size || 0;
			}
		}
		const last = p.assets.at(-1), pv = last?.versions.at(-1);
		const open = p.comments.filter((c) => c.status === "open");
		const c = open[0];
		return {
			id: p.id,
			title: p.title,
			updated: p.updated,
			rev: p.rev || 0,
			assets: p.assets.length,
			versions,
			notes: p.comments.length,
			protectedMedia,
			pairs: counts.pair,
			keep: !!p.keep,
			counts,
			needs,
			bytes,
			open: open.length,
			kind: pv?.pair ? "pair" : pv?.kind || "video",
			first: c ? `/p/${p.id}/a/${c.asset}?v=${c.v}&c=${c.id}&queue=1` : "",
			poster: pv?.poster ? `/media/${p.id}/${last.id}/${pv.poster}` : null
		};
	}
	/** @param {boolean} [renew] */
	key(renew = false) {
		const f = path.join(this.root, "config.json");
		const cfg = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
		if (renew || !cfg.key) {
			cfg.key = newId() + newId();
			fs.writeFileSync(f, JSON.stringify(cfg, null, 1));
		}
		return cfg.key;
	}
	/** @param {string} cid @param {string} out @param {boolean} [clean] */
	frame(cid, out, clean = false) {
		return frame(this, cid, out, clean);
	}
};
/** Watches the data folder and emits ('change', projectId) whenever a project.json is written, by anyone. */
function watch(store) {
	const bus = new EventEmitter();
	bus.setMaxListeners(0);
	/** @type {Map<string, NodeJS.Timeout>} */
	const pending = /* @__PURE__ */ new Map();
	const fire = (pid) => {
		clearTimeout(pending.get(pid));
		pending.set(pid, setTimeout(() => {
			pending.delete(pid);
			bus.emit("change", pid);
		}, 30));
	};
	try {
		fs.watch(path.join(store.root, "projects"), { recursive: true }, (_e, f) => {
			const m = String(f || "").split(/[\\/]/);
			if (m.length === 2 && m[1] === "project.json" && SAFE.test(m[0])) fire(m[0]);
		});
	} catch {
		/** @type {Record<string, number>} */
		const seen = {};
		setInterval(() => {
			for (const id of store.ids()) {
				const m = fs.statSync(path.join(store.pdir(id), "project.json")).mtimeMs;
				if (seen[id] && seen[id] !== m) fire(id);
				seen[id] = m;
			}
		}, 500).unref();
	}
	return bus;
}
var defaultRoot = () => process.env.REVIEWROOM_DATA || path.resolve(process.cwd(), "data");
// src/lib/server/jobs.ts
var slots = /* @__PURE__ */ new Set();
var pending = [];
globalThis.__rrJobsBusy = () => pending.length > 0 || [...slots].some((slot) => !!slot.current);
var rendering = /* @__PURE__ */ new Map();
function start() {
	const worker = new Worker(path.join(process.env.REVIEWROOM_APP || process.cwd(), "src/lib/server/worker.js"), { workerData: { root: defaultRoot() } });
	const slot = { worker };
	slots.add(slot);
	worker.on("message", (msg) => {
		if (msg.ok) slot.current?.accept(msg.result);
		else slot.current?.reject(new HttpError(msg.code, msg.error));
		slot.current = void 0;
		slot.idle = setTimeout(() => {
			slots.delete(slot);
			worker.terminate();
		}, 3e4);
		slot.idle.unref();
		pump();
	});
	worker.on("error", (err) => {
		console.error(err);
		slot.current?.reject(new HttpError(500, "Media worker failed"));
	});
	worker.on("exit", () => {
		slots.delete(slot);
		slot.current?.reject(new HttpError(500, "Media worker stopped"));
		pump();
	});
	return slot;
}
function pump() {
	while (pending.length) {
		const slot = [...slots].find((s) => !s.current) || (slots.size < 2 ? start() : null);
		if (!slot) return;
		const task = pending.shift();
		if (task.signal?.aborted) {
			task.reject(new HttpError(499, "Request cancelled"));
			continue;
		}
		clearTimeout(slot.idle);
		slot.current = task;
		slot.worker.postMessage(task.payload);
	}
}
function job(payload, signal) {
	return new Promise((accept, reject) => {
		if (signal?.aborted) return reject(new HttpError(499, "Request cancelled"));
		if (pending.length > 16) {
			for (let i = pending.length - 1; i >= 0; i--) if (pending[i].signal?.aborted) {
				pending[i].reject(new HttpError(499, "Request cancelled"));
				pending.splice(i, 1);
			}
		}
		if (pending.length >= 128) return reject(new HttpError(503, "Media queue busy. Retry shortly."));
		pending.push({
			payload,
			accept,
			reject,
			signal
		});
		pump();
	});
}
/** One in-flight render per tile, waveform or proxy, including concurrent range requests. */
async function representation(pid, aid, name, signal) {
	const key = pid + "/" + aid + "/" + name;
	let entry = rendering.get(key);
	if (!entry || entry.controller.signal.aborted) {
		const controller = new AbortController();
		entry = {
			controller,
			clients: 0,
			result: job({
				type: "generate",
				pid,
				aid,
				name
			}, controller.signal)
		};
		rendering.set(key, entry);
	}
	const task = entry;
	task.clients++;
	let finished = false;
	const release = () => {
		if (finished) return;
		finished = true;
		signal.removeEventListener("abort", release);
		if (!--task.clients) {
			if (signal.aborted) task.controller.abort();
			if (rendering.get(key) === task) rendering.delete(key);
		}
	};
	if (signal.aborted) release();
	else signal.addEventListener("abort", release, { once: true });
	try {
		return await task.result;
	} finally {
		release();
	}
}
// src/lib/server/favorites.js
/** @typedef {import('./core.js').Store} Store */
/** @typedef {import('../types.js').Asset} Asset */
/** @typedef {import('../types.js').Project} Project */
/** @typedef {{revision:number,keys:string[],removed:string[]}} Index */
/** @typedef {{project?:string,kind?:string,query?:string,limit?:number,offset?:number,include_paths?:boolean}} Search */
var favoriteKinds = [
	"all",
	"image",
	"pair",
	"video",
	"audio",
	"project"
];
/** @param {unknown} key */
function valid(key) {
	if (typeof key !== "string") return false;
	const parts = key.split("/");
	return parts.length <= 2 && parts.every((part) => SAFE.test(part));
}
/** @param {Store} store @returns {Index} */
function readIndex(store) {
	const index = readJSON(managed(store.root, "favorites.json"), {
		revision: 0,
		keys: [],
		removed: []
	});
	if (!Number.isSafeInteger(index?.revision) || index.revision < 0 || !Array.isArray(index.keys) || !index.keys.every(valid) || !Array.isArray(index.removed) || !index.removed.every(valid)) throw new HttpError(409, "Could not read the favourites index");
	return index;
}
/** @param {Store} store */
function favoriteState(store) {
	const { revision, keys } = readIndex(store);
	return {
		revision,
		keys
	};
}
/** One operation per click. Never let a stale tab overwrite someone else's list.
* Import legacy browser selections by union. An old profile cannot undo a later explicit removal.
* @param {Store} store @param {{key:string, favorite:boolean} | {import:string[]}} change */
function updateFavorites(store, change) {
	const importing = "import" in change;
	if (importing) {
		if (!Array.isArray(change.import) || !change.import.every(valid)) throw new HttpError(400, "Expected project or project/asset identifiers");
	} else if (!valid(change.key) || typeof change.favorite !== "boolean") throw new HttpError(400, "Expected a project or project/asset key and a boolean favorite");
	return withLock(path.join(store.root, ".lock"), () => {
		const index = readIndex(store);
		const keys = new Set(index.keys);
		const removed = new Set(index.removed);
		if (importing) {
			for (const key of change.import) if (!removed.has(key)) keys.add(key);
		} else if (change.favorite) {
			const [pid, aid] = change.key.split("/");
			const project = store.require(pid);
			if (aid && !project.assets.some((a) => a.id === aid && a.versions.length)) throw new HttpError(404, "Asset not found");
			removed.delete(change.key);
			keys.add(change.key);
		} else if (keys.delete(change.key)) removed.add(change.key);
		if (index.keys.length !== keys.size || index.removed.length !== removed.size) {
			index.keys = [...keys];
			index.removed = [...removed];
			index.revision++;
			writeJSON(managed(store.root, "favorites.json"), index);
		}
		return {
			revision: index.revision,
			keys: index.keys
		};
	});
}
/** Look up only the latest active revision of explicitly starred assets. Only
* local CLI/MCP callers may opt in to resolving original paths, after paging.
* @param {Store} store @param {Search} [options] */
function listFavorites(store, options = {}) {
	const { project = "", query = "", kind = "all", offset = 0, limit = 50, include_paths = false } = options;
	if (typeof project !== "string" || typeof query !== "string" || !favoriteKinds.includes(kind) || typeof include_paths !== "boolean" || !Number.isSafeInteger(limit) || limit < 1 || limit > 200 || !Number.isSafeInteger(offset) || offset < 0) throw new HttpError(400, "Use a valid media type, a limit from 1 to 200 and a non-negative offset");
	const { revision, keys } = favoriteState(store);
	const scope = project.trim().toLowerCase();
	const byId = scope && keys.some((key) => key === scope || key.startsWith(scope + "/"));
	const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
	/** @type {Map<string,{project:Project,assets:Map<string,Asset>} | null>} */
	const cache = /* @__PURE__ */ new Map();
	const favorites = [];
	let total = 0;
	for (let i = keys.length - 1; i >= 0; i--) {
		const [pid, aid] = keys[i].split("/");
		if (byId && pid !== scope) continue;
		if (kind === "project" && aid) continue;
		if (!aid && kind !== "all" && kind !== "project") continue;
		if (!cache.has(pid)) {
			/** @type {Project | null} */
			const p = store.snapshot(pid);
			const match = p && (!scope || pid === scope || p.title.toLowerCase() === scope);
			cache.set(pid, match ? {
				project: p,
				assets: new Map(p.assets.map((a) => [a.id, a]))
			} : null);
		}
		const entry = cache.get(pid);
		if (!entry) continue;
		const p = entry.project;
		const a = aid ? entry.assets.get(aid) : void 0;
		const v = a?.versions.at(-1);
		if (aid && !v) continue;
		const type = !v ? "project" : v.pair ? "pair" : v.kind || "video";
		if (kind !== "all" && kind !== type && !(kind === "image" && type === "pair")) continue;
		if (terms.length) {
			const text = [
				pid,
				p.title,
				aid,
				a?.title,
				v?.name,
				v?.pair?.name
			].join(" ").toLowerCase();
			if (!terms.every((term) => text.includes(term))) continue;
		}
		total++;
		if (total <= offset || favorites.length >= limit) continue;
		const base = {
			project: pid,
			project_title: p.title,
			kind: type
		};
		const url = "/p/" + pid;
		if (!v || !a) {
			favorites.push({
				...base,
				title: p.title,
				url
			});
			continue;
		}
		/** @type {{file?:string,reference_file?:string,unavailable?:boolean}} */
		let paths = {};
		if (include_paths) try {
			paths = store.checkSource(pid, aid, v);
		} catch {
			paths = { unavailable: true };
		}
		favorites.push({
			...base,
			asset: aid,
			title: a.title,
			version: v.n,
			name: v.name,
			status: v.status,
			url: url + "/a/" + aid + "?v=" + v.n,
			...paths
		});
	}
	return {
		total,
		offset,
		next_offset: total > offset + favorites.length ? offset + favorites.length : null,
		favorites,
		...revision ? {} : { hint: "No synced stars yet. Open this library once in the owner browser where images were starred." }
	};
}
// src/lib/server/app.ts
var g = globalThis;
var store = g.__rrStore ??= new Store(defaultRoot());
var bus = g.__rrBus ??= watch(store);
function trackLibrary() {
	const latest = {
		token: newId(),
		project: "",
		favorites: 0
	};
	const refreshStars = () => {
		try {
			const { revision } = favoriteState(store);
			if (revision === latest.favorites) return;
			latest.favorites = revision;
			bus.emit("favorites", revision);
		} catch (error) {
			console.error("Review Room could not read favourites", error);
		}
	};
	if (!building) {
		watchFile(path.join(store.root, "favorites.json"), {
			interval: 750,
			persistent: false
		}, refreshStars);
		refreshStars();
	}
	bus.on("change", (project) => {
		latest.token = newId();
		latest.project = project;
	});
	return latest;
}
var libraryChange = g.__rrChange ??= trackLibrary();
var sessions = g.__rrActive ??= /* @__PURE__ */ new Map();
var active = () => [...sessions.keys()];
async function startLibrary() {
	if (building || g.__rrStarted) return;
	g.__rrStarted = true;
	await job({ type: "recover" });
	const run = async () => {
		try {
			const policy = settings(store.root);
			if (policy.cleanup || policy.purge) await job({
				type: "cleanup",
				active: active()
			});
		} catch (error) {
			console.error("Review Room cleanup failed", error);
		}
	};
	await run();
	setInterval(run, 864e5).unref();
}
var SHARE = process.env.REVIEWROOM_SHARE === "1";
/** Wraps an endpoint so HttpError becomes a JSON error response. */
function route(fn) {
	return async (e) => {
		try {
			return await fn(e);
		} catch (err) {
			if (err instanceof HttpError) return json({ error: err.message }, { status: err.code });
			if (err instanceof RangeError || err instanceof SyntaxError) return json({ error: "Invalid request data" }, { status: 400 });
			throw err;
		}
	};
}
/** Writes must come from this app's own pages with a content type a cross-site form can't send. */
function guardWrite(e, kinds = ["application/json"]) {
	const origin = e.request.headers.get("origin");
	if (origin) {
		let host = "";
		try {
			host = new URL(origin).host;
		} catch {}
		if (host !== e.request.headers.get("host")) throw new HttpError(403, "cross-site request refused");
	}
	const ct = (e.request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
	if (!kinds.some((k) => ct === k || k.endsWith("/") && ct.startsWith(k))) throw new HttpError(415, `Content-Type must be ${kinds.join(" or ")}`);
}
function needOwner(e) {
	if (e.locals.role !== "owner") throw new HttpError(403, "only the owner can do this");
}
async function body(e) {
	let d;
	try {
		d = await e.request.json();
	} catch {
		d = null;
	}
	if (!d || typeof d !== "object" || Array.isArray(d)) throw new HttpError(400, "body must be a JSON object");
	return d;
}
export { validate as A, MIME as C, sourceOf as D, locate as E, SAFE as M, newId as N, release as O, holdReview as S, ff as T, STATUSES as _, guardWrite as a, protect as b, route as c, store as d, favoriteState as f, representation as g, job as h, bus as i, HttpError as j, settings as k, sessions as l, updateFavorites as m, active as n, libraryChange as o, listFavorites as p, body as r, needOwner as s, SHARE as t, startLibrary as u, Store as v, detect as w, saveSettings as x, VERSION as y };

