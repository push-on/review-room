import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';
import { HttpError } from '#lib/server/core.js';
import { reviewFile, runFileAction } from '#lib/server/review-file.js';

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	// The installed Node adapter assumes https when reconstructing URLs. Review Room
	// listens on plain HTTP loopback. guardWrite has already checked the host and port.
	const headers = e.request.headers;
	const origin = headers.get('origin');
	const site = headers.get('sec-fetch-site');
	if (!origin || (site && site !== 'same-origin') ||
		(origin !== 'http://' + headers.get('host') && origin !== e.url.origin))
		throw new HttpError(403, 'Open this action from Review Room.');
	const target = reviewFile(store, e.params.pid!, e.params.aid!, await body(e));
	await runFileAction(target);
	return json({ ok: true }, { headers: { 'cache-control': 'no-store' } });
});
