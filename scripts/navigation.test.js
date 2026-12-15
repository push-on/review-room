import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { CanvasNavigation, canvasCursor, pointerIntent, wheelFactor } from '../src/lib/client/navigation.js';

const middle = { pointerId: 7, button: 1, buttons: 4, clientX: 200, clientY: 100 };
const camera = { x: 640, y: 360, scale: 0.5 };
function setup() {
	let cue = null;
	const nav = new CanvasNavigation((next) => (cue = next));
	return { nav, cue: () => cue, cursor: () => canvasCursor('select', cue?.icon) };
}

test('Select reserves left for selection, middle for pan and right for the context menu', () => {
	assert.equal(pointerIntent(0, 'select'), 'select');
	for (const tool of ['select', 'pen', 'pin', 'text', 'hand', 'zoom']) {
		assert.equal(pointerIntent(1, tool), 'pan');
		assert.equal(pointerIntent(2, tool), 'ignore');
		assert.equal(pointerIntent(3, tool), 'ignore');
	}
	assert.equal(pointerIntent(0, 'pen'), 'draw');
	assert.equal(pointerIntent(0, 'zoom'), 'zoom');
	assert.equal(pointerIntent(0, 'hand'), 'pan');
});

test('middle drag swaps the cursor immediately and follows screen coordinates at every zoom', () => {
	for (const slot of [0, 1]) {
		for (const scale of [0.25, 0.5, 1, 3.125, 12]) {
			const { nav, cursor, cue } = setup();
			assert.equal(cursor(), 'default');
			nav.start(slot, middle, { ...camera, scale });
			assert.equal(cursor(), 'grabbing');
			assert.deepEqual(cue(), { slot, icon: 'hand' });
			const moved = { ...middle, clientX: 245, clientY: 75 };
			assert.equal(nav.move(1 - slot, moved), undefined);
			assert.equal(nav.move(slot, { ...moved, pointerId: 8 }), undefined);
			const target = nav.move(slot, moved);
			assert.deepEqual(target, { x: camera.x - 45 / scale, y: camera.y + 25 / scale, scale });
			assert.deepEqual(nav.move(slot, moved), target);
			assert.deepEqual(nav.move(slot, middle), { ...camera, scale });
			assert.equal(nav.end(slot, 8), false);
			assert.equal(nav.end(slot, 7), true);
			assert.equal(cursor(), 'default');
			assert.equal(nav.move(slot, moved), undefined);
		}
	}
});

test('capture loss, cancellation and a missed middle release leave no pan behind', () => {
	const { nav, cursor } = setup();
	for (const buttons of [0, 1, 2]) {
		nav.start(0, middle, camera);
		assert.equal(nav.move(0, { ...middle, buttons, clientX: 500 }), undefined);
		assert.equal(cursor(), 'default');
		assert.equal(nav.move(0, middle), undefined);
	}
	nav.start(1, middle, camera);
	nav.clear(0);
	assert.equal(cursor(), 'grabbing');
	nav.clear();
	assert.equal(cursor(), 'default');
	assert.equal(nav.end(1, middle.pointerId), false);
});

test('wheel cues follow direction and return to the original tool after the last tick', async () => {
	const { nav, cursor, cue } = setup();
	nav.zoom(0, wheelFactor(0));
	assert.equal(cue(), null);
	nav.zoom(0, wheelFactor(-80));
	assert.equal(cursor(), 'zoom-in');
	nav.zoom(1, wheelFactor(40));
	assert.deepEqual(cue(), { slot: 1, icon: 'zoom-out' });
	nav.clear(0);
	assert.equal(cursor(), 'zoom-out');
	await wait(220);
	assert.equal(cursor(), 'default');
	assert.equal(canvasCursor('pen', cue()?.icon), 'crosshair');
	assert.equal(canvasCursor('text', cue()?.icon), 'text');
	assert.equal(canvasCursor('hand', cue()?.icon), 'grab');
});

test('the previous zoom timeout cannot steal the hand during a new drag', async () => {
	const { nav, cursor } = setup();
	nav.zoom(0, wheelFactor(-20));
	nav.start(0, middle, camera);
	nav.zoom(0, wheelFactor(40));
	await wait(220);
	assert.equal(cursor(), 'grabbing');
	assert.equal(nav.end(0, middle.pointerId), true);
	assert.equal(cursor(), 'default');
});
