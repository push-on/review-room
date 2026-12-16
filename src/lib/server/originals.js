// Recover space for a whole project without changing its identity, URLs or notes.
// The only unlinkable media here is a re-verified redundant recovery copy under
// the library. An original is always read-only, including after a failed relink.
import fs from 'node:fs';
import path from 'node:path';
import { checkLink, entries, fingerprint, HttpError, inspectFile, managed, readJSON, SAFE, withLock, writeJSON } from './files.js';
import { sourceOf } from './media.js';
import { liveReviews } from './reviews.js';

/** @typedef {import('./core.js').Store} Store */
/** @typedef {ReturnType<typeof inspectFile>} Print */
/** @typedef {{render:Print,reference?:Print}} Sides */
/** @typedef {{aid:string, n:number, title:string, originals:Sides, copies:Sides}} Match */
/** @typedef {{pid:string, rev:number, matches:Match[]}} Plan */

/** @param {Store} store @param {string} pid */
function idle(store, pid) {
	if (liveReviews(store.root).has(pid) || entries(managed(store.root, '.jobs')).some((entry) =>
		entry.isDirectory() && readJSON(managed(store.root, '.jobs', entry.name, 'reserve.json'))?.project === pid))
		throw new HttpError(409, 'Close this project’s reviews and wait for imports before changing its storage.');
}

/** @param {Store} store @param {string} pid @param {string} aid @param {number} n */
function sidecar(store, pid, aid, n) {
	return managed(store.root, 'projects', pid, 'media', aid, 'v' + n + '.link.json');
}

/** Reconstruct managed destinations, never use paths sent by a client or from
 * a link record to identify a file for removal.
 * @param {Store} store @param {string} pid @param {string} aid @param {any} v @param {boolean} ref */
function local(store, pid, aid, v, ref) {
	if (!SAFE.test(aid) || !Number.isSafeInteger(v.n) || v.n < 1) throw new HttpError(409, 'Invalid version.');
	const prefix = 'v' + v.n;
	const leaf = ref ? v.pair?.reference : v.file;
	const suffix = typeof leaf === 'string' && leaf.startsWith(prefix + '.') ? leaf.slice(prefix.length + 1) : '';
	if (ref ? suffix !== 'reference.png' : v.image || v.pair ?
		!/^render\.(png|jpg|jpeg|webp)$/.test(suffix) : !/^(mp4|m4v|webm|mov|mp3|wav|m4a)$/.test(suffix))
		throw new HttpError(409, 'Unexpected snapshot name.');
	return sourceOf(store, pid, aid, { ...v, linked: false }, ref);
}

/** @param {string} root @param {string} file */
function outside(root, file) {
	const relative = path.relative(root, file);
	return relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative);
}

/** Scan one explicitly chosen folder. Ignore junctions, nested library data
 * and unrelated file sizes. Hash only plausible candidates, once per file.
 * @param {Store} store @param {string} pid @param {string} folder */
export function findOriginals(store, pid, folder) {
	const p = store.require(pid);
	idle(store, pid);
	if (p.keep) throw new HttpError(409, 'This project is protected.');
	if (p.assets.some((/** @type {any} */ asset) =>
		asset.versions.some((/** @type {any} */ v) => v.recoveryCopy)))
		throw new HttpError(409, 'Check existing recovery copies before another scan.');
	const root = fs.realpathSync(store.root);
	const start = fs.realpathSync(folder);
	if (!outside(root, start) || !fs.statSync(start).isDirectory())
		throw new HttpError(400, 'Choose an export folder outside this library.');
	/** @type {Map<string,string[]>} */
	const bySize = new Map();
	let count = 0;
	const pending = [start];
	while (pending.length) {
		const dir = pending.pop();
		if (!dir) break;
		for (const entry of entries(dir)) {
			if (++count > 20000) throw new HttpError(400, 'Choose a smaller export folder.');
			const file = path.join(dir, entry.name);
			if (entry.isSymbolicLink() || !outside(root, file)) continue;
			if (entry.isDirectory()) { pending.push(file); continue; }
			if (!entry.isFile() || !/\.(png|jpe?g|webp|mp4|m4v|webm|mov|mp3|wav|m4a)$/i.test(file)) continue;
			const stat = fs.lstatSync(file, { throwIfNoEntry: false });
			if (!stat?.isFile() || !stat.size) continue;
			const key = stat.size + path.extname(file).toLowerCase();
			if (!bySize.has(key)) bySize.set(key, []);
			bySize.get(key)?.push(file);
		}
	}
	/** @type {Map<string,Print>} */
	const cached = new Map();
	/** @param {string} file */
	function match(file) {
		const stat = fs.lstatSync(file, { throwIfNoEntry: false });
		if (!stat?.isFile() || stat.nlink !== 1) return;
		const possible = bySize.get(stat.size + path.extname(file).toLowerCase());
		if (!possible?.length) return;
		const copy = inspectFile(file);
		let original;
		for (const candidate of possible) {
			const found = cached.get(candidate) || fingerprint(root, candidate);
			cached.set(candidate, found);
			if (found.hash !== copy.hash) continue;
			if (original) return; // Two equally valid paths. Never guess.
			original = found;
		}
		if (original) return { original, copy };
	}
	/** @type {Match[]} */
	const matches = [];
	for (const a of p.assets) for (const v of a.versions) {
		if (v.linked || v.keep || a.keep) continue;
		const main = match(local(store, pid, a.id, v, false));
		if (!main) continue;
		const ref = v.pair ? match(local(store, pid, a.id, v, true)) : undefined;
		if (v.pair && !ref) continue;
		matches.push({ aid: a.id, n: v.n, title: a.title,
			originals: { render: main.original, reference: ref?.original },
			copies: { render: main.copy, reference: ref?.copy } });
	}
	return { pid, rev: p.rev, matches };
}

