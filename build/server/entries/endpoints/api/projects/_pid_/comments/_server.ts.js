import { r as json } from "../../../../../../chunks/exports.js";
import { a as guardWrite, c as route, d as store, r as body } from "../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/comments/+server.ts
var POST = route(async (e) => {
	guardWrite(e);
	return json(store.addComment(e.params.pid, await body(e)), { status: 201 });
});
export { POST };

