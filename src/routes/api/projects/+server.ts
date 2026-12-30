import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

export const GET = route(() => json(store.ids().map((id) => store.summary(store.snapshot(id)))));

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const data = await body(e);
	if (data.parent !== undefined && typeof data.parent !== 'string') return json({ error: 'Invalid parent project' }, { status: 400 });
	return json(store.create(String(data.title || ''), data.parent), { status: 201 });
});
