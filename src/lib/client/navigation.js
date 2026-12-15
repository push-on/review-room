/** @typedef {0 | 1} Slot */
/** @typedef {{x: number, y: number, scale: number}} Camera */
/** @typedef {{slot: Slot, icon: 'hand' | 'zoom-in' | 'zoom-out'}} NavigationCue */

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
export function wheelFactor(deltaY) {
	return Math.exp(-Math.max(-150, Math.min(150, deltaY)) * 0.0025);
}

/** Temporary navigation belongs to the view, independently of the chosen drawing tool. */
export class CanvasNavigation {
	/** @type {{ slot: Slot, id: number, mask: number, left: number, top: number, camera: Camera } | undefined} */
	drag;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	timer;
	/** @type {Slot | undefined} */
	zoomSlot;

	/** @param {(cue: NavigationCue | null) => void} show */
	constructor(show) {
		this.show = show;
	}

	/** @param {Slot} slot @param {PointerEvent} event @param {Camera} camera */
	start(slot, event, camera) {
		this.clear();
		this.drag = {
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
		const { x, y, scale } = drag.camera;
		const dx = event.clientX - drag.left,
			dy = event.clientY - drag.top;
		return { x: x - dx / scale, y: y - dy / scale, scale };
	}

	/** @param {Slot} slot @param {number} pointerId */
	end(slot, pointerId) {
		if (this.drag?.slot !== slot || this.drag.id !== pointerId) return false;
		this.clear();
		return true;
	}

	/** @param {Slot} slot @param {number} factor */
	zoom(slot, factor) {
		if (this.drag || factor === 1) return;
		clearTimeout(this.timer);
		this.zoomSlot = slot;
		this.show({ slot, icon: factor > 1 ? 'zoom-in' : 'zoom-out' });
		this.timer = setTimeout(() => this.clear(), 180);
	}

	/** @param {Slot} [slot] */
	clear(slot) {
		if (slot != null && this.drag?.slot !== slot && this.zoomSlot !== slot) return;
		clearTimeout(this.timer);
		this.timer = undefined;
		this.zoomSlot = undefined;
		this.drag = undefined;
		this.show(null);
	}
}
