import path from 'node:path';
import fs from 'node:fs';
import { entries, HttpError, managed, newId, now, readJSON, SAFE, walk, writeJSON, withLock } from './files.js';
import { liveReviews } from './reviews.js';
import { cacheMeter, maintainCache } from './cache.js';
import { scan, settings, validate, reapJobs } from './space.js';

/** @typedef {import('./core.js').Store} Store */
/** @typedef {{pid:string,aid?:string,v?:number}} Target */
/** @typedef {ReturnType<typeof scan>} Scan */
/** @typedef {ReturnType<typeof settings>} Policy */
const DAY = 86400000;
export const PROJECTS_ONLY = 'Only whole projects can be removed. Original files stay on disk.';

/** Reject stale clients and partial selections before any files move.
 * @param {Target & {rev?: number}} target */
export function requireProject(target) {
	if (!target || typeof target !== 'object' || Array.isArray(target) ||
		Object.keys(target).some((key) => key !== 'pid' && key !== 'rev') ||
		target.aid !== undefined || target.v !== undefined)
		throw new HttpError(403, PROJECTS_ONLY);
	guard(target);
	if (target.rev !== undefined && (!Number.isSafeInteger(target.rev) || target.rev < 0))
		throw new HttpError(400, 'Invalid project revision');
}
const ITEM = /^[0-9a-f]{20}$/;
const LEGACY = /^\d{4}-\d\d-\d\d-\d\d-\d\d-\d\d-[a-z0-9-]+$/;

/** @param {string} date */
function stamp(date) {
	return date && typeof date === 'string' ? Date.parse(date.replace(' ', 'T')) : NaN;
}
/** @param {Target} t */
function guard(t) {
	if (
		typeof t.pid !== 'string' ||
		!SAFE.test(t.pid) ||
		(t.aid !== undefined && (typeof t.aid !== 'string' || !SAFE.test(t.aid))) ||
		(t.v !== undefined && (!t.aid || !Number.isSafeInteger(t.v) || t.v < 1))
	)
		throw new HttpError(400, 'Choose a valid project, asset or version');
}
/** @param {Target} t */
export const keyOf = (t) => [t.pid, t.aid, t.v].filter(Boolean).join('/');
/** @param {any} a @param {number} v */
const versionOf = (a, v) => a.versions.find((/** @type {any} */ item) => item.n === v);
/** @param {any} p @param {string} aid */
const assetOf = (p, aid) => p.assets.find((/** @type {any} */ item) => item.id === aid);

/** Protection is inherited, but toggling a parent must leave explicit child flags intact.
 * @param {Store} store @param {Target} target @param {boolean} enabled */
export function protect(store, target, enabled) {
	guard(target);
	if (typeof enabled !== 'boolean') throw new HttpError(400, 'Choose a protection setting');
	store.edit(target.pid, (p) => {
		const asset = target.aid ? assetOf(p, target.aid) : null;
		const item = target.v ? asset && versionOf(asset, target.v) : target.aid ? asset : p;
		if (!item) throw new HttpError(404, 'No such item');
		item.keep = enabled;
		if (!enabled) item.activity = now();
	});
}

/** Flatten into rows for both policy evaluation and the storage inspector.
 * @param {any} p @param {Policy} cfg @param {Set<string>} busy @param {number} time */
