import { f as store } from "../../chunks/app.js";
import { r as coverVersion } from "../../chunks/history.js";
// src/lib/server/project-preview.js
/** @param {import('../types.js').Project} project */
function projectPreview(project) {
	/** @type {{id:string, updated:string, version:import('../types.js').Version}[]} */
	const recent = [];
	for (const asset of project.assets) {
		const version = asset.versions.at(-1);
		if (!version) continue;
		const updated = version.activity || version.created;
		if (recent.length === 4 && updated <= recent[3].updated) continue;
		recent.push({
			id: asset.id,
			updated,
			version: coverVersion(asset) || version
		});
		recent.sort((a, b) => b.updated.localeCompare(a.updated));
		if (recent.length > 4) recent.pop();
	}
	return recent.map(({ id, version: v }) => ({
		id,
		kind: v.pair ? "pair" : v.kind || "video",
		poster: v.poster && !v.unavailable ? `/media/${project.id}/${id}/${v.poster}` : null
	}));
}
// src/routes/+page.server.ts
var load = () => ({ projects: store.ids().map((id) => {
	const project = store.snapshot(id);
	return {
		...store.summary(project),
		preview: projectPreview(project)
	};
}) });
export { load };

