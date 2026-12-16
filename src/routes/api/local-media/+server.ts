import { json } from '@sveltejs/kit';
import { body, localWrite, route, store } from '#lib/server/app.js';
import { localImports } from '#lib/server/local-import.js';
import { job } from '#lib/server/jobs.js';

const receive = localImports(store, job);

export const POST = route(async (e) => {
	localWrite(e);
	return json(await receive(await body(e), e.request.signal), { headers: { 'cache-control': 'no-store' } });
});
