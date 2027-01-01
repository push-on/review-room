import { f as store } from "../../chunks/app.js";
import { n as projectPreview } from "../../chunks/project-preview.js";
// src/routes/+page.server.ts
var load = () => ({ projects: store.ids().map((id) => {
	const project = store.snapshot(id);
	return {
		...store.summary(project),
		preview: projectPreview(project)
	};
}) });
export { load };

