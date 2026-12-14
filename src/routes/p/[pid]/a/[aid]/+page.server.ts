import { error } from '@sveltejs/kit';
import { store } from '#lib/server/app.js';
import type { Project } from '#lib/types.js';

export const load = ({ params }: { params: { pid: string; aid: string } }) => {
	const p = store.load(params.pid) as Project | null;
	if (!p) error(404, 'No such project');
	if (!p.assets.some((a) => a.id === params.aid)) error(404, 'This asset is not in the project');
	return { project: store.view(p, params.aid) as Project, aid: params.aid };
};
