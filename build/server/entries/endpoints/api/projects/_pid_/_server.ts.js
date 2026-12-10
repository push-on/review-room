import { r as json } from "../../../../../chunks/exports.js";
import { a as needOwner, i as guardWrite, n as body, o as route, s as store } from "../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/+server.ts
var GET = route((e) => {
	const p = store.require(e.params.pid);
	const rev = e.url.searchParams.get("rev");
	return json(rev && rev === String(p.rev) ? {
		rev: p.rev,
		same: true
	} : p);
});
var PATCH = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	store.renameProject(e.params.pid, String((await body(e)).title || ""));
	return json(store.require(e.params.pid));
});
export { GET, PATCH };

//# sourceMappingURL=_server.ts.js.map