import { r as json } from "../../../../../chunks/exports.js";
import { a as guardWrite, c as route, d as store, r as body, s as needOwner } from "../../../../../chunks/app.js";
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
	store.renameProject(e.params.pid, String((await body(e)).title || ""));
	return json(store.require(e.params.pid));
});
export { GET, PATCH };

