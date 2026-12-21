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
	const undo = store.deleteComment(e.params.pid!, e.params.cid!);
	return json({ ok: true, undo });
});

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const { undo } = await body(e);
	const asset = store.restoreComment(e.params.pid!, e.params.cid!, typeof undo === 'string' ? undo : '');
	return json(store.view(store.require(e.params.pid!), asset, true));
});
