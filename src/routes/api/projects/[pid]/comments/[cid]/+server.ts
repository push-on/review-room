import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

// {status: open|resolved}, {text, author}, {reply, author}
export const PATCH = route(async (e) => {
	guardWrite(e);
	return json(store.patchComment(e.params.pid!, e.params.cid!, await body(e), e.locals.role === 'owner'));
});

export const DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	store.deleteComment(e.params.pid!, e.params.cid!);
	return json({ ok: true });
});
