import type { Point, Shape, Pin } from '#lib/types.js';
import { bounds, isTap, tapDiameter } from '#lib/marks.js';
import { within } from './util.js';

export const limit = (x: number) => within(x, 0, 1);
export const point = (x: number, y: number): Point => [limit(x), limit(y)];
export const uid = () =>
	globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const freehand = (s: Shape) => s.tool === 'pen' || s.tool === 'highlight';
export const distance = (a: Point, b: Point, w: number, h: number) =>
	Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);

function rotate(p: Point, cx: number, cy: number, rad: number, w: number, h: number): Point {
	const x = (p[0] - cx) * w,
		y = (p[1] - cy) * h;
	return [cx + (x * Math.cos(rad) - y * Math.sin(rad)) / w, cy + (x * Math.sin(rad) + y * Math.cos(rad)) / h];
}
export function boxOf(s: Shape, w: number, h: number) {
	const { left, top, right, bottom, cx, cy } = bounds(s.pts);
	const dot = tapDiameter(s, w);
	const pad = dot ? dot / 2 + 3 : 0, dx = pad / w, dy = pad / h;
	const corners: Point[] = [
		[left - dx, top - dy],
		[right + dx, top - dy],
		[right + dx, bottom + dy],
		[left - dx, bottom + dy]
	];
	return corners.map((p) => rotate(p, cx, cy, ((s.angle || 0) * Math.PI) / 180, w, h));
}
export function localPoint(p: Point, s: Shape, w: number, h: number) {
	const { cx, cy } = bounds(s.pts);
	return rotate(p, cx, cy, (-(s.angle || 0) * Math.PI) / 180, w, h);
}
function near(p: Point, a: Point, b: Point, w: number, h: number) {
	const x = (b[0] - a[0]) * w,
		y = (b[1] - a[1]) * h;
	const t = limit(((p[0] - a[0]) * w * x + (p[1] - a[1]) * h * y) / (x * x + y * y || 1));
	return distance(p, [a[0] + (x * t) / w, a[1] + (y * t) / h], w, h);
}

export function hit(p: Point, s: Shape, w: number, h: number, r = 7) {
	const local = localPoint(p, s, w, h);
	const { left, top, right, bottom, cx, cy } = bounds(s.pts);
	const [x, y] = local;
	const radius = tapDiameter(s, w) / 2;
	if (radius) {
		const dx = Math.abs(x - cx) * w, dy = Math.abs(y - cy) * h;
		return s.appearance === 'flat'
			? Math.hypot(Math.max(0, dx - radius), Math.max(0, dy - radius)) <= r
			: Math.hypot(dx, dy) <= radius + r;
	}
	const pad = r + (w / 1000) * 1.2 * (s.w || 2) * (s.tool === 'highlight' ? 4 : 1);
	if (x < left - pad / w || x > right + pad / w || y < top - pad / h || y > bottom + pad / h) return false;
	if (s.tool === 'rect' || s.tool === 'text') return true;
	if (s.tool === 'ellipse')
		return Math.hypot((x - cx) / (right - cx + pad / w), (y - cy) / (bottom - cy + pad / h)) <= 1;
	if (s.tool === 'polygon') {
		let inside = false;
		for (let i = 0; i < s.pts.length; i++) {
			const a = s.pts[i],
				b = s.pts[(i + 1) % s.pts.length];
			if (near(local, a, b, w, h) < pad) return true;
			if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
		}
		return inside;
	}
	return s.pts.some((q, i) => i > 0 && near(local, s.pts[i - 1], q, w, h) <= pad);
}
export function findMark(p: Point, items: Shape[], pins: Pin[], w: number, h: number) {
	const pin = pins.findLast((q) => distance(p, [q.x, q.y], w, h) < 16);
	return pin?.id || items.findLast((s) => hit(p, s, w, h))?.id;
}

/** Split a stroke at a circular eraser. Interpolate intersections on long segments too. */
export function trim(s: Shape, p: Point, w: number, h: number, r = 14) {
	if (!freehand(s)) return [s];
	if (isTap(s)) return hit(p, s, w, h, r) ? [] : [s];
	const q = localPoint(p, s, w, h),
		pieces: Shape[] = [];
	let pts: Point[] = [],
		pressure: number[] = [];
	function finish() {
		if (pts.length > 1) {
			// Switch to displayed coordinates before changing the rotation centre.
			const { cx, cy } = bounds(s.pts);
			const path = s.angle
				? pts.map((a) => point(...rotate(a, cx, cy, (s.angle! * Math.PI) / 180, w, h)))
				: pts;
			pieces.push({
				...s,
				angle: 0,
				id: pieces.length ? uid() : s.id,
				pts: path,
				pressure: s.pressure ? pressure : undefined
			});
		}
		pts = [];
		pressure = [];
	}
	for (let i = 1; i < s.pts.length; i++) {
		const a = s.pts[i - 1],
			b = s.pts[i],
			ax = (a[0] - q[0]) * w,
			ay = (a[1] - q[1]) * h,
			dx = (b[0] - a[0]) * w,
			dy = (b[1] - a[1]) * h;
		const A = dx * dx + dy * dy,
			B = ax * dx + ay * dy,
			D = B * B - A * (ax * ax + ay * ay - r * r);
		const append = (t: number) => {
			pts.push([a[0] + (t * dx) / w, a[1] + (t * dy) / h]);
			if (s.pressure) pressure.push((s.pressure[i - 1] ?? 0.5) * (1 - t) + (s.pressure[i] ?? 0.5) * t);
		};
		if (!pts.length && Math.hypot(ax, ay) >= r) append(0);
		if (A > 0 && D > 0) {
			const enter = (-B - Math.sqrt(D)) / A,
				exit = (-B + Math.sqrt(D)) / A;
			if (enter >= 0 && enter <= 1) {
				append(enter);
				finish();
			}
			if (exit >= 0 && exit <= 1) append(exit);
		}
		if (Math.hypot(ax + dx, ay + dy) >= r) append(1);
	}
	finish();
	return pieces;
}
export function constrain(start: Point, to: Point, w: number, h: number, angle: boolean): Point {
	const dx = (to[0] - start[0]) * w,
		dy = (to[1] - start[1]) * h;
	const len = angle ? Math.hypot(dx, dy) : Math.max(Math.abs(dx), Math.abs(dy));
	const theta = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4;
	return point(
		start[0] + (len * (angle ? Math.cos(theta) : Math.sign(dx) || 1)) / w,
		start[1] + (len * (angle ? Math.sin(theta) : Math.sign(dy) || 1)) / h
	);
}
export function shiftShape(s: Shape, dx: number, dy: number): Shape {
	const { left, right, top, bottom } = bounds(s.pts);
	dx = within(dx, -left, 1 - right);
	dy = within(dy, -top, 1 - bottom);
	return { ...s, pts: s.pts.map((p) => point(p[0] + dx, p[1] + dy)) };
}
export function resizeShape(s: Shape, factor: number): Shape {
	if (isTap(s)) return { ...s, w: within((s.w || 2) * factor, 0.5, 24) };
	const { cx, cy } = bounds(s.pts);
	return {
		...s,
		pts: s.pts.map(([x, y]) => point(cx + (x - cx) * factor, cy + (y - cy) * factor)),
		...(s.tool === 'text' ? { font: within((s.font || 28) * factor, 8, 160) } : {})
	};
}
