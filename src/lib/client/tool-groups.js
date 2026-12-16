/** @typedef {import('../types.js').Mode} Mode */
/** @type {{name:string, members:Mode[]}[]} */
export const families = [
	{ name: 'Brush tools', members: ['pen', 'highlight'] },
	{ name: 'Line tools', members: ['arrow', 'line'] },
	{ name: 'Shape tools', members: ['rect', 'ellipse', 'polygon'] },
	{ name: 'Erasers', members: ['eraser', 'trim'] }
];

/** @type {typeof families} */
const compact = [
	{ name: 'Pen tools', members: [...families[0].members, ...families[1].members] },
	...families.slice(2)
];

/** @param {Mode} tool @param {boolean} [mergePen] */
export function familyOf(tool, mergePen = false) {
	return (mergePen ? compact : families).find((family) => family.members.includes(tool));
}

/** The first favourite in a family positions the entire slot. A keyboard
 * selection always wins over the remembered member.
 * @param {Mode[]} order @param {Mode} active @param {Partial<Record<Mode,Mode>>} saved @param {boolean} [mergePen]
 */
export function groupedTools(order, active, saved, mergePen = false) {
	const seen = new Set();
	/** @type {{id: Mode, tool: Mode, family?: {name:string, members:Mode[]}}[]} */
	const slots = [];
	for (const tool of order) {
		if (tool === 'hand' || tool === 'zoom') continue;
		const family = familyOf(tool, mergePen);
		const id = family?.members[0] ?? tool;
		if (seen.has(id)) continue;
		seen.add(id);
		const last = saved[id];
		const chosen = family?.members.includes(active) ? active : last && family?.members.includes(last) ? last : tool;
		slots.push({ id, tool: chosen, family });
	}
	return slots;
}
