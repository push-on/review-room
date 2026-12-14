import { error } from '@sveltejs/kit';
import { store } from '#lib/server/app.js';
import type { Project } from '#lib/types.js';

export const load = ({ params }) => {
	const p = store.load(params.pid) as Project | null;
	if (!p) error(404, 'No such project');
	return { project: store.view(p, '') as Project };
};
