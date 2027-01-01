// Disk accounting shared by HTTP, the CLI and MCP. A reservation belongs to one
// import. Long probes, copies and transcodes run outside the metadata lock.
import fs from 'node:fs';
import path from 'node:path';
import {
	SAFE,
	alive,
	discard,
	entries,
	HttpError,
	managed,
	newId,
	readJSON,
	walk,
	withLock,
	writeJSON
} from './files.js';

/** @type {import('../types.js').Settings} */
export const defaults = {
	limitGB: 0,
	cacheGB: 10,
	cacheEnabled: true,
	playback: 'auto',
	freeGB: 0,
	warning: 80,
	mode: 'link',
	cleanup: false,
	inactive: false,
	days: 30,
	purge: false,
	trashDays: 7,
	purgeSince: 0
};
export const GB = 1_000_000_000;

/** @param {string} root @returns {typeof defaults} */
export function settings(root) {
	const saved = readJSON(managed(root, 'settings.json'), {});
	const cfg = validate(defaults, saved);
	// An old version-only schedule must never become a project deletion rule.
	if (!cfg.inactive) cfg.cleanup = false;
	// Missing or incomplete opt-in records must never age out pre-existing Trash.
	if (cfg.purge && (!Number.isSafeInteger(saved.purgeSince) || saved.purgeSince <= 0)) cfg.purge = false;
	cfg.purgeSince = cfg.purge ? saved.purgeSince : 0;
	return cfg;
}

/** @param {typeof defaults} old @param {Record<string, unknown>} next */
export function validate(old, next) {
	const s = { ...old };
	for (const key of /** @type {const} */ (['limitGB', 'cacheGB', 'freeGB', 'warning', 'days', 'trashDays'])) {
		if (!(key in next)) continue;
		const value = next[key];
		const [min, max] = key === 'warning' ? [1, 100] : key.endsWith('GB') ? [0, 1000000] : [1, 36500];
		if (
			typeof value !== 'number' ||
			!Number.isFinite(value) ||
			value < min ||
			value > max ||
			(!key.endsWith('GB') && !Number.isInteger(value))
		)
			throw new HttpError(400, `Invalid ${key} value`);
		s[key] = value;
	}
	s.cacheGB = s.cacheGB > 0 ? Math.min(10, s.cacheGB) : 10;
	if ('playback' in next) {
		if (next.playback !== 'auto' && next.playback !== 'original') throw new HttpError(400, 'Unknown playback mode');
		s.playback = next.playback;
	}
	for (const key of /** @type {const} */ (['cacheEnabled', 'cleanup', 'inactive', 'purge'])) {
		if (!(key in next)) continue;
		if (typeof next[key] !== 'boolean') throw new HttpError(400, 'Invalid cleanup switch');
		s[key] = next[key];
	}
	if ('mode' in next) {
		if (next.mode !== 'copy' && next.mode !== 'link') throw new HttpError(400, 'Choose copy or link');
		s.mode = next.mode;
	}
	// An opt-in applies only to future Trash entries, even on re-enabling.
	s.purgeSince = s.purge ? (old.purge && old.purgeSince) || Date.now() : 0;
	return s;
}

/** Regenerable files only. No source files, even when an image is a PNG. */
export const TILE_FILE = /^(render|reference)\.(\d+)\.(\d+)\.png$/;
// Old releases cached playback copies. Keep them eligible for cache cleanup and Trash.
export const EXTRA_FILE = /^v\d+\.(peaks\.json|proxy\.mp4)$/;
export const CACHE_FILE = /^[a-f0-9]{64}\.(?:tile|poster|peaks|segment)$/;
export const PART = /^([a-f0-9]{64}\.(?:tile|poster|peaks|segment))\.(\d+)\.(\d+)\.([a-f0-9]{10})\.(\d+)\.part$/;
const POSTER = /^(v\d+\.jpg|poster\.jpg)$/;

/** @param {string} root */
export function disk(root) {
	const { bavail, bsize } = fs.statfsSync(root);
	return Math.max(0, bavail * bsize);
}

/** Count live and trashed hard links once, and calculate what each group could really free.
 * @param {string} root */
