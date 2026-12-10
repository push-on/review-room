import { r as json } from "../../../../../../chunks/exports.js";
import { i as guardWrite, n as body, o as route, s as store } from "../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/comments/+server.ts
var POST = route(async (e) => {
	guardWrite(e);
	return json(store.addComment(e.params.pid, await body(e)), { status: 201 });
});
export { POST };

//# sourceMappingURL=_server.ts.js.map