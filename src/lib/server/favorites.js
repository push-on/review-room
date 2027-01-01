// Owner-only stars. A separate small index keeps discovery independent of the
// number of unstarred projects and never edits a project's review activity.
import path from 'node:path';
import { SAFE, HttpError, managed, readJSON, writeJSON, withLock } from './files.js';

/** @typedef {import('./core.js').Store} Store */
/** @typedef {import('../types.js').Asset} Asset */
/** @typedef {import('../types.js').Project} Project */
/** @typedef {{revision:number,keys:string[],removed:string[]}} Index */
/** @typedef {{project?:string,kind?:string,query?:string,limit?:number,offset?:number,include_paths?:boolean}} Search */
/** Resolve originals on demand for owner-only local tools. Never mutate the cached version.
 * @param {Store} store @param {string} pid @param {string} aid @param {import('../types.js').Version} v */
export function originalPaths(store, pid, aid, v) {
	try { return store.checkSource(pid, aid, v); }
	catch { return { unavailable: true }; }
}

export const favoriteKinds = ['all', 'image', 'pair', 'video', 'audio', 'project'];

/** @param {unknown} key */
function valid(key) {
	if (typeof key !== 'string') return false;
	const parts = key.split('/');
	return parts.length <= 2 && parts.every((part) => SAFE.test(part));
}

/** @param {Store} store @returns {Index} */
function readIndex(store) {
	const index = readJSON(managed(store.root, 'favorites.json'), { revision: 0, keys: [], removed: [] });
	if (
		!Number.isSafeInteger(index?.revision) || index.revision < 0 ||
		!Array.isArray(index.keys) || !index.keys.every(valid) ||
		!Array.isArray(index.removed) || !index.removed.every(valid)
	) throw new HttpError(409, 'Could not read the favourites index');
	return index;
}

/** @param {Store} store */
export function favoriteState(store) {
	const { revision, keys } = readIndex(store);
	return { revision, keys };
}

/** One operation per click. Never let a stale tab overwrite someone else's list.
 * Import legacy browser selections by union. An old profile cannot undo a later explicit removal.
 * @param {Store} store @param {{key:string, favorite:boolean} | {import:string[]}} change */
export function updateFavorites(store, change) {
	const importing = 'import' in change;
	if (importing) {
		if (!Array.isArray(change.import) || !change.import.every(valid))
			throw new HttpError(400, 'Expected project or project/asset identifiers');
	} else if (!valid(change.key) || typeof change.favorite !== 'boolean') {
		throw new HttpError(400, 'Expected a project or project/asset key and a boolean favorite');
	}
	return withLock(path.join(store.root, '.lock'), () => {
		const index = readIndex(store);
		const keys = new Set(index.keys);
		const removed = new Set(index.removed);
		if (importing) {
			for (const key of change.import) if (!removed.has(key)) keys.add(key);
		} else if (change.favorite) {
			const [pid, aid] = change.key.split('/');
			const project = store.require(pid);
			if (aid && !project.assets.some((/** @type {Asset} */ a) => a.id === aid && a.versions.length))
				throw new HttpError(404, 'Asset not found');
			removed.delete(change.key);
			keys.add(change.key);
		} else {
			if (keys.delete(change.key)) removed.add(change.key);
		}
		if (index.keys.length !== keys.size || index.removed.length !== removed.size) {
			index.keys = [...keys];
			index.removed = [...removed];
			index.revision++;
			writeJSON(managed(store.root, 'favorites.json'), index);
		}
		return { revision: index.revision, keys: index.keys };
	});
}

/** Look up only the latest active revision of explicitly starred assets. Only
 * local CLI/MCP callers may opt in to resolving original paths, after paging.
 * @param {Store} store @param {Search} [options] */
export function listFavorites(store, options = {}) {
	const { project = '', query = '', kind = 'all', offset = 0, limit = 50, include_paths = false } = options;
	if (typeof project !== 'string' || typeof query !== 'string' || !favoriteKinds.includes(kind) ||
		typeof include_paths !== 'boolean' || !Number.isSafeInteger(limit) || limit < 1 || limit > 200 ||
		!Number.isSafeInteger(offset) || offset < 0)
		throw new HttpError(400, 'Use a valid media type, a limit from 1 to 200 and a non-negative offset');
	const { revision, keys } = favoriteState(store);
	const scope = project.trim().toLowerCase();
	const byId = scope && keys.some((key) => key === scope || key.startsWith(scope + '/'));
	const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
	/** @type {Map<string,{project:Project,assets:Map<string,Asset>} | null>} */
	const cache = new Map();
	const favorites = [];
	let total = 0;
	for (let i = keys.length - 1; i >= 0; i--) {
		const [pid, aid] = keys[i].split('/');
		if (byId && pid !== scope) continue;
		if (kind === 'project' && aid) continue;
		if (!aid && kind !== 'all' && kind !== 'project') continue;
		if (!cache.has(pid)) {
			/** @type {Project | null} */
			const p = store.snapshot(pid);
			const match = p && (!scope || pid === scope || p.title.toLowerCase() === scope);
			cache.set(pid, match ? { project: p, assets: new Map(p.assets.map((a) => [a.id, a])) } : null);
		}
		const entry = cache.get(pid);
		if (!entry) continue; // Archived or out of scope.
		const p = entry.project;
		const a = aid ? entry.assets.get(aid) : undefined;
		const v = a?.versions.at(-1);
		if (aid && !v) continue; // In Trash, including the last version of an asset.
		const type = !v ? 'project' : v.pair ? 'pair' : v.kind || 'video';
		if (kind !== 'all' && kind !== type && !(kind === 'image' && type === 'pair')) continue;
		if (terms.length) {
			const text = [pid, p.title, aid, a?.title, v?.name, v?.pair?.name].join(' ').toLowerCase();
			if (!terms.every((term) => text.includes(term))) continue;
		}
		total++;
		if (total <= offset || favorites.length >= limit) continue;
		const base = { project: pid, project_title: p.title, kind: type };
		const url = '/p/' + pid;
		if (!v || !a) {
			favorites.push({ ...base, title: p.title, url });
			continue;
		}
		const paths = include_paths ? originalPaths(store, pid, aid, v) : {};
		favorites.push({
			...base, asset: aid, title: a.title, version: v.n, name: v.name, status: v.status,
			url: url + '/a/' + aid + '?v=' + v.n, ...paths
		});
	}
	return {
		total, offset, next_offset: total > offset + favorites.length ? offset + favorites.length : null,
		favorites,
		...(revision ? {} : { hint: 'No synced stars yet. Open this library once in the owner browser where images were starred.' })
	};
}
