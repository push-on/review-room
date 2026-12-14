import { json } from '@sveltejs/kit';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';
import { HttpError } from '#lib/server/core.js';

// Browser requests can pin only an existing project version. File paths are local CLI/MCP inputs.
export const GET = route((e) => json({ references: store.listReferences(e.params.pid!, e.params.aid!) }));
export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (typeof d.reference_asset !== 'string' || typeof d.reference_version !== 'number')
		throw new HttpError(400, 'Choose a project asset and version');
	return json(store.addReference(e.params.pid!, e.params.aid!, d.reference_asset, d.reference_version));
});
export const DELETE = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (typeof d.reference_id !== 'string' || !d.reference_id)
		throw new HttpError(400, 'Choose an attached reference');
	return json(store.removeReference(e.params.pid!, e.params.aid!, d.reference_id));
});
