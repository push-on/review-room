import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

export const GET = route((e) => {
	const p = store.require(e.params.pid!);
	const rev = e.url.searchParams.get('rev');
	return json(
		rev && rev === String(p.rev) ? { rev: p.rev, same: true } :
			store.view(p, e.url.searchParams.get('asset'), e.locals.role === 'owner')
	);
});

export const PATCH = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	store.renameProject(e.params.pid!, String((await body(e)).title || ''));
	return json(store.require(e.params.pid!));
});
