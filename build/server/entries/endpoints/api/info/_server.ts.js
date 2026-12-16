import { r as json } from "../../../../chunks/exports.js";
import { C as STATUSES, F as ff, T as VERSION, t as SHARE } from "../../../../chunks/app.js";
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

