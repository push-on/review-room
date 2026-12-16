// Stroke widths are relative to picture width. The partial eraser has always
// cut a circle in display pixels, so it gets a separate diameter.
export const penWidth = { min: 0.5, max: 24, step: 0.5 };
export const eraserWidth = { min: 4, max: 192, step: 2 };

/** @param {string} tool */
export function hasBrushTip(tool) {
	return tool === 'pen' || tool === 'highlight' || tool === 'trim';
}

/** Decide on press. Changing modifiers mid-stroke never changes its intent.
 * @param {PointerEvent} event @param {'Shift' | 'Alt'} [key] */
export function sizeGesture(event, key = 'Shift') {
	const held = key === 'Alt' ? event.altKey && !event.shiftKey : event.shiftKey && !event.altKey;
	return event.button === 0 && event.buttons === 1 && !!held && event.pointerType !== 'touch' &&
		!event.ctrlKey && !event.metaKey;
}

/** Drag distance stays predictable at every zoom. Always work from the
 * original value to avoid rounding drift on small back and forth movements.
 * @param {string} tool @param {number} initial @param {number} dx */
export function adjustedWidth(tool, initial, dx) {
	const erase = tool === 'trim';
	const { min, max, step } = erase ? eraserWidth : penWidth;
	const value = initial + dx / (erase ? 1 : 10);
	return Math.min(max, Math.max(min, Math.round(value / step) * step));
}
