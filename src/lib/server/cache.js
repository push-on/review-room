// A per-device registry discovers libraries. Only the requesting library can be evicted.
// Files are the reservation ledger: a partial name encodes its owner and byte ceiling.
import fs from 'node:fs';
import { threadId } from 'node:worker_threads';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { alive, entries, managed, newId, withLock, walk, HttpError } from './files.js';
import { reserve, capacity, scan, settings, GB, PART, CACHE_FILE } from './space.js';

/** @param {unknown} value */
export const keyOfCache = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
/** @param {string} input */
export function identity(input) {
	const s = fs.statSync(input, { bigint: true });
	if (!s.isFile()) throw new HttpError(404, 'Original unavailable');
	return [s.dev, s.ino, s.size, s.mtimeNs].map(String);
}
/** @param {string} root @param {string} name */
export function cachePath(root, name) {
	if (!CACHE_FILE.test(name) && !PART.test(name)) throw new Error('Invalid cache key');
	return managed(root, '.rr-cache', name);
}
/** @param {string} root */
function device(root) {
	const stat = fs.statSync(root, { bigint: true });
	const block = fs.statfsSync(root).bsize;
	if (!stat.dev || !Number.isSafeInteger(block) || block < 512) throw new Error('Unknown allocation unit');
	const base =
		process.env.REVIEWROOM_CACHE_INDEX ||
		path.join(
			process.env.LOCALAPPDATA || process.env.XDG_STATE_HOME || path.join(os.homedir(), '.local', 'state'),
			'ReviewRoom',
			'drives'
		);
	const index = path.join(base, String(stat.dev));
	fs.mkdirSync(index, { recursive: true, mode: 0o700 });
	return { index, block, dev: stat.dev };
}
/** @template T @param {string} root @param {(d:ReturnType<typeof device>)=>T} fn */
function locked(root, fn) {
	const d = device(root);
	return withLock(managed(d.index, 'drive.lock'), () => withLock(managed(root, '.lock'), () => fn(d)));
}
/** @param {number} bytes @param {number} block */
export const rounded = (bytes, block) => Math.ceil(bytes / block) * block;

