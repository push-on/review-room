import { r as json } from "../../../../chunks/exports.js";
import { h as VERSION, m as STATUSES, t as SHARE, x as ff } from "../../../../chunks/app.js";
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

