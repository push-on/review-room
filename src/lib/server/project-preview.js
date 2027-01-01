import { coverVersion } from '../history.js';

// Keep the same recent-first order as the project grid. Limit the working
// set to four assets and only send public poster paths to the library.
/** @param {import('../types.js').Project} project */
export function projectPreview(project) {
	/** @type {{id:string, updated:string, version:import('../types.js').Version}[]} */
	const recent = [];
	for (const asset of project.assets) {
		const version = asset.versions.at(-1);
		if (!version) continue;
		const updated = version.activity || version.created;
		if (recent.length === 4 && updated <= recent[3].updated) continue;
		recent.push({ id: asset.id, updated, version: coverVersion(asset) || version });
		recent.sort((a, b) => b.updated.localeCompare(a.updated));
		if (recent.length > 4) recent.pop();
	}
	return recent.map(({ id, version: v }) => ({
		id,
		kind: v.pair ? /** @type {const} */ ('pair') : v.kind || 'video',
		poster: v.poster && !v.unavailable ? `/media/${project.id}/${id}/${v.poster}` : null
	}));
}
