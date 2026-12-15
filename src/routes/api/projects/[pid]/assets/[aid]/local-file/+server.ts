import { json } from '@sveltejs/kit';
import { lab } from '#lib/client/channel.js';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';
import { HttpError } from '#lib/server/core.js';
import { reviewFile, runFileAction } from '#lib/server/review-file.js';

export const POST = route(async (e) => {
	if (!lab) throw new HttpError(404, 'Lab only');
	needOwner(e);
	guardWrite(e);
	if (e.request.headers.get('origin') !== e.url.origin)
		throw new HttpError(403, 'Open this action from Review Room.');
	const target = reviewFile(store, e.params.pid!, e.params.aid!, await body(e));
	await runFileAction(target);
	return json({ ok: true }, { headers: { 'cache-control': 'no-store' } });
});
