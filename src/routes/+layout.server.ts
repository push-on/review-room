import { createHash } from 'node:crypto';
import { VERSION } from '#lib/server/core.js';
import { store } from '#lib/server/app.js';
export const load = ({ locals }) => ({
	role: locals.role,
	version: VERSION,
	library: createHash('sha256')
		.update(store.root + '|' + locals.role)
		.digest('hex')
		.slice(0, 12)
});
