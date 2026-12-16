import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';
import { sharedNote } from '#lib/server/core.js';

// {status: open|resolved}, {text, author}, {reply, author}
export const PATCH = route(async (e) => {
	guardWrite(e);
	const owner = e.locals.role === 'owner';
	const note = store.patchComment(e.params.pid!, e.params.cid!, await body(e), owner);
	return json(owner ? note : sharedNote(note));
});

export const DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	store.deleteComment(e.params.pid!, e.params.cid!);
	return json({ ok: true });
});
