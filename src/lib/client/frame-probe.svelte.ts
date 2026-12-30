import { displayScale } from './display-scale.js';
import type { Slot } from './playback.svelte.js';
import type { Point } from '#lib/types.js';
import { toSource, sampleColor, type PictureView } from './review-aids.js';

type Reading = {
	slot: Slot;
	pointer: number | null;
	start: Point;
	end: Point;
	ruler: boolean;
	color?: string;
};

function position(e: PointerEvent, view: PictureView): Point {
	const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
	return toSource([(e.clientX - box.left) * displayScale(), (e.clientY - box.top) * displayScale()], view);
}

/** A temporary inspection of a single frame. The result stays in source
 * coordinates as the camera moves and never enters the editable mark list. */
export class FrameProbe {
	armed = $state(false);
	reading = $state.raw<Reading | null>(null);
	get dragging() {
		return this.reading?.pointer != null;
	}
	get active() {
		return this.armed || !!this.reading;
	}
	clear() {
		this.armed = false;
		this.reading = null;
	}
	arm() {
		this.armed = !this.armed;
		this.reading = null;
	}
	start(slot: Slot, e: PointerEvent, view: PictureView) {
		const start = position(e, view);
		if (start[0] < 0 || start[1] < 0 || start[0] >= view.w || start[1] >= view.h) return;
		e.preventDefault();
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		this.armed = false;
		this.reading = { slot, start, end: start, ruler: false, pointer: e.pointerId };
	}
	update(slot: Slot, e: PointerEvent, view: PictureView, ready = true) {
		const p = this.reading;
		if (!p || p.slot !== slot || p.pointer !== e.pointerId) return false;
		const up = e.type === 'pointerup';
		if (up ? e.button !== 0 || e.buttons : e.type !== 'pointermove' || e.buttons !== 1) {
			this.clear();
			return true;
		}
		const [x, y] = position(e, view);
		const end: Point = [Math.max(0, Math.min(view.w, x)), Math.max(0, Math.min(view.h, y))];
		const ruler = p.ruler || Math.hypot(end[0] - p.start[0], end[1] - p.start[1]) * view.scale >= 4;
		const color = up && !ruler && ready
			? sampleColor(e.currentTarget as HTMLElement, e.clientX, e.clientY) : undefined;
		this.reading = { ...p, pointer: up ? null : p.pointer, end, ruler, color };
		return true;
	}
}
