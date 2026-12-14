import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { store } from '#lib/server/app.js';
import { SAFE, MIME, HttpError } from '#lib/server/core.js';
import { locate } from '#lib/server/media.js';
import { representation } from '#lib/server/jobs.js';

export const GET = async ({ params, request }) => {
	const { pid, aid, file } = params;
	if (!SAFE.test(pid) || !SAFE.test(aid)) return new Response('Not found', { status: 404 });
	try {
		const item = locate(store, pid, aid, file, store.snapshot(pid));
		const headers: Record<string, string> = {
			'content-type': (MIME as Record<string, string>)[path.extname(file)] || 'application/octet-stream',
			'accept-ranges': 'bytes',
			'cache-control': item.v.linked ? 'private, no-store' : 'private, max-age=86400',
			'x-content-type-options': 'nosniff'
		};
		if (item.generate && !fs.existsSync(item.file)) {
			const transient = await representation(pid, aid, file, request.signal);
			if (transient) return new Response(new Uint8Array(transient), { headers });
		}
		const size = fs.statSync(item.file).size;
		let start = 0,
			end = size - 1,
			status = 200;
		const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
		if (m && (m[1] || m[2])) {
			if (m[1]) {
				start = Number(m[1]);
				end = m[2] ? Math.min(Number(m[2]), end) : end;
			} else start = Math.max(0, size - Number(m[2]));
			if (start > end)
				return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
			status = 206;
			headers['content-range'] = `bytes ${start}-${end}/${size}`;
		}
		headers['content-length'] = String(end - start + 1);
		const body = Readable.toWeb(
			fs.createReadStream(item.file, { start, end, highWaterMark: 256 * 1024 })
		) as unknown as ReadableStream;
		return new Response(body, { status, headers });
	} catch (e) {
		return e instanceof HttpError
			? new Response(e.message, { status: e.code })
			: new Response('Media unavailable', { status: 404 });
	}
};
