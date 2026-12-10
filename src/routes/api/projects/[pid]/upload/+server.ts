import { json } from '@sveltejs/kit';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { store, route, guardWrite, needOwner } from '#lib/server/app.js';
import { HttpError, VIDEO_EXT, newId } from '#lib/server/core.js';

// Raw file body: POST /api/projects/<p>/upload?name=cut.mp4[&asset=<id>][&title=...]
export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e, ['video/', 'application/octet-stream']);
	const q = e.url.searchParams;
	const name = path.basename(q.get('name') || 'video.mp4');
	const ext = path.extname(name).toLowerCase();
	if (!VIDEO_EXT.includes(ext)) throw new HttpError(400, `unsupported file type (use ${VIDEO_EXT.join(', ')})`);
	store.require(e.params.pid!);
	if (!e.request.body) throw new HttpError(400, 'empty upload');
	const dir = path.join(store.root, 'tmp');
	fs.mkdirSync(dir, { recursive: true });
	const tmp = path.join(dir, newId() + ext);
	try {
		await pipeline(Readable.fromWeb(e.request.body as import('node:stream/web').ReadableStream), fs.createWriteStream(tmp));
		if (!fs.statSync(tmp).size) throw new HttpError(400, 'empty upload');
		return json(store.addVideo(e.params.pid!, tmp, name, { asset: q.get('asset'), title: q.get('title'), move: true }), { status: 201 });
	} finally {
		fs.rmSync(tmp, { force: true });
	}
});
