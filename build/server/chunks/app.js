import { r as json } from "./exports.js";
import fs, { watchFile } from "node:fs";
import path from "node:path";
import { n as cleanChanges, r as coverVersion } from "./history.js";
import crypto, { createHash } from "node:crypto";
import { Worker, threadId } from "node:worker_threads";
import os, { freemem } from "node:os";
import { execFile, spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { a as TOOLS, l as markStyle, o as bounds, r as localPaths, s as drawShapes, u as paintPin } from "./local-paths.js";
import { EventEmitter } from "node:events";
import { promisify } from "node:util";
import { pipeline } from "node:stream/promises";
import { gunzipSync } from "node:zlib";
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
		for (let delay = 8;; delay *= 2) try {
			fs.renameSync(tmp, file);
			break;
		} catch (error) {
			const code = error.code || "";
			if (process.platform !== "win32" || delay > 128 || ![
				"EPERM",
				"EACCES",
				"EBUSY"
			].includes(code)) throw error;
			Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
		}
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}
/** @param {string} file @param {(n:number)=>void} [progress] */
function digest(file, progress) {
	const hash = crypto.createHash("sha256"), chunk = Buffer.allocUnsafe(1048576);
	const fd = fs.openSync(file, "r");
	try {
		for (;;) {
			const n = fs.readSync(fd, chunk, 0, chunk.length, null);
			if (!n) break;
			hash.update(chunk.subarray(0, n));
			progress?.(n);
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
/** A stable, private sidecar records where a linked review lives. Registration is local to
* the host, through its picker, CLI or MCP. Never serialise it into project.json or a response.
* @param {string} root @param {string} source @param {(n:number)=>void} [progress] */
function fingerprint(root, source, progress) {
	const file = fs.realpathSync(source);
	const rel = path.relative(fs.realpathSync(root), file);
	if (!rel || !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel)) throw new HttpError(400, "Linked sources must be outside the Review Room data folder");
	return inspectFile(file, progress);
}
/** @param {string} file @param {(n:number)=>void} [progress] */
function inspectFile(file, progress) {
	const stat = fs.lstatSync(file);
	if (!stat.isFile()) throw new HttpError(400, "Choose a regular media file");
	const record = {
		file,
		size: stat.size,
		mtime: stat.mtimeMs,
		ctime: stat.ctimeMs,
		ino: stat.ino,
		dev: stat.dev,
		hash: digest(file, progress)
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
	cacheGB: 10,
	cacheEnabled: true,
	playback: "auto",
	freeGB: 0,
	warning: 80,
	mode: "link",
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
	if (!cfg.inactive) cfg.cleanup = false;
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
	s.cacheGB = s.cacheGB > 0 ? Math.min(10, s.cacheGB) : 10;
	if ("playback" in next) {
		if (next.playback !== "auto" && next.playback !== "original") throw new HttpError(400, "Unknown playback mode");
		s.playback = next.playback;
	}
	for (const key of [
		"cacheEnabled",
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
var CACHE_FILE = /^[a-f0-9]{64}\.(?:tile|poster|peaks|segment)$/;
var PART = /^([a-f0-9]{64}\.(?:tile|poster|peaks|segment))\.(\d+)\.(\d+)\.([a-f0-9]{10})\.(\d+)\.part$/;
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
	/** @type {string[]} Legacy temporary previews are charged but never evicted. */
	const retainedCache = [];
	/** @type {Map<string,number>} */
	const jobs = /* @__PURE__ */ new Map();
	let cachePending = 0;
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
		if (top === "projects" && media === "media" && /^(?:v\d+\.(?:jpg|proxy\.mp4|peaks\.json)|poster\.jpg|(?:render|reference)\.\d+\.\d+\.png)\.[a-f0-9]+\.tmp$/.test(name)) retainedCache.push(file);
		const managedCache = top === ".rr-cache" && depth === 2 && (CACHE_FILE.test(name) || PART.test(name));
		const partial = managedCache && PART.exec(name);
		if (partial && alive(Number(partial[2]))) cachePending += Math.max(0, Number(partial[3]) - stat.size);
		const cached = managedCache || !!kind && top === "projects" && media === "media" && (depth === 6 && (kind === "pair" || kind === "image") && leaf.endsWith("." + kind) && (TILE_FILE.test(nested) || nested === "poster.jpg") || depth === 5 && (kind === "video" || kind === "audio") && (EXTRA_FILE.test(leaf) || POSTER.test(leaf)));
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
		"tmp",
		".rr-cache"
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
		cachePending,
		active,
		sizes,
		reclaim,
		bundles: [...bundles.values()],
		cache,
		retainedCache,
		evictable,
		cacheUsed
	};
}
/** @param {ReturnType<typeof scan>} report @param {typeof defaults} policy @param {number} extra */
function capacity(report, policy, extra) {
	const required = extra + report.reserved + report.cachePending;
	const limit = policy.limitGB ? Math.floor(policy.limitGB * GB) - report.used : 1e400;
	return Math.floor(Math.min(limit, report.free - policy.freeGB * GB) - required);
}
/** Caller holds the library lock. Throws before any original media is committed.
* @param {string} root @param {number} extra */
function ensureCapacity(root, extra) {
	const cfg = settings(root);
	if (!Number.isSafeInteger(extra) || extra < 0) throw new HttpError(400, "Invalid reservation size");
	if (!cfg.limitGB && !entries(managed(root, ".rr-cache")).some((d) => PART.test(d.name))) {
		let pending = 0;
		for (const d of entries(managed(root, ".jobs"))) {
			if (!d.isDirectory() || !/^[0-9a-f]{20}$/.test(d.name)) continue;
			pending += readJSON(managed(root, ".jobs", d.name, "reserve.json"))?.total || 0;
		}
		if (disk(root) > extra + pending + cfg.freeGB * 1e9 + 16777216) return true;
	}
	const left = capacity(scan(root), cfg, extra);
	if (left < 0) throw new HttpError(507, `Need ${Math.ceil(-left / 1e6)} MB more space. Link the source, empty Trash or adjust the storage limit.`);
	return true;
}
/** @param {string} root @param {string} project @param {number} size @param {string} [exclusive] */
function reserve(root, project, size, exclusive) {
	return withLock(path.join(root, ".lock"), () => {
		if (exclusive) {
			reapJobs(root);
			for (const entry of entries(managed(root, ".jobs"))) {
				if (!entry.isDirectory() || !/^[0-9a-f]{20}$/.test(entry.name)) continue;
				if (readJSON(managed(root, ".jobs", entry.name, "reserve.json"))?.exclusive === exclusive) throw new HttpError(409, "A transcript is already in progress for this version.");
			}
		}
		const id = newId() + newId(), dir = managed(root, ".jobs", id);
		const total = size + 1024;
		ensureCapacity(root, total);
		fs.mkdirSync(dir, { recursive: true });
		try {
			writeJSON(path.join(dir, "reserve.json"), {
				project,
				process: process.pid,
				total,
				exclusive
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
/** Remove abandoned staging files after a crash without touching active workers.
* @param {string} root */
function reapJobs(root) {
	for (const d of entries(path.join(root, ".jobs"))) {
		if (!d.isDirectory() || !/^[0-9a-f]{20}$/.test(d.name)) continue;
		const dir = managed(root, ".jobs", d.name);
		const job = readJSON(path.join(dir, "reserve.json"));
		if (job && !alive(job.process)) release(root, dir);
	}
}
// src/lib/server/cache.js
/** @param {unknown} value */
var keyOfCache = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
/** @param {string} input */
function identity(input) {
	const s = fs.statSync(input, { bigint: true });
	if (!s.isFile()) throw new HttpError(404, "Original unavailable");
	return [
		s.dev,
		s.ino,
		s.size,
		s.mtimeNs
	].map(String);
}
/** @param {string} root @param {string} name */
function cachePath(root, name) {
	if (!CACHE_FILE.test(name) && !PART.test(name)) throw new Error("Invalid cache key");
	return managed(root, ".rr-cache", name);
}
/** @param {string} root */
function device(root) {
	const stat = fs.statSync(root, { bigint: true });
	const block = fs.statfsSync(root).bsize;
	if (!stat.dev || !Number.isSafeInteger(block) || block < 512) throw new Error("Unknown allocation unit");
	const base = process.env.REVIEWROOM_CACHE_INDEX || path.join(process.env.LOCALAPPDATA || process.env.XDG_STATE_HOME || path.join(os.homedir(), ".local", "state"), "ReviewRoom", "drives");
	const index = path.join(base, String(stat.dev));
	fs.mkdirSync(index, {
		recursive: true,
		mode: 448
	});
	return {
		index,
		block,
		dev: stat.dev
	};
}
/** @template T @param {string} root @param {(d:ReturnType<typeof device>)=>T} fn */
function locked(root, fn) {
	const d = device(root);
	return withLock(managed(d.index, "drive.lock"), () => withLock(managed(root, ".lock"), () => fn(d)));
}
/** @param {number} bytes @param {number} block */
var rounded = (bytes, block) => Math.ceil(bytes / block) * block;
/** @param {string} root @param {ReturnType<typeof device>} d */
function reconcile(root, d) {
	const local = fs.realpathSync(root);
	const roots = /* @__PURE__ */ new Set([local]);
	const record = managed(d.index, keyOfCache(local) + ".root");
	const blocked = record + ".blocked";
	let unknown = false;
	const seen = /* @__PURE__ */ new Set();
	let used = 0, reserved = 0, proxies = 0, encoder = false, pendingDisk = 0;
	let limit = 10 * GB, headroom = 2 * GB;
	const policy = settings(root);
	const round = (n) => rounded(n, d.block);
	/** @type {{file:string,stamp:number,size:number,logical:number,orphan:boolean,ino:bigint}[]} */
	const candidates = [];
	for (const entry of entries(d.index)) {
		if (/^[a-f0-9]{64}\.root\.blocked$/.test(entry.name) && entry.name !== path.basename(blocked)) unknown = true;
		if (!/^[a-f0-9]{64}\.root$/.test(entry.name)) continue;
		const file = managed(d.index, entry.name);
		const dir = fs.readFileSync(file, "utf8");
		if (!path.isAbsolute(dir) || keyOfCache(dir) + ".root" !== entry.name) throw new Error("Unknown cache participant");
		const stat = fs.lstatSync(dir, {
			bigint: true,
			throwIfNoEntry: false
		});
		if (stat && (stat.isSymbolicLink() || !stat.isDirectory() || stat.dev !== d.dev || fs.realpathSync(dir) !== dir)) throw new Error("Cache volume changed");
		if (stat) roots.add(dir);
		if (fs.statSync(file, { bigint: true }).dev === d.dev) used += round(Buffer.byteLength(dir));
	}
	const info = scan(local);
	for (const dir of roots) {
		const inspect = () => {
			const cfg = dir === local ? policy : settings(dir);
			limit = Math.min(limit, Math.floor(cfg.cacheGB * GB));
			headroom = Math.max(headroom, cfg.freeGB * GB);
			const report = dir === local ? info : scan(dir);
			pendingDisk += report.reserved;
			/** @param {string} file @param {boolean} trash */
			function charge(file, trash) {
				const st = fs.lstatSync(file, { bigint: true });
				if (!st.isFile() || st.dev !== d.dev || !st.ino) throw new Error("Cannot identify cache allocation");
				const name = path.basename(file);
				const part = PART.exec(name);
				const orphan = !!part && !alive(Number(part[2]));
				const size = Math.max(round(Number(st.size)), Number(st.blocks) * 512);
				if (!Number.isSafeInteger(size)) throw new Error("Unknown file allocation");
				if (part && !orphan) {
					const ceiling = Number(part[3]);
					if (!Number.isSafeInteger(ceiling)) throw new Error("Invalid reservation");
					reserved += Math.max(0, ceiling - size);
					if (part[1].endsWith(".segment")) encoder = true;
				}
				if (seen.has(st.ino)) return;
				seen.add(st.ino);
				used += size;
				if (name.includes(".segment") || name.endsWith(".proxy.mp4")) proxies += size;
				if (dir === local && !trash && st.nlink === 1n && (!part || orphan)) candidates.push({
					file,
					stamp: Number(st.mtimeMs),
					size,
					logical: Number(st.size),
					orphan,
					ino: st.ino
				});
			}
			for (const file of report.retainedCache) charge(file, true);
			for (const entry of report.cache) charge(entry.file, false);
			for (const area of [
				"trash",
				".jobs",
				"tmp"
			]) walk(managed(dir, area), (file) => {
				if (/(?:^|[\\/])(?:v\d+\.(?:proxy\.mp4|jpg|peaks\.json)|poster\.jpg|(?:render|reference)\.\d+\.\d+\.png)(?:\.[a-f0-9]+\.tmp)?$/.test(file)) charge(file, true);
			});
		};
		if (dir === local) inspect();
		else withLock(managed(dir, ".lock"), inspect);
	}
	if (!fs.existsSync(record)) {
		const cost = round(Buffer.byteLength(local));
		if (used + reserved + cost <= limit && info.free >= headroom + reserved + pendingDisk + cost) {
			fs.writeFileSync(record, local, {
				flag: "wx",
				mode: 384
			});
			if (fs.statSync(record, { bigint: true }).dev === d.dev) used += cost;
		}
	}
	if (!fs.existsSync(record)) {
		if (!fs.existsSync(blocked)) fs.closeSync(fs.openSync(blocked, "wx"));
	} else if (fs.existsSync(blocked)) fs.unlinkSync(blocked);
	const free = info.free - pendingDisk - reserved - headroom;
	const quota = policy.limitGB ? Math.floor(policy.limitGB * GB) - info.used - info.reserved - info.cachePending : 1e400;
	return {
		used,
		reserved,
		proxies,
		limit,
		encoder,
		free,
		quota,
		policy,
		candidates,
		unknown,
		registered: !unknown && fs.existsSync(record)
	};
}
/** @param {string} root @param {ReturnType<typeof device>} d @param {number} [need] @param {boolean} [all] @param {number} [shortfall] */
function clean(root, d, need = 0, all = false, shortfall = 0) {
	let state = reconcile(root, d);
	const { used, reserved, limit, free, quota, candidates } = state;
	const total = used + reserved;
	const goal = all ? 1e400 : Math.max(shortfall, total >= limit * .9 ? total - limit * .8 : 0, total + need - limit, need ? need - free : 0, need ? need - quota : 0);
	let freed = 0, changed = false;
	for (const c of candidates.sort((a, b) => Number(b.orphan) - Number(a.orphan) || a.stamp - b.stamp)) {
		if (!c.orphan && freed >= goal) break;
		const f = managed(root, ...path.relative(root, c.file).split(path.sep));
		const st = fs.lstatSync(f, {
			bigint: true,
			throwIfNoEntry: false
		});
		if (!st?.isFile() || st.nlink !== 1n || st.ino !== c.ino || Number(st.mtimeMs) !== c.stamp) continue;
		try {
			fs.unlinkSync(f);
			freed += c.size;
			changed = true;
		} catch {}
	}
	if (changed) state = reconcile(root, d);
	return {
		state,
		freed: Math.max(0, used - state.used)
	};
}
/** Read an entire bounded object under the eviction lock. The HTTP response then owns a memory copy.
* @param {string} root @param {string} file */
function readCache(root, file) {
	try {
		return locked(root, () => {
			const safe = managed(root, ...path.relative(root, file).split(path.sep));
			const st = fs.lstatSync(safe, { throwIfNoEntry: false });
			if (!st?.isFile() || st.size > 33554432) return;
			const data = fs.readFileSync(safe);
			if (st.nlink === 1) try {
				fs.utimesSync(safe, /* @__PURE__ */ new Date(), /* @__PURE__ */ new Date());
			} catch {}
			return data;
		});
	} catch {
		return;
	}
}
/** @param {string} root @param {string} file @param {number} max */
function reserveCache(root, file, max) {
	const name = path.basename(file);
	if (file !== cachePath(root, name) || !CACHE_FILE.test(name) || !Number.isSafeInteger(max) || max <= 0) throw new HttpError(400, "Invalid cache reservation");
	return locked(root, (d) => {
		const proxy = name.endsWith(".segment");
		const cfg = settings(root);
		if (!cfg.cacheEnabled || proxy && cfg.playback === "original") throw new HttpError(403, "Original only");
		const ceiling = rounded(max, d.block) + 2 * d.block;
		if (ceiling > cfg.cacheGB * 1e9) throw new HttpError(507, "Cache full");
		const { state: s } = clean(root, d, ceiling);
		if (proxy && s.encoder) throw new HttpError(409, "Encoder busy");
		if (!s.registered || s.used + s.reserved + ceiling > s.limit || Math.min(s.free, s.quota) < ceiling) throw new HttpError(507, "Cache full");
		const dir = managed(root, ".rr-cache");
		fs.mkdirSync(dir, { recursive: true });
		if (fs.statSync(dir, { bigint: true }).dev !== d.dev) throw new HttpError(507, "Cache volume changed");
		const tmp = cachePath(root, name + "." + process.pid + "." + ceiling + "." + newId() + "." + threadId + ".part");
		const fd = fs.openSync(tmp, "wx", 384);
		let bytes = 0, closed = false;
		const close = () => {
			if (!closed) {
				fs.closeSync(fd);
				closed = true;
			}
		};
		return {
			/** @param {Uint8Array} chunk */
			write(chunk) {
				if (closed || bytes + chunk.byteLength > max) throw new HttpError(507, "Cache full");
				let n = 0;
				while (n < chunk.length) {
					const written = fs.writeSync(fd, chunk, n, chunk.length - n);
					if (!written) throw new HttpError(507, "Cache full");
					n += written;
					bytes += written;
				}
			},
			/** @param {()=>boolean} valid */
			finish(valid) {
				close();
				return locked(root, (d) => {
					const s = reconcile(root, d);
					if (!s.registered || !bytes || !valid() || !s.policy.cacheEnabled || proxy && s.policy.playback !== "auto" || s.used + s.reserved > s.limit || Math.min(s.free, s.quota) < 0) throw new HttpError(507, "Cache unavailable");
					if (fs.existsSync(file)) fs.unlinkSync(tmp);
					else fs.renameSync(tmp, file);
					if (!proxy && s.used + s.reserved >= s.limit * .9) try {
						clean(root, d);
					} catch {}
				});
			},
			cancel() {
				close();
				locked(root, () => {
					if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
				});
			}
		};
	});
}
/** Worker exit is stronger evidence than the owning process still being alive.
* @param {string} root @param {number} id */
function releaseWorkerCache(root, id) {
	locked(root, () => {
		for (const entry of entries(managed(root, ".rr-cache"))) {
			const m = PART.exec(entry.name);
			if (m && Number(m[2]) === process.pid && Number(m[5]) === id && entry.isFile()) fs.unlinkSync(cachePath(root, entry.name));
		}
	});
}
/** Retry an over-budget import only after releasing its library lock.
* @param {string} root @param {string} project @param {number} size */
function reserveImport(root, project, size) {
	try {
		return reserve(root, project, size);
	} catch (error) {
		if (!(error instanceof HttpError) || error.code !== 507) throw error;
		locked(root, (d) => {
			const shortfall = -capacity(scan(root), settings(root), size + 1024);
			if (shortfall > 0) clean(root, d, 0, false, shortfall);
		});
		return reserve(root, project, size);
	}
}
// src/lib/server/media.js
/** @typedef {import('./core.js').Store} Store */
/** @typedef {import('../types.js').Version} Version */
/** @typedef {import('../types.js').Kind} Kind */
/** @typedef {{folder?:string,asset?:string|null,title?:string|null,mode?:'copy'|'link',stage?:string,areas?:unknown,left?:string,right?:string,summary?:string,changes?:unknown,addresses?:string[],reference?:string,referenceFor?:string,progress?:(n:number)=>void}} ImportOptions */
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
	if (!audioOnly && /\.png$/i.test(file)) {
		const header = Buffer.alloc(24);
		const fd = fs.openSync(file, "r");
		try {
			if (fs.readSync(fd, header, 0, 24, 0) === 24 && header.toString("hex", 0, 16) === "89504e470d0a1a0a0000000d49484452") return {
				w: header.readUInt32BE(16),
				h: header.readUInt32BE(20),
				codec: "png"
			};
		} finally {
			fs.closeSync(fd);
		}
	}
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
/** @type {{key:string, levels:(import('@napi-rs/canvas').Image|import('@napi-rs/canvas').Canvas)[]}|undefined} */
var decoded;
/** @type {NodeJS.Timeout | undefined} */
var expire;
/** @param {string} source @param {number} w @param {number} h @param {number} level */
function mip(source, w, h, level) {
	const stat = fs.statSync(source);
	const key = JSON.stringify([
		source,
		stat.dev,
		stat.ino,
		stat.size,
		stat.mtimeMs,
		stat.ctimeMs,
		w,
		h
	]);
	const { Image, createCanvas } = canvas();
	if (decoded?.key !== key) {
		decoded = void 0;
		if (w * h > 1e8 && freemem() < w * h * 7 + stat.size + 512 * 1024 ** 2) throw new HttpError(503, "Free some memory before opening this large image.");
		const image = new Image();
		image.src = fs.readFileSync(source);
		if (image.width !== w || image.height !== h) throw new HttpError(422, "Image dimensions changed");
		decoded = {
			key,
			levels: [image]
		};
	}
	clearTimeout(expire);
	expire = setTimeout(() => {
		decoded = void 0;
	}, 3e4).unref();
	const levels = decoded.levels;
	while (levels.length <= level) {
		const previous = levels[levels.length - 1];
		const next = createCanvas(Math.ceil(previous.width / 2), Math.ceil(previous.height / 2));
		const ctx = next.getContext("2d", { colorSpace: "srgb" });
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(previous, 0, 0, next.width, next.height);
		levels.push(next);
	}
	return levels[level];
}
/** @param {string} source @param {number} w @param {number} h @param {number} level @param {number} index */
function tile(source, w, h, level, index) {
	const width = Math.ceil(w / 2 ** level), height = Math.ceil(h / 2 ** level);
	const cols = Math.ceil(width / TILE), rows = Math.ceil(height / TILE);
	if (!Number.isSafeInteger(index) || index < 0 || index >= cols * rows) throw new HttpError(404, "Tile outside the image");
	if (w * h >= 25e5 && /\.(png|jpe?g|webp)$/i.test(source)) {
		const image = mip(source, w, h, level);
		const x = index % cols * TILE, y = Math.floor(index / cols) * TILE;
		const tw = Math.min(TILE, width - x), th = Math.min(TILE, height - y);
		const out = canvas().createCanvas(cols * rows === 1 ? width : TILE, cols * rows === 1 ? height : TILE);
		const ctx = out.getContext("2d", { colorSpace: "srgb" });
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(image, x, y, tw, th, 0, 0, tw, th);
		return out.encodeSync("png", {
			compressionLevel: 1,
			filters: 16
		});
	}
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
	if (opt.stage && opt.mode === "link") throw new HttpError(400, "Open the original on the host to link it.");
	const mode = opt.stage ? "copy" : opt.mode ?? (project.mode || settings(store.root).mode);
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
	const stage = opt.stage || reserveImport(store.root, pid, Math.max(0, added - saving));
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
				links[side] = fingerprint(store.root, input, opt.progress);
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
			].includes(info.codec || "") || !w || !h || w > 32768 || h > 32768 || w * h > 5e8) throw new HttpError(422, "Invalid or unsupported image. Check the dimensions and FFmpeg installation.");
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
			if (w * h >= 25e5) {
				const crop = areas[0] || {
					x: 0,
					y: 0,
					width: w,
					height: h
				};
				const small = mip(main, w, h, areas.length ? 0 : levels);
				const card = canvas().createCanvas(640, 360);
				const ctx = card.getContext("2d");
				ctx.fillStyle = "#e6e5e3";
				ctx.fillRect(0, 0, 640, 360);
				const scale = Math.min(624 / crop.width, 344 / crop.height);
				const cw = crop.width * scale, ch = crop.height * scale;
				ctx.drawImage(small, crop.x, crop.y, crop.width * small.width / w, crop.height * small.height / h, (640 - cw) / 2, (360 - ch) / 2, cw, ch);
				previews.set("poster.jpg", card.encodeSync("jpeg", 92));
			} else previews.set("poster.jpg", poster(main, areas, -1));
			for (const [side, file] of [["render", main], ["reference", ref]]) {
				if (!file || !side) continue;
				/** @param {number} level @param {number} index */
				const addTile = (level, index) => {
					const leaf = side + "." + level + "." + index + ".png";
					previews.set(leaf, tile(file, w, h, level, index));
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
			const result = store.edit(pid, (p) => {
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
					if (opt.folder) {
						if (!p.folders?.some((f) => f.id === opt.folder)) throw new HttpError(409, "Destination folder no longer exists");
						a.folder = opt.folder;
					}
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
				const bytesNeeded = Buffer.byteLength(JSON.stringify(p, null, 1)) + Buffer.byteLength(JSON.stringify(links)) + 1024;
				ensureCapacity(store.root, bytesNeeded);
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
				if (previews.has("poster.jpg")) v.poster = prefix + (isImage ? ".poster.jpg" : ".jpg");
				if (isImage) commit(content, ref ? ".pair" : ".image");
				else if (!linked) commit(main, ext);
				return {
					asset: a.id,
					v: n,
					...attachment && { attachment }
				};
			});
			for (const [leaf, data] of previews) {
				const name = "v" + result.v + (leaf === "poster.jpg" && !isImage ? ".jpg" : "." + leaf);
				try {
					persistPreview(store, pid, result.asset, name, data);
				} catch {}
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
function locate$1(store, pid, aid, name, project) {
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
	else if (name === v.poster) {
		file = managed(folder(store, pid, aid, v), still ? sub : name);
		generate = "poster";
	} else if (piece && (piece[1] === "render" || v.pair) && still && +piece[2] <= still.levels) {
		file = managed(folder(store, pid, aid, v), sub);
		generate = "tile";
	} else if (name === v.peaks || !still && sub === "peaks.json" && v.channels !== 0) {
		file = managed(folder(store, pid, aid, v), name);
		generate = "peaks";
	} else throw new HttpError(404, "Unknown media file");
	if (generate && !fs.existsSync(file)) {
		const key = generate === "tile" ? [identity(input), piece?.slice(2)] : [
			identity(input),
			pid,
			aid,
			name,
			v.created,
			v.image?.areas || v.pair?.areas
		];
		file = cachePath(store.root, keyOfCache(key) + "." + generate);
	}
	return {
		v,
		input,
		file,
		generate,
		piece
	};
}
/**
* @param {Store} store @param {string} pid @param {string} aid @param {string} name
* @param {Buffer} data @param {string} [expected]
*/
function persistPreview(store, pid, aid, name, data, expected) {
	const { file } = locate$1(store, pid, aid, name);
	if (expected && file !== expected) throw new HttpError(409, "Source changed");
	if (fs.existsSync(file)) return true;
	let writer;
	try {
		writer = reserveCache(store.root, file, data.length);
		writer.write(data);
		writer.finish(() => locate$1(store, pid, aid, name).file === file);
		return true;
	} catch {
		writer?.cancel();
		return false;
	}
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
		ctx.save();
		ctx.translate(reference ? W : 0, 0);
		ctx.beginPath();
		ctx.rect(0, 0, W, H);
		ctx.clip();
		if ((v.image || v.pair) && w * h >= 25e5) {
			const image = mip(source, w, h, Math.max(0, Math.floor(Math.log2(1 / scale))));
			const sx = image.width / w, sy = image.height / h;
			ctx.drawImage(image, x * sx, y * sy, width * sx, height * sy, 0, 0, W, H);
		} else {
			const image = new Image();
			const when = v.dur ? Math.min(c.t, Math.max(0, v.dur - 1 / (v.fps || 30))) : 0;
			image.src = picture(source, `format=rgba,crop=${width}:${height}:${x}:${y},scale=${W}:${H}:flags=lanczos`, when);
			ctx.drawImage(image, 0, 0, W, H);
		}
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
var PROJECTS_ONLY = "Only whole projects can be removed. Original files stay on disk.";
/** Reject stale clients and partial selections before any files move.
* @param {Target & {rev?: number}} target */
function requireProject(target) {
	if (!target || typeof target !== "object" || Array.isArray(target) || Object.keys(target).some((key) => key !== "pid" && key !== "rev") || target.aid !== void 0 || target.v !== void 0) throw new HttpError(403, PROJECTS_ONLY);
	guard(target);
	if (target.rev !== void 0 && (!Number.isSafeInteger(target.rev) || target.rev < 0)) throw new HttpError(400, "Invalid project revision");
}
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
			const skip = v.recoveryCopy ? "Recovery copy pending" : protectedBy ? "Protected " + protectedBy : referenced.has(aid + "/" + v.n) ? "Attached reference" : v.status === "approved" ? "Approved" : open ? "Open notes" : busy.has(pid) ? "Active review or import" : !Number.isFinite(last) ? "Unknown activity" : "";
			const due = null;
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
				rev: p.rev || 0,
				canTrashVersion: v.status === "rejected" && a.versions.length > 1 && !protectedBy && !v.recoveryCopy && !referenced.has(aid + "/" + v.n),
				kind: v.pair ? "pair" : v.kind || "video",
				linked: !!v.linked,
				recoveryCopy: !!v.recoveryCopy,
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
				eligible: false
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
function files$1(v) {
	const names = v.linked && !v.recoveryCopy && !v.pair && v.kind !== "image" ? [] : [v.pair ? `v${v.n}.pair` : v.kind === "image" ? `v${v.n}.image` : v.file];
	if (v.poster && !v.pair && v.kind !== "image") names.push(v.poster);
	names.push(`v${v.n}.link.json`);
	names.push(`v${v.n}.peaks.json`, `v${v.n}.proxy.mp4`, `v${v.n}.transcript.json`);
	return names;
}
/** @param {Store} store @param {any} m @param {boolean} restore */
function transfer(store, m, restore) {
	const dir = trashPath(store, m.id);
	for (const { aid, name } of m.files) {
		if (!SAFE.test(aid) || !/^v\d+\.(?:pair|image|link\.json|peaks\.json|transcript\.json|proxy\.mp4|mp4|mov|m4v|webm|jpg|mp3|wav|m4a)$/.test(name)) throw new HttpError(409, "Invalid file in Trash");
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
	requireProject(target);
	return transferSelection(store, target, time, automatic);
}
/** @typedef {{asset:string,version:number}} VersionItem */
/** @param {Store} store @param {string} pid */
function importing(store, pid) {
	return entries(path.join(store.root, ".jobs")).some((d) => d.isDirectory() && readJSON(path.join(store.root, ".jobs", d.name, "reserve.json"))?.project === pid);
}
/** @param {Store} store @param {string} pid @param {string} aid @param {any} version */
function manifestFiles(store, pid, aid, version) {
	const moves = [];
	for (const name of files$1(version)) {
		const file = managed(store.root, "projects", pid, "media", aid, name);
		const stat = fs.lstatSync(file, { throwIfNoEntry: false });
		if (stat && (/\.(image|pair)$/.test(name) ? !stat.isDirectory() : !stat.isFile())) throw new HttpError(409, "Unexpected media entry. Inspect this version before removing it.");
		if (stat) moves.push({
			aid,
			name
		});
	}
	return moves;
}
/** @param {Store} store @param {string} pid */
function pendingTransfer(store, pid) {
	for (const d of entries(path.join(store.root, "trash"))) {
		if (!d.isDirectory() || !ITEM.test(d.name)) continue;
		const m = readJSON(managed(trashPath(store, d.name), "removed.json"));
		if (m?.pid === pid && ["moving", "restoring"].includes(m.phase)) return "Trash recovery required for " + d.name;
	}
	return "";
}
/** One token per project commit, one independently restorable manifest per target.
* @param {Store} store @param {any} p @param {any[]} manifests */
function commitTransfers(store, p, manifests) {
	const prepared = [];
	p.lastTransfer = manifests[0].token;
	try {
		for (const m of manifests) {
			const dir = trashPath(store, m.id);
			fs.mkdirSync(dir, { recursive: true });
			writeJSON(path.join(dir, "removed.json"), m);
			prepared.push(m);
		}
		for (const m of prepared) transfer(store, m, false);
		store._save(p);
		for (const m of prepared) writeJSON(path.join(trashPath(store, m.id), "removed.json"), {
			...m,
			phase: "stored"
		});
	} catch (error) {
		const pending = [];
		for (const m of prepared) try {
			recover(store, m);
		} catch {
			pending.push(m.id);
		}
		const committed = readJSON(managed(store.root, "projects", p.id, "project.json"))?.lastTransfer === p.lastTransfer;
		if (pending.length) throw new HttpError(500, (committed ? "Removal committed" : "Removal not committed") + ". Trash recovery required for " + pending.join(", ") + ". Run library recovery before retrying.");
		if (!committed) throw error;
	}
}
/** @param {any} p @param {any} a */
function reserveNumbers(p, a) {
	a.highest = Math.max(a.highest || 0, p.versionNumbers?.[a.id] || 0, ...a.versions.map((x) => x.n));
	(p.versionNumbers ||= {})[a.id] = a.highest;
}
/** Asset removal is only reachable through the revision-checked selection route.
* @param {Store} store @param {Target & {rev?:number}} target @param {number} time @param {{daily?:boolean,busy:Set<string>}} [automatic] */
function transferSelection(store, target, time, automatic) {
	const { pid, aid } = target;
	return withLock(path.join(store.root, ".lock"), () => {
		const p = store.require(pid);
		if (target.rev !== void 0 && (p.rev || 0) !== target.rev) throw new HttpError(409, "The project changed. Review your selection and try again.");
		const pending = pendingTransfer(store, pid);
		if (pending) throw new HttpError(409, pending);
		if (importing(store, pid)) throw new HttpError(409, "An import is in progress");
		if (automatic) {
			const policy = settings(store.root);
			if (automatic.daily && !policy.cleanup) throw new HttpError(409, "Cleanup was disabled");
			if (liveReviews(store.root).has(pid)) throw new HttpError(409, "A review just opened");
			if (!evaluate(p, policy, automatic.busy, time).eligible) throw new HttpError(409, "No longer eligible for cleanup");
		}
		const assets = [];
		/** @type {{aid:string,name:string}[]} */
		const moves = [];
		if (p.keep) throw new HttpError(409, "Remove project protection first");
		for (const a of p.assets) {
			if (aid && a.id !== aid) continue;
			const versions = a.versions;
			if (!versions.length) continue;
			if (a.keep || versions.some((x) => x.keep)) throw new HttpError(409, "Remove protection first");
			reserveNumbers(p, a);
			assets.push({
				...a,
				versions
			});
			for (const x of versions) moves.push(...manifestFiles(store, pid, a.id, x));
		}
		const id = newId() + newId();
		if (aid && !assets.length) throw new HttpError(404, "Review no longer exists");
		const matches = (c) => c.asset === aid;
		const comments = aid ? p.comments.filter(matches) : p.comments;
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
			...aid ? { selectedAsset: aid } : {},
			title: aid ? assets[0].title : p.title
		};
		p.reserved = [.../* @__PURE__ */ new Set([...p.reserved || [], ...assets.map((a) => a.id)])];
		p.assets = aid ? p.assets.filter((a) => a.id !== aid) : [];
		p.comments = aid ? p.comments.filter((c) => !matches(c)) : [];
		if (!aid) p.archived = id;
		commitTransfers(store, p, [m]);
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
var VERSION = "3.5.1";
/** @param {unknown} input */
function fileLinks(input) {
	const paths = localPaths(input === void 0 ? [] : input);
	if (!paths) throw new HttpError(400, "Use up to 20 absolute local file paths.");
	return paths;
}
/** @param {any} item */
function withoutPaths(item) {
	if (!item.localPaths) return item;
	const { localPaths: hidden, ...result } = item;
	if (!result.text && !result.draw?.length && !result.pins?.length) result.text = "Local file reference";
	return result;
}
/** Paths are private to the local owner, including historical versions of a note.
* @param {any} note */
function sharedNote(note) {
	const clean = withoutPaths(note);
	if (!note.replies?.some((r) => r.localPaths) && !note.history?.some((h) => h.localPaths)) return clean;
	return {
		...clean,
		replies: note.replies?.map(withoutPaths),
		history: note.history?.map(withoutPaths)
	};
}
/** @param {any} p */
function sharedProject(p) {
	return {
		...p,
		comments: p.comments.map(sharedNote)
	};
}
var STATUSES = [
	"needs-review",
	"in-progress",
	"changes",
	"approved",
	"rejected"
];
/** @param {string} s @param {Iterable<string>} [taken] */
function slug$1(s, taken = []) {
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
		if (SAFE.test(name) && this.snapshot(name)) return this.require(name);
		const matches = this.allIds().filter((id) => this.snapshot(id)?.title.toLowerCase() === name.toLowerCase());
		if (matches.length > 1) throw new HttpError(409, "Multiple projects match. Use the project ID.");
		return matches.length ? this.require(matches[0]) : null;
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
	/** @param {string} title @param {string} [parent] */
	create(title, parent = "") {
		title = String(title || "").trim().slice(0, 120);
		if (!title) throw new HttpError(400, "title required");
		return withLock(path.join(this.root, ".lock"), () => {
			if (typeof parent !== "string" || parent && (!SAFE.test(parent) || !this.snapshot(parent))) throw new HttpError(400, "Invalid parent project");
			const p = {
				id: slug$1(title, this.allIds()),
				...parent ? { parent } : {},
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
		return slug$1(title, [...p.reserved || [], ...p.assets.map((a) => a.id)]);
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
	/** @param {string} pid @param {string} aid @param {number|null} version @param {number} [rev] */
	setCover(pid, aid, version, rev) {
		if (version !== null && (!Number.isSafeInteger(version) || version < 1)) throw new HttpError(400, "Choose a cover version");
		return this.edit(pid, (p) => {
			if (rev !== void 0 && rev !== (p.rev || 0)) throw new HttpError(409, "Project changed. Refresh first.");
			const a = Store.asset(p, aid);
			if (version === null) delete a.cover;
			else a.cover = Store.version(a, version).n;
			return {
				project: pid,
				asset: aid,
				cover: a.cover ?? null,
				rev: (p.rev || 0) + 1
			};
		});
	}
	/** @param {string} pid @param {string} aid @param {string} status @param {any} [n] @param {string} [expected] */
	setStatus(pid, aid, status, n, expected) {
		status = !status || status === "none" ? "" : status;
		if (status && !STATUSES.includes(status)) throw new HttpError(400, `status must be one of ${STATUSES.join(", ")} or none`);
		return this.edit(pid, (p) => {
			const v = Store.version(Store.asset(p, aid), n);
			if (expected !== void 0 && (v.status || "") !== expected) throw new HttpError(409, "The review status changed. Check the current status and try again.");
			if (status === "approved" && v.status !== "approved") v.beforeApproval = v.status || "";
			else if (status !== "approved") delete v.beforeApproval;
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
	/** Change logical membership only. Never relocate a project directory or media.
	* @param {string} pid @param {any} change */
	organize(pid, change) {
		return this.edit(pid, (p) => {
			/** @type {import('../types.js').Folder[]} */
			const folders = p.folders ??= [];
			const { action, id, parent, title } = change;
			if (action === "move-project") {
				if (typeof parent !== "string" || parent && !SAFE.test(parent)) throw new HttpError(400, "Choose a project");
				const seen = /* @__PURE__ */ new Set([pid]);
				let next = parent;
				while (next) {
					if (seen.has(next)) throw new HttpError(409, "Cannot nest a project inside itself");
					seen.add(next);
					const ancestor = this.snapshot(next);
					if (!ancestor) {
						if (next === parent) throw new HttpError(404, "Project not found");
						break;
					}
					next = ancestor.parent;
				}
				if (parent) p.parent = parent;
				else delete p.parent;
				return;
			}
			const folder = folders.find((f) => f.id === id);
			if (action !== "create-folder" && action !== "move-asset" && !folder) throw new HttpError(404, "Folder not found");
			if (action === "remove-folder") {
				if (folders.some((f) => f.parent === id) || p.assets.some((a) => a.folder === id)) throw new HttpError(409, "Move the contents out first");
				p.folders = folders.filter((f) => f.id !== id);
				return;
			}
			const dest = action === "rename-folder" ? folder?.parent : parent;
			if (typeof dest !== "string" || dest && !folders.some((f) => f.id === dest)) throw new HttpError(404, "Destination folder not found");
			if (action === "move-asset") {
				const a = Store.asset(p, id);
				if (dest) a.folder = dest;
				else delete a.folder;
				return;
			}
			const name = action === "move-folder" ? folder?.title : typeof title === "string" && title.trim();
			if (!name || name.length > 120) throw new HttpError(400, "Enter a folder name (1–120 characters)");
			if (folders.some((f) => (action === "create-folder" || f !== folder) && f.parent === dest && f.title.toLowerCase() === name.toLowerCase())) throw new HttpError(409, "This folder name is already in use");
			if (action === "create-folder") {
				const created = {
					id: newId(),
					title: name,
					parent: dest
				};
				folders.push(created);
				return created;
			}
			if (folder && action === "rename-folder") folder.title = name;
			else if (folder && action === "move-folder") {
				const seen = /* @__PURE__ */ new Set([id]);
				let next = dest;
				while (next) {
					if (seen.has(next)) throw new HttpError(409, "Cannot nest a folder inside itself");
					seen.add(next);
					next = folders.find((f) => f.id === next)?.parent ?? "";
				}
				folder.parent = dest;
			} else throw new HttpError(400, "Unknown organization action");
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
			if (pts.length === 1 && (s.tool === "pen" || s.tool === "highlight")) pts.push(pts[0]);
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
		const paths = fileLinks(d.localPaths);
		if (!text && !draw.length && !pins.length && !paths.length) throw new HttpError(400, "Add a note or mark");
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
				...paths.length ? { localPaths: paths } : {},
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
		if (!canEditAny && ("localPaths" in d || "replyPaths" in d)) throw new HttpError(403, "File references are local to the owner.");
		const replyPaths = fileLinks(d.replyPaths);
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
			if ("text" in d || "pins" in d || "draw" in d || "localPaths" in d) {
				if (d.revision && d.revision !== (c.edited || c.created)) throw new HttpError(409, "This note was edited while you were working. Your draft has been kept.");
				if (!canEditAny && by !== c.author) throw new HttpError(403, "only the author can edit this comment");
				(c.history ||= []).push({
					text: c.text,
					edited: c.edited || c.created,
					...c.localPaths ? { localPaths: c.localPaths } : {},
					draw: c.draw,
					pins: c.pins
				});
				if ("text" in d) c.text = String(d.text || "").trim().slice(0, 5e3);
				if ("localPaths" in d) {
					const paths = fileLinks(d.localPaths);
					if (paths.length) c.localPaths = paths;
					else delete c.localPaths;
				}
				if ("draw" in d) c.draw = Store.cleanDraw(d.draw);
				if ("pins" in d) {
					c.pins = Store.cleanPins(d.pins);
					c.x = c.pins[0]?.x ?? null;
					c.y = c.pins[0]?.y ?? null;
				}
				if (!c.text && !c.draw.length && !c.pins?.length && !c.localPaths?.length) throw new HttpError(400, "Add a note or mark");
				if (v.kind === "audio" && (c.draw.length || c.pins?.length)) throw new HttpError(400, "Audio notes use a time or range");
				const previous = Date.parse((c.edited || c.created || "").replace(" ", "T")) || 0;
				c.edited = new Date(Math.max(Date.now(), previous + 1)).toISOString();
			}
			if (d.reply || replyPaths.length) (c.replies ||= []).push({
				id: newId(),
				author: by || "Guest",
				text: String(d.reply || "").trim().slice(0, 5e3),
				...replyPaths.length ? { localPaths: replyPaths } : {},
				created: now()
			});
			return c;
		});
	}
	/** @type {Map<string, {pid:string, note:any, index:number, created:string}>} */
	deletedNotes = /* @__PURE__ */ new Map();
	/** @param {string} pid @param {string} cid */
	deleteComment(pid, cid) {
		const entry = this.edit(pid, (p) => {
			const index = p.comments.findIndex((c) => c.id === cid);
			if (index < 0) throw new HttpError(404, "Note already removed");
			const [note] = p.comments.splice(index, 1);
			Store.version(Store.asset(p, note.asset), note.v).activity = now();
			return {
				pid,
				note,
				index,
				created: p.created
			};
		});
		const token = newId() + newId();
		this.deletedNotes.set(token, entry);
		setTimeout(() => this.deletedNotes.delete(token), 6e4).unref();
		return token;
	}
	/** @param {string} pid @param {string} cid @param {string} token */
	restoreComment(pid, cid, token) {
		const entry = this.deletedNotes.get(token);
		if (!entry || entry.pid !== pid || entry.note.id !== cid) throw new HttpError(410, "Undo is no longer available.");
		this.edit(pid, (p) => {
			if (p.created !== entry.created || p.comments.some((c) => c.id === cid)) throw new HttpError(409, "Cannot restore this note.");
			Store.version(Store.asset(p, entry.note.asset), entry.note.v).activity = now();
			p.comments.splice(entry.index, 0, entry.note);
		});
		this.deletedNotes.delete(token);
		return entry.note.asset;
	}
	/** Send only the requested asset's threads. Always include a lightweight project queue.
	* @param {any} p @param {string|null} [aid] @param {boolean} [owner] */
	view(p, aid = null, owner = false) {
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
		const comments = aid === null ? p.comments : p.comments.filter((c) => c.asset === aid);
		return {
			...p,
			assets,
			queue,
			comments: owner ? comments : comments.map(sharedNote)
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
				if (!version.linked || version.recoveryCopy) bytes += version.size || 0;
			}
		}
		const last = p.assets.at(-1), pv = last?.versions.at(-1), cover = last && coverVersion(last);
		const open = p.comments.filter((c) => c.status === "open");
		const c = open[0];
		return {
			id: p.id,
			...p.parent ? { parent: p.parent } : {},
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
			poster: cover?.poster ? `/media/${p.id}/${last.id}/${cover.poster}` : null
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
// src/lib/server/meter.js
/** @template T @param {()=>Promise<T>} read @param {number} [ttl] @param {()=>number} [clock] */
function makeMeter(read, ttl = 15e3, clock = Date.now) {
	/** @type {Promise<T>|undefined} */
	let cached;
	let expires = 0;
	const reset = () => {
		cached = void 0;
		expires = 0;
	};
	return {
		reset,
		read() {
			if (!cached || expires <= clock()) {
				expires = 1e400;
				const work = read().then((summary) => {
					if (work === cached) expires = clock() + ttl;
					return summary;
				}, (error) => {
					if (work === cached) reset();
					throw error;
				});
				cached = work;
			}
			return cached;
		}
	};
}
// src/lib/server/scribe.js
/** @param {any} payload @param {number} duration @param {boolean} speakers */
function phrases(payload, duration, speakers) {
	/** @type {{start:number,end:number,text:string,speaker?:string}[]} */
	const lines = [];
	const names = /* @__PURE__ */ new Map();
	let spacing = "";
	for (const token of Array.isArray(payload?.words) ? payload.words : []) {
		if (typeof token?.text !== "string") continue;
		if (token.type === "spacing" || !token.text.trim()) {
			spacing = " ";
			continue;
		}
		if (token.type !== "word" || !Number.isFinite(token.start) || !Number.isFinite(token.end)) continue;
		const prev = lines.at(-1);
		const start = Math.max(0, token.start, prev?.start ?? 0);
		if (start >= duration || token.end < token.start) continue;
		const end = Math.min(duration, Math.max(start + .001, token.end));
		const word = token.text.replace(/\s+/g, " ").trim();
		if (speakers && token.speaker_id && !names.has(token.speaker_id)) names.set(token.speaker_id, "Speaker " + (names.size + 1));
		const speaker = names.get(token.speaker_id);
		if (!prev || prev.speaker !== speaker || start - prev.end > .75 || end - prev.start > 6 || prev.text.length + word.length > 86 || /[.!?。！？।]["'’”)]?$/.test(prev.text)) {
			if (prev && start > prev.start) prev.end = Math.min(prev.end, start);
			lines.push({
				start,
				end,
				text: word,
				...speaker ? { speaker } : {}
			});
		} else {
			prev.text += spacing + word;
			prev.end = Math.max(prev.end, end);
		}
		spacing = "";
	}
	if (!lines.length) throw new HttpError(422, "Scribe found no timed speech in this version.");
	return lines;
}
/** @param {string} input @param {string} output @param {number} duration @param {number} limit
* @param {AbortSignal} signal @param {(percent:number)=>void} progress */
function extractAudio(input, output, duration, limit, signal, progress) {
	const codec = output.endsWith(".pcm") ? [
		"-c:a",
		"pcm_s16le",
		"-f",
		"s16le"
	] : output.endsWith(".wav") ? [
		"-c:a",
		"pcm_s16le",
		"-f",
		"wav"
	] : [
		"-c:a",
		"libmp3lame",
		"-b:a",
		"64k"
	];
	return new Promise((resolve, reject) => {
		const child = spawn("ffmpeg", [
			"-nostdin",
			"-v",
			"error",
			"-threads",
			"2",
			"-protocol_whitelist",
			"file,pipe",
			"-i",
			input,
			"-map",
			"0:a:0",
			"-vn",
			"-sn",
			"-dn",
			"-map_metadata",
			"-1",
			"-map_chapters",
			"-1",
			"-ac",
			"1",
			"-ar",
			"16000",
			...codec,
			"-fs",
			String(limit),
			"-nostats",
			"-progress",
			"pipe:1",
			output
		], {
			windowsHide: true,
			signal,
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			]
		});
		let pending = "", failed = false;
		child.stdout.setEncoding("utf8");
		child.stdout.on("data", (chunk) => {
			const rows = (pending + chunk).split("\n");
			pending = rows.pop() || "";
			for (const row of rows) {
				const time = /^out_time_us=(\d+)/.exec(row);
				if (time) progress(Math.min(99, Math.floor(Number(time[1]) / 1e4 / duration)));
			}
		});
		child.on("error", () => {
			failed = true;
		});
		child.once("close", (code) => {
			if (signal.aborted) return reject(signal.reason);
			if (failed) return reject(new HttpError(503, "Install FFmpeg to prepare audio for Scribe."));
			if (code !== 0) return reject(new HttpError(422, "No readable audio track. Check the source and FFmpeg."));
			const bytes = fs.statSync(output, { throwIfNoEntry: false })?.size;
			if (!bytes || bytes >= limit - 4096) return reject(new HttpError(422, "Audio length did not match this version. Check the source."));
			progress(100);
			resolve(void 0);
		});
	});
}
/** @param {string} filename @param {{key:string, model:string, language:string, speakers:boolean}} options
* @param {AbortSignal} signal @param {typeof fetch} request */
async function scribe(filename, options, signal, request) {
	const data = new FormData();
	data.set("model_id", options.model);
	data.set("timestamps_granularity", "word");
	data.set("diarize", String(options.speakers));
	data.set("tag_audio_events", "false");
	if (options.language) data.set("language_code", options.language);
	data.set("file", await fs.openAsBlob(filename, { type: "audio/mpeg" }), "audio.mp3");
	const response = await request("https://api.elevenlabs.io/v1/speech-to-text", {
		method: "POST",
		body: data,
		headers: { "xi-api-key": options.key },
		redirect: "error",
		signal
	});
	if (!response.ok) {
		await response.body?.cancel();
		const code = response.status;
		throw new HttpError(code, code === 401 || code === 403 ? "Check your ElevenLabs key, speech-to-text access and available credits." : code === 402 ? "Check your ElevenLabs credit balance." : code === 429 ? "ElevenLabs is busy or your limit was reached. Try again later." : code === 400 || code === 422 ? "Scribe could not process this audio. Check the language and model." : "ElevenLabs could not complete the transcript. Try again later.");
	}
	return response.json();
}
// src/lib/server/scribe-install.js
var runFile = promisify(execFile);
var slug = "sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8";
var files = [
	[
		"scribe.exe",
		2620928,
		"4a63f4af0afcae81e85909bb058c1b5446d2743de80030aa6e3b3c88381eb64f"
	],
	[
		"scribe-local.exe",
		18944,
		"acb69ec7a4917b641978ed52fb3e5fe36db90cc6341336dc90bfc24395c53849"
	],
	[
		"NOTICES.txt",
		211693,
		"129c802e84ef45c3dba833b8db1c8756fda86667f129132b5711bfff0830254c"
	],
	[
		"onnxruntime_providers_shared.dll",
		104960,
		"551d0e1fe4c227d8542314ba718d52f4379e0c7bfe729a37c59833a884e27b4d"
	],
	[
		"onnxruntime.dll",
		17799168,
		"7f66f939a881baf4f46a2216496798edf4a1429878b646d12674aa62f27d8a25"
	],
	[
		"sherpa-onnx-c-api.dll",
		5864960,
		"a04ecaa783110bb823e712e0b15f9c38382d793e40410ba9350929b6716c07ec"
	],
	[
		"decoder.int8.onnx",
		74437848,
		"e41a2ab9c0c2fe81a1e8ade5a45fb02a74bc4db7d1f91b89a54a25e2cf79cba2"
	],
	[
		"encoder.int8.onnx",
		0x7e883f3,
		"7a75b4e2a5857a6dcc0819503bbe3fad66943db4a3ccf21d3f27c633667d303f"
	],
	[
		"tokens.txt",
		53555,
		"2dae6fc7815f9640645e0c765522b278ee0cef49b482d91f6913e334628d3e77"
	]
].map(([name, size, hash]) => ({
	name: String(name),
	size: Number(size),
	hash: String(hash)
}));
var packages = [
	{
		url: "https://raw.githubusercontent.com/push-on/review-room/5ed645ed642fee078967fae6c6fba20789469d3f/scripts/scribe/windows-x64.gz",
		hash: "96941fc3fd6b515ebd9162d86d1a9d5d0b040838c1cbbd1a376d08c02697bd7d",
		size: 1707351,
		names: files.slice(0, 3),
		folder: ""
	},
	{
		url: "https://registry.npmjs.org/sherpa-onnx-win-x64/-/sherpa-onnx-win-x64-2.0.4.tgz",
		hash: "c06fd841b2b3c62b2c4f31b47a5262c4924d30872c2f4b6ba415f8cc40e44cee",
		size: 9321134,
		names: files.slice(3, 6),
		folder: "package"
	},
	{
		url: "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/" + slug + ".tar.bz2",
		hash: "7a38ed8b13f014ad632b09ff8d22e0c6f1359dd046af9235d281dfae841b9ab9",
		size: 0x92928a8,
		names: files.slice(6),
		folder: slug
	}
];
var downloadBytes = packages.reduce((n, p) => n + p.size, 0);
var installedBytes = files.reduce((n, p) => n + p.size, 0);
var edition = "2.2.1-canary-1";
var badDownload = () => new HttpError(502, "The Scribe download failed verification. No files were installed.");
var damaged = () => new HttpError(409, "The Review Room Scribe add-on is incomplete or changed. Check the installation.");
var archiver = () => path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe");
function installBase() {
	return process.env.REVIEWROOM_SCRIBE_HOME || path.join(process.env.LOCALAPPDATA || "", "ReviewRoom", "Scribe");
}
function canInstall() {
	return process.platform === "win32" && process.arch === "x64" && path.isAbsolute(installBase()) && fs.existsSync(archiver());
}
function installedFolder(base = installBase()) {
	return path.join(base, edition);
}
function hasManagedFiles(dir = installedFolder()) {
	try {
		return files.every(({ name, size }) => {
			const entry = fs.lstatSync(path.join(dir, name), { throwIfNoEntry: false });
			return entry?.isFile() && entry.size === size;
		});
	} catch {
		return false;
	}
}
/** @param {string} dir @param {AbortSignal} signal */
async function checkInstallation(dir, signal) {
	if (!hasManagedFiles(dir)) throw damaged();
	for (const { name, hash } of files) {
		signal.throwIfAborted();
		const digest = createHash("sha256");
		for await (const part of fs.createReadStream(path.join(dir, name), { signal })) digest.update(part);
		if (digest.digest("hex") !== hash) throw damaged();
	}
}
/** @param {string} url @param {AbortSignal} signal @param {typeof fetch} request */
async function response(url, signal, request) {
	for (let count = 0; count < 4; count++) {
		const res = await request(url, {
			redirect: "manual",
			credentials: "omit",
			signal
		});
		if (res.status === 200 && res.body) return res;
		await res.body?.cancel();
		const next = res.headers.get("location");
		if (!next || res.status < 300 || res.status > 399) break;
		const dest = new URL(next, url);
		if (dest.protocol !== "https:" || dest.username || dest.password || !["release-assets.githubusercontent.com", "objects.githubusercontent.com"].includes(dest.host)) break;
		url = dest.href;
	}
	throw new HttpError(502, "Could not download Scribe. Check access to GitHub and npm, then try again.");
}
/** @param {typeof packages[number]} pkg @param {string} archive @param {AbortSignal} signal
* @param {typeof fetch} request @param {(bytes:number)=>void} progress */
async function download(pkg, archive, signal, request, progress) {
	const res = await response(pkg.url, signal, request);
	if (!res.body) throw badDownload();
	const reader = res.body.getReader();
	const digest = createHash("sha256");
	let received = 0;
	async function* chunks() {
		try {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				received += value.byteLength;
				if (received > pkg.size) throw badDownload();
				digest.update(value);
				progress(received);
				yield value;
			}
		} finally {
			await reader.cancel().catch(() => {});
		}
	}
	await pipeline(chunks(), fs.createWriteStream(archive, { flags: "wx" }), { signal });
	if (received !== pkg.size || digest.digest("hex") !== pkg.hash) throw badDownload();
}
var pending$1 = /* @__PURE__ */ new Set();
/** The caller has already validated owner, local-only provider and explicit installation consent.
* @param {AbortSignal} signal @param {(stage:string,percent:number|null)=>void} progress
* @param {typeof fetch} [request] @param {string} [base] */
async function installScribe(signal, progress, request = fetch, base = installBase()) {
	signal.throwIfAborted();
	if (!canInstall()) throw new HttpError(400, "Automatic Scribe setup requires Windows x64 with Windows tar.");
	if (pending$1.has(base)) throw new HttpError(409, "Scribe is already installing. Wait for setup to finish.");
	const target = installedFolder(base);
	if (fs.existsSync(target)) {
		await checkInstallation(target, signal);
		return target;
	}
	pending$1.add(base);
	let stage;
	try {
		fs.mkdirSync(base, { recursive: true });
		const { bavail, bsize } = fs.statfsSync(base);
		if (bavail * bsize < installedBytes + downloadBytes + 32e6) throw new HttpError(507, "Free at least 435 MB on the Scribe drive for setup.");
		stage = fs.mkdtempSync(path.join(base, ".install-"));
		const archive = path.join(stage, "download");
		let loaded = 0;
		for (const pkg of packages) {
			signal.throwIfAborted();
			await download(pkg, archive, signal, request, (n) => progress("downloading", Math.floor((loaded + n) * 100 / downloadBytes)));
			loaded += pkg.size;
			progress("installing", null);
			if (pkg.folder) {
				const entries = pkg.names.map(({ name }) => pkg.folder + "/" + name);
				await runFile(archiver(), [
					"-xf",
					"download",
					"--strip-components=1",
					...entries
				], {
					cwd: stage,
					signal,
					windowsHide: true,
					timeout: 12e4
				});
			} else {
				const data = JSON.parse(gunzipSync(fs.readFileSync(archive), { maxOutputLength: 5e6 }).toString());
				for (const { name } of pkg.names) fs.writeFileSync(path.join(stage, name), Buffer.from(data[name], "base64"), { flag: "wx" });
			}
			fs.unlinkSync(archive);
		}
		progress("verifying", null);
		await checkInstallation(stage, signal);
		signal.throwIfAborted();
		fs.renameSync(stage, target);
		stage = void 0;
		return target;
	} catch (err) {
		signal.throwIfAborted();
		if (err instanceof HttpError) throw err;
		throw new HttpError(503, "Could not install Scribe. Check your network, storage and Windows permissions.");
	} finally {
		pending$1.delete(base);
		if (stage && path.dirname(stage) === path.resolve(base) && /^\.install-[\w-]+$/.test(path.basename(stage))) fs.rmSync(stage, {
			recursive: true,
			force: true,
			maxRetries: 3
		});
	}
}
// src/lib/server/scribe-app.js
var execute = promisify(execFile);
var missing = () => new HttpError(409, "Scribe 2 was not found. Open Transcript to set it up.");
/** @typedef {{exe:string, models:string, managed:boolean, accurate:boolean, fast:boolean}} ScribeApp */
/** @param {string} filename */
function isFile(filename) {
	try {
		return !!fs.statSync(filename, { throwIfNoEntry: false })?.isFile();
	} catch {
		return false;
	}
}
/** @param {string} folder @param {string} [override] @returns {ScribeApp|undefined} */
function existing(folder, override) {
	if (!path.isAbsolute(folder) || folder.startsWith("\\\\")) return;
	const exe = path.join(folder, "scribe.exe");
	if (!isFile(exe)) return;
	const models = override || path.dirname(folder);
	const offline = isFile(path.join(folder, "scribe-local.exe"));
	const accurate = offline && [
		"encoder-model.int8.onnx",
		"decoder_joint-model.int8.onnx",
		"nemo128.onnx",
		"vocab.txt"
	].every((name) => isFile(path.join(models, "orukeet", name)));
	let fast = false;
	if (offline) {
		const dir = path.join(models, "canary 180m", "snapshots");
		try {
			fast = fs.readdirSync(dir).some((id) => isFile(path.join(dir, id, "canary-180m-flash-Q8_0.gguf")));
		} catch {}
	}
	return {
		exe,
		models,
		managed: false,
		accurate,
		fast
	};
}
/** @param {NodeJS.ProcessEnv} [env] */
function findScribe(env = process.env) {
	if (process.platform !== "win32") return {};
	const override = env.REVIEWROOM_SCRIBE;
	const root = env.SCRIBE_MODELS;
	const locations = override ? [path.dirname(override)] : [
		...root ? [path.join(root, "bin")] : [],
		...env.LOCALAPPDATA ? [path.join(env.LOCALAPPDATA, "Programs", "Scribe", "bin"), path.join(env.LOCALAPPDATA, "Scribe", "bin")] : [],
		...(env.PATH || "").split(path.delimiter).map((p) => p.replace(/^"|"$/g, "")),
		"D:\\Code\\Voice Models\\bin"
	];
	/** @type {ScribeApp|undefined} */
	let app;
	for (const dir of new Set(locations)) {
		const candidate = existing(dir, root);
		if (!candidate) continue;
		app ??= candidate;
		if (candidate.accurate || candidate.fast) return {
			app: candidate,
			offline: candidate
		};
	}
	const dir = installedFolder();
	if (path.isAbsolute(dir) && hasManagedFiles(dir)) {
		const addon = {
			exe: path.join(dir, "scribe.exe"),
			managed: true,
			models: installBase(),
			accurate: false,
			fast: true
		};
		return {
			app: app || addon,
			offline: addon
		};
	}
	return { app };
}
function appStatus() {
	const { app, offline } = findScribe();
	return {
		installed: !!app,
		accurate: !!offline?.accurate,
		fast: !!offline?.fast,
		installable: !offline && canInstall(),
		downloadBytes,
		installedBytes
	};
}
/** @param {ScribeApp} app @param {AbortSignal} signal */
async function verifyApp(app, signal) {
	if (app.managed) await checkInstallation(path.dirname(app.exe), signal);
	try {
		const { stdout } = await execute(app.exe, ["--version"], {
			windowsHide: true,
			timeout: 6e3,
			maxBuffer: 4096,
			cwd: path.dirname(app.exe),
			signal
		});
		if (/^scribe 2\.\d+\.\d+\s*$/.test(stdout)) return;
	} catch {
		signal.throwIfAborted();
	}
	throw new HttpError(409, "This installation could not run Scribe 2. Check the app or REVIEWROOM_SCRIBE.");
}
/** Explicit owner click only. The key editor belongs to Scribe. Neither the
* editor address nor any provider credentials pass through Review Room. */
async function openScribeKeys() {
	const { app } = findScribe();
	if (!app) throw missing();
	await verifyApp(app, AbortSignal.timeout(15e3));
	await new Promise((resolve, reject) => {
		const proc = spawn(app.exe, [
			"keys",
			"--models",
			app.models
		], {
			windowsHide: true,
			cwd: path.dirname(app.exe),
			stdio: "ignore"
		});
		proc.once("error", () => reject(new HttpError(503, "Could not open the Scribe key manager.")));
		proc.once("spawn", () => {
			proc.unref();
			resolve(void 0);
		});
	});
}
/** @param {any} payload @param {number} duration */
function scribeLines(payload, duration) {
	if (payload?.errors > 0) throw new HttpError(422, "Scribe reported incomplete audio. Check this version and retry.");
	/** @type {{start:number,end:number,text:string}[]} */
	const lines = [];
	for (const token of Array.isArray(payload?.segments) ? payload.segments : []) {
		if (typeof token?.text !== "string" || !Number.isFinite(token.start) || !Number.isFinite(token.end)) continue;
		const text = token.text.replace(/\s+/gu, " ").trim();
		const start = Math.max(0, token.start), end = Math.min(duration, token.end);
		if (!text || end <= start) continue;
		const prev = lines.at(-1);
		if (prev && start < prev.start) continue;
		if (prev && start === prev.start) {
			prev.text += " " + text;
			prev.end = Math.max(prev.end, end);
			continue;
		}
		if (prev && prev.end > start) prev.end = start;
		lines.push({
			start,
			end,
			text
		});
	}
	if (!lines.length) throw new HttpError(422, "Scribe found no timed speech in this version.");
	return lines;
}
/** @param {string} provider @param {string} model @param {string} language
* @param {string} input @param {string} folder */
function scribeArgs(provider, model, language, input, folder) {
	const args = [
		"--engine",
		provider,
		"--models",
		folder,
		"--out",
		".",
		"--print",
		"json",
		"--force"
	];
	if (provider === "local") {
		args.push("--mode", model);
		if (model === "accurate") args.push("--words");
	}
	if (language) args.push("--lang", language);
	return [...args, input];
}
/** @param {string} executable @param {string[]} args @param {string} dir @param {AbortSignal} signal
* @param {(n:number)=>void} progress @param {boolean} offline */
function invoke(executable, args, dir, signal, progress, offline) {
	signal.throwIfAborted();
	return new Promise((resolve, reject) => {
		/** @type {NodeJS.ProcessEnv} */
		const env = {
			TMP: dir,
			TEMP: dir,
			TMPDIR: dir
		};
		for (const name of [
			"PATH",
			"SystemRoot",
			"WINDIR",
			"USERPROFILE",
			"APPDATA",
			"LOCALAPPDATA",
			"PROGRAMDATA"
		]) if (process.env[name]) env[name] = process.env[name];
		const child = spawn(executable, args, {
			cwd: dir,
			windowsHide: true,
			stdio: [
				"ignore",
				"pipe",
				"pipe"
			],
			env
		});
		let bytes = 0, failed = false, rest = "";
		/** @type {Buffer[]} */
		const data = [];
		const stop = () => {
			if (!child.pid || child.exitCode != null || child.signalCode != null) return;
			const kill = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "taskkill.exe");
			execFile(kill, [
				"/PID",
				String(child.pid),
				"/T",
				"/F"
			], {
				windowsHide: true,
				timeout: 5e3
			}, (error) => {
				if (error && child.exitCode == null) child.kill();
			});
		};
		signal.addEventListener("abort", stop, { once: true });
		child.once("error", () => {
			failed = true;
		});
		child.stdout.on("data", (part) => {
			bytes += part.length;
			if (bytes <= 33554432) data.push(part);
			else if (!failed) {
				failed = true;
				stop();
			}
		});
		child.stderr.setEncoding("utf8");
		child.stderr.on("data", (chunk) => {
			const rows = (rest + chunk).split("\n");
			rest = (rows.pop() || "").slice(-80);
			for (const row of rows) {
				const match = /^rr-progress (\d{1,3})\s*$/.exec(row);
				if (match) progress(Math.min(100, Number(match[1])));
			}
		});
		child.once("close", (code) => {
			signal.removeEventListener("abort", stop);
			if (signal.aborted) return reject(signal.reason);
			if (failed || code !== 0) return reject(new HttpError(422, offline ? "Scribe could not read the audio or load this model. Check the installation or try another model." : "Scribe could not complete this request. Check Scribe keys, provider credits and connectivity."));
			try {
				resolve(JSON.parse(Buffer.concat(data).toString("utf8").replace(/^\uFEFF/, "")));
			} catch {
				reject(new HttpError(422, "Scribe returned an unreadable transcript."));
			}
		});
	});
}
/** @param {ScribeApp} app @param {string} audio @param {string} provider @param {string} model
* @param {string} language @param {AbortSignal} signal @param {(n:number)=>void} progress */
async function transcribeApp(app, audio, provider, model, language, signal, progress) {
	const dir = path.dirname(audio);
	const offline = provider === "local";
	const support = path.join(dir, "support");
	fs.mkdirSync(support);
	const resource = offline ? model === "accurate" ? "orukeet" : "canary 180m" : "keys";
	const link = path.join(support, resource);
	const requiresLink = !offline || !app.managed;
	if (requiresLink) try {
		const folder = path.join(app.models, resource);
		if (!fs.statSync(folder).isDirectory()) throw Error();
		fs.symlinkSync(folder, link, "junction");
	} catch {
		throw new HttpError(409, offline ? "Scribe cannot access this model. Check the installation and library drive." : "Open Scribe keys and add a key for this provider.");
	}
	try {
		const args = scribeArgs(provider, model, language, path.basename(audio), support);
		return await invoke(app.exe, args, dir, signal, progress, offline);
	} finally {
		if (requiresLink) fs.unlinkSync(link);
	}
}
// src/lib/server/transcript.js
/** @typedef {{pid:string, aid:string, v:number}} Target */
/** @typedef {{id:string, started:number, stage:string, provider:string, percent:number|null, error?:string}} State */
/** @typedef {{state:State, controller:AbortController, done:Promise<void>}} Task */
var host = globalThis;
var tasks = host.__rrScribe ??= /* @__PURE__ */ new Map();
var transcribing = () => [...tasks.values()].some(({ state }) => state.stage !== "failed");
/** @param {Store} store @param {Target} target */
function locate(store, { pid, aid, v }) {
	if (!Number.isSafeInteger(v) || v < 1) throw new HttpError(400, "Choose an explicit version.");
	const project = store.snapshot(pid);
	if (!project) throw new HttpError(404, "Project not found");
	const version = Store.version(Store.asset(project, aid), v);
	if (version.pair || version.image || version.kind && !["audio", "video"].includes(version.kind)) throw new HttpError(400, "Transcripts require audio or video.");
	return {
		file: managed(store.root, "projects", pid, "media", aid, "v" + v + ".transcript.json"),
		version
	};
}
/** @param {Store} store @param {Target} target */
function transcriptStatus(store, target) {
	const { file } = locate(store, target);
	const task = tasks.get(file)?.state;
	return {
		configured: !!process.env.ELEVENLABS_API_KEY?.trim(),
		app: appStatus(),
		task: task ? { ...task } : null,
		transcript: task && task.stage !== "failed" ? null : readJSON(file)
	};
}
/** @param {Store} store @param {Target} target @param {unknown} id */
function cancelTranscript(store, target, id) {
	const { file } = locate(store, target);
	const task = tasks.get(file);
	if (!task || task.state.id !== id) throw new HttpError(409, "This task has already finished.");
	task.controller.abort();
	return task.done;
}
/** @param {Store} store @param {Target} target @param {Record<string,unknown>} input
* @param {typeof fetch} [request] */
function startTranscript(store, target, input, request = fetch) {
	const { file, version } = locate(store, target);
	const provider = input.provider ?? "elevenlabs";
	if (provider !== "elevenlabs" && provider !== "local" && provider !== "deepgram" && provider !== "gemini") throw new HttpError(400, "Unknown transcript provider.");
	const api = provider === "elevenlabs", offline = provider === "local";
	if (input.consent !== true) throw new HttpError(400, offline ? "Confirm local transcription first." : "Confirm sending audio to the selected provider first.");
	const install = input.install === true;
	if (install && (!offline || !canInstall())) throw new HttpError(400, "Setup is only available for local Scribe on Windows x64.");
	const code = input.language ?? "";
	if (typeof code !== "string" || code && !/^[a-z]{2,3}$/.test(code)) throw new HttpError(400, "Use a two or three letter language code or leave it empty.");
	let language = code;
	const key = api ? typeof input.apiKey === "string" && input.apiKey.trim() || process.env.ELEVENLABS_API_KEY?.trim() : void 0;
	const apps = api ? {} : findScribe();
	let app = offline ? apps.offline : apps.app;
	const model = input.model ?? (api ? "scribe_v2" : offline ? app?.accurate ? "accurate" : "fast" : provider);
	if (api) {
		if (!key || !/^[\x21-\x7e]{1,512}$/.test(key)) throw new HttpError(400, "Enter your ElevenLabs API key.");
		if (model !== "scribe_v2" && model !== "scribe_v3") throw new HttpError(400, "Unknown Scribe model.");
	} else {
		if (input.apiKey != null || input.speakers === true) throw new HttpError(400, "API key and speaker fields are only supported by ElevenLabs.");
		if (offline) {
			if (model !== "accurate" && model !== "fast") throw new HttpError(400, "Unknown offline Scribe model.");
			if (!app?.[model] && !(install && !app && model === "fast")) throw new HttpError(409, "This offline model is not installed. Open Transcript to set up Scribe.");
			if (model === "fast") {
				language ||= "en";
				if (![
					"en",
					"de",
					"es",
					"fr"
				].includes(language)) throw new HttpError(400, "Canary supports en, de, es and fr.");
			} else if (language) throw new HttpError(400, "Parakeet detects the language automatically.");
		} else if (!app || model !== provider) throw new HttpError(409, "Choose an available Scribe provider.");
	}
	const speakers = input.speakers === true;
	const duration = version.dur;
	if (!Number.isFinite(duration) || duration < .1 || version.channels === 0) throw new HttpError(422, "Choose a version with a playable audio track and known duration.");
	const limit = Math.ceil(duration * (api ? 8e3 : 32e3)) + 131072;
	if (limit > (api ? 5e9 : 4e9)) throw new HttpError(413, "This audio exceeds the Scribe file limit.");
	const current = tasks.get(file);
	if (current && current.state.stage !== "failed") throw new HttpError(409, "Already transcribing this version.");
	if ([...tasks.values()].filter((job) => job.state.stage !== "failed").length >= 2) throw new HttpError(429, "Two transcripts are running. Wait for one to finish.");
	if (fs.existsSync(file) && input.replace !== true) throw new HttpError(409, "This version already has a transcript.");
	const source = () => {
		const { version: v } = locate(store, target);
		const name = sourceOf(store, target.pid, target.aid, v);
		const stat = fs.statSync(name, { throwIfNoEntry: false });
		if (!stat?.isFile()) throw new HttpError(409, "Reconnect the original file to transcribe it.");
		return {
			name,
			stamp: [
				v.created,
				stat.dev,
				stat.ino,
				stat.size,
				stat.mtimeMs
			].join("/")
		};
	};
	const original = source();
	const dir = reserve(store.root, target.pid, limit * (!api && !offline ? 2 : 1), file);
	const controller = new AbortController();
	const signal = controller.signal;
	const timeout = setTimeout(() => controller.abort("timeout"), 36e5);
	timeout.unref();
	/** @type {State} */
	const state = {
		id: newId(),
		started: Date.now(),
		provider,
		stage: install && !app ? "downloading" : "preparing",
		percent: 0
	};
	function verify() {
		signal.throwIfAborted();
		if (source().stamp !== original.stamp) throw new HttpError(409, "The reviewed file changed. Open this version again.");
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
				if (!app) throw new HttpError(409, "Open Transcript to set up Scribe.");
				await verifyApp(app, signal);
				verify();
			}
			state.stage = "preparing";
			state.percent = 0;
			const audio = path.join(dir, api ? "audio.mp3" : offline && app?.managed ? "audio.pcm" : "audio.wav");
			await extractAudio(original.name, audio, duration, limit, signal, (n) => {
				state.percent = n;
			});
			verify();
			state.stage = "transcribing";
			state.percent = null;
			const result = api ? await scribe(audio, {
				key,
				model: String(model),
				language: String(language),
				speakers
			}, signal, request) : await transcribeApp(app, audio, String(provider), String(model), String(language), signal, (n) => {
				state.percent = n;
			});
			verify();
			state.stage = "saving";
			const transcript = {
				version: target.v,
				model,
				provider,
				created: (/* @__PURE__ */ new Date()).toISOString(),
				language: api ? typeof result?.language_code === "string" ? result.language_code.slice(0, 12) : language : typeof result?.lang === "string" && /^[a-z-]{2,12}$/i.test(result.lang) ? result.lang : language,
				lines: api ? phrases(result, duration, speakers) : scribeLines(result, duration)
			};
			withLock(path.join(store.root, ".lock"), () => {
				verify();
				ensureCapacity(store.root, Buffer.byteLength(JSON.stringify(transcript, null, 1)));
				writeJSON(file, transcript);
			});
			state.stage = "done";
			state.percent = 100;
		} catch (error) {
			if (signal.aborted && signal.reason !== "timeout") state.stage = "cancelled";
			else {
				state.stage = "failed";
				state.percent = null;
				state.error = signal.aborted ? offline ? "Scribe timed out. Try a shorter recording." : "Scribe timed out. Check your account before retrying." : error instanceof HttpError ? error.message : "Could not complete transcription. Check the connection and free disk space.";
			}
		} finally {
			clearTimeout(timeout);
			try {
				release(store.root, dir);
			} catch {}
			const forget = () => {
				if (tasks.get(file)?.state === state) tasks.delete(file);
			};
			if (state.stage === "failed") setTimeout(forget, 9e5).unref();
			else forget();
		}
	}
	const task = {
		state,
		controller,
		done: Promise.resolve().then(run)
	};
	tasks.set(file, task);
	return task;
}
// src/lib/server/jobs.ts
var slots = /* @__PURE__ */ new Set();
var sidebarMeter = makeMeter(() => job({ type: "meter" }));
var changesStorage = /* @__PURE__ */ new Set([
	"segment",
	"maintain-cache",
	"import",
	"generate",
	"cleanup",
	"cache",
	"trash",
	"trash-version",
	"trash-versions",
	"remove",
	"purge",
	"restore",
	"link-originals",
	"use-snapshots",
	"release-copies",
	"relink"
]);
var pending = [];
globalThis.__rrJobsBusy = () => transcribing() || pending.length > 0 || [...slots].some((slot) => !!slot.current);
var rendering = /* @__PURE__ */ new Map();
function start() {
	const worker = new Worker(path.join(process.env.REVIEWROOM_APP || process.cwd(), "src/lib/server/worker.js"), { workerData: { root: defaultRoot() } });
	const id = worker.threadId;
	const slot = { worker };
	slots.add(slot);
	worker.on("message", (msg) => {
		if (typeof msg.progress === "number") {
			slot.current?.progress?.(msg.progress);
			return;
		}
		if (changesStorage.has(String(slot.current?.payload.type))) sidebarMeter.reset();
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
		if (slot.current) try {
			releaseWorkerCache(defaultRoot(), id);
		} catch {}
		slots.delete(slot);
		slot.current?.reject(new HttpError(500, "Media worker stopped"));
		pump();
	});
	return slot;
}
function pump() {
	while (pending.length) {
		let slot, image;
		const index = pending.findIndex(({ payload, signal }) => {
			if (payload.type === "segment" && [...slots].some((s) => s.current?.payload.type === "segment")) return false;
			const side = payload.type === "generate" && /^v\d+\.(render|reference)\./.exec(String(payload.name));
			image = side ? [
				payload.pid,
				payload.aid,
				side[0]
			].join("/") : void 0;
			const owner = image && [...slots].find((s) => s.image === image);
			if (owner && !signal?.aborted) {
				slot = owner;
				return !owner.current;
			}
			slot = [...slots].find((s) => !s.current && !s.image) || [...slots].find((s) => !s.current) || (slots.size < 2 ? start() : void 0);
			return !!slot;
		});
		if (index < 0 || !slot) return;
		const [task] = pending.splice(index, 1);
		if (task.signal?.aborted) {
			task.reject(new HttpError(499, "Request cancelled"));
			continue;
		}
		clearTimeout(slot.idle);
		if (image || task.payload.type === "import") slot.image = image;
		slot.current = task;
		slot.worker.postMessage(task.payload);
	}
}
function job(payload, signal, progress) {
	return new Promise((accept, reject) => {
		if (signal?.aborted) return reject(new HttpError(499, "Request cancelled"));
		if (pending.length > 16) {
			for (let i = pending.length - 1; i >= 0; i--) if (pending[i].signal?.aborted) {
				pending[i].reject(new HttpError(499, "Request cancelled"));
				pending.splice(i, 1);
			}
		}
		if (pending.length >= 128) return reject(new HttpError(503, "Media queue busy. Retry shortly."));
		const task = {
			payload,
			accept,
			reject,
			signal,
			progress
		};
		const idx = pending.findIndex((t) => t.payload.type === "segment" && (payload.type !== "segment" || Number(payload.priority) < Number(t.payload.priority)));
		if (idx === -1) pending.push(task);
		else pending.splice(idx, 0, task);
		pump();
	});
}
/** One in-flight render per tile or waveform, including concurrent range requests. */
async function representation(pid, aid, name, signal, segment) {
	const key = pid + "/" + aid + "/" + name;
	let entry = rendering.get(key);
	if (!entry || entry.controller.signal.aborted) {
		const controller = new AbortController();
		const cancel = new Int32Array(new SharedArrayBuffer(4));
		controller.signal.addEventListener("abort", () => Atomics.store(cancel, 0, 1), { once: true });
		entry = {
			controller,
			clients: 0,
			result: job(segment ? {
				type: "segment",
				pid,
				aid,
				...segment,
				cancel
			} : {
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
/** Resolve originals on demand for owner-only local tools. Never mutate the cached version.
* @param {Store} store @param {string} pid @param {string} aid @param {import('../types.js').Version} v */
function originalPaths(store, pid, aid, v) {
	try {
		return store.checkSource(pid, aid, v);
	} catch {
		return { unavailable: true };
	}
}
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
		const paths = include_paths ? originalPaths(store, pid, aid, v) : {};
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
	const sweep = () => job({ type: "maintain-cache" }).catch(() => console.warn("Cache accounting unavailable. Using originals."));
	await sweep();
	setInterval(() => void sweep(), 6e4).unref();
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
/** Local file selection is available to an owner on this origin only. */
function localWrite(e) {
	needOwner(e);
	guardWrite(e);
	const headers = e.request.headers;
	const origin = headers.get("origin"), site = headers.get("sec-fetch-site");
	if (!origin || site && site !== "same-origin" || origin !== "http://" + headers.get("host") && origin !== e.url.origin) throw new HttpError(403, "Open the local Review Room tab on this computer.");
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
export { requireProject as A, settings as B, STATUSES as C, sharedProject as D, sharedNote as E, ff as F, HttpError as H, locate$1 as I, sourceOf as L, holdReview as M, MIME as N, PROJECTS_ONLY as O, detect as P, readCache as R, openScribeKeys as S, VERSION as T, SAFE as U, validate as V, newId as W, representation as _, guardWrite as a, startTranscript as b, needOwner as c, startLibrary as d, store as f, job as g, updateFavorites as h, bus as i, saveSettings as j, protect as k, route as l, listFavorites as m, active as n, libraryChange as o, favoriteState as p, body as r, localWrite as s, SHARE as t, sessions as u, sidebarMeter as v, Store as w, transcriptStatus as x, cancelTranscript as y, release as z };

