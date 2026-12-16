/** @typedef {0 | 1} Slot */
/** @typedef {{x:number,y:number,scale:number}} Camera */
/** @typedef {Camera & {width:number,height:number,w:number,h:number,dpr:number}} View */
/** @typedef {{clientX:number,clientY:number,timeStamp:number}} Sample */
/** @typedef {{x:number,y:number}} Vector */
/** @typedef {{kind:'zoom',slot:Slot,scale:number,dx:number,dy:number,direction:number,last:number,requested:number}
 * |{kind:'flick',slot:Slot,velocity:Vector,start:Camera,requested:number}} Motion */

const clock = {
	now: () => performance.now(),
	frame: (/** @type {FrameRequestCallback} */ fn) => requestAnimationFrame(fn),
	cancel: (/** @type {number} */ id) => cancelAnimationFrame(id)
};

// Keep the image point under the pointer stationary, even across a burst of wheel ticks.
/** @param {Camera} view @param {number} scale @param {number} dx @param {number} dy */
export function zoomAt(view, scale, dx, dy) {
	const delta = 1 / view.scale - 1 / scale;
	return { x: view.x + dx * delta, y: view.y + dy * delta, scale };
}

/** Track screen pixels per millisecond, never distance from the initial press.
 * A pause or reversal at the end of a long drag must not launch the old motion. */
export class FlickSamples {
	/** @type {Sample[]} */
	points = [];
	/** @param {Sample} sample */
	add({ clientX, clientY, timeStamp }) {
		if (!Number.isFinite(timeStamp + clientX + clientY)) return;
		const last = this.points.at(-1);
		if (last && timeStamp < last.timeStamp) return;
		if (last?.timeStamp === timeStamp) this.points.pop();
		this.points.push({ clientX, clientY, timeStamp });
		while (this.points.length > 32 || timeStamp - this.points[0].timeStamp > 76) this.points.shift();
	}
	/** @param {Sample} release */
	velocity(release) {
		const last = this.points.at(-1);
		if (!last || this.points.length < 2 || release.timeStamp - last.timeStamp > 52) return;
		this.add(release);
		const first = this.points[0];
		const ms = release.timeStamp - first.timeStamp;
		if (ms < 6) return;
		const dx = release.clientX - first.clientX, dy = release.clientY - first.clientY;
		const distance = Math.hypot(dx, dy);
		if (distance < 6 || distance / ms < 0.28) return;
		// Reject an old vector if the user has pulled back to stop.
		const recent = this.points.find((p) => release.timeStamp - p.timeStamp <= 28) || last;
		if (dx * (release.clientX - recent.clientX) + dy * (release.clientY - recent.clientY) < 0) return;
		const factor = Math.min(1 / ms, 2.4 / distance);
		return { x: dx * factor, y: dy * factor };
	}
}

/** One camera animation per workspace. Input always takes priority over momentum. */
export class CanvasMotion {
	/** @type {Motion | undefined} */
	motion;
	/** @type {number | undefined} */
	frame;
	/** @param {(slot:Slot)=>View} read @param {(slot:Slot,camera:Camera)=>void} apply
	 * @param {(kind:Motion['kind'])=>boolean} enabled @param {(active:boolean)=>void} active
	 * @param {typeof clock} [timing] */
	constructor(read, apply, enabled, active, timing = clock) {
		this.read = read;
		this.apply = apply;
		this.enabled = enabled;
		this.active = active;
		this.timing = timing;
	}
	/** @param {Slot} [slot] */
	stop(slot) {
		if (!this.motion || (slot != null && this.motion.slot !== slot)) return;
		if (this.frame != null) this.timing.cancel(this.frame);
		this.frame = this.motion = undefined;
		this.active(false);
	}
	schedule() {
		if (this.frame == null) this.frame = this.timing.frame(this.tick);
	}
	/** @param {Slot} slot @param {number} factor @param {[number,number]} [at] */
	zoom(slot, factor, at) {
		if (!Number.isFinite(factor) || factor <= 0 || factor === 1) return;
		const view = this.read(slot);
		const direction = Math.sign(factor - 1);
		const old = this.motion;
		const previous = old?.kind === 'zoom' && old.slot === slot && old.direction === direction ? old : null;
		const min = Math.min(view.width / view.w, view.height / view.h) * 0.5;
		const scale = Math.min(16 / view.dpr, Math.max(min, (previous?.scale ?? view.scale) * factor));
		const dx = at ? at[0] - view.width / 2 : 0, dy = at ? at[1] - view.height / 2 : 0;
		if (!this.enabled('zoom') || scale === view.scale) {
			this.stop();
			this.apply(slot, zoomAt(view, scale, dx, dy));
			return;
		}
		const now = this.timing.now();
		this.motion = { kind: 'zoom', slot, scale, dx, dy, direction, requested: now, last: previous?.last ?? now };
		this.active(true);
		this.schedule();
	}
	/** @param {Slot} slot @param {Vector} velocity */
	flick(slot, velocity) {
		if (!this.enabled('flick')) return;
		this.stop();
		this.motion = { kind: 'flick', slot, velocity, start: this.read(slot), requested: this.timing.now() };
		this.active(true);
		this.schedule();
	}
	/** @param {number} now */
	tick = (now) => {
		this.frame = undefined;
		const m = this.motion;
		if (!m) return;
		if (!this.enabled(m.kind)) return this.stop();
		const view = this.read(m.slot);
		const elapsed = Math.max(0, now - m.requested);
		if (m.kind === 'zoom') {
			const dt = Math.max(0, now - m.last);
			m.last = Math.max(m.last, now);
			// Log-space easing gives the same feel at 10% and 1000%. Finish exactly.
			const remaining = Math.log(m.scale / view.scale);
			const done = elapsed >= 170 || Math.abs(remaining) < 0.00015;
			const scale = done ? m.scale : view.scale * Math.exp(remaining * (1 - Math.exp(-dt / 32)));
			this.apply(m.slot, zoomAt(view, scale, m.dx, m.dy));
			if (done) return this.stop();
		} else {
			// Integrate friction analytically. A 120 Hz display travels the same distance as 60 Hz.
			const decay = Math.exp(-elapsed / 105);
			const travel = 105 * (1 - decay) / m.start.scale;
			const x = Math.max(0, Math.min(view.w, m.start.x - m.velocity.x * travel));
			const y = Math.max(0, Math.min(view.h, m.start.y - m.velocity.y * travel));
			if (elapsed > 0 && x === view.x && y === view.y) return this.stop();
			this.apply(m.slot, { x, y, scale: m.start.scale });
			if (elapsed >= 470 || Math.hypot(m.velocity.x, m.velocity.y) * decay < 0.028) return this.stop();
		}
		this.schedule();
	};
}
