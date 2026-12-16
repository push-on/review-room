import { json } from '@sveltejs/kit';
import { body, localWrite, route } from '#lib/server/app.js';
import { HttpError } from '#lib/server/core.js';
import { resolveDrop } from '#lib/server/drop-resolver.js';

let resolving = false;

// No file upload or arbitrary path lookup. Only an owner on this machine can
// match the names, sizes and modification times supplied during a file drop.
export const POST = route(async (e) => {
	localWrite(e);
	const data = await body(e);
	if (Object.keys(data).length !== 1) throw new HttpError(400, 'Expected file metadata only.');
	if (resolving) throw new HttpError(409, 'Please wait for the previous drop to finish.');
	resolving = true;
	try {
		const paths = await resolveDrop(data.files);
		return json({ paths }, { headers: { 'cache-control': 'no-store' } });
	} finally {
		resolving = false;
	}
});
