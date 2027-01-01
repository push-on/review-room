import { r as json } from "../../../../../../../chunks/exports.js";
import { O as PROJECTS_ONLY, V as HttpError, a as guardWrite, c as needOwner, f as store, l as route, r as body } from "../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/assets/[aid]/+server.ts
var PATCH = route(async (e) => {
	guardWrite(e);
	const d = await body(e);
	if ("cover" in d) {
		needOwner(e);
		if (Object.keys(d).some((k) => !["cover", "rev"].includes(k)) || !Number.isSafeInteger(d.rev)) throw new HttpError(400, "Choose only a cover and the current revision");
		return json(store.setCover(e.params.pid, e.params.aid, d.cover, Number(d.rev)));
	}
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
	throw new HttpError(403, PROJECTS_ONLY);
});
export { DELETE, PATCH };

