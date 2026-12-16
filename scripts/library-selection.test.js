import { test } from 'node:test';
import assert from 'node:assert/strict';
import { intersecting, pick } from '../src/lib/client/library-selection.js';

test('click, Ctrl-click and Shift ranges follow visible order without reselecting filtered items', () => {
	const order = ['z', 'a', 'j', 'r'];
	const current = new Set(['r']);
	assert.deepEqual([...pick(order, current, '', 'z', false, true)], ['r', 'z']);
	assert.deepEqual([...pick(order, current, '', 'r', false, false)], []);
	assert.deepEqual([...pick(order, current, 'j', 'z', true, false)], ['z', 'a', 'j']);
	assert.deepEqual([...pick(order, current, 'z', 'j', true, true)], ['r', 'z', 'a', 'j']);
	assert.deepEqual([...pick(order, current, 'gone', 'a', true, false)], ['r', 'a']);
	assert.equal(pick(order, current, 'a', 'hidden', false, false), current);
	assert.deepEqual([...current], ['r']);
});

test('box selection uses overlap, keeps gaps empty and preserves an additive drag baseline', () => {
	const cards = [
		{ key: 'a', left: 0, top: 0, width: 100, height: 70 },
		{ key: 'b', left: 112, top: 0, width: 100, height: 70 },
		{ key: 'c', left: 0, top: 82, width: 100, height: 70 }
	];
	const area = (left, top, width, height, base = new Set()) =>
		[...intersecting({ left, top, width, height }, cards, base)];
	assert.deepEqual(area(100, 0, 12, 72), []);
	assert.deepEqual(area(90, 65, 30, 25), ['a', 'b', 'c']);
	const base = new Set(['b']);
	assert.deepEqual(area(50, 80, 2, 42, base), ['b', 'c']);
	assert.deepEqual(area(13, 40, 10, 20, base), ['b', 'a']);
	assert.deepEqual([...base], ['b']);
});
