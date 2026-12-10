import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { l as MIME, s as store, u as SAFE } from "../../../../../../chunks/app.js";
// src/routes/media/[pid]/[aid]/[file]/+server.ts
var GET = ({ params, request }) => {
	const { pid, aid, file } = params;
	if (!SAFE.test(pid) || !SAFE.test(aid) || !/^v\d+\.(mp4|mov|webm|m4v|jpg)$/.test(file)) return new Response("not found", { status: 404 });
	const f = path.join(store.pdir(pid), "media", aid, file);
	let size;
	try {
		size = fs.statSync(f).size;
	} catch {
		return new Response("not found", { status: 404 });
	}
	const headers = {
		"content-type": MIME[path.extname(file)] || "application/octet-stream",
		"accept-ranges": "bytes",
		"cache-control": "private, max-age=86400"
	};
	let start = 0, end = size - 1, status = 200;
	const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get("range") || "").trim());
	if (m && (m[1] || m[2])) {
		if (m[1]) {
			start = +m[1];
			end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
		} else start = Math.max(0, size - +m[2]);
		if (start > end) return new Response(null, {
			status: 416,
			headers: { "content-range": `bytes */${size}` }
		});
		status = 206;
		headers["content-range"] = `bytes ${start}-${end}/${size}`;
	}
	headers["content-length"] = String(end - start + 1);
	const body = Readable.toWeb(fs.createReadStream(f, {
		start,
		end,
		highWaterMark: 524288
	}));
	return new Response(body, {
		status,
		headers
	});
};
export { GET };

//# sourceMappingURL=_server.ts.js.map