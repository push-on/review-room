import { r as json } from "../../../../chunks/exports.js";
import { T as ff, _ as STATUSES, t as SHARE, y as VERSION } from "../../../../chunks/app.js";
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

