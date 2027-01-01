import { a as thumbnail, r as coverVersion } from "./history.js";
// src/lib/project-preview.js
/** @param {Pick<import('./types.js').Project, 'id' | 'assets'>} project */
function projectPreview(project) {
	/** @type {{id:string, updated:string, version:import('./types.js').Version}[]} */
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
		poster: v.poster && !v.unavailable ? `/media/${project.id}/${id}/${thumbnail(v)}` : null
	}));
}
/** Include nested media without crossing into sibling folders.
* @param {import('./types.js').Project} project */
function folderPreviews(project) {
	const parents = new Map(project.folders?.map((f) => [f.id, f.parent]));
	/** @type {Map<string, import('./types.js').Asset[]>} */
	const groups = /* @__PURE__ */ new Map();
	for (const asset of project.assets) {
		const seen = /* @__PURE__ */ new Set();
		for (let id = asset.folder; id && parents.has(id) && !seen.has(id); id = parents.get(id)) {
			seen.add(id);
			const group = groups.get(id) ?? [];
			group.push(asset);
			groups.set(id, group);
		}
	}
	return new Map(Array.from(groups, ([id, assets]) => [id, projectPreview({
		id: project.id,
		assets
	})]));
}
export { projectPreview as n, folderPreviews as t };

