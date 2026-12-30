import { displayScale } from './display-scale.js';
import type { Pin, Point, Shape } from '#lib/types.js';
import { bounds } from '#lib/marks.js';
import { boxOf, limit, shiftShape } from './geometry.js';
import type { Draft } from './markup.svelte.js';
import type { SmartSnap } from './smart-snap.svelte.js';
import { within } from './util.js';

// Move the whole selection from its original coordinates. Clamping each
// object separately would compress a group against the edge of the picture.
export class SelectionDrag {
	readonly members = new Set<Shape | Pin>();
	private readonly box;
	private readonly limits;

	constructor(
		readonly before: Draft, selected: string[], readonly slot: 0 | 1, readonly id: number,
		private readonly x: number, private readonly y: number,
		private readonly w: number, private readonly h: number
	) {
		const ids = new Set(selected);
		const visible: Point[] = [], stored: Point[] = [];
		for (const shape of before.draw) {
			if (!shape.id || !ids.has(shape.id) || !shape.pts.length) continue;
			this.members.add(shape);
			visible.push(...boxOf(shape, w, h));
			const b = bounds(shape.pts);
			stored.push([b.left, b.top], [b.right, b.bottom]);
		}
		for (const pin of before.pins) {
			if (!pin.id || !ids.has(pin.id)) continue;
			this.members.add(pin);
			visible.push([pin.x, pin.y]);
		}
		this.box = bounds(visible);
		// A rotated shape can extend beyond its stored points, or vice versa.
		// Don't jump on a drag if an edge already protrudes from the picture.
		this.limits = bounds([...visible, ...stored]);
	}

	at(e: Pick<PointerEvent, 'clientX' | 'clientY' | 'altKey'>, snap?: SmartSnap | null): Draft {
		const b = this.box, limits = this.limits;
		const dx = (e.clientX - this.x) * displayScale() / this.w, dy = (e.clientY - this.y) * displayScale() / this.h;
		if (!this.members.size || (!dx && !dy)) {
			snap?.clear();
			return this.before;
		}
		const offset = (axis: 'x' | 'y', delta: number, centre: number, start: number, end: number) => {
			const min = -Math.max(0, axis === 'x' ? limits.left : limits.top);
			const max = Math.max(0, 1 - (axis === 'x' ? limits.right : limits.bottom));
			const move = within(delta, min, max);
			if (!snap) return move;
			if (e.altKey || !move) {
				snap[axis] = null;
				return move;
			}
			const target = move + snap.align(axis, [centre + move, start + move, end + move]);
			const result = within(target, min, max);
			if (Math.abs(target - result) > 1e-7) snap[axis] = null;
			return result;
		};
		const x = offset('x', dx, b.cx, b.left, b.right);
		const y = offset('y', dy, b.cy, b.top, b.bottom);
		if (Math.abs(x) + Math.abs(y) < 1e-12) return this.before;
		return {
			...this.before,
			draw: this.before.draw.map(s => this.members.has(s) ? shiftShape(s, x, y) : s),
			pins: this.before.pins.map(p => this.members.has(p) ? { ...p, x: limit(p.x + x), y: limit(p.y + y) } : p)
		};
	}
}
