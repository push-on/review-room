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
	const undo = store.deleteComment(e.params.pid, e.params.cid);
	return json({
		ok: true,
		undo
	});
});
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const { undo } = await body(e);
	const asset = store.restoreComment(e.params.pid, e.params.cid, typeof undo === "string" ? undo : "");
	return json(store.view(store.require(e.params.pid), asset, true));
});
export { DELETE, PATCH, POST };

