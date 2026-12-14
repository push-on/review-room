import { r as json } from "../../../../../../../chunks/exports.js";
import { a as guardWrite, o as needOwner, r as body, s as route, u as store } from "../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/assets/[aid]/+server.ts
var PATCH = route(async (e) => {
	guardWrite(e);
	const d = await body(e);
	if ("title" in d) {
		needOwner(e);
		store.renameAsset(e.params.pid, e.params.aid, String(d.title || ""));
	}
	if ("status" in d) store.setStatus(e.params.pid, e.params.aid, String(d.status ?? ""), d.v, "expected" in d ? String(d.expected) : void 0);
	if (e.url.searchParams.has("compact")) return json({ ok: true });
	return json(store.require(e.params.pid));
});
var DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	store.trash(e.params.pid, e.params.aid, e.url.searchParams.get("v"));
	return json(store.require(e.params.pid));
});
export { DELETE, PATCH };

