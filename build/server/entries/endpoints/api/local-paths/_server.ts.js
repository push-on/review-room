import { r as json } from "../../../../chunks/exports.js";
import { V as HttpError, l as route, r as body, s as localWrite } from "../../../../chunks/app.js";
import { t as resolveDrop } from "../../../../chunks/drop-resolver.js";
// src/routes/api/local-paths/+server.ts
var resolving = false;
var POST = route(async (e) => {
	localWrite(e);
	const data = await body(e);
	if (Object.keys(data).length !== 1) throw new HttpError(400, "Expected file metadata only.");
	if (resolving) throw new HttpError(409, "Please wait for the previous drop to finish.");
	resolving = true;
	try {
		const paths = await resolveDrop(data.files);
		return json({ paths }, { headers: { "cache-control": "no-store" } });
	} finally {
		resolving = false;
	}
});
export { POST };

