import test from 'node:test';
import assert from 'node:assert/strict';
import { bounds } from '../src/lib/marks.js';
import { transformLabel } from '../src/lib/client/label-gesture.js';

const label = { id: 'title', tool: 'text', text: 'Check', font: 28, c: '#fff', pts: [[.3,.46],[.5,.54]] };
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' vs ' + y);

test('move uses displayed pixels without changing the original annotation or image', () => {
	for (const [w, h] of [[1080, 1920], [960, 540], [3840, 2160]]) {
		const moved = transformLabel(label, 'move', 30, -24, w, h);
		const a = bounds(label.pts), b = bounds(moved.pts);
		near((b.cx - a.cx) * w, 30);
		near((b.cy - a.cy) * h, -24);
		assert.equal(label.pts[0][0], .3);
		assert.equal(moved.text, label.text);
		assert.equal(moved.id, label.id);
		assert.equal(moved.font, label.font);
	}
});

test('label scale follows font metrics, and rotation snaps from the initial angle', () => {
	const resized = transformLabel(label, 'size', 24, 0, 960, 540);
	assert.equal(resized.font, 40);
	near(bounds(resized.pts).cx, .4);
	near(bounds(resized.pts).cy, .5);
	near(resized.pts[1][0] - resized.pts[0][0], .196 * 40 / 28 + .004);
	assert.equal(transformLabel(label, 'size', -999, 0, 960, 540).font, 8);
	const turned = transformLabel({ ...label, angle: -10 }, 'turn', 42, 0, 960, 540, true);
	assert.equal(turned.angle, 30);
	assert.equal(transformLabel(label, 'turn', -22, 0, 960, 540).angle, -22);
	assert.equal(transformLabel(label, 'turn', 0, 0, 960, 540), label);
});

test('rotated text respects frame edges, including wide and tall views', () => {
	for (const w of [270, 1920]) {
		const h = 540;
		const moved = transformLabel({ ...label, angle: 90 }, 'move', -1e5, 1e5, w, h);
		const box = bounds(moved.pts);
		assert.ok(box.left >= 0 && box.top >= 0 && box.bottom <= 1 && box.right <= 1);
		assert.ok(box.cx * w >= h * .04 - 1e-6 && (1 - box.cy) * h >= w * .1 - 1e-6);
	}
	assert.equal(transformLabel(label, 'move', NaN, 3, 1, 2), label);
	assert.equal(transformLabel(label, 'move', 9, 3, 0, 2), label);
});
