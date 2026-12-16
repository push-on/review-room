import { r as json } from "../../../../../../../chunks/exports.js";
import { E as sharedNote, a as guardWrite, c as needOwner, f as store, l as route, r as body } from "../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/comments/[cid]/+server.ts
var PATCH = route(async (e) => {
	guardWrite(e);
	const owner = e.locals.role === "owner";
	const note = store.patchComment(e.params.pid, e.params.cid, await body(e), owner);
	return json(owner ? note : sharedNote(note));
});
var DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	store.deleteComment(e.params.pid, e.params.cid);
	return json({ ok: true });
});
export { DELETE, PATCH };

