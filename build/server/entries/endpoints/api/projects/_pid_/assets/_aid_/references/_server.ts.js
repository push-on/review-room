import { r as json } from "../../../../../../../../chunks/exports.js";
import { a as guardWrite, c as route, d as store, j as HttpError, r as body, s as needOwner } from "../../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/assets/[aid]/references/+server.ts
var GET = route((e) => json({ references: store.listReferences(e.params.pid, e.params.aid) }));
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (typeof d.reference_asset !== "string" || typeof d.reference_version !== "number") throw new HttpError(400, "Choose a project asset and version");
	return json(store.addReference(e.params.pid, e.params.aid, d.reference_asset, d.reference_version));
});
var DELETE = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (typeof d.reference_id !== "string" || !d.reference_id) throw new HttpError(400, "Choose an attached reference");
	return json(store.removeReference(e.params.pid, e.params.aid, d.reference_id));
});
export { DELETE, GET, POST };