/** @param {string} root @param {ReturnType<typeof device>} d */
function reconcile(root, d) {
	const local = fs.realpathSync(root);
	const roots = new Set([local]);
	const record = managed(d.index, keyOfCache(local) + '.root');
	const blocked = record + '.blocked';
	let unknown = false;
	const seen = new Set();
	let used = 0,
		reserved = 0,
		proxies = 0,
		encoder = false,
		pendingDisk = 0;
	let limit = 10 * GB,
		headroom = 2 * GB;
	const policy = settings(root);
	const round = (/** @type {number} */ n) => rounded(n, d.block);
	/** @type {{file:string,stamp:number,size:number,logical:number,orphan:boolean,ino:bigint}[]} */
	const candidates = [];
	for (const entry of entries(d.index)) {
		if (/^[a-f0-9]{64}\.root\.blocked$/.test(entry.name) && entry.name !== path.basename(blocked))
			unknown = true;
		if (!/^[a-f0-9]{64}\.root$/.test(entry.name)) continue;
		const file = managed(d.index, entry.name);
		const dir = fs.readFileSync(file, 'utf8');
		if (!path.isAbsolute(dir) || keyOfCache(dir) + '.root' !== entry.name)
			throw new Error('Unknown cache participant');
		const stat = fs.lstatSync(dir, { bigint: true, throwIfNoEntry: false });
		if (
			stat &&
			(stat.isSymbolicLink() || !stat.isDirectory() || stat.dev !== d.dev || fs.realpathSync(dir) !== dir)
		)
			throw new Error('Cache volume changed');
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
				if (!st.isFile() || st.dev !== d.dev || !st.ino) throw new Error('Cannot identify cache allocation');
				const name = path.basename(file);
				const part = PART.exec(name);
				const orphan = !!part && !alive(Number(part[2]));
				const size = Math.max(round(Number(st.size)), Number(st.blocks) * 512);
				if (!Number.isSafeInteger(size)) throw new Error('Unknown file allocation');
				if (part && !orphan) {
					const ceiling = Number(part[3]);
					if (!Number.isSafeInteger(ceiling)) throw new Error('Invalid reservation');
					reserved += Math.max(0, ceiling - size);
					if (part[1].endsWith('.segment')) encoder = true;
				}
				if (seen.has(st.ino)) return;
				seen.add(st.ino);
				used += size;
				if (name.includes('.segment') || name.endsWith('.proxy.mp4')) proxies += size;
				if (dir === local && !trash && st.nlink === 1n && (!part || orphan))
					candidates.push({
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
			// Legacy bundles stay intact in Trash. Include abandoned old preview temps conservatively.
			for (const area of ['trash', '.jobs', 'tmp'])
				walk(managed(dir, area), (file) => {
					if (
						/(?:^|[\\/])(?:v\d+\.(?:proxy\.mp4|jpg|peaks\.json)|poster\.jpg|(?:render|reference)\.\d+\.\d+\.png)(?:\.[a-f0-9]+\.tmp)?$/.test(
							file
						)
					)
						charge(file, true);
				});
		};
		if (dir === local) inspect();
		else withLock(managed(dir, '.lock'), inspect);
	}
	if (!fs.existsSync(record)) {
		const cost = round(Buffer.byteLength(local));
		if (used + reserved + cost <= limit && info.free >= headroom + reserved + pendingDisk + cost) {
			fs.writeFileSync(record, local, { flag: 'wx', mode: 0o600 });
			if (fs.statSync(record, { bigint: true }).dev === d.dev) used += cost;
		}
	}
	if (!fs.existsSync(record)) {
		if (!fs.existsSync(blocked)) fs.closeSync(fs.openSync(blocked, 'wx'));
	} else if (fs.existsSync(blocked)) fs.unlinkSync(blocked);
	const free = info.free - pendingDisk - reserved - headroom;
	const quota = policy.limitGB
		? Math.floor(policy.limitGB * GB) - info.used - info.reserved - info.cachePending
		: Infinity;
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
	const goal = all
		? Infinity
		: Math.max(
				shortfall,
				total >= limit * 0.9 ? total - limit * 0.8 : 0,
				total + need - limit,
				need ? need - free : 0,
				need ? need - quota : 0
			);
	let freed = 0,
		changed = false;
	for (const c of candidates.sort((a, b) => Number(b.orphan) - Number(a.orphan) || a.stamp - b.stamp)) {
		if (!c.orphan && freed >= goal) break;
		const f = managed(root, ...path.relative(root, c.file).split(path.sep));
		const st = fs.lstatSync(f, { bigint: true, throwIfNoEntry: false });
		if (!st?.isFile() || st.nlink !== 1n || st.ino !== c.ino || Number(st.mtimeMs) !== c.stamp) continue;
		try {
			fs.unlinkSync(f);
			freed += c.size;
			changed = true;
		} catch {
			/* Locked allocations stay charged. */
		}
	}
	if (changed) state = reconcile(root, d);
	return { state, freed: Math.max(0, used - state.used) };
}
/** @param {string} root @param {boolean} [clear] */
export function maintainCache(root, clear = false) {
	return locked(root, (d) => clean(root, d, 0, clear).freed);
}
/** @param {string} root */
export function cacheMeter(root) {
	try {
		return locked(root, (d) => {
			const { used, reserved, limit, proxies, candidates, unknown } = reconcile(root, d);
			return {
				used,
				reserved,
				limit,
				proxies,
				other: used - proxies,
				remaining: Math.max(0, limit - used - reserved),
				over: Math.max(0, used + reserved - limit),
				reclaimable: candidates.reduce((s, c) => s + c.size, 0),
				unknown
			};
		});
	} catch {
		return {
			used: 0,
			reserved: 0,
			limit: 0,
			proxies: 0,
			other: 0,
			remaining: 0,
			over: 0,
			reclaimable: 0,
			unknown: true
		};
	}
}

/** Read an entire bounded object under the eviction lock. The HTTP response then owns a memory copy.
 * @param {string} root @param {string} file */
export function readCache(root, file) {
	try {
		return locked(root, () => {
			const safe = managed(root, ...path.relative(root, file).split(path.sep));
			const st = fs.lstatSync(safe, { throwIfNoEntry: false });
			if (!st?.isFile() || st.size > 32 * 1024 * 1024) return;
			const data = fs.readFileSync(safe);
			if (st.nlink === 1)
				try {
					fs.utimesSync(safe, new Date(), new Date());
				} catch {
					/* Read only */
				}
			return data;
		});
	} catch {
		return undefined;
	}
}

/** @param {string} root @param {string} file @param {number} max */
export function reserveCache(root, file, max) {
	const name = path.basename(file);
	if (file !== cachePath(root, name) || !CACHE_FILE.test(name) || !Number.isSafeInteger(max) || max <= 0)
		throw new HttpError(400, 'Invalid cache reservation');
	return locked(root, (d) => {
		const proxy = name.endsWith('.segment');
		const cfg = settings(root);
		if (!cfg.cacheEnabled || (proxy && cfg.playback === 'original')) throw new HttpError(403, 'Original only');
		const ceiling = rounded(max, d.block) + 2 * d.block;
		if (ceiling > cfg.cacheGB * GB) throw new HttpError(507, 'Cache full');
		const { state: s } = clean(root, d, ceiling);
		if (proxy && s.encoder) throw new HttpError(409, 'Encoder busy');
		if (!s.registered || s.used + s.reserved + ceiling > s.limit || Math.min(s.free, s.quota) < ceiling)
			throw new HttpError(507, 'Cache full');
		const dir = managed(root, '.rr-cache');
		fs.mkdirSync(dir, { recursive: true });
		if (fs.statSync(dir, { bigint: true }).dev !== d.dev) throw new HttpError(507, 'Cache volume changed');
		const tmp = cachePath(
			root,
			name + '.' + process.pid + '.' + ceiling + '.' + newId() + '.' + threadId + '.part'
		);
		const fd = fs.openSync(tmp, 'wx', 0o600);
		let bytes = 0,
			closed = false;
		const close = () => {
			if (!closed) {
				fs.closeSync(fd);
				closed = true;
			}
		};
		return {
			/** @param {Uint8Array} chunk */
			write(chunk) {
				if (closed || bytes + chunk.byteLength > max) throw new HttpError(507, 'Cache full');
				let n = 0;
				while (n < chunk.length) {
					const written = fs.writeSync(fd, chunk, n, chunk.length - n);
					if (!written) throw new HttpError(507, 'Cache full');
					n += written;
					bytes += written;
				}
			},
			/** @param {()=>boolean} valid */
			finish(valid) {
				close();
				return locked(root, (d) => {
					const s = reconcile(root, d);
					if (
						!s.registered ||
						!bytes ||
						!valid() ||
						!s.policy.cacheEnabled ||
						(proxy && s.policy.playback !== 'auto') ||
						s.used + s.reserved > s.limit ||
						Math.min(s.free, s.quota) < 0
					)
						throw new HttpError(507, 'Cache unavailable');
					if (fs.existsSync(file)) fs.unlinkSync(tmp);
					else fs.renameSync(tmp, file);
					if (!proxy && s.used + s.reserved >= s.limit * 0.9) {
						try {
							clean(root, d);
						} catch {
							/* Retry in periodic maintenance. */
						}
					}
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
export function releaseWorkerCache(root, id) {
	locked(root, () => {
		for (const entry of entries(managed(root, '.rr-cache'))) {
			const m = PART.exec(entry.name);
			if (m && Number(m[2]) === process.pid && Number(m[5]) === id && entry.isFile())
				fs.unlinkSync(cachePath(root, entry.name));
		}
	});
}

/** Retry an over-budget import only after releasing its library lock.
 * @param {string} root @param {string} project @param {number} size */
export function reserveImport(root, project, size) {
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
