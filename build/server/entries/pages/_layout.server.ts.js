import { createHash } from "node:crypto";
import { d as store, h as VERSION } from "../../chunks/app.js";
// src/routes/+layout.server.ts
var load = ({ locals }) => ({
	role: locals.role,
	version: VERSION,
	library: createHash("sha256").update(store.root + "|" + locals.role).digest("hex").slice(0, 12)
});
export { load };

