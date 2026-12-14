import { json } from '@sveltejs/kit';
import { body, guardWrite, needOwner, route, store } from '#lib/server/app.js';
import { HttpError } from '#lib/server/core.js';
import { favoriteState, listFavorites, updateFavorites } from '#lib/server/favorites.js';

const options = { headers: { 'cache-control': 'private, no-store' } };

export const GET = route((e) => {
	needOwner(e);
	const q = e.url.searchParams;
	if (q.get('state') === '1') return json(favoriteState(store), options);
	// File paths are only available to the local CLI and MCP.
	return json(
		listFavorites(store, {
			kind: q.get('kind') ?? undefined,
			project: q.get('project') ?? undefined,
			query: q.get('query') ?? undefined,
			limit: q.has('limit') ? Number(q.get('limit')) : undefined,
			offset: q.has('offset') ? Number(q.get('offset')) : undefined
		}),
		options
	);
});

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (Array.isArray(d.import) && !('key' in d) && !('favorite' in d))
		return json(updateFavorites(store, { import: d.import }), options);
	if (typeof d.key === 'string' && typeof d.favorite === 'boolean' && !('import' in d))
		return json(updateFavorites(store, { key: d.key, favorite: d.favorite }), options);
	throw new HttpError(400, 'Expected a key and boolean favorite or an array of stars to import');
});
