import type { Pin, Shape, Tool } from '#lib/types.js';
import { COLORS } from './util.js';

/** The comment being written: tool, colour, brush size, pins (each with a note), drawn shapes, the frame it is locked to. */
export class Composer {
	tool = $state<Tool | 'pin' | null>(null);
	color = $state(COLORS[0]);
	size = $state(2);
	pins = $state<Pin[]>([]);
	shapes = $state<Shape[]>([]);
	cur = $state<Shape | null>(null);
	at = $state<number | null>(null);
	text = $state('');
	#history: ('pin' | 'shape')[] = [];

	get marking() {
		return this.pins.length > 0 || this.shapes.length > 0 || !!this.cur;
	}
	addPin(x: number, y: number) {
		if (this.pins.length >= 20) return;
		this.pins.push({ x, y, note: '' });
		this.#history.push('pin');
	}
	addShape(s: Shape) {
		this.shapes.push(s);
		this.#history.push('shape');
	}
	removePin(i: number) {
		this.pins.splice(i, 1);
		const k = this.#history.lastIndexOf('pin');
		if (k >= 0) this.#history.splice(k, 1);
	}
	undo() {
		const last = this.#history.pop();
		if (last === 'pin') this.pins.pop();
		else if (last === 'shape') this.shapes.pop();
		if (!this.marking && !this.text) this.at = null;
	}
	clear() {
		this.pins = [];
		this.shapes = [];
		this.cur = null;
		this.at = null;
		this.#history = [];
	}
}
