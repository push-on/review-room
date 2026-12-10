import { r as json } from "../../../../../../chunks/exports.js";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline as pipeline$1 } from "node:stream/promises";
import { a as needOwner, c as HttpError, h as newId, i as guardWrite, o as route, p as VIDEO_EXT, s as store } from "../../../../../../chunks/app.js";
// src/routes/api/projects/[pid]/upload/+server.ts
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e, ["video/", "application/octet-stream"]);
	const q = e.url.searchParams;
	const name = path.basename(q.get("name") || "video.mp4");
	const ext = path.extname(name).toLowerCase();
	if (!VIDEO_EXT.includes(ext)) throw new HttpError(400, `unsupported file type (use ${VIDEO_EXT.join(", ")})`);
	store.require(e.params.pid);
	if (!e.request.body) throw new HttpError(400, "empty upload");
	const dir = path.join(store.root, "tmp");
	fs.mkdirSync(dir, { recursive: true });
	const tmp = path.join(dir, newId() + ext);
	try {
		await pipeline$1(Readable.fromWeb(e.request.body), fs.createWriteStream(tmp));
		if (!fs.statSync(tmp).size) throw new HttpError(400, "empty upload");
		return json(store.addVideo(e.params.pid, tmp, name, {
			asset: q.get("asset"),
			title: q.get("title"),
			move: true
		}), { status: 201 });
	} finally {
		fs.rmSync(tmp, { force: true });
	}
});
export { POST };

//# sourceMappingURL=_server.ts.js.map