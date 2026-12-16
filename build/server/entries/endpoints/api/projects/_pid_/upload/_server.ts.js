import { r as json } from "../../../../../../chunks/exports.js";
import fs from "node:fs";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline as pipeline$1 } from "node:stream/promises";
import { P as detect, R as release, V as HttpError, a as guardWrite, c as needOwner, f as store, g as job, l as route } from "../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/upload/+server.ts
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e, [
		"video/",
		"audio/",
		"image/",
		"application/octet-stream"
	]);
	const q = e.url.searchParams, pid = e.params.pid;
	const name = path.basename(q.get("name") || "video.mp4");
	detect(name);
	if (q.get("mode") !== "copy") throw new HttpError(400, "Uploads store a snapshot. Choose Open original to link, or request mode=copy.");
	store.require(pid);
	if (!e.request.body) throw new HttpError(400, "Empty upload");
	const bytes = Number(e.request.headers.get("content-length") || q.get("size"));
	if (!Number.isSafeInteger(bytes) || bytes <= 0) throw new HttpError(411, "Provide Content-Length or the size in bytes");
	const stage = await job({
		type: "reserve",
		pid,
		bytes
	}, e.request.signal);
	try {
		const file = path.join(stage, "upload" + path.extname(name).toLowerCase());
		let sent = 0;
		const guard = new Transform({ transform(chunk, _enc, next) {
			sent += chunk.length;
			next(sent > bytes ? new HttpError(413, "Upload exceeds reserved bytes") : null, chunk);
		} });
		await pipeline$1(Readable.fromWeb(e.request.body), guard, fs.createWriteStream(file, { flags: "wx" }));
		if (sent !== bytes) throw new HttpError(400, "Incomplete upload. Please retry.");
		const options = {
			stage,
			asset: q.get("asset"),
			title: q.get("title"),
			summary: q.get("summary"),
			addresses: q.getAll("note")
		};
		return json(await job({
			type: "import",
			pid,
			file,
			name,
			options
		}, e.request.signal), { status: 201 });
	} finally {
		release(store.root, stage);
	}
});
export { POST };

