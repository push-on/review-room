/** @typedef {0 | 1} Slot */
/** @typedef {{x:number,y:number,scale:number}} Camera */
/** @typedef {Camera & {width:number,height:number,w:number,h:number,dpr:number,alignPixels?:boolean}} View */
/** @typedef {{clientX:number,clientY:number,timeStamp:number}} Sample */
/** @typedef {{x:number,y:number}} Vector */
/** @typedef {{kind:'zoom',slot:Slot,scale:number,dx:number,dy:number,direction:number,last:number,requested:number}
 * |{kind:'flick',slot:Slot,x:Coast,y:Coast,scale:number,requested:number}} Motion */
/** @typedef {{from:number,to:number,ms:number}} Coast */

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
		while (this.points.length > 96 || timeStamp - this.points[0].timeStamp > 76) this.points.shift();
	}
	/** @param {Sample} release */
	velocity(release) {
		const last = this.points.at(-1);
		if (!last || !Number.isFinite(release.clientX + release.clientY + release.timeStamp) ||
			release.timeStamp < last.timeStamp || release.timeStamp - last.timeStamp > 52) return;
		this.add(release);
		const points = this.points;
		let end = points.length - 1;
		// Pointerup often repeats the last position. Ignore that one partial frame,
		// then progressively damp a hand that has deliberately stopped moving.
		while (end && points[end - 1].clientX === release.clientX && points[end - 1].clientY === release.clientY) end--;
		const pause = release.timeStamp - points[end].timeStamp;
		const dx = release.clientX - points[0].clientX, dy = release.clientY - points[0].clientY;
		if (!end || pause >= 48 || points[end].timeStamp - points[0].timeStamp < 6 || Math.hypot(dx, dy) < 6) return;
		// Weight intervals by time, not by event count. A high polling rate mouse
		// and a browser that batches those events should give the same throw.
		let vx = 0, vy = 0, total = 0;
		for (let i = 1; i <= end; i++) {
			const a = points[i - 1], b = points[i];
			const age = points[end].timeStamp - b.timeStamp, ms = b.timeStamp - a.timeStamp;
			const weight = Math.exp(-age / 24) * (1 - Math.exp(-ms / 24));
			vx += weight * (b.clientX - a.clientX) / ms;
			vy += weight * (b.clientY - a.clientY) / ms;
			total += weight;
			// A short pull back is a brake. Ignore sub-pixel hand tremor.
			const rx = release.clientX - a.clientX, ry = release.clientY - a.clientY;
			if (age < 18 && Math.hypot(rx, ry) >= 2 && rx * dx + ry * dy < 0) return;
		}
		const speed = Math.hypot(vx, vy) / total;
		const damped = Math.min(2.4, speed) * Math.min(1, (48 - pause) / 36);
		if (damped < 0.28 || !Number.isFinite(damped)) return;
		const factor = damped / (speed * total);
		return { x: vx * factor, y: vy * factor };
	}
}

// Cubic ease-out starts at the measured release velocity and finishes with
// both velocity and acceleration at zero. Shorten each axis before its edge
// instead of colliding with a hard clamp or stopping the other axis as well.
/** @param {number} from @param {number} limit @param {number} speed @param {number} ms
 * @param {number} pixelScale @param {number} centre */
function coast(from, limit, speed, ms, pixelScale, centre) {
	let to = Math.max(0, Math.min(limit, from + speed * ms / 3));
	// Still tiles return to a sharp integer origin at rest. Land on that origin
	// as part of the glide so the final frame cannot introduce a half-pixel jump.
	if (pixelScale && to > 0 && to < limit && Math.abs(to - from) * pixelScale >= 2) {
		const aligned = (centre - Math.round(centre - to * pixelScale)) / pixelScale;
		to = Math.max(0, Math.min(limit, aligned));
	}
	return { from, to, ms: speed ? 3 * (to - from) / speed : 0 };
}
/** @param {Coast} axis @param {number} elapsed */
function atTime({ from, to, ms }, elapsed) {
	return elapsed >= ms ? to : to + (from - to) * (1 - elapsed / ms) ** 3;
}
/** One camera animation per workspace. Input always takes priority over momentum. */
export class CanvasMotion {
	/** @type {Motion | undefined} */
	motion;
	/** @type {number | undefined} */
	frame;
	/** @param {(slot:Slot)=>View} read @param {(slot:Slot,camera:Camera)=>void} apply
	 * @param {(kind:Motion['kind'])=>boolean} enabled @param {(active:boolean)=>void} active
	 * @param {typeof clock} [timing] @param {()=>number} [glide] */
	constructor(read, apply, enabled, active, timing = clock, glide = () => 100) {
		this.glide = glide;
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
		const { x, y, w, h, scale, width, height, dpr, alignPixels } = this.read(slot);
		const speed = Math.hypot(velocity.x, velocity.y);
		if (!speed || !Number.isFinite(speed)) return;
		const glide = Math.max(60, Math.min(140, this.glide() || 100));
		const duration = (360 + Math.min(2.4, speed) * 160) * glide / 100;
		const pixelScale = alignPixels ? scale * dpr : 0;
		const horizontal = coast(x, w, -velocity.x / scale, duration, pixelScale, width * dpr / 2);
		const vertical = coast(y, h, -velocity.y / scale, duration, pixelScale, height * dpr / 2);
		if (!horizontal.ms && !vertical.ms) return;
		this.motion = { kind: 'flick', slot, x: horizontal, y: vertical, scale, requested: this.timing.now() };
		this.active(true);
		this.schedule();
	}
	/** @param {number} now */
	tick = (now) => {
		this.frame = undefined;
		const m = this.motion;
		if (!m) return;
		if (!this.enabled(m.kind)) return this.stop();
		const elapsed = Math.max(0, now - m.requested);
		if (m.kind === 'zoom') {
			const view = this.read(m.slot);
			const dt = Math.max(0, now - m.last);
			m.last = Math.max(m.last, now);
			// Log-space easing gives the same feel at 10% and 1000%. Finish exactly.
			const remaining = Math.log(m.scale / view.scale);
			const done = elapsed >= 170 || Math.abs(remaining) < 0.00015;
			const scale = done ? m.scale : view.scale * Math.exp(remaining * (1 - Math.exp(-dt / 32)));
			this.apply(m.slot, zoomAt(view, scale, m.dx, m.dy));
			if (done) return this.stop();
		} else {
			this.apply(m.slot, { x: atTime(m.x, elapsed), y: atTime(m.y, elapsed), scale: m.scale });
			if (elapsed >= Math.max(m.x.ms, m.y.ms)) return this.stop();
		}
		this.schedule();
	};
}
