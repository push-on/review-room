import { r as json } from "../../../../../../chunks/exports.js";
import { a as guardWrite, c as route, d as store, r as body, s as needOwner } from "../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/comments/+server.ts
var POST = route(async (e) => {
	guardWrite(e);
	const data = await body(e);
	if ("localPaths" in data) needOwner(e);
	return json(store.addComment(e.params.pid, data), { status: 201 });
});
export { POST };