export function scan(root) {
	const bytes = { media: 0, previews: 0, trash: 0, temporary: 0, records: 0 };
	/** @type {Map<string, number>} */
	const sizes = new Map(),
		reclaim = new Map();
	/** @type {Map<string, {keys:string[],bytes:number,links:number,cached:number}>} */
	const shared = new Map();
	/** @type {{file:string, stamp:number, size:number, links:number}[]} */
	const cache = [];
	/** @type {string[]} Legacy temporary previews are charged but never evicted. */
	const retainedCache = [];
	/** @type {Map<string,number>} */
	const jobs = new Map();
	let cachePending = 0;
	let evictable = 0,
		cacheUsed = 0;
	/** Known media records bound the cache eviction list. A matching suffix in
	 * an unrelated folder is never sufficient to make a file expendable. */
	const versions = new Map();
	/** @param {string} file @param {fs.Stats} stat */
	const measure = (file, stat) => {
		const depth = path.relative(root, file).split(path.sep).length;
		const [top, pid, media, aid, leaf, nested] = path.relative(root, file).split(path.sep);
		const key =
			top === 'trash'
				? 'trash/' + pid
				: top === 'projects' && media === 'media' && leaf?.match(/^v(\d+)\./)
					? pid + '/' + aid + '/' + leaf.split('.')[0].slice(1)
					: '';
		const name = path.basename(file);
		const kind = versions.get(key);
		if (top === 'projects' && media === 'media' &&
			/^(?:v\d+\.(?:jpg|proxy\.mp4|peaks\.json)|poster\.jpg|(?:render|reference)\.\d+\.\d+\.png)\.[a-f0-9]+\.tmp$/.test(name))
			retainedCache.push(file);
		const managedCache = top === '.rr-cache' && depth === 2 && (CACHE_FILE.test(name) || PART.test(name));
		const partial = managedCache && PART.exec(name);
		if (partial && alive(Number(partial[2]))) cachePending += Math.max(0, Number(partial[3]) - stat.size);
		const cached = managedCache || (!!kind &&
			top === 'projects' &&
			media === 'media' &&
			((depth === 6 &&
				(kind === 'pair' || kind === 'image') &&
				leaf.endsWith('.' + kind) &&
				(TILE_FILE.test(nested) || nested === 'poster.jpg')) ||
				(depth === 5 && (kind === 'video' || kind === 'audio') && (EXTRA_FILE.test(leaf) || POSTER.test(leaf)))));
		const category =
			top === 'trash'
				? 'trash'
				: top === 'tmp' || top === '.jobs' || aid === '.incoming'
					? 'temporary'
					: cached || (key && POSTER.test(name))
						? 'previews'
						: !key || name.endsWith('.json')
							? 'records'
							: 'media';
		const size = stat.size;
		if (top === '.jobs' && pid) jobs.set(pid, (jobs.get(pid) || 0) + size);
		if (key) sizes.set(key, (sizes.get(key) || 0) + size);
		if (cached) {
			cache.push({ file, stamp: stat.mtimeMs, size, links: stat.nlink });
			if (stat.nlink === 1) {
				evictable += size;
				cacheUsed += size;
			}
		}
		if (stat.nlink > 1 && stat.ino) {
			const exact = fs.lstatSync(file, { bigint: true, throwIfNoEntry: false });
			if (!exact) return;
			const id = exact.dev + ':' + exact.ino;
			const other = shared.get(id);
			if (other) {
				other.keys.push(key);
				if (cached) other.cached++;
				return;
			}
			shared.set(id, { keys: [key], bytes: size, links: stat.nlink, cached: cached ? 1 : 0 });
		} else if (key) reclaim.set(key, (reclaim.get(key) || 0) + size);
		bytes[category] += size;
	};
	for (const entry of entries(root)) {
		if (entry.isFile() && /^(config|settings|cleanup-log|favorites)\.json$/.test(entry.name)) {
			const file = managed(root, entry.name),
				stat = fs.lstatSync(file, { throwIfNoEntry: false });
			if (stat) measure(file, stat);
		}
	}
	const projects = managed(root, 'projects');
	for (const entry of entries(projects)) {
		if (!entry.isDirectory() || !SAFE.test(entry.name)) continue;
		const folder = managed(projects, entry.name),
			file = managed(folder, 'project.json');
		const p = readJSON(file);
		if (!p || p.id !== entry.name || !Array.isArray(p.assets)) continue;
		for (const a of p.assets)
			for (const v of a.versions || [])
				versions.set(p.id + '/' + a.id + '/' + v.n, v.pair ? 'pair' : v.kind || 'video');
		walk(folder, measure);
	}
	for (const name of ['.jobs', 'trash', 'tmp', '.rr-cache']) walk(managed(root, name), measure);
	// Group tiles held by exactly the same set of reviews. The UI can estimate
	// a bulk purge accurately without receiving one entry per tile or any path.
	/** @type {Map<string,{keys:string[],bytes:number}>} */
	const bundles = new Map();
	for (const { keys, bytes: size, links, cached } of shared.values()) {
		if (cached) cacheUsed += size;
		if (cached === links) evictable += size;
		if (keys.length !== links || keys.includes('')) continue;
		const owners = [...new Set(keys)].sort();
		if (owners.length === 1) reclaim.set(owners[0], (reclaim.get(owners[0]) || 0) + size);
		else {
			const id = JSON.stringify(owners);
			const bundle = bundles.get(id) || { keys: owners, bytes: 0 };
			bundle.bytes += size;
			bundles.set(id, bundle);
		}
	}
	const used = Object.values(bytes).reduce((a, b) => a + b, 0);
	let reserved = 0;
	const active = new Set();
	for (const [id, usedByJob] of jobs) {
		if (!/^[0-9a-f]{20}$/.test(id)) continue;
		const j = readJSON(managed(root, '.jobs', id, 'reserve.json'));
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
export function capacity(report, policy, extra) {
	const required = extra + report.reserved + report.cachePending;
	const limit = policy.limitGB ? Math.floor(policy.limitGB * GB) - report.used : Infinity;
	return Math.floor(Math.min(limit, report.free - policy.freeGB * GB) - required);
}

/** Caller holds the library lock. Throws before any original media is committed.
 * @param {string} root @param {number} extra */
export function ensureCapacity(root, extra) {
	const cfg = settings(root);
	if (!Number.isSafeInteger(extra) || extra < 0) throw new HttpError(400, 'Invalid reservation size');
	if (!cfg.limitGB && !entries(managed(root,'.rr-cache')).some(d=>PART.test(d.name))) {
		// When free space covers the entire reservation of every writer, avoid
		// rescanning all generated tiles just to commit another small preview.
		let pending = 0;
		for (const d of entries(managed(root, '.jobs'))) {
			if (!d.isDirectory() || !/^[0-9a-f]{20}$/.test(d.name)) continue;
			pending += readJSON(managed(root, '.jobs', d.name, 'reserve.json'))?.total || 0;
		}
		if (disk(root) > extra + pending + cfg.freeGB * GB + 16 * 1024 * 1024) return true;
	}
	const info = scan(root);
	const left = capacity(info, cfg, extra);
	if (left < 0)
		throw new HttpError(
			507,
			`Need ${Math.ceil(-left / 1e6)} MB more space. Link the source, empty Trash or adjust the storage limit.`
		);
	return true;
}

/** @param {string} root @param {string} project @param {number} size @param {string} [exclusive] */
export function reserve(root, project, size, exclusive) {
	return withLock(path.join(root, '.lock'), () => {
		if (exclusive) {
			reapJobs(root);
			for (const entry of entries(managed(root, '.jobs'))) {
				if (!entry.isDirectory() || !/^[0-9a-f]{20}$/.test(entry.name)) continue;
				const other = readJSON(managed(root, '.jobs', entry.name, 'reserve.json'));
				if (other?.exclusive === exclusive)
					throw new HttpError(409, 'A transcript is already in progress for this version.');
			}
		}
		const id = newId() + newId(),
			dir = managed(root, '.jobs', id);
		const total = size + 1024;
		ensureCapacity(root, total);
		fs.mkdirSync(dir, { recursive: true });
		try {
			writeJSON(path.join(dir, 'reserve.json'), { project, process: process.pid, total, exclusive });
		} catch (e) {
			discard(root, '.jobs', id);
			throw e;
		}
		return dir;
	});
}

/** Only release the stage created by this import. @param {string} root @param {string} dir */
export function release(root, dir) {
	if (path.dirname(dir) !== path.join(root, '.jobs')) throw new HttpError(400, 'Invalid upload directory');
	discard(root, '.jobs', path.basename(dir));
}

/** Remove abandoned staging files after a crash without touching active workers.
 * @param {string} root */
export function reapJobs(root) {
	for (const d of entries(path.join(root, '.jobs'))) {
		if (!d.isDirectory() || !/^[0-9a-f]{20}$/.test(d.name)) continue;
		const dir = managed(root, '.jobs', d.name);
		const job = readJSON(path.join(dir, 'reserve.json'));
		if (job && !alive(job.process)) release(root, dir);
	}
}
