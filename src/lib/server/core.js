// Review Room data store. Plain ESM JavaScript (no build step) so the web server, the CLI and the MCP server share it.
// Data: <root>/projects/<project>/project.json + media/<asset>/v<n>.<ext>; removals go to <root>/trash.
import fs from 'node:fs';
import path from 'node:path';
import { coverVersion } from '../history.js';
import { SAFE, now, newId, HttpError, withLock, readJSON, writeJSON, managed, entries } from './files.js';
export { SAFE, now, newId, HttpError };
import { detect, frame, ingest, sourceOf } from './media.js';
import { moveToTrash } from './retention.js';
import { TOOLS, markStyle } from '../marks.js';
import { localPaths, pathLimit } from '../local-paths.js';
export { detect, MIME, VIDEO_EXT, AUDIO_EXT, IMAGE_EXT, ff, probe } from './media.js';
export { TOOLS };
/** @typedef {import('./media.js').ImportOptions} ImportOptions */
import { EventEmitter } from 'node:events';

export const VERSION = '3.6.1';

/** @param {unknown} input */
function fileLinks(input) {
	const paths = localPaths(input === undefined ? [] : input);
	if (!paths) throw new HttpError(400, 'Use up to ' + pathLimit + ' absolute local file paths.');
	return paths;
}

/** @param {any} item */
function withoutPaths(item) {
	if (!item.localPaths) return item;
	const { localPaths: hidden, ...result } = item;
	if (!result.text && !result.draw?.length && !result.pins?.length) result.text = 'Local file reference';
	return result;
}

/** Paths are private to the local owner, including historical versions of a note.
 * @param {any} note */
export function sharedNote(note) {
	const clean = withoutPaths(note);
	if (!note.replies?.some((/** @type {any} */ r) => r.localPaths) &&
		!note.history?.some((/** @type {any} */ h) => h.localPaths)) return clean;
	return { ...clean, replies: note.replies?.map(withoutPaths), history: note.history?.map(withoutPaths) };
}

/** @param {any} p */
export function sharedProject(p) {
	return { ...p, comments: p.comments.map(sharedNote) };
}
export const STATUSES = ['needs-review', 'in-progress', 'changes', 'approved', 'rejected'];
/** @param {string} s @param {Iterable<string>} [taken] */
export function slug(s, taken = []) {
	const set = new Set(taken);
	const base =
		String(s)
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 48)
			.replace(/-+$/, '') || 'item';
	let out = base,
		i = 2;
	while (set.has(out)) out = `${base}-${i++}`;
	return out;
}

/** @param {any} v @param {number} [lo] @param {number} [hi] */
export function num(v, lo, hi) {
	if (v === null || v === undefined || v === '') return null;
	let f = Number(v);
	if (!Number.isFinite(f)) return null;
	if (lo !== undefined) f = Math.max(lo, f);
	if (hi !== undefined) f = Math.min(hi, f);
	return f;
}

/** @param {number} t @param {number} fps */
export function timecode(t, fps) {
	const r = Math.max(1, Math.round(fps || 30)),
		f = Math.round((t || 0) * r),
		s = Math.floor(f / r);
	return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % r]
		.map((n) => String(n).padStart(2, '0'))
		.join(':');
}

