import { error } from '@sveltejs/kit';
import { store } from '#lib/server/app.js';
import type { Project } from '#lib/types.js';

export const load = ({ params }) => {
	const p = store.load(params.pid) as Project | null;
	if (!p) error(404, 'No such project');
	const directory = store.ids().map(id => {
		const { id: key, title, parent } = store.snapshot(id);
		return { id: key as string, title: title as string, parent: parent as string | undefined };
	});
	return { directory, project: store.view(p, '') as Project };
};
