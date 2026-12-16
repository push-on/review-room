import type { Pin, Point, Shape } from '#lib/types.js';
import { bounds } from '#lib/marks.js';
import type { Axis, GuideLine } from './custom-guides.svelte.js';
import { boxOf } from './geometry.js';
import { transformLabel, type LabelAction } from './label-gesture.js';
import { guideAxis, guideGeometry, type Grid, type GuideSettings, type PictureView } from './review-aids.js';

export type SnapMarks = { shapes: Shape[]; pins: Pin[] };
export type SnapOmit = Shape | ReadonlySet<Shape | Pin>;
type Kind = 'guide' | 'safe' | 'centre' | 'edge' | 'grid' | 'crop' | 'mark' | 'mirror' | 'midpoint';
type Target = { at: number; kind: Kind };
type Match = Target & { anchor: number };
type Options = {
	grid: Grid;
	margins: boolean;
	settings: GuideSettings;
	guides: GuideLine[];
	marks?: SnapMarks;
	omit?: SnapOmit;
	guide?: GuideLine;
	touch?: boolean;
};

// Snapshot visible targets once per gesture. Positions are fractions of the
// original frame and the capture/release distances are always in screen pixels.
export class SmartSnap {
	private scales;
	private targets: Record<Axis, Target[]> = { x: [], y: [] };
	private radius;
	x = $state.raw<Match | null>(null);
	y = $state.raw<Match | null>(null);
	angle = $state<number | null>(null);

	constructor(view: PictureView, options: Options) {
		this.radius = options.touch ? 9 : 5;
		const x = guideAxis(view, 'x'), y = guideAxis(view, 'y');
		this.scales = { x, y };
		if (!x.span || !y.span) return;
		const { grid, margins, settings, guides, guide, marks, omit } = options;
		const add = (axis: Axis, at: number, kind: Kind) => {
			const s = this.scales[axis], pixel = s.origin + at * s.length;
			if (at >= 0 && at <= 1 && pixel >= s.from - 1e-6 && pixel <= s.to + 1e-6)
				this.targets[axis].push({ at, kind });
		};
		for (const line of guides) {
			if (line.id !== guide?.id) add(line.axis, line.fraction, 'guide');
		}
		const geometry = guideGeometry(view, grid, margins, settings);
		for (const axis of ['x','y'] as const) {
			const s = this.scales[axis], size = axis === 'x' ? 'w' : 'h';
			const fraction = (n: number) => (n - s.origin) / s.length;
			add(axis, .5, 'centre');
			add(axis, 0, 'edge');
			add(axis, 1, 'edge');
			if (geometry.cropPath) {
				add(axis, fraction(geometry.box[axis]), 'crop');
				add(axis, fraction(geometry.box[axis] + geometry.box[size]), 'crop');
			}
			for (const box of geometry.safe) {
				add(axis, fraction(box[axis]), 'safe');
				add(axis, fraction(box[axis] + box[size]), 'safe');
			}
			for (const p of geometry.positions)
				add(axis, fraction(geometry.box[axis] + geometry.box[size] * p), 'grid');
			if (guide?.axis === axis) {
				// Mirror an existing margin or divide a gap between parallel guides.
				const parallel = this.targets[axis].filter(t => t.kind === 'guide').sort((a,b) => a.at-b.at);
				for (const [i, line] of parallel.entries()) {
					add(axis, 1 - line.at, 'mirror');
					if (i) add(axis, (parallel[i-1].at + line.at) / 2, 'midpoint');
				}
			}
		}
		if (geometry.cutout != null) add('x', (geometry.cutout-x.origin)/x.length, 'safe');
		const inView = (a: number, b: number) => a*x.length+x.origin >= x.from && a*x.length+x.origin <= x.to &&
			b*y.length+y.origin >= y.from && b*y.length+y.origin <= y.to;
		const excluded = (item: Shape | Pin) => omit && ('has' in omit ? omit.has(item) : omit === item);
		for (const p of marks?.pins ?? []) {
			if (excluded(p)) continue;
			if (inView(p.x, p.y)) { add('x',p.x,'mark'); add('y',p.y,'mark'); }
		}
		for (const shape of marks?.shapes ?? []) {
			if (excluded(shape) || !shape.pts.length || shape.opacity === 0) continue;
			const box = bounds(boxOf(shape, x.length, y.length));
			if (box.right*x.length+x.origin < x.from || box.left*x.length+x.origin > x.to ||
				box.bottom*y.length+y.origin < y.from || box.top*y.length+y.origin > y.to) continue;
			for (const p of [box.left,box.cx,box.right]) add('x',p,'mark');
			for (const p of [box.top,box.cy,box.bottom]) add('y',p,'mark');
		}
		for (const axis of ['x','y'] as const) {
			const sorted = this.targets[axis].sort((a,b) => a.at-b.at);
			this.targets[axis] = sorted.filter((t,i) => !i || t.at !== sorted[i-1].at);
		}
	}