export class Store {
	/** @param {string} root */
	constructor(root) {
		this.root = path.resolve(root);
		fs.mkdirSync(managed(this.root, 'projects'), { recursive: true });
	}
	/** @param {string} pid */
	pdir(pid) {
		if (!SAFE.test(pid)) throw new HttpError(400, 'Invalid project ID');
		return managed(this.root, 'projects', pid);
	}
	ids() {
		return this.allIds().filter((id) => !!this.snapshot(id));
	}
	allIds() {
		const dir = path.join(this.root, 'projects');
		return entries(dir)
			.filter(
				(d) =>
					d.isDirectory() &&
					SAFE.test(d.name) &&
					fs.lstatSync(path.join(dir, d.name, 'project.json'), { throwIfNoEntry: false })?.isFile()
			)
			.map((d) => d.name)
			.sort();
	}
	/** Read-only snapshots for media requests and live events. Edits always read fresh.
	 * @type {Map<string,{stamp:string,value:any}>} */
	snapshots = new Map();
	/** @param {string} pid @returns {any} */
	snapshot(pid) {
		if (!SAFE.test(pid)) return null;
		const s = fs.statSync(path.join(this.pdir(pid), 'project.json'), { throwIfNoEntry: false, bigint: true });
		if (!s) return null;
		const stamp = `${s.ino}:${s.size}:${s.mtimeNs}`;
		const cached = this.snapshots.get(pid);
		if (stamp === cached?.stamp) return cached.value;
		const value = this.load(pid);
		if (this.snapshots.size >= 32) this.snapshots.delete(this.snapshots.keys().next().value || '');
		this.snapshots.set(pid, { stamp, value });
		return value;
	}
	/** @param {string} pid @returns {any} */
	load(pid) {
		if (typeof pid !== 'string' || !SAFE.test(pid)) return null;
		const f = managed(this.pdir(pid), 'project.json');
		if (!fs.existsSync(f)) return null;
		for (let i = 0; ; i++) {
			try {
				const p = readJSON(f);
				return p?.archived ? null : p;
			} catch (e) {
				if (i > 5) throw e; // a writer may be mid-rename on Windows
			}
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
		writeJSON(path.join(d, 'project.json'), p);
		this.snapshots.delete(p.id);
	}
	/** Load, change and save one project under the lock. @template T @param {string} pid @param {(p: any) => T} fn @returns {T} */
	edit(pid, fn) {
		return withLock(path.join(this.root, '.lock'), () => {
			const p = this.require(pid);
			const out = fn(p);
			this._save(p);
			return out;
		});
	}

	/** @param {string} name */
	findProject(name) {
		name = String(name || '').trim();
		if (SAFE.test(name) && this.snapshot(name)) return this.require(name);
		const matches = this.allIds().filter(id => this.snapshot(id)?.title.toLowerCase() === name.toLowerCase());
		if (matches.length > 1) throw new HttpError(409, 'Multiple projects match. Use the project ID.');
		return matches.length ? this.require(matches[0]) : null;
	}
	/** @param {any} p @param {string} aid */
	static asset(p, aid) {
		const a = p.assets.find((/** @type {any} */ a) => a.id === aid);
		if (!a) throw new HttpError(404, `no asset '${aid}' in '${p.id}'`);
		return a;
	}
	/** @param {any} a @param {any} [n] */
	static version(a, n) {
		if (!a.versions.length) throw new HttpError(404, 'asset has no versions');
		if (!n) return a.versions[a.versions.length - 1];
		const v = a.versions.find((/** @type {any} */ v) => v.n === Number(n));
		if (!v) throw new HttpError(404, `no version ${n}`);
		return v;
	}
	/** @param {string} cid */
	findComment(cid) {
		for (const id of this.ids()) {
			const p = this.load(id);
			const c = p.comments.find((/** @type {any} */ c) => c.id === cid);
			if (c) return { p, c };
		}
		throw new HttpError(404, `no comment '${cid}'`);
	}

	/** @param {string} title @param {string} [parent] */
	create(title, parent = '') {
		title = String(title || '')
			.trim()
			.slice(0, 120);
		if (!title) throw new HttpError(400, 'title required');
		return withLock(path.join(this.root, '.lock'), () => {
			if (typeof parent !== 'string' || (parent && (!SAFE.test(parent) || !this.snapshot(parent)))) throw new HttpError(400, 'Invalid parent project');
			const p = { id: slug(title, this.allIds()), ...(parent ? { parent } : {}), title, created: now(), assets: [], comments: [] };
			this._save(p);
			return p;
		});
	}
	/** @param {any} p @param {string} title */
	assetId(p, title) {
		return slug(title, [...(p.reserved || []), ...p.assets.map((/** @type {any} */ a) => a.id)]);
	}
	/** Caller holds the project lock. Keep reference history independent of revision numbers.
	 * @param {any} p @param {string} target @param {string} source @param {number} [version] */
	attachReference(p, target, source, version) {
		if (target === source) throw new HttpError(400, 'Use a different asset for the reference');
		if (version !== undefined && (!Number.isSafeInteger(version) || version < 1))
			throw new HttpError(400, 'Choose a positive reference version');
		const a = Store.asset(p, target);
		const v = Store.version(Store.asset(p, source), version);
		if (Store.version(a).kind === 'audio' || v.kind === 'audio')
			throw new HttpError(400, 'Choose images or videos for comparison');
		/** @type {import('../types.js').AttachedReference[]} */
		const refs = a.references || [];
		const entry = refs.find((item) => item.asset === source && item.version === v.n) ?? {
			id: newId(),
			asset: source,
			version: v.n,
			created: now()
		};
		a.references = [entry, ...refs.filter((item) => item.id !== entry.id)];
		// Re-attaching the same source should reopen a deliberately closed pane too.
		a.referenceEvent = newId();
		a.activity = now();
		return entry;
	}
	/** @param {string} pid @param {string} aid @param {import('../types.js').Version} version */
	checkSource(pid, aid, version) {
		const main = sourceOf(this, pid, aid, version);
		const pair = version.pair && sourceOf(this, pid, aid, version, true);
		// Linked files have already been checked by sourceOf.
		if (
			!version.linked &&
			(!fs.statSync(main, { throwIfNoEntry: false })?.isFile() ||
				(pair && !fs.statSync(pair, { throwIfNoEntry: false })?.isFile()))
		) {
			throw new HttpError(404, 'Reference media unavailable');
		}
		return { file: main, ...(pair ? { reference_file: pair } : {}) };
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
			if (!entry)
				throw new HttpError(404, 'No such attachment on this asset. Use list_references for its ID.');
			a.references = refs.filter((item) => item.id !== id);
			a.activity = now();
			return entry;
		});
	}
	/** @param {string} pid @param {string} target */
	listReferences(pid, target) {
		const p = this.require(pid),
			a = Store.asset(p, target);
		/** @type {import('../types.js').AttachedReference[]} */
		const refs = a.references || [];
		return refs.map((item) => {
			const source = p.assets.find((/** @type {any} */ x) => x.id === item.asset);
			const v = source?.versions.find((/** @type {any} */ x) => x.n === item.version);
			let available = false;
			if (v) {
				try {
					this.checkSource(pid, item.asset, v);
					available = true;
				} catch {
					/* A missing, changed or trashed version stays detachable. */
				}
			}
			return {
				...item,
				title: source?.title,
				name: v?.name,
				kind: v?.pair ? 'image' : v?.kind || (v ? 'video' : undefined),
				linked: v?.linked,
				available
			};
		});
	}
	/** @param {string} pid @param {string} render @param {string} reference @param {ImportOptions} [o] */
	addPair(pid, render, reference, o = {}) {
		return ingest(this, pid, render, path.basename(render), { ...o, reference });
	}
	/** @param {string} pid @param {string} source @param {string} name @param {ImportOptions} [o] */
	addMedia(pid, source, name, o = {}) {
		return ingest(this, pid, source, name, o);
	}
	/** @param {string} pid @param {string} src @param {string} name @param {ImportOptions} [o] */
	addVideo(pid, src, name, o = {}) {
		if (detect(name) !== 'video') throw new HttpError(400, 'Expected a video');
		return this.addMedia(pid, src, name, o);
	}
	/** @param {string} pid @param {string} aid @param {any} [n] */
	trash(pid, aid, n) {
		return moveToTrash(this, { pid, aid, ...(n != null ? { v: Number(n) } : {}) });
	}
	/** @param {string} pid @param {string} aid @param {number|null} version @param {number} [rev] */
	setCover(pid, aid, version, rev) {
		if (version !== null && (!Number.isSafeInteger(version) || version < 1))
			throw new HttpError(400, 'Choose a cover version');
		return this.edit(pid, p => {
			if (rev !== undefined && rev !== (p.rev || 0)) throw new HttpError(409, 'Project changed. Refresh first.');
			const a = Store.asset(p, aid);
			if (version === null) delete a.cover;
			else a.cover = Store.version(a, version).n;
			return { project: pid, asset: aid, cover: a.cover ?? null, rev: (p.rev || 0) + 1 };
		});
	}
	/** @param {string} pid @param {string} aid @param {string} status @param {any} [n] @param {string} [expected] */
	setStatus(pid, aid, status, n, expected) {
		status = !status || status === 'none' ? '' : status;
		if (status && !STATUSES.includes(status))
			throw new HttpError(400, `status must be one of ${STATUSES.join(', ')} or none`);
		return this.edit(pid, (p) => {
			const v = Store.version(Store.asset(p, aid), n);
			if (expected !== undefined && (v.status || '') !== expected)
				throw new HttpError(409, 'The review status changed. Check the current status and try again.');
			if (status === 'approved' && v.status !== 'approved') v.beforeApproval = v.status || '';
			else if (status !== 'approved') delete v.beforeApproval;
			if (status === 'rejected' && v.status !== 'rejected') v.beforeRejection = v.status || '';
			else if (status !== 'rejected') delete v.beforeRejection;
			v.status = status;
			v.activity = v.status_at = now();
			return v;
		});
	}
	/** @param {string} pid @param {string} aid @param {string} title */
	renameAsset(pid, aid, title) {
		return this.edit(pid, (p) => {
			Store.asset(p, aid).title =
				String(title || '')
					.trim()
					.slice(0, 120) || aid;
		});
	}
	/** Change logical membership only. Never relocate a project directory or media.
	 * @param {string} pid @param {any} change */
	organize(pid, change) {
		return this.edit(pid, (p) => {
			/** @type {import('../types.js').Folder[]} */
			const folders = p.folders ??= [];
			const { action, id, parent, title } = change;
			if (action === 'move-project') {
				if (typeof parent !== 'string' || (parent && !SAFE.test(parent))) throw new HttpError(400, 'Choose a project');
				const seen = new Set([pid]);
				let next = parent;
				while (next) {
					if (seen.has(next)) throw new HttpError(409, 'Cannot nest a project inside itself');
					seen.add(next);
					const ancestor = this.snapshot(next);
					if (!ancestor) {
						if (next === parent) throw new HttpError(404, 'Project not found');
						break;
					}
					next = ancestor.parent;
				}
				if (parent) p.parent = parent;
				else delete p.parent;
				return;
			}
			const folder = folders.find(f => f.id === id);
			if (action !== 'create-folder' && action !== 'move-asset' && !folder)
				throw new HttpError(404, 'Folder not found');
			if (action === 'remove-folder') {
				if (folders.some(f => f.parent === id) || p.assets.some((/** @type {any} */ a) => a.folder === id))
					throw new HttpError(409, 'Move the contents out first');
				p.folders = folders.filter(f => f.id !== id);
				return;
			}
			const dest = action === 'rename-folder' ? folder?.parent : parent;
			if (typeof dest !== 'string' || (dest && !folders.some(f => f.id === dest)))
				throw new HttpError(404, 'Destination folder not found');
			if (action === 'move-asset') {
				const a = Store.asset(p, id);
				if (dest) a.folder = dest;
				else delete a.folder;
				return;
			}
			const name = action === 'move-folder' ? folder?.title : typeof title === 'string' && title.trim();
			if (!name || name.length > 120) throw new HttpError(400, 'Enter a folder name (1–120 characters)');
			if (folders.some(f => (action === 'create-folder' || f !== folder) && f.parent === dest && f.title.toLowerCase() === name.toLowerCase()))
				throw new HttpError(409, 'This folder name is already in use');
			if (action === 'create-folder') {
				const created = { id: newId(), title: name, parent: dest };
				folders.push(created);
				return created;
			}
			if (folder && action === 'rename-folder') folder.title = name;
			else if (folder && action === 'move-folder') {
				const seen = new Set([id]);
				let next = dest;
				while (next) {
					if (seen.has(next)) throw new HttpError(409, 'Cannot nest a folder inside itself');
					seen.add(next);
					next = folders.find(f => f.id === next)?.parent ?? '';
				}
				folder.parent = dest;
			} else throw new HttpError(400, 'Unknown organization action');
		});
	}

	/** @param {string} pid @param {string} title */
	renameProject(pid, title) {
		title = String(title || '')
			.trim()
			.slice(0, 120);
		if (!title) throw new HttpError(400, 'title required');
		return this.edit(pid, (p) => {
			p.title = title;
		});
	}

	/** @param {any} d */
	static cleanDraw(d) {
		const out = [];
		for (const s of Array.isArray(d) ? d.slice(0, 200) : []) {
			if (!s || typeof s !== 'object' || !TOOLS.includes(s.tool)) continue;
			const pts = [];
			for (const q of Array.isArray(s.pts) ? s.pts.slice(0, 4000) : []) {
				if (!Array.isArray(q) || q.length !== 2) continue;
				const x = num(q[0], 0, 1),
					y = num(q[1], 0, 1);
				if (x !== null && y !== null) pts.push([Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]);
			}
			if (pts.length === 1 && (s.tool === 'pen' || s.tool === 'highlight')) pts.push(pts[0]);
			if (pts.length < 2) continue;
			const c = typeof s.c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(s.c) ? s.c : '#ff3b30';
			const multi = ['pen', 'polygon', 'highlight'].includes(s.tool);
			out.push({
				id: typeof s.id === 'string' ? s.id.slice(0, 64) : newId(),
				tool: s.tool,
				c,
				w: num(s.w, 0.5, 24) ?? 2,
				pts: multi ? pts : [pts[0], pts.at(-1)],
				fill: !!s.fill,
				head: ['both', 'start'].includes(s.head) ? s.head : 'end',
				opacity: num(s.opacity, 0.05, 1) ?? 1,
				angle: num(s.angle, -360, 360) ?? 0,
				smooth: num(s.smooth, 0, 1) ?? 0,
				...markStyle(s.tool, s.appearance),
				...(s.tool === 'text'
					? { text: String(s.text || '').slice(0, 500), font: num(s.font, 8, 160) ?? 28 }
					: {}),
				...(s.tool === 'pen' && Array.isArray(s.pressure)
					? {
							pressure: s.pressure
								.slice(0, pts.length)
								.map((/** @type {unknown} */ n) => num(n, 0, 1) ?? 0.5)
						}
					: {})
			});
		}
		return out;
	}
	/** Pins: [{x, y, note}] (0-1 frame fractions), up to 20 per comment. @param {any} d */
	static cleanPins(d) {
		const out = [];
		for (const q of Array.isArray(d) ? d.slice(0, 20) : []) {
			const x = num(q?.x, 0, 1),
				y = num(q?.y, 0, 1);
			if (x === null || y === null) continue;
			out.push({
				id: typeof q.id === 'string' ? q.id.slice(0, 64) : newId(),
				x: Math.round(x * 1e6) / 1e6,
				y: Math.round(y * 1e6) / 1e6,
				note: String(q.note || '')
					.trim()
					.slice(0, 500)
			});
		}
		return out;
	}
	/** A comment's pins (older comments only have x/y). @param {any} c @returns {{x: number, y: number, note: string}[]} */
	static pinsOf(c) {
		return c.pins?.length ? c.pins : c.x !== null && c.x !== undefined ? [{ x: c.x, y: c.y, note: '' }] : [];
	}
	/** @param {string} pid @param {any} d */
	addComment(pid, d) {
		let pins = Store.cleanPins(d.pins);
		if (!pins.length && num(d.x) !== null && num(d.y) !== null) pins = Store.cleanPins([{ x: d.x, y: d.y }]);
		const text = String(d.text || '')
			.trim()
			.slice(0, 5000);
		const draw = Store.cleanDraw(d.draw);
		const paths = fileLinks(d.localPaths);
		if (!text && !draw.length && !pins.length && !paths.length) throw new HttpError(400, 'Add a note or mark');
		return this.edit(pid, (p) => {
			const a = Store.asset(p, d.asset),
				v = Store.version(a, d.v);
			if (v.kind === 'audio' && (pins.length || draw.length))
				throw new HttpError(400, 'Audio notes use a time or range');
			const still = v.pair || v.kind === 'image';
			const t = still ? 0 : Math.round((num(d.t, 0, v.dur || undefined) || 0) * 1000) / 1000;
			const end = still ? null : num(d.end, 0, v.dur || undefined);
			if (end !== null && end <= t) throw new HttpError(400, 'Range end must be later than the start');
			const side = v.pair && ['render', 'reference'].includes(d.side) ? d.side : 'both';
			v.activity = now();
			const c = {
				id: newId(),
				asset: a.id,
				v: v.n,
				t,
				side,
				...(end !== null ? { end } : {}),
				x: pins[0]?.x ?? null,
				y: pins[0]?.y ?? null,
				pins,
				draw,
				text,
				...(paths.length ? { localPaths: paths } : {}),
				author:
					String(d.author || 'Reviewer')
						.trim()
						.slice(0, 40) || 'Reviewer',
				status: 'open',
				created: now(),
				replies: []
			};
			p.comments.push(c);
			return c;
		});
	}
	/** @param {string} pid @param {string} cid @param {any} d @param {boolean} [canEditAny] */
	patchComment(pid, cid, d, canEditAny = true) {
		if (!canEditAny && ('localPaths' in d || 'replyPaths' in d))
			throw new HttpError(403, 'File references are local to the owner.');
		const replyPaths = fileLinks(d.replyPaths);
		return this.edit(pid, (p) => {
			const c = p.comments.find((/** @type {any} */ c) => c.id === cid);
			if (!c) throw new HttpError(404, `no comment '${cid}'`);
			const v = Store.version(Store.asset(p, c.asset), c.v);
			v.activity = now();
			const by = String(d.author || d.by || '')
				.trim()
				.slice(0, 40);
			if (d.status === 'open' || d.status === 'resolved') {
				c.status = d.status;
				c.status_at = now();
				c.status_by = by || null;
			}
			if ('text' in d || 'pins' in d || 'draw' in d || 'localPaths' in d) {
				if (d.revision && d.revision !== (c.edited || c.created))
					throw new HttpError(
						409,
						'This note was edited while you were working. Your draft has been kept.'
					);
				if (!canEditAny && by !== c.author)
					throw new HttpError(403, 'only the author can edit this comment');
				(c.history ||= []).push({
					text: c.text,
					edited: c.edited || c.created,
					...(c.localPaths ? { localPaths: c.localPaths } : {}),
					draw: c.draw,
					pins: c.pins
				});
				if ('text' in d)
					c.text = String(d.text || '')
						.trim()
						.slice(0, 5000);
				if ('localPaths' in d) {
					const paths = fileLinks(d.localPaths);
					if (paths.length) c.localPaths = paths;
					else delete c.localPaths;
				}
				if ('draw' in d) c.draw = Store.cleanDraw(d.draw);
				if ('pins' in d) {
					c.pins = Store.cleanPins(d.pins);
					c.x = c.pins[0]?.x ?? null;
					c.y = c.pins[0]?.y ?? null;
				}
				if (!c.text && !c.draw.length && !c.pins?.length && !c.localPaths?.length)
					throw new HttpError(400, 'Add a note or mark');
				if (v.kind === 'audio' && (c.draw.length || c.pins?.length))
					throw new HttpError(400, 'Audio notes use a time or range');
				// A second edit can arrive in the same millisecond.
				const previous = Date.parse((c.edited || c.created || '').replace(' ', 'T')) || 0;
				c.edited = new Date(Math.max(Date.now(), previous + 1)).toISOString();
			}
			if (d.reply || replyPaths.length)
				(c.replies ||= []).push({
					id: newId(),
					author: by || 'Guest',
					text: String(d.reply || '').trim().slice(0, 5000),
					...(replyPaths.length ? { localPaths: replyPaths } : {}),
					created: now()
				});
			return c;
		});
	}
	/** @type {Map<string, {pid:string, note:any, index:number, created:string}>} */
	deletedNotes = new Map();

	/** @param {string} pid @param {string} cid */
	deleteComment(pid, cid) {
		const entry = this.edit(pid, (p) => {
			const index = p.comments.findIndex((/** @type {any} */ c) => c.id === cid);
			if (index < 0) throw new HttpError(404, 'Note already removed');
			const [note] = p.comments.splice(index, 1);
			Store.version(Store.asset(p, note.asset), note.v).activity = now();
			return { pid, note, index, created: p.created };
		});
		// Keep the exact thread briefly in memory. Never accept a client-supplied snapshot.
		const token = newId() + newId();
		this.deletedNotes.set(token, entry);
		setTimeout(() => this.deletedNotes.delete(token), 60000).unref();
		return token;
	}

	/** @param {string} pid @param {string} cid @param {string} token */
	restoreComment(pid, cid, token) {
		const entry = this.deletedNotes.get(token);
		if (!entry || entry.pid !== pid || entry.note.id !== cid)
			throw new HttpError(410, 'Undo is no longer available.');
		this.edit(pid, (p) => {
			if (p.created !== entry.created || p.comments.some((/** @type {any} */ c) => c.id === cid))
				throw new HttpError(409, 'Cannot restore this note.');
			Store.version(Store.asset(p, entry.note.asset), entry.note.v).activity = now();
			p.comments.splice(entry.index, 0, entry.note);
		});
		this.deletedNotes.delete(token);
		return entry.note.asset;
	}
	/** Send only the requested asset's threads. Always include a lightweight project queue.
	 * @param {any} p @param {string|null} [aid] @param {boolean} [owner] */
	view(p, aid = null, owner = false) {
		const counts = new Map(),
			unanswered = new Map();
		for (const c of p.comments) {
			counts.set(c.asset, (counts.get(c.asset) || 0) + 1);
			if (c.status === 'open') unanswered.set(c.asset, (unanswered.get(c.asset) || 0) + 1);
		}
		const open = p.comments.filter((/** @type {any} */ c) => c.status === 'open');
		const queue = open.map((/** @type {any} */ c) => ({ id: c.id, asset: c.asset, v: c.v, t: c.t }));
		// A comparison may have pinned an older linked version of another asset.
		const pinned = new Set();
		if (aid)
			for (const ref of p.assets.find((/** @type {any} */ a) => a.id === aid)?.references || [])
				pinned.add(ref.asset + ':' + ref.version);
		const assets = p.assets.map((/** @type {any} */ a) => {
			const versions = a.versions.map((/** @type {any} */ version) => {
				// File fingerprints are implementation details, not browser metadata.
				const v = version.referenceDigest ? { ...version, referenceDigest: undefined } : version;
				if (
					pinned.has(a.id + ':' + v.n) ||
					(v.linked && (aid === null || aid === a.id || version === a.versions.at(-1)))
				) {
					try {
						this.checkSource(p.id, a.id, v);
					} catch {
						return { ...v, unavailable: true };
					}
				}
				return v;
			});
			return { ...a, versions, open: unanswered.get(a.id) || 0, notes: counts.get(a.id) || 0 };
		});
		const comments = aid === null ? p.comments : p.comments.filter((/** @type {any} */ c) => c.asset === aid);
		return {
			...p,
			assets,
			queue,
			comments: owner ? comments : comments.map(sharedNote)
		};
	}
	/** @param {any} p */
	summary(p) {
		const counts = { image: 0, audio: 0, video: 0, pair: 0 };
		let bytes = 0,
			versions = 0,
			protectedMedia = false,
			needs = 0;
		for (const a of p.assets) {
			const v = a.versions.at(-1);
			if (!v) continue;
			counts[/** @type {keyof typeof counts} */ (v.pair ? 'pair' : v.kind || 'video')]++;
			if (v.status === 'needs-review') needs++;
			for (const version of a.versions) {
				versions++;
				if (a.keep || version.keep) protectedMedia = true;
				if (!version.linked || version.recoveryCopy) bytes += version.size || 0;
			}
		}
		const last = p.assets.at(-1),
			pv = last?.versions.at(-1),
			cover = last && coverVersion(last);
		const open = p.comments.filter((/** @type {any} */ c) => c.status === 'open');
		const c = open[0];
		return {
			id: p.id,
			...(p.parent ? { parent: p.parent } : {}),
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
			kind: pv?.pair ? 'pair' : pv?.kind || 'video',
			first: c ? `/p/${p.id}/a/${c.asset}?v=${c.v}&c=${c.id}&queue=1` : '',
			poster: cover?.poster ? `/media/${p.id}/${last.id}/${cover.poster}` : null
		};
	}
	/** @param {boolean} [renew] */
	key(renew = false) {
		const f = path.join(this.root, 'config.json');
		const cfg = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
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
}

// ---------------------------------------------------------------- live changes (any process) -> listeners
/** Watches the data folder and emits ('change', projectId) whenever a project.json is written, by anyone. */
export function watch(/** @type {Store} */ store) {
	const bus = new EventEmitter();
	bus.setMaxListeners(0);
	/** @type {Map<string, NodeJS.Timeout>} */
	const pending = new Map();
	const fire = (/** @type {string} */ pid) => {
		clearTimeout(pending.get(pid));
		pending.set(
			pid,
			setTimeout(() => {
				pending.delete(pid);
				bus.emit('change', pid);
			}, 30)
		);
	};
	try {
		fs.watch(path.join(store.root, 'projects'), { recursive: true }, (_e, f) => {
			const m = String(f || '').split(/[\\/]/);
			if (m.length === 2 && m[1] === 'project.json' && SAFE.test(m[0])) fire(m[0]);
		});
	} catch {
		// no recursive watch on this platform: fall back to polling every project file
		/** @type {Record<string, number>} */
		const seen = {};
		setInterval(() => {
			for (const id of store.ids()) {
				const m = fs.statSync(path.join(store.pdir(id), 'project.json')).mtimeMs;
				if (seen[id] && seen[id] !== m) fire(id);
				seen[id] = m;
			}
		}, 500).unref();
	}
	return bus;
}

export const defaultRoot = () => process.env.REVIEWROOM_DATA || path.resolve(process.cwd(), 'data');
