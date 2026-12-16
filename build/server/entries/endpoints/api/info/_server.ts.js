import { r as json } from "../../../../chunks/exports.js";
import { C as VERSION, j as ff, t as SHARE, x as STATUSES } from "../../../../chunks/app.js";
// src/routes/api/info/+server.ts
var GET = ({ locals }) => json({
	app: "review-room",
	version: VERSION,
	role: locals.role,
	share: SHARE,
	statuses: STATUSES,
	ffmpeg: !!ff().ffmpeg,
	updates: locals.role === "owner" ? globalThis.__rrUpdate : void 0
});
export { GET };

