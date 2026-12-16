import test from 'node:test';
import assert from 'node:assert/strict';
import { CanvasMotion, FlickSamples } from '../src/lib/client/canvas-motion.js';
import { CanvasNavigation, pointerIntent, wheelFactor } from '../src/lib/client/navigation.js';

function workspace(scale = 1, dpr = 1) {
	const views = [0, 1].map(() => ({ x: 1200, y: 800, scale, width: 900, height: 600, w: 2400, h: 1600, dpr }));
	const enabled = { zoom: true, flick: true };
	const frames = new Map();
	let time = 0, id = 0, cue, moving;
	const motion = new CanvasMotion((slot) => ({ ...views[slot] }), (slot, camera) => {
		Object.assign(views[slot], camera);
	}, (kind) => enabled[kind], (active) => { moving = active; }, {
		now: () => time, frame: (fn) => { frames.set(++id, fn); return id; },
		cancel: (i) => frames.delete(i)
	});
	const nav = new CanvasNavigation((next) => { cue = next; }, motion);
	function tick(ms = 16) {
		time += ms;
		const pending = [...frames.values()];
		frames.clear();
		assert.ok(pending.length <= 1);
		for (const fn of pending) fn(time);
	}
	return { views, motion, enabled, nav, frames, tick, cue: () => cue, moving: () => moving };
}
const point = (x, t, extra) => ({ clientX: x, clientY: 100, timeStamp: t, pointerId: 2, button: 1, buttons: 4, ...extra });
const up = (x, t, extra) => point(x, t, { type: 'pointerup', buttons: 0, ...extra });
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b);

test('smooth zoom holds the source pixel under the cursor through repeated wheel input', () => {
	const { motion, views, tick, moving, frames } = workspace();
	const v = views[0], anchor = [583, 247];
	const original = [v.x + 133 / v.scale, v.y - 53 / v.scale];
	for (let i = 0; i < 4; i++) {
		motion.zoom(0, 1.5, anchor);
		tick(10);
		assert.ok(v.scale > 1 && v.scale < 1.5 ** (i+1));
		close(v.x + 133 / v.scale, original[0]);
		close(v.y - 53 / v.scale, original[1]);
	}
	for (let i = 0; i < 13; i++) {
		tick(16);
		close(v.x + 133 / v.scale, original[0]);
		close(v.y - 53 / v.scale, original[1]);
	}
	assert.equal(v.scale, 1.5 ** 4);
	assert.equal(moving(), false);
	assert.equal(frames.size, 0);
	assert.equal(views[1].scale, 1);
});

test('reversal responds immediately, wheel units normalize, high DPI limits and reduced motion work', () => {
	const { views, tick, enabled, motion, frames } = workspace(1, 2);
	assert.equal(wheelFactor(-3, 1), wheelFactor(-96));
	assert.equal(wheelFactor(1, 2), wheelFactor(120));
	motion.zoom(1, 4);
	tick(16);
	const before = views[1].scale;
	motion.zoom(1, 0.8);
	tick(16);
	assert.ok(views[1].scale < before);
	tick(170);
	close(views[1].scale, before * .8);
	motion.zoom(1, 200);
	tick(200);
	assert.equal(views[1].scale, 8);
	enabled.zoom = false;
	motion.zoom(1, 0.001);
	assert.equal(views[1].scale, 0.1875);
	assert.equal(frames.size, 0);
	assert.equal(views[1].x, 1200);
});

test('flick distance depends on screen velocity and elapsed time, independent of scale and refresh rate', () => {
	for (const scale of [.25, 1, 8]) {
		const distances = [];
		for (const fps of [30, 60, 90, 120, 144, 240]) {
			const { motion, views, tick, frames, moving } = workspace(scale);
			motion.flick(0, { x: 1, y: -.5 });
			for (let i = 0; i < fps; i++) tick(1000 / fps);
			distances.push((1200 - views[0].x) * scale);
			close((views[0].y - 800) * scale, 89.814, 0.01);
			assert.equal(frames.size, 0);
			assert.equal(moving(), false);
		}
		for (const d of distances) close(d, distances[0]);
	}
});

test('only a deliberate middle release flicks, and the hand cursor clears immediately', () => {
	const { motion, nav, cue, views, frames, tick } = workspace();
	assert.equal(pointerIntent(0, 'select'), 'select');
	assert.equal(pointerIntent(2, 'select'), 'ignore');
	for (const [button, release, glide] of [
		[0, up(65, 35, { button: 0 }), false], [1, undefined, false],
		[1, up(65, 130), false], [1, up(65, 35, { type: 'pointercancel' }), false],
		[1, up(65, 35, { type: 'lostpointercapture' }), false], [1, up(65, 35), true]
	]) {
		nav.start(1, point(20, 0, { button }), { ...views[1] });
		assert.equal(cue().icon, 'hand');
		const move = nav.move(1, point(65, 30, { buttons: button ? 4 : 1 }));
		Object.assign(views[1], move);
		assert.ok(nav.end(1, 2, release));
		assert.equal(cue(), null);
		assert.equal(!!motion.motion, glide);
		if (!glide) assert.equal(frames.size, 0);
	}
	const x = views[1].x;
	tick(16);
	assert.ok(views[1].x < x);
	nav.clear(1);
	const stopped = views[1].x;
	tick(60);
	assert.equal(views[1].x, stopped);
});

