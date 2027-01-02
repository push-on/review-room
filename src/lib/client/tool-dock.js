/** @typedef {'left' | 'top'} ToolDock */

/**
 * Choose the closest edge before clipping the drag preview. A full-height
 * toolbar can still be dragged to the top, and a full-width bar to the left.
 * @param {number} x @param {number} y @param {number} travelX @param {number} travelY
 * @returns {{dock: ToolDock, x: number, y: number}}
 */
export function dropTools(x, y, travelX, travelY) {
	return {
		dock: x <= y ? 'left' : 'top',
		x: Math.max(0, Math.min(x, travelX)),
		y: Math.max(0, Math.min(y, travelY))
	};
}
