import { r as json } from "../../../../chunks/exports.js";
import { _ as STATUSES, t as SHARE, v as VERSION, w as ff } from "../../../../chunks/app.js";
// src/routes/api/info/+server.ts
var GET = ({ locals }) => json({
	app: "review-room",
	version: VERSION,
	role: locals.role,
	share: SHARE,
	statuses: STATUSES,
	ffmpeg: !!ff().ffmpeg
});
export { GET };

