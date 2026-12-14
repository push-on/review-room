import { r as json } from "../../../../chunks/exports.js";
import { b as ff, m as VERSION, p as STATUSES, t as SHARE } from "../../../../chunks/app.js";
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

