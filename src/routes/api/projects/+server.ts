import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

export const GET = route(() => json(store.ids().map((id) => store.summary(store.snapshot(id)))));

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	return json(store.create(String((await body(e)).title || '')), { status: 201 });
});
