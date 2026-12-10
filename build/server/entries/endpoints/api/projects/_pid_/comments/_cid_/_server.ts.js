import { r as json } from "../../../../../../../chunks/exports.js";
import { a as needOwner, i as guardWrite, n as body, o as route, s as store } from "../../../../../../../chunks/app.js";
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

//# sourceMappingURL=_server.ts.js.map