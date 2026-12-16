/** @typedef {'left' | 'top' | 'float'} ToolDock */

/** @param {number} n */
const unit = (n) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;

/** @param {string} dock @param {number} x @param {number} y
 * @param {number} travelX @param {number} travelY */
export function toolPosition(dock, x, y, travelX, travelY) {
	const fx = dock === 'float' ? unit(x) : dock === 'top' ? .5 : 0;
	const fy = dock === 'float' ? unit(y) : dock === 'top' ? 0 : .5;
	return { x: Math.round(fx * Math.max(0, travelX)), y: Math.round(fy * Math.max(0, travelY)) };
}

/**
 * Decide from the raw pointer displacement, before clipping to the available
 * space. A full-height rail can still be pulled off its left dock.
 * @param {number} x @param {number} y @param {number} travelX @param {number} travelY
 * @param {boolean} [free]
 * @returns {{dock: ToolDock, x: number, y: number}}
 */
export function dropTools(x, y, travelX, travelY, free = false) {
	const edge = 20;
	const left = x <= edge && x <= y;
	return {
		dock: free ? 'float' : left ? 'left' : y <= edge ? 'top' : 'float',
		x: travelX > 0 ? unit(x / travelX) : .5,
		y: travelY > 0 ? unit(y / travelY) : .5
	};
}
