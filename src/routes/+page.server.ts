import { store } from '#lib/server/app.js';

import { projectPreview } from '#lib/server/project-preview.js';

export const load = () => ({
	projects: store.ids().map((id) => {
		const project = store.snapshot(id);
		return { ...store.summary(project), preview: projectPreview(project) };
	})
});
