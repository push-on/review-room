import { r as json } from "../../../../chunks/exports.js";
import { d as STATUSES, f as VERSION, m as ff, t as SHARE } from "../../../../chunks/app.js";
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

//# sourceMappingURL=_server.ts.js.map