/** @param {any} project @param {number} rev */
function current(project, rev) {
	if (project.rev !== rev || project.keep)
		throw new HttpError(409, 'Project changed. Refresh storage and check again.');
}

/** @param {Store} store @param {Plan} plan */
export function linkOriginals(store, { pid, rev, matches }) {
	if (!matches.length) throw new HttpError(400, 'No exact matches.');
	return store.edit(pid, (p) => {
		current(p, rev);
		idle(store, pid);
		for (const m of matches) {
			const a = p.assets.find((/** @type {any} */ a) => a.id === m.aid);
			const v = a?.versions.find((/** @type {any} */ v) => v.n === m.n);
			if (!v || v.linked || v.keep || a.keep) throw new HttpError(409, 'A version changed or is protected.');
			for (const side of /** @type {const} */ (['render', 'reference'])) {
				if (side === 'reference' && !v.pair) continue;
				const copy = m.copies[side], original = m.originals[side];
				if (!copy || !original || copy.hash !== original.hash ||
					checkLink(copy) !== local(store, pid, a.id, v, side === 'reference') ||
					!outside(fs.realpathSync(store.root), fs.realpathSync(checkLink(original))))
					throw new HttpError(409, 'Files changed. Check the project again.');
			}
			v.linked = true;
			v.recoveryCopy = true;
		}
		// Paths are committed privately before the metadata switch. An interrupted
		// switch leaves snapshots authoritative and safe to retry.
		for (const m of matches) writeJSON(sidecar(store, pid, m.aid, m.n), m.originals);
		return { count: matches.length };
	});
}

/** Verify outside the lock, then recheck the revision and identities inside it.
 * No user-controlled per-file removal target or filename is accepted.
 * @param {Store} store @param {string} pid @param {number} rev @param {'restore'|'release'} action */
export function settleCopies(store, pid, rev, action) {
	if (action !== 'restore' && action !== 'release') throw new HttpError(400, 'Unknown recovery action.');
	const p = store.require(pid);
	current(p, rev);
	idle(store, pid);
	/** @type {{aid:string,n:number,ref:boolean,copy:Print,original?:Print}[]} */
	const checked = [];
	let count = 0;
	for (const a of p.assets) for (const v of a.versions) {
		if (!v.linked || !v.recoveryCopy) continue;
		if (v.keep || a.keep) throw new HttpError(409, 'A snapshot is protected.');
		const links = readJSON(sidecar(store, pid, a.id, v.n));
		for (const ref of v.pair ? [false, true] : [false]) {
			const file = local(store, pid, a.id, v, ref);
			const record = links?.[ref ? 'reference' : 'render'];
			if (!record) throw new HttpError(409, 'Missing verification record.');
			if (action === 'release' && !fs.existsSync(file)) {
				// Resume interrupted cleanup only while the verified link still works.
				checkLink(record);
				continue;
			}
			const copy = inspectFile(file);
			const original = action === 'release' ? fingerprint(store.root, checkLink(record)) : undefined;
			if (copy.hash !== record.hash || (original && (original.hash !== copy.hash || fs.lstatSync(file).nlink !== 1)))
				throw new HttpError(409, 'An original or snapshot changed. Recovery copies were kept.');
			checked.push({ aid: a.id, n: v.n, ref, copy, original });
		}
		count++;
	}
	if (!count) throw new HttpError(409, 'No project recovery copies.');
	const result = store.edit(pid, (project) => {
		current(project, rev);
		idle(store, pid);
		let freed = 0;
		for (const item of checked) {
			checkLink(item.copy);
			if (item.original) checkLink(item.original);
		}
		for (const item of checked) {
			const asset = project.assets.find((/** @type {any} */ a) => a.id === item.aid);
			const v = asset.versions.find((/** @type {any} */ v) => v.n === item.n);
			if (action === 'release' && item.original) {
				const file = local(store, pid, item.aid, v, item.ref);
				if (file !== checkLink(item.copy) || file === checkLink(item.original))
					throw new HttpError(409, 'Snapshot verification changed. Retry from Storage.');
				fs.unlinkSync(file);
				freed += item.copy.size;
			}
		}
		for (const a of project.assets) for (const v of a.versions) if (v.recoveryCopy) {
			if (action === 'restore') v.linked = false;
			delete v.recoveryCopy;
		}
		return { count, freed };
	});
	if (action === 'restore') withLock(path.join(store.root, '.lock'), () => {
		const fresh = store.load(pid);
		if (!fresh) return;
		for (const { aid, n, ref } of checked) {
			if (ref) continue;
			const a = fresh.assets.find((/** @type {any} */ a) => a.id === aid);
			const v = a?.versions.find((/** @type {any} */ v) => v.n === n);
			if (v && !v.linked) fs.rmSync(sidecar(store, pid, aid, n), { force: true });
		}
	});
	return result;
}