test('precise drags, pauses and reversals do not throw the canvas, and speed is capped', () => {
	for (const points of [
		[[0, 0], [3, 10], [5, 12]], [[10, 0], [15, 40], [20, 70]],
		[[0, 0], [30, 10], [30, 80]], [[0, 0], [90, 25], [80, 42], [72, 44]]
	]) {
		const samples = new FlickSamples();
		for (const [x, t] of points.slice(0, -1)) samples.add(point(x, t));
		assert.equal(samples.velocity(up(...points.at(-1))), undefined);
	}
	const fast = new FlickSamples();
	fast.add(point(0, 0));
	fast.add(point(900, 10));
	close(fast.velocity(up(900, 12)).x, 2.4);
});

test('overscroll stops at the edge and new input or a disabled setting cancels pending motion', () => {
	const { motion, nav, views, frames, enabled, tick } = workspace();
	views[0].x = 1;
	motion.flick(0, { x: 2, y: 0 });
	tick();
	tick();
	assert.equal(views[0].x, 0);
	assert.equal(frames.size, 0);
	motion.flick(0, { x: -2, y: 0 });
	enabled.flick = false;
	tick();
	assert.equal(views[0].x, 0);
	motion.zoom(0, 2);
	nav.start(0, point(0, 0), views[0]);
	tick(200);
	assert.equal(views[0].scale, 1);
	assert.equal(frames.size, 0);
	nav.clear();
});

test('a throw starts at hand speed, slows monotonically and lands without a final jump', () => {
	for (const glide of [60, 100, 140]) {
		const { motion, views, tick, frames } = workspace(2);
		motion.glide = () => glide;
		motion.flick(0, { x: 1, y: 0 });
		let previous = 1;
		tick(0);
		for (let i = 0; i < 800 && frames.size; i++) {
			const before = views[0].x;
			tick(1);
			const speed = 2 * (before - views[0].x);
			if (i === 0) close(speed, 1, 0.005);
			assert.ok(speed >= 0 && speed <= previous + 1e-9);
			previous = speed;
		}
		assert.equal(frames.size, 0);
		assert.ok(previous < 0.0001);
		close(2 * (1200 - views[0].x), 520 * glide / 300);
	}
});

test('the near edge brakes one axis and leaves the other coasting', () => {
	const { motion, views, tick, moving } = workspace();
	views[1].x = 30;
	motion.flick(1, { x: 1, y: -1 });
	tick(45);
	assert.ok(views[1].x > 0 && views[1].x < 5);
	tick(45);
	close(views[1].x, 0);
	const y = views[1].y;
	tick(18);
	assert.equal(moving(), true);
	assert.ok(views[1].y > y);
	tick(500);
	assert.equal(moving(), false);
});

test('the last moving still frame lands on the same backing pixels as the sharp stationary image', () => {
	for (const dpr of [1, 1.25, 1.5, 2]) {
		const { motion, views, tick, frames } = workspace(.817, dpr);
		const v = Object.assign(views[0], { alignPixels: true, width: 951, height: 575 });
		motion.flick(0, { x: 1.55, y: -.41 });
		tick(1200);
		assert.equal(frames.size, 0);
		const dx = (v.width / 2 - v.x * v.scale) * dpr;
		const dy = (v.height / 2 - v.y * v.scale) * dpr;
		close(dx, Math.round(dx));
		close(dy, Math.round(dy));
	}
});

test('recent movement matters more than early speed, independent of input batching', () => {
	const estimate = (step, pause) => {
		const s = new FlickSamples();
		for (let t = 0; t <= 60; t += step) s.add(point(t < 30 ? t / 2 : 15 + 1.5 * (t - 30), t));
		return s.velocity(up(60, 60 + pause))?.x;
	};
	assert.ok(estimate(10, 0) > 1.2);
	close(estimate(1, 0), estimate(10, 0));
	close(estimate(2, 8), estimate(10, 0));
	assert.ok(estimate(2, 25) < estimate(2, 0));
	assert.equal(estimate(2, 50), undefined);
});

test('batched middle drags draw once, settle at pointerup and never replay stale frames', () => {
	const { motion, views, nav, tick, frames } = workspace(2);
	nav.start(0, point(0, 0), { ...views[0] });
	for (let n = 1; n < 16; n++) nav.move(0, point(n, n));
	assert.equal(frames.size, 1);
	close(views[0].x, 1200);
	tick();
	close(views[0].x, 1192.5);
	nav.move(0, point(45, 45, { getCoalescedEvents: () => [point(16, 16), point(40, 40)] }));
	nav.end(0, 2, up(50, 50));
	close(views[0].x, 1175);
	assert.equal(frames.size, 1);
	assert.equal(motion.motion.kind, 'flick');
	nav.start(0, point(50, 56), { ...views[0] });
	nav.move(0, point(100, 65));
	nav.clear();
	assert.equal(frames.size, 0);
	tick();
	close(views[0].x, 1175);
});
