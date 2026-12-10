import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { store } from '#lib/server/app.js';
import { SAFE, MIME } from '#lib/server/core.js';

// Streams uploaded videos and posters, with Range support for seeking.
export const GET = ({ params, request }) => {
	const { pid, aid, file } = params;
	if (!SAFE.test(pid) || !SAFE.test(aid) || !/^v\d+\.(mp4|mov|webm|m4v|jpg)$/.test(file)) return new Response('not found', { status: 404 });
	const f = path.join(store.pdir(pid), 'media', aid, file);
	let size: number;
	try {
		size = fs.statSync(f).size;
	} catch {
		return new Response('not found', { status: 404 });
	}
	const headers: Record<string, string> = {
		'content-type': (MIME as Record<string, string>)[path.extname(file)] || 'application/octet-stream',
		'accept-ranges': 'bytes',
		'cache-control': 'private, max-age=86400'
	};
	let start = 0, end = size - 1, status = 200;
	const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
	if (m && (m[1] || m[2])) {
		if (m[1]) {
			start = +m[1];
			end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
		} else start = Math.max(0, size - +m[2]);
		if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
		status = 206;
		headers['content-range'] = `bytes ${start}-${end}/${size}`;
	}
	headers['content-length'] = String(end - start + 1);
	const body = Readable.toWeb(fs.createReadStream(f, { start, end, highWaterMark: 512 * 1024 })) as unknown as ReadableStream;
	return new Response(body, { status, headers });
};
