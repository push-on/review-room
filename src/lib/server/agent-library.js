import { originalPaths } from './favorites.js';
import { Store, HttpError } from './core.js';
import { inventory, trashVersions, trashVersion, removeSelection, restore, purge } from './retention.js';

/** @typedef {Record<string, any>} Args */
const string = { type: 'string', minLength: 1 };
const positive = { type: 'integer', minimum: 1 };
const operations = {
	create_project: ['title', 'parent?'],
	move_project: ['project', 'parent'],
	rename_project: ['project', 'title'],
	create_folder: ['project', 'title', 'parent?'],
	rename_folder: ['project', 'folder', 'title'],
	move_folder: ['project', 'folder', 'parent'],
	remove_folder: ['project', 'folder'],
	move_asset: ['project', 'asset', 'parent'],
	set_cover: ['project', 'asset', 'version', 'rev?'],
	clear_cover: ['project', 'asset', 'rev?'],
	trash_versions: ['project', 'rev', 'items', 'dry_run?'],
	trash_version: ['project', 'asset', 'version', 'rev'],
	trash_asset: ['project', 'asset', 'rev'],
	trash_project: ['project', 'rev'],
	list_trash: [],
	restore: ['trash_id'],
	purge: ['trash_id', 'confirm']
};

export const libraryTools = [
	{
		name: 'manage_library',
		description: 'Organize local reviews by exact ID. Only perform requested changes. Use list_projects with structured=true first. For create_project and move_project parent is a project ID. For folders and move_asset parent is a folder ID in the same project. Use an empty parent for root. remove_folder requires an empty folder. Use set_cover with project, asset and version or clear_cover with project and asset. Supply rev to guard edits. For trash_versions pass project, current rev, explicit items [{asset, version}] and optional dry_run to inspect blockers and comments. Remove only requested rejected versions. Use trash_version with project, asset, version and current rev for one rejected version on a multi-version asset. Restore only. Never broaden to an asset. For trash_project or trash_asset supply current project rev. For restore or purge use trash_id from list_trash. Purge requires explicit permanent deletion authorization for that exact entry. Never deletes linked originals.',
		inputSchema: {
			type: 'object', additionalProperties: false, required: ['action'],
			properties: {
				action: { type: 'string', enum: Object.keys(operations) },
				project: string, title: string, asset: string, folder: string, parent: { type: 'string' },
				items: { type: 'array', minItems: 1, items: { type: 'object', additionalProperties: false,
					required: ['asset', 'version'], properties: { asset: string, version: positive } } },
				dry_run: { type: 'boolean', default: false },
				version: positive, rev: { type: 'integer', minimum: 0 }, trash_id: string,
				confirm: { type: 'string', enum: ['permanently-delete'] }
			}
		}
	},
	{
		name: 'compare_versions',
		description: 'Return a side-by-side review path for two distinct versions on one local asset. Does not open the browser or write data.',
		inputSchema: {
			type: 'object', additionalProperties: false, required: ['project','asset','left','right'],
			properties: { project: string, asset: string, left: positive, right: positive }
		}
	}
];

/** @param {Store} store @param {Args} args */
export function projectTree(store, args) {
	if ((args.include_paths !== undefined && typeof args.include_paths !== 'boolean') ||
		(args.include_paths && (args.structured !== true || !args.project)))
		throw new HttpError(400, 'Original paths require structured=true and one exact local project');
	const projects = (args.project !== undefined ? [store.require(args.project)] : store.ids().map(pid => store.snapshot(pid)))
		.map(p => ({
			id: p.id, title: p.title, rev: p.rev, parent: p.parent || '', folders: p.folders || [],
			assets: p.assets.map((/** @type {any} */ a) => ({
				id: a.id, title: a.title, folder: a.folder || '', cover: a.cover ?? null,
				versions: a.versions.map((/** @type {any} */ v) => ({
					n: v.n, kind: v.pair ? 'pair' : v.kind || 'video', name: v.name, status: v.status,
					summary: v.summary || '',
					...(args.include_paths ? originalPaths(store, p.id, a.id, v) : {}),
					url: '/p/' + p.id + '/a/' + a.id + '?v=' + v.n
				}))
			}))
		}));
	return { projects };
}

/** @param {Store} store @param {string} tool @param {Args} a */
export function libraryAction(store, tool, a) {
	const comparison = tool === 'compare_versions';
	if (!comparison && (typeof a.action !== 'string' || !Object.hasOwn(operations, a.action)))
		throw new HttpError(400,'Choose a library action');
	const fields = comparison ? ['project','asset','left','right'] :
		['action', ...operations[/** @type {keyof typeof operations} */ (a.action)]];
	if (Object.keys(a).some(k => !fields.includes(k) && !fields.includes(k + '?')))
		throw new HttpError(400,'Unexpected fields for this action');
	for (const spec of fields) {
		const key = spec.replace(/\?$/, '');
		if (spec.endsWith('?') && a[key] === undefined) continue;
		if (key === 'items' || key === 'dry_run') continue; // Validated under the writer lock.
		const valid = ['rev','version','left','right'].includes(key)
			? Number.isSafeInteger(a[key]) && a[key] >= (key === 'rev' ? 0 : 1)
			: typeof a[key] === 'string' && (key === 'parent' || a[key].trim());
		if (!valid) throw new HttpError(400,'Check field ' + key);
	}
	if (comparison) {
		const p = store.require(a.project);
		const asset = Store.asset(p, a.asset);
		if (a.left === a.right) throw new HttpError(400,'Choose two different versions');
		for (const n of [a.left,a.right]) Store.version(asset,n);
		return { url: '/p/' + p.id + '/a/' + asset.id + '/compare?l=' + a.left + '&r=' + a.right + '&target=a&mode=split' };
	}
	switch (a.action) {
		case 'create_project': {
			const p = store.create(a.title, a.parent);
			return { project: p.id, parent: a.parent || '', url: '/p/' + p.id };
		}
		case 'rename_project':
			store.renameProject(a.project,a.title);
			break;
		case 'set_cover':
		case 'clear_cover':
			return store.setCover(a.project, a.asset, a.action === 'set_cover' ? a.version : null, a.rev);
		case 'trash_versions':
			return trashVersions(store, { project: a.project, rev: a.rev, items: a.items, dry_run: a.dry_run });
		case 'trash_version': {
			const trash_id = trashVersion(store, { pid: a.project, aid: a.asset, v: a.version, rev: a.rev });
			return { trash_id, project: a.project, asset: a.asset, version: a.version };
		}
		case 'trash_project':
		case 'trash_asset': {
			const item = { pid: a.project, rev: a.rev, ...(a.asset ? { aid: a.asset } : {}) };
			const result = removeSelection(store, { scope: a.asset ? 'asset' : 'project', items: [item], permanent: false });
			if (!result.trash.length) throw new HttpError(409,result.failures[0]?.message || 'Could not move to Trash');
			return { trash_id: result.trash[0], removed: result.removed };
		}
		case 'list_trash':
			return { trash: inventory(store).trash.map(t => ({trash_id:t.id, project:t.pid, asset:t.asset, version:t.version, title:t.title, whole:t.whole, phase:t.phase})) };
		case 'restore':
			restore(store,a.trash_id);
			return { restored: a.trash_id };
		case 'purge':
			if (a.confirm !== 'permanently-delete') throw new HttpError(400,'Confirm permanent deletion');
			return { purged:a.trash_id, bytes:purge(store,a.trash_id) };
		default: {
			const created = store.organize(a.project, {
				action: a.action.replace('_','-'), id: a.asset || a.folder, title: a.title, parent: a.parent || ''
			});
			if (created) return { project:a.project, folder:created.id, url:'/p/' + a.project + '?folder=' + created.id };
		}
	}
	return { project:a.project, rev:store.require(a.project).rev };
}
