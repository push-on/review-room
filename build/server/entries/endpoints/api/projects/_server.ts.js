import { r as json } from "../../../../chunks/exports.js";
import { a as guardWrite, c as needOwner, f as store, l as route, r as body } from "../../../../chunks/app.js";
// src/routes/api/projects/+server.ts
var GET = route(() => json(store.ids().map((id) => store.summary(store.snapshot(id)))));
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const data = await body(e);
	if (data.parent !== void 0 && typeof data.parent !== "string") return json({ error: "Invalid parent project" }, { status: 400 });
	return json(store.create(String(data.title || ""), data.parent), { status: 201 });
});
export { GET, POST };

