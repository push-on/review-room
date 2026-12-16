import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

// {asset, v, t, x, y, draw, text, author}
export const POST = route(async (e) => {
	guardWrite(e);
	const data = await body(e);
	if ('localPaths' in data) needOwner(e);
	return json(store.addComment(e.params.pid!, data), { status: 201 });
});
