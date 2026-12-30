import { r as json } from "../../../../../chunks/exports.js";
import { a as guardWrite, c as needOwner, f as store, l as route, r as body } from "../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/+server.ts
var GET = route((e) => {
	const p = store.require(e.params.pid);
	const rev = e.url.searchParams.get("rev");
	return json(rev && rev === String(p.rev) ? {
		rev: p.rev,
		same: true
	} : store.view(p, e.url.searchParams.get("asset"), e.locals.role === "owner"));
});
var PATCH = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const data = await body(e);
	if (data.action) return json(store.organize(e.params.pid, data) ?? { ok: true });
	store.renameProject(e.params.pid, String(data.title || ""));
	return json(store.require(e.params.pid));
});
export { GET, PATCH };

