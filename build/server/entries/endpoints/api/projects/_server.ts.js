import { r as json } from "../../../../chunks/exports.js";
import { a as needOwner, i as guardWrite, n as body, o as route, s as store } from "../../../../chunks/app.js";
// src/routes/api/projects/+server.ts
var GET = route(() => json(store.ids().map((id) => store.summary(store.load(id)))));
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	return json(store.create(String((await body(e)).title || "")), { status: 201 });
});
export { GET, POST };

//# sourceMappingURL=_server.ts.js.map