import { r as json } from "../../../../../../../chunks/exports.js";
import { a as guardWrite, c as route, d as store, r as body, s as needOwner } from "../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/comments/[cid]/+server.ts
var PATCH = route(async (e) => {
	guardWrite(e);
	return json(store.patchComment(e.params.pid, e.params.cid, await body(e), e.locals.role === "owner"));
});
var DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	store.deleteComment(e.params.pid, e.params.cid);
	return json({ ok: true });
});
export { DELETE, PATCH };

