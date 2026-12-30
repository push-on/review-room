import { displayScale } from './display-scale.js';
import { FlickSamples } from './canvas-motion.js';

/** @typedef {0 | 1} Slot */
/** @typedef {{x: number, y: number, scale: number}} Camera */
/** @typedef {{slot:Slot,id:number,mask:number,left:number,top:number,camera:Camera,
 * samples?:FlickSamples,frame?:number,pending?:Camera}} Drag */
/** @typedef {{slot: Slot, icon: 'hand' | 'zoom-in' | 'zoom-out'}} NavigationCue */

/** @param {Drag} drag @param {PointerEvent} event */
function dragCamera(drag, event) {
	const { x, y, scale } = drag.camera;
	const unit = displayScale() / scale;
	return { x: x - (event.clientX - drag.left) * unit, y: y - (event.clientY - drag.top) * unit, scale };
}

/** Decide once on press. A Select drag can never turn into a stroke or a pan.
 * @param {number} button @param {string} tool
 */
export function pointerIntent(button, tool) {
	if (button === 1) return 'pan';
	if (button !== 0) return 'ignore';
	if (tool === 'hand') return 'pan';
	if (tool === 'zoom') return 'zoom';
	return tool === 'select' ? 'select' : 'draw';
}

/** @param {string} tool @param {NavigationCue['icon'] | null} cue */
export function canvasCursor(tool, cue) {
	if (cue) return cue === 'hand' ? 'grabbing' : cue;
	if (tool === 'hand') return 'grab';
	if (tool === 'zoom') return 'zoom-in';
	if (tool === 'text') return 'text';
	return tool === 'select' ? 'default' : 'crosshair';
}

/** @param {number} deltaY */
export function wheelFactor(deltaY, unit = 0) {
	// Firefox and some wheel drivers report lines (1) or pages (2), not pixels.
	deltaY *= unit === 1 ? 32 : unit === 2 ? 120 : 1;
	return Math.exp(-Math.max(-150, Math.min(150, deltaY)) * 0.0025);
}

/** Temporary navigation belongs to the view, independently of the chosen drawing tool. */
export class CanvasNavigation {
	/** @type {Drag | undefined} */
	drag;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	timer;
	/** @type {Slot | undefined} */
	zoomSlot;

	/** @param {(cue: NavigationCue | null) => void} show @param {import('./canvas-motion.js').CanvasMotion} [motion] */
	constructor(show, motion) {
		this.show = show;
		this.motion = motion;
	}

	/** @param {Slot} slot @param {PointerEvent} event @param {Camera} camera */
	start(slot, event, camera) {
		this.clear();
		const samples = event.button === 1 && this.motion?.enabled('flick') ? new FlickSamples() : undefined;
		samples?.add(event);
		this.drag = {
			samples,
			slot,
			id: event.pointerId,
			mask: event.button === 1 ? 4 : 1,
			left: event.clientX,
			top: event.clientY,
			camera
		};
		this.show({ slot, icon: 'hand' });
	}

	/** Screen deltas are independent of panel offsets and media scale changes.
	 * @param {Slot} slot @param {PointerEvent} event
	 */
	move(slot, event) {
		const drag = this.drag;
		if (!drag || drag.slot !== slot || drag.id !== event.pointerId) return;
		// Mouse chords can release a button without firing pointerup.
		if (!(event.buttons & drag.mask)) {
			this.clear();
			return;
		}
		const motion = this.motion;
		const camera = dragCamera(drag, event);
		if (!drag.samples || !motion) return camera;
		for (const sample of event.getCoalescedEvents?.() ?? []) drag.samples.add(sample);
		drag.samples.add(event);
		// Sample every motion, but invalidate the picture and ink only once per frame.
		drag.pending = camera;
		if (drag.frame == null) drag.frame = motion.timing.frame(() => {
			drag.frame = undefined;
			if (this.drag === drag && drag.pending) motion.apply(slot, drag.pending);
			drag.pending = undefined;
		});
	}

	/** Only an actual middle-button release can start a glide.
	 * @param {Slot} slot @param {number} pointerId @param {PointerEvent} [event] */
	end(slot, pointerId, event) {
		const drag = this.drag;
		if (drag?.slot !== slot || drag.id !== pointerId) return false;
		const release = event?.button === 1 && !event.buttons && event.type === 'pointerup';
		if (release && drag.samples && (drag.samples.points.length > 1 || drag.pending ||
			event.clientX !== drag.left || event.clientY !== drag.top)) {
			// Pointerup may land between frames or beyond the last pointermove.
			this.motion?.apply(slot, dragCamera(drag, event));
		}
		const velocity = release ? drag.samples?.velocity(event) : undefined;
		this.clear();
		if (velocity) this.motion?.flick(slot, { x: velocity.x * displayScale(), y: velocity.y * displayScale() });
		return true;
	}

	/** @param {Slot} slot @param {number} factor */
	zoom(slot, factor) {
		if (this.drag || factor === 1) return;
		clearTimeout(this.timer);
		this.zoomSlot = slot;
		this.show({ slot, icon: factor > 1 ? 'zoom-in' : 'zoom-out' });
		this.timer = setTimeout(() => this.hideZoom(slot), 180);
	}

	/** Hiding the indicator must not truncate the last wheel step. @param {Slot} slot */
	hideZoom(slot) {
		if (this.zoomSlot !== slot) return;
		clearTimeout(this.timer);
		this.timer = this.zoomSlot = undefined;
		this.show(null);
	}

	/** @param {Slot} [slot] */
	clear(slot) {
		this.motion?.stop(slot);
		if (slot != null && this.drag?.slot !== slot && this.zoomSlot !== slot) return;
		if (this.drag?.frame != null) this.motion?.timing.cancel(this.drag.frame);
		clearTimeout(this.timer);
		this.timer = undefined;
		this.zoomSlot = undefined;
		this.drag = undefined;
		this.show(null);
	}
}