	clear() {
		this.x = this.y = null;
		this.angle = null;
	}

	// Only the two neighbours of each proposed anchor can win. Stay on the
	// chosen one until the pointer clears a slightly larger release radius.
	align(axis: Axis, anchors: number[]) {
		const targets = this.targets[axis], length = this.scales[axis].length;
		const previous = this[axis];
		if (previous && Math.abs(previous.at - anchors[previous.anchor]) * length <= this.radius + 3)
			return previous.at - anchors[previous.anchor];
		let best: Match | null = null, distance = this.radius;
		for (const [index, value] of anchors.entries()) {
			let low = 0, high = targets.length;
			while (low < high) {
				const mid = (low + high) >>> 1;
				if (targets[mid].at < value) low = mid + 1;
				else high = mid;
			}
			for (let i = low-1; i <= low; i++) {
				const t = targets[i];
				if (!t) continue;
				const delta = Math.abs(t.at - value) * length;
				if (delta <= distance && (!best || delta < distance)) {
					distance = delta;
					best = { ...t, anchor: index };
				}
			}
		}
		this[axis] = best;
		return best ? best.at - anchors[best.anchor] : 0;
	}

	point(p: Point, bypass = false): Point {
		if (bypass) { this.clear(); return p; }
		this.align('x',[p[0]]);
		this.align('y',[p[1]]);
		return [this.x?.at ?? p[0], this.y?.at ?? p[1]];
	}

	label(base: Shape, action: LabelAction, dx: number, dy: number, w: number, h: number, e: PointerEvent) {
		const ordinary = transformLabel(base, action, dx, dy, w, h, e.shiftKey);
		if (e.altKey || action === 'size') { this.clear(); return ordinary; }
		if (action === 'turn') {
			if (e.shiftKey) { this.angle = null; return ordinary; }
			const raw = (base.angle ?? 0) + dx;
			const nearest = Math.round(raw / 45) * 45;
			this.angle = Math.abs(raw - nearest) <= (this.angle === nearest ? 6 : 3) ? nearest : null;
			return this.angle == null ? ordinary :
				transformLabel(base, action, this.angle - (base.angle ?? 0), dy, w, h);
		}
		const b = bounds(boxOf(ordinary,w,h));
		const moveX = this.align('x',[b.cx,b.left,b.right]);
		const moveY = this.align('y',[b.cy,b.top,b.bottom]);
		if (!moveX && !moveY) return ordinary;
		const moved = transformLabel(ordinary, 'move', moveX*w, moveY*h, w, h);
		// The text tool can clamp a rotated label at the edge of the frame.
		const actual = bounds(moved.pts);
		if (Math.abs(actual.cx-b.cx-moveX) > 1e-7) this.x = null;
		if (Math.abs(actual.cy-b.cy-moveY) > 1e-7) this.y = null;
		return moved;
	}
}
