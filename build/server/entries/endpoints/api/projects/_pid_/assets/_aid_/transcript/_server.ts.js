import { r as json } from "../../../../../../../../chunks/exports.js";
import { S as openScribeKeys, V as HttpError, a as guardWrite, b as startTranscript, c as needOwner, f as store, l as route, r as body, x as transcriptStatus, y as cancelTranscript } from "../../../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/assets/[aid]/transcript/+server.ts
var headers = { "cache-control": "private, no-store" };
var GET = route((e) => {
	needOwner(e);
	const target = {
		pid: e.params.pid,
		aid: e.params.aid,
		v: Number(e.url.searchParams.get("v"))
	};
	return json(transcriptStatus(store, target), { headers });
});
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const origin = e.request.headers.get("origin");
	const site = e.request.headers.get("sec-fetch-site");
	if (!origin || site && site !== "same-origin" || origin !== "http://" + e.request.headers.get("host") && origin !== e.url.origin) throw new HttpError(403, "Open this action from Review Room.");
	const data = await body(e);
	if (typeof data.v !== "number") throw new HttpError(400, "Choose a version.");
	const target = {
		pid: e.params.pid,
		aid: e.params.aid,
		v: data.v
	};
	if (data.action === "keys") {
		const status = transcriptStatus(store, target);
		await openScribeKeys();
		return json(status, { headers });
	}
	if (data.action === "cancel") {
		await cancelTranscript(store, target, data.id);
		return json(transcriptStatus(store, target), { headers });
	}
	const install = data.action === "install-and-generate";
	if (!install && data.action !== "generate") throw new HttpError(400, "Unknown transcript action.");
	if (install && data.install !== true) throw new HttpError(400, "Confirm the Scribe download first.");
	startTranscript(store, target, {
		...data,
		install
	});
	return json(transcriptStatus(store, target), {
		status: 202,
		headers
	});
});
export { GET, POST };

