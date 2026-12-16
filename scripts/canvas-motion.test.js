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
		for (const fps of [30, 60, 120, 144]) {
			const { motion, views, tick, frames, moving } = workspace(scale);
			motion.flick(0, { x: 1, y: -.5 });
			for (let i = 0; i < fps / 2; i++) tick(1000 / fps);
			distances.push((1200 - views[0].x) * scale);
			close((views[0].y - 800) * scale, 51.25, 0.6);
			assert.equal(frames.size, 0);
			assert.equal(moving(), false);
		}
		for (const d of distances) close(d, distances[0], 1);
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