export function evaluate(p, cfg, busy, time) {
	const pid = p.id;
	const referenced = new Set();
	for (const asset of p.assets)
		for (const ref of asset.references || []) referenced.add(ref.asset + '/' + ref.version);
	const activity = [stamp(p.created), stamp(p.activity || p.updated)];
	/** @type {Map<string,any[]>} */
	const comments = new Map();
	for (const c of p.comments) {
		const k = c.asset + '/' + c.v;
		if (!comments.has(k)) comments.set(k, []);
		comments.get(k)?.push(c);
	}
	const rows = [];
	for (const a of p.assets) {
		const aid = a.id;
		for (let i = 0; i < a.versions.length; i++) {
			const v = a.versions[i],
				next = a.versions[i + 1];
			const notes = comments.get(aid + '/' + v.n) || [];
			const open = notes.filter((c) => c.status === 'open').length;
			const events = [stamp(v.created), stamp(v.activity || v.created)];
			if (v.status_at) events.push(stamp(v.status_at));
			if (a.activity) events.push(stamp(a.activity));
			if (next) events.push(stamp(next.created));
			for (const c of notes) {
				events.push(stamp(c.created));
				if (c.edited) events.push(stamp(c.edited));
				if (c.status_at) events.push(stamp(c.status_at));
				// Old clients did not record when a thread was resolved.
				if (c.status === 'resolved' && !c.status_at) events.push(stamp(p.updated));
				for (const r of c.replies || []) events.push(stamp(r.created));
			}
			const last = events.reduce((a, b) => Math.max(a, b), -Infinity);
			activity.push(last);
			const protectedBy = p.keep ? 'project' : a.keep ? 'asset' : v.keep ? 'version' : '';
			const skip = v.recoveryCopy ? 'Recovery copy pending' : protectedBy
				? 'Protected ' + protectedBy
				: referenced.has(aid + '/' + v.n)
					? 'Attached reference'
					: v.status === 'approved'
						? 'Approved'
						: open
							? 'Open notes'
							: busy.has(pid)
								? 'Active review or import'
								: !Number.isFinite(last)
									? 'Unknown activity'
									: '';
			// Version activity still contributes to project eligibility. A version
			// is never a removal candidate on its own.
			const due = null;
			const target = { pid, aid, v: v.n };
			rows.push({
				...target,
				key: keyOf(target),
				project: p.title,
				asset: a.title,
				name: v.name,
				status: v.status,
				rev: p.rev || 0,
				canTrashVersion: v.status === 'rejected' && a.versions.length > 1 && !protectedBy &&
					!v.recoveryCopy && !referenced.has(aid + '/' + v.n),
				kind: v.pair ? 'pair' : v.kind || 'video',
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
	const last = activity.reduce((a, b) => Math.max(a, b), -Infinity);
	const blocked =
		rows.find((r) => r.skip)?.skip ||
		(!rows.length ? 'Empty project' : !Number.isFinite(last) ? 'Unknown activity' : '');
	const due = blocked ? null : last + cfg.days * DAY;
	return { rows, blocked, due, eligible: cfg.inactive && due !== null && time >= due };
}

/** @param {Store} store @param {string} id */
function trashPath(store, id) {
	if (typeof id !== 'string' || (!ITEM.test(id) && !LEGACY.test(id)))
		throw new HttpError(400, 'Invalid Trash ID');
	return managed(store.root, 'trash', id);
}

/** @param {Store} store @param {Scan} info @param {Policy} cfg @param {number} time */
function binList(store, info, cfg, time) {
	const items = [];
	for (const d of entries(path.join(store.root, 'trash'))) {
		if (!d.isDirectory() || (!ITEM.test(d.name) && !LEGACY.test(d.name))) continue;
		const id = d.name,
			dir = trashPath(store, id);
		const m = readJSON(managed(dir, 'removed.json'));
		if (!m) continue;
		const legacy = LEGACY.test(id);
		if (legacy ? !m.asset || !Array.isArray(m.comments) : m.format !== 3 || m.id !== id) continue;
		const date = legacy ? null : m.removed;
		const whole = !legacy && m.whole === true;
		const due =
			whole && cfg.purge && cfg.purgeSince && date >= cfg.purgeSince && m.phase === 'stored'
				? date + cfg.trashDays * DAY
				: null;
		const names = legacy
			? entries(dir)
					.filter((e) => e.name !== 'removed.json')
					.map((e) => e.name)
			: m.assets.flatMap((/** @type {any} */ a) =>
					a.versions.map(
						(/** @type {any} */ v) =>
							`${a.title} · v${v.n} · ${v.name}${v.linked ? v.recoveryCopy ? ' (linked with backup)' : ' (link only)' : ''}`
					)
				);
		items.push({
			id,
			legacy,
			whole,
			...(m.selectedVersion ? { asset: m.assets[0].id, version: m.selectedVersion } : {}),
			manualPurge: whole || (!legacy && selectedAssetEntry(m)),
			title: legacy ? m.asset.title || id : m.title,
			project: m.project?.title || '',
			date,
			due,
			pid: m.pid || '',
			eligible: due !== null && due <= time,
			phase: legacy ? 'legacy' : m.phase,
			names,
			comments: m.comments.length,
			bytes: info.sizes.get('trash/' + id) || 0,
			reclaim: info.reclaim.get('trash/' + id) || 0
		});
	}
	return items.sort((a, b) => b.date - a.date);
}

/** @param {Store} store @param {string[]} [active] @param {Record<string,unknown>} [changes] @param {number} [time] */
export function inventory(store, active = [], changes = {}, time = Date.now()) {
	const cfg = validate(settings(store.root), changes);
	const info = scan(store.root);
	const busy = new Set([...info.active, ...active, ...liveReviews(store.root)]);
	const rows = [],
		projects = [];
	/** @type {(Target & {rev:number})[]} */
	const candidates = [];
	for (const pid of store.ids()) {
		const p = store.load(pid);
		if (!p) continue;
		const data = evaluate(p, cfg, busy, time);
		let bytes = 0;
		for (const row of data.rows) {
			const size = info.sizes.get(row.key) || 0;
			bytes += size;
			rows.push({
				...row,
				bytes: size,
				reclaim: info.reclaim.get(row.key) || 0,
				whole: data.eligible,
				projectDue: data.due
			});
		}
		projects.push({
			pid,
			title: p.title,
			rev: p.rev || 0,
			keep: !!p.keep,
			mode: p.mode || '',
			bytes,
			due: data.due,
			skip: data.blocked,
			eligible: data.eligible
		});
		if (data.eligible) candidates.push({ pid, rev: p.rev || 0 });
	}
	return {
		root: store.root,
		policy: cfg,
		used: info.used,
		free: info.free,
		bytes: info.bytes,
		reserved: info.reserved,
		bundles: info.bundles,
		evictable: info.evictable,
		cache: cacheMeter(store.root),
		rows,
		projects,
		candidates,
		trash: binList(store, info, cfg, time),
		log: /** @type {any[]} */ (readJSON(path.join(store.root, 'cleanup-log.json'), []))
	};
}

/** Only known files belonging to the requested version ever enter a removal manifest.
 * @param {any} v */
function files(v) {
	const names =
		v.linked && !v.recoveryCopy && !v.pair && v.kind !== 'image'
			? []
			: [v.pair ? `v${v.n}.pair` : v.kind === 'image' ? `v${v.n}.image` : v.file];
	if (v.poster && !v.pair && v.kind !== 'image') names.push(v.poster);
	names.push(`v${v.n}.link.json`); // Also cover a recovery switch interrupted before metadata commit.
	names.push(`v${v.n}.peaks.json`, `v${v.n}.proxy.mp4`, `v${v.n}.transcript.json`);
	return names;
}

/** @param {Store} store @param {any} m @param {boolean} restore */
function transfer(store, m, restore) {
	const dir = trashPath(store, m.id);
	for (const { aid, name } of m.files) {
		if (
			!SAFE.test(aid) ||
			!/^v\d+\.(?:pair|image|link\.json|peaks\.json|transcript\.json|proxy\.mp4|mp4|mov|m4v|webm|jpg|mp3|wav|m4a)$/.test(name)
		)
			throw new HttpError(409, 'Invalid file in Trash');
		const from = managed(store.root, 'projects', m.pid, 'media', aid, name);
		const to = managed(dir, 'files', aid, name);
		const [src, dst] = restore ? [to, from] : [from, to];
		if (fs.existsSync(dst)) {
			if (fs.existsSync(src)) throw new HttpError(409, 'The destination is already occupied');
			continue; // Already moved before an interruption.
		}
		if (!fs.existsSync(src)) throw new HttpError(409, 'A file is missing. No existing review was overwritten.');
		fs.mkdirSync(path.dirname(dst), { recursive: true });
		fs.renameSync(src, dst);
	}
}

/** Remove just the manifest and known empty directories after a successful restore.
 * @param {Store} store @param {any} m */
function finishRestore(store, m) {
	const dir = trashPath(store, m.id);
	for (const d of entries(path.join(dir, 'files'))) fs.rmdirSync(managed(dir, 'files', d.name));
	if (fs.existsSync(path.join(dir, 'files'))) fs.rmdirSync(path.join(dir, 'files'));
	fs.unlinkSync(path.join(dir, 'removed.json'));
	fs.rmdirSync(dir);
}

/** Metadata commit is the journal's decision point. Resume both directions after a crash.
 * @param {Store} store @param {any} m */
function recover(store, m) {
	const raw = readJSON(managed(store.root, 'projects', m.pid, 'project.json'));
	if (!raw) throw new HttpError(409, 'Parent record missing. Restore cannot continue.');
	const applied = raw.lastTransfer === m.token;
	const live = m.phase === 'restoring' ? applied : !applied;
	transfer(store, m, live);
	if (live) finishRestore(store, m);
	else writeJSON(path.join(trashPath(store, m.id), 'removed.json'), { ...m, phase: 'stored' });
}

/** @param {Store} store */
export function recoverLibrary(store) {
	return withLock(path.join(store.root, '.lock'), () => {
		reapJobs(store.root);
		liveReviews(store.root, true);
		for (const d of entries(path.join(store.root, 'trash'))) {
			if (!d.isDirectory() || !ITEM.test(d.name)) continue;
			const m = readJSON(managed(trashPath(store, d.name), 'removed.json'));
			if (m?.format === 3 && m.id === d.name && ['moving', 'restoring'].includes(m.phase)) recover(store, m);
		}
	});
}

/** @param {Store} store @param {Target & {rev?:number}} target @param {number} [time] @param {{daily?:boolean,busy:Set<string>}} [automatic] */
export function moveToTrash(store, target, time = Date.now(), automatic) {
	requireProject(target);
	return transferSelection(store, target, time, automatic);
}

/** @typedef {{asset:string,version:number}} VersionItem */

/** @param {Store} store @param {string} pid */
function importing(store, pid) {
	return entries(path.join(store.root, '.jobs')).some(d => d.isDirectory() &&
		readJSON(path.join(store.root, '.jobs', d.name, 'reserve.json'))?.project === pid);
}

/** @param {Store} store @param {string} pid @param {string} aid @param {any} version */
function manifestFiles(store, pid, aid, version) {
	const moves = [];
	for (const name of files(version)) {
		const file = managed(store.root, 'projects', pid, 'media', aid, name);
		const stat = fs.lstatSync(file, { throwIfNoEntry: false });
		if (stat && (/\.(image|pair)$/.test(name) ? !stat.isDirectory() : !stat.isFile()))
			throw new HttpError(409, 'Unexpected media entry. Inspect this version before removing it.');
		if (stat) moves.push({ aid, name });
	}
	return moves;
}

// A later transfer must not overwrite the commit token needed by an interrupted journal.
/** @param {Store} store @param {string} pid */
function pendingTransfer(store, pid) {
	for (const d of entries(path.join(store.root, 'trash'))) {
		if (!d.isDirectory() || !ITEM.test(d.name)) continue;
		const m = readJSON(managed(trashPath(store, d.name), 'removed.json'));
		if (m?.pid === pid && ['moving', 'restoring'].includes(m.phase))
			return 'Trash recovery required for ' + d.name;
	}
	return '';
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
			writeJSON(path.join(dir, 'removed.json'), m);
			prepared.push(m);
		}
		for (const m of prepared) transfer(store, m, false);
		store._save(p);
		for (const m of prepared)
			writeJSON(path.join(trashPath(store, m.id), 'removed.json'), { ...m, phase: 'stored' });
	} catch (error) {
		const pending = [];
		for (const m of prepared) {
			try { recover(store, m); } catch { pending.push(m.id); }
		}
		const committed = readJSON(managed(store.root, 'projects', p.id, 'project.json'))?.lastTransfer === p.lastTransfer;
		if (pending.length) throw new HttpError(500,
			(committed ? 'Removal committed' : 'Removal not committed') +
			'. Trash recovery required for ' + pending.join(', ') + '. Run library recovery before retrying.');
		if (!committed) throw error;
	}
}

/** @param {Store} store @param {{pid:string,aid:string,v:number,rev:number}} target */
export function trashVersion(store, target) {
	if (!target) throw new HttpError(400, 'Select a version');
	const result = trashVersions(store, { project: target.pid, rev: target.rev,
		items: [{ asset: target.aid, version: target.v }] });
	if (!result.ok) throw new HttpError(409, result.blockers.join('. '));
	return result.removed[0].trash_id;
}

/** @param {Store} store @param {{project:string,rev:number,items:VersionItem[],dry_run?:boolean}} request */
export function trashVersions(store, { project, rev, items, dry_run = false }) {
	return withLock(path.join(store.root, '.lock'), () => {
		guard({ pid: project });
		if (!Number.isSafeInteger(rev) || rev < 0 || !Array.isArray(items) || !items.length ||
			typeof dry_run !== 'boolean') throw new HttpError(400, 'Select versions and a current revision');
		const p = store.require(project);
		/** @type {Map<string,Set<number>>} */
		const groups = new Map();
		/** @type {string[]} */
		const blockers = [];
		if (rev !== (p.rev || 0)) blockers.push('The project changed. Review your selection and try again');
		const pending = pendingTransfer(store, project);
		if (pending) blockers.push(pending);
		if (importing(store, project)) blockers.push('An import is in progress');
		for (const item of items) {
			if (!item || typeof item.asset !== 'string' || !SAFE.test(item.asset) ||
				!Number.isSafeInteger(item.version) || item.version < 1 ||
				Object.keys(item).some(k => k !== 'asset' && k !== 'version'))
				throw new HttpError(400, 'Each target needs an asset ID and a positive version number');
			const numbers = groups.get(item.asset) || new Set();
			if (numbers.has(item.version)) blockers.push('Duplicate target ' + item.asset + ' V' + item.version);
			numbers.add(item.version);
			groups.set(item.asset, numbers);
		}
		const referenced = new Set();
		for (const source of p.assets)
			for (const ref of source.references || []) referenced.add(ref.asset + '/' + ref.version);
		for (const [id, numbers] of groups) {
			const a = assetOf(p, id);
			if (a && a.versions.every((/** @type {any} */ v) => numbers.has(v.n)))
				blockers.push(id + ' Cannot remove the last version');
		}
		const token = newId(), removed = Date.now();
		/** @type {any[]} */
		const manifests = [];
		const targets = items.map(({ asset, version }) => {
			const a = assetOf(p, asset), v = a && versionOf(a, version);
			const comments = p.comments.filter((/** @type {any} */ c) => c.asset === asset && c.v === version);
			const prefix = asset + ' V' + version + ' ';
			if (!v) blockers.push(prefix + 'Review no longer exists');
			else {
				if (v.status !== 'rejected') blockers.push(prefix + 'Only rejected versions can be moved');
				if (p.keep || a.keep || v.keep) blockers.push(prefix + 'Remove protection first');
				if (v.recoveryCopy) blockers.push(prefix + 'Recovery copy pending');
				if (referenced.has(asset + '/' + version)) blockers.push(prefix + 'Attached reference');
				try {
					const moves = manifestFiles(store, project, asset, v);
					manifests.push({ format: 3, id: newId() + newId(), token, phase: 'moving', pid: project,
						removed, files: moves, assets: [{ ...a, versions: [v] }], comments,
						project: { title: p.title, created: p.created }, whole: false, selectedVersion: version,
						title: a.title + ' / V' + version });
				} catch { blockers.push(prefix + 'Unexpected media entry'); }
			}
			return { asset, version, comments: comments.map((/** @type {any} */ c) => ({
				id: c.id, replies: c.replies?.length || 0
			})) };
		});
		const result = { project, rev: p.rev || 0, dry_run, targets, blockers, ok: !blockers.length,
			removed: /** @type {(VersionItem & {trash_id:string})[]} */ ([]) };
		if (dry_run || !result.ok) return result;
		for (const [id, numbers] of groups) {
			const a = assetOf(p, id);
			reserveNumbers(p, a);
			if (numbers.has(a.cover)) delete a.cover;
			a.versions = a.versions.filter((/** @type {any} */ v) => !numbers.has(v.n));
		}
		p.comments = p.comments.filter((/** @type {any} */ c) => !groups.get(c.asset)?.has(c.v));
		commitTransfers(store, p, manifests);
		result.rev = p.rev;
		result.removed = items.map((item, i) => ({ ...item, trash_id: manifests[i].id }));
		return result;
	});
}

/** @param {any} p @param {any} a */
function reserveNumbers(p, a) {
	a.highest = Math.max(a.highest || 0, p.versionNumbers?.[a.id] || 0,
		...a.versions.map((/** @type {any} */ x) => x.n));
	(p.versionNumbers ||= {})[a.id] = a.highest;
}

/** Asset removal is only reachable through the revision-checked selection route.
 * @param {Store} store @param {Target & {rev?:number}} target @param {number} time @param {{daily?:boolean,busy:Set<string>}} [automatic] */
function transferSelection(store, target, time, automatic) {
	const { pid, aid } = target;
	return withLock(path.join(store.root, '.lock'), () => {
		const p = store.require(pid);
		if (target.rev !== undefined && (p.rev || 0) !== target.rev)
			throw new HttpError(409, 'The project changed. Review your selection and try again.');
		const pending = pendingTransfer(store, pid);
		if (pending) throw new HttpError(409, pending);
		if (importing(store, pid)) throw new HttpError(409, 'An import is in progress');
		if (automatic) {
			const policy = settings(store.root);
			if (automatic.daily && !policy.cleanup) throw new HttpError(409, 'Cleanup was disabled');
			if (liveReviews(store.root).has(pid)) throw new HttpError(409, 'A review just opened');
			const current = evaluate(p, policy, automatic.busy, time);
			if (!current.eligible)
				throw new HttpError(409, 'No longer eligible for cleanup');
		}
		const assets = [];
		/** @type {{aid:string,name:string}[]} */
		const moves = [];
		if (p.keep) throw new HttpError(409, 'Remove project protection first');
		for (const a of p.assets) {
			if (aid && a.id !== aid) continue;
			const versions = a.versions;
			if (!versions.length) continue;
			if (a.keep || versions.some((/** @type {any} */ x) => x.keep))
				throw new HttpError(409, 'Remove protection first');
			// Keep the high-water mark in the parent even if every version is in a different Trash entry.
			reserveNumbers(p, a);
			assets.push({ ...a, versions });
			for (const x of versions) moves.push(...manifestFiles(store, pid, a.id, x));
		}
		const id = newId() + newId();
		if (aid && !assets.length) throw new HttpError(404, 'Review no longer exists');
		const matches = (/** @type {any} */ c) => c.asset === aid;
		const comments = aid ? p.comments.filter(matches) : p.comments;
		const m = {
			format: 3,
			id,
			token: newId(),
			phase: 'moving',
			pid,
			removed: time,
			files: moves,
			assets,
			comments,
			project: { title: p.title, created: p.created },
			whole: !aid,
			...(aid ? { selectedAsset: aid } : {}),
			title: aid ? assets[0].title : p.title
		};
		p.reserved = [...new Set([...(p.reserved || []), ...assets.map((a) => a.id)])];
		p.assets = aid ? p.assets.filter((/** @type {any} */ a) => a.id !== aid) : [];
		p.comments = aid ? p.comments.filter((/** @type {any} */ c) => !matches(c)) : [];
		if (!aid) p.archived = id;
		commitTransfers(store, p, [m]);
		return id;
	});
}

/** Each card gets its own restorable entry. Only the exact entries created here can be purged.
 * @param {Store} store
 * @param {{scope:'asset'|'project',items:(Target & {rev:number})[], permanent:boolean, confirm?:string}} request */
export function removeSelection(store, { scope, items, permanent, confirm }) {
	if (scope !== 'project' && scope !== 'asset') throw new HttpError(403, PROJECTS_ONLY);
	if (typeof permanent !== 'boolean' || !Array.isArray(items) || !items.length)
		throw new HttpError(400, 'Select projects or assets first');
	if (permanent && confirm !== 'permanently-delete')
		throw new HttpError(400, 'Confirm permanent deletion');
	const keys = new Set();
	// Every card in an asset batch must be from the same project revision.
	let movedAssets = 0;
	for (const item of items) {
		if (scope === 'project') requireProject(item);
		else {
			if (!item || typeof item !== 'object' || Array.isArray(item) ||
				Object.keys(item).some(k => !['pid','aid','rev'].includes(k)) ||
				!item.aid || !Number.isSafeInteger(item.rev) || item.rev < 0 ||
				item.pid !== items[0].pid || item.rev !== items[0].rev)
				throw new HttpError(400, 'Select assets in one current project');
			guard(item);
		}
		if (item.rev === undefined || keys.has(keyOf(item)))
			throw new HttpError(400, 'Select each project once with its current revision');
		keys.add(keyOf(item));
	}
	/** @type {string[]} */
	const removed = [], trash = [];
	/** @type {{key:string,message:string}[]} */
	const failures = [];
	let freed = 0, pending = 0;
	for (const item of items) {
		const key = keyOf(item);
		try {
			const id = transferSelection(store, { ...item, rev: item.rev + movedAssets }, Date.now());
			if (scope === 'asset') movedAssets++;
			removed.push(key);
			if (!permanent) trash.push(id);
			else freed += purge(store, id);
		} catch (error) {
			// A locked file may leave a retryable Trash entry after a successful move.
			if (removed.at(-1) === key) pending++;
			failures.push({ key, message: error instanceof HttpError ? error.message : 'Could not complete removal' });
		}
	}
	return { removed, trash, freed, pending, failures };
}

/** @param {Store} store @param {string} id */
export function restore(store, id) {
	return withLock(path.join(store.root, '.lock'), () => {
		const dir = trashPath(store, id),
			file = managed(dir, 'removed.json');
		const m = readJSON(file);
		if (!m || m.format !== 3 || m.id !== id)
			throw new HttpError(
				409,
				'This legacy entry lacks the original version records. Restore manually from the data folder.'
			);
		if (['moving', 'restoring'].includes(m.phase)) return recover(store, m);
		if (m.phase !== 'stored') throw new HttpError(409, 'Purge already started');
		const pending = pendingTransfer(store, m.pid);
		if (pending) throw new HttpError(409, pending);
		const p = readJSON(managed(store.root, 'projects', m.pid, 'project.json'));
		if (
			!p ||
			p.id !== m.pid ||
			(p.archived && p.archived !== id && fs.existsSync(trashPath(store, p.archived)))
		)
			throw new HttpError(409, 'Restore the parent project first');
		const relevant = new Set(p.comments.map((/** @type {any} */ c) => c.id));
		if (m.comments.some((/** @type {any} */ c) => relevant.has(c.id)))
			throw new HttpError(409, 'Comment IDs already in use');
		for (const saved of m.assets) {
			let asset = assetOf(p, saved.id);
			if (!asset) {
				asset = { ...saved, versions: [] };
				if (m.selectedVersion) delete asset.cover;
				if (asset.folder && !p.folders?.some((/** @type {any} */ f) => f.id === asset.folder)) delete asset.folder;
				p.assets.push(asset);
			}
			for (const v of saved.versions) {
				if (versionOf(asset, v.n)) throw new HttpError(409, 'Version is already in use');
				asset.versions.push({ ...v, activity: now() });
			}
			asset.highest = Math.max(
				asset.highest || 0,
				saved.highest || 0,
				Number(p.versionNumbers?.[saved.id]) || 0,
				...asset.versions.map((/** @type {any} */ v) => v.n)
			);
			asset.versions.sort((/** @type {any} */ a, /** @type {any} */ b) => a.n - b.n);
		}
		p.comments.push(...m.comments);
		delete p.archived;
		for (const f of m.files) {
			if (
				!fs.existsSync(managed(dir, 'files', f.aid, f.name)) ||
				fs.existsSync(managed(store.root, 'projects', m.pid, 'media', f.aid, f.name))
			)
				throw new HttpError(409, 'Missing file or destination conflict. No files were replaced.');
		}
		m.phase = 'restoring';
		m.token = p.lastTransfer = newId();
		writeJSON(file, m);
		try {
			transfer(store, m, true);
			store._save(p);
		} catch (e) {
			recover(store, m);
			throw e;
		}
		finishRestore(store, m);
	});
}

/** @param {any} m */
function selectedAssetEntry(m) {
	return m.whole === false && typeof m.selectedAsset === 'string' && SAFE.test(m.selectedAsset) &&
		m.assets?.length === 1 && m.assets[0].id === m.selectedAsset;
}

/** Purge only recognised entries, preserving a retryable manifest until all media is gone.
 * @param {Store} store @param {string} id @param {number} [time] */
export function purge(store, id, time) {
	return withLock(path.join(store.root, '.lock'), () => {
		const dir = trashPath(store, id),
			file = managed(dir, 'removed.json');
		const m = readJSON(file);
		const legacy = LEGACY.test(id);
		if (
			!m ||
			(legacy
				? !m.asset || !Array.isArray(m.comments)
				: m.format !== 3 || m.id !== id || !['stored', 'purging'].includes(m.phase))
		)
			throw new HttpError(409, 'Unrecognised or incomplete Trash entry');
		if (legacy || (m.whole !== true && (time !== undefined || !selectedAssetEntry(m)))) throw new HttpError(403, PROJECTS_ONLY);
		if (time !== undefined) {
			const cfg = settings(store.root);
			if (
				!cfg.purge ||
				!cfg.purgeSince ||
				!(m.removed >= cfg.purgeSince) ||
				time < m.removed + cfg.trashDays * DAY
			)
				throw new HttpError(409, 'Trash retention has changed');
		}
		/** @type {Set<string>} */
		const allowed = new Set((m.files || []).map((/** @type {any} */ f) => 'files/' + f.aid + '/' + f.name));
		/** @type {string[]} */
		const paths = [];
		/** @param {string} d */
		function collect(d) {
			for (const child of entries(d)) {
				const f = managed(d, child.name);
				if (f === file) continue;
				const rel = path.relative(dir, f).split(path.sep).join('/');
				if (child.isDirectory()) {
					const expected = rel === 'files' ||
							[...allowed].some(
								(name) =>
									name.startsWith(rel + '/') || (name === rel && /\.(image|pair)$/.test(rel))
							);
					if (!expected)
						throw new HttpError(
							409,
							'Unexpected directory in Trash. Inspect the data folder before retrying.'
						);
					collect(f);
					paths.push(f);
					continue;
				}
				const parts = rel.split('/');
				const base = parts.slice(0, 3).join('/');
				const known = allowed.has(base) &&
						(base === rel ||
							(parts.length === 4 &&
								/\.(pair|image)$/.test(base) &&
								/^(poster\.jpg|(render|reference)(\.\d+\.\d+)?\.(png|jpg|jpeg|webp))$/.test(
									child.name
								)));
				if (!known || !child.isFile())
					throw new HttpError(409, 'Unexpected file in Trash. Inspect the data folder before retrying.');
				paths.push(f);
			}
		}
		collect(dir);
		// Count what existed before the retry journal changed size.
		const manifest = fs.lstatSync(file);
		let freed = manifest.nlink === 1 ? manifest.size : 0;
		if (!legacy) writeJSON(file, { ...m, phase: 'purging' });
		for (const f of paths) {
			const s = fs.lstatSync(f);
			if (s.isDirectory()) fs.rmdirSync(f);
			else {
				fs.unlinkSync(f);
				if (s.nlink === 1) freed += s.size;
			}
		}
		fs.unlinkSync(file);
		fs.rmdirSync(dir);
		return freed;
	});
}

/** @param {Store} store @param {any} event */
function record(store, event) {
	withLock(path.join(store.root, '.lock'), () => {
		const file = path.join(store.root, 'cleanup-log.json');
		const previous = readJSON(file, []);
		writeJSON(file, [event, ...previous].slice(0, 30));
	});
}

/** @param {Store} store @param {Record<string,unknown>} options */
export function saveSettings(store, options) {
	return withLock(path.join(store.root, '.lock'), () => {
		const next = validate(settings(store.root), options);
		writeJSON(path.join(store.root, 'settings.json'), next);
		return next;
	});
}

/** Run only the previewed list on a manual run. A second eligibility check
 * inside the writer lock protects notes added between preview and execution.
 * @param {Store} store @param {string[]} active
 * @param {{candidates:Target[],purge:string[]}|null} [manual] @param {number} [time] */
export function cleanup(store, active, manual = null, time = Date.now()) {
	const report = inventory(store, active, {}, time);
	const cfg = report.policy;
	const busy = new Set(active);
	/** @type {string[]} */
	const moved = [],
		purged = [],
		skipped = [],
		errors = [];
	let freed = 0;
	const scheduled = new Set(report.candidates.map(keyOf));
	const targets = manual?.candidates || (cfg.cleanup ? report.candidates : []);
	for (const target of targets) {
		const name = keyOf(target);
		if (!scheduled.has(name)) {
			skipped.push(name + ' — no longer eligible');
			continue;
		}
		try {
			const policy = settings(store.root);
			if (!policy.cleanup && !manual) {
				skipped.push(name + ' — cleanup disabled');
				continue;
			}
			moveToTrash(store, target, time, { daily: !manual, busy });
			moved.push(name);
		} catch (e) {
			errors.push(name + ' — ' + /** @type {Error} */ (e).message);
		}
	}
	const expiring = report.trash.filter((i) => i.eligible).map((i) => i.id);
	for (const id of manual?.purge || expiring) {
		if (!expiring.includes(id)) {
			skipped.push(id + ' — no longer eligible');
			continue;
		}
		try {
			freed += purge(store, id, time);
			purged.push(id);
		} catch (e) {
			errors.push(id + ' — ' + /** @type {Error} */ (e).message);
		}
	}
	const event = { time, moved, purged, skipped, errors, freed, kind: manual ? 'manual' : 'daily' };
	record(store, event);
	return event;
}

/** @param {Store} store */
export function clearCache(store) {
	return maintainCache(store.root, true);
}
