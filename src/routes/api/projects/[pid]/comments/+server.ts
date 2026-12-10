import { json } from '@sveltejs/kit';
import { store, route, guardWrite, body } from '#lib/server/app.js';

// {asset, v, t, x, y, draw, text, author}
export const POST = route(async (e) => {
	guardWrite(e);
	return json(store.addComment(e.params.pid!, await body(e)), { status: 201 });
});
