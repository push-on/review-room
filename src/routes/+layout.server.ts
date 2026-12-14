import { createHash } from 'node:crypto';
import { store } from '#lib/server/app.js';
export const load = ({ locals }) => ({
	role: locals.role,
	library: createHash('sha256')
		.update(store.root + '|' + locals.role)
		.digest('hex')
		.slice(0, 12)
});
