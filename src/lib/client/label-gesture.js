import { bounds } from '../marks.js';

/** @typedef {import('../types.js').Shape} Shape */
/** @typedef {'move' | 'size' | 'turn'} LabelAction */
/** @param {number} n @param {number} min @param {number} max */
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * Use the original shape on every move to avoid accumulating rounding or
 * edge clamping. The canvas rotates in pixels around the text's centre.
 * @param {Shape} base
 * @param {LabelAction} action
 * @param {number} dx @param {number} dy
 * @param {number} w @param {number} h
 * @param {boolean} [snap]
 * @returns {Shape}
 */
export function transformLabel(base, action, dx, dy, w, h, snap = false) {
	if (base.tool !== 'text' || !base.pts?.[1] || !(w > 0 && h > 0) ||
		!Number.isFinite(dx + dy + w + h) || (!dx && !dy)) return base;
	const box = bounds(base.pts);
	let width = box.right - box.left, height = box.bottom - box.top;
	let x = box.cx, y = box.cy, angle = base.angle || 0, font = base.font || 28;
	if (action === 'move') {
		x += dx / w;
		y += dy / h;
	} else if (action === 'turn') {
		const unit = snap ? 15 : 1;
		angle = Math.round((angle + dx) / unit) * unit % 360;
		if (angle === (base.angle || 0)) return base;
	} else {
		// Width includes four units of fixed padding from layoutLabel.
		const glyphs = Math.max(.001, width - .004);
		const max = Math.floor(font * Math.min(.996 / glyphs, 1 / height));
		const next = clamp(Math.round(font + (dx - dy) / 2), 8, Math.min(160, max));
		if (next === font) return base;
		width = Math.min(1, glyphs * next / font + .004);
		height = Math.min(1, height * next / font);
		font = next;
	}
	const radians = angle * Math.PI / 180;
	const c = Math.abs(Math.cos(radians)), s = Math.abs(Math.sin(radians));
	// Keep both the stored corners and the visible, rotated box in frame.
	// If a long label cannot fit at this angle, centre its overflow.
	const rx = Math.min(.5, Math.max(width, width * c + height * h / w * s) / 2);
	const ry = Math.min(.5, Math.max(height, height * c + width * w / h * s) / 2);
	x = clamp(x, rx, 1 - rx);
	y = clamp(y, ry, 1 - ry);
	if (action === 'move' && x === box.cx && y === box.cy) return base;
	return { ...base, angle, font, pts: [
		[Math.max(0, x - width / 2), Math.max(0, y - height / 2)],
		[Math.min(1, x + width / 2), Math.min(1, y + height / 2)]
	] };
}
