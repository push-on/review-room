import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familyOf, groupedTools } from '../src/lib/client/tool-groups.js';

const order = ['select', 'pin', 'text', 'pen', 'highlight', 'arrow', 'line', 'rect', 'ellipse', 'polygon', 'eraser', 'trim'];
test('grouped tools keep every drawing tool in seven slots without restoring navigation buttons', () => {
	const groups = groupedTools(['hand', 'zoom', ...order], 'select', {});
	assert.deepEqual(groups.map((g) => g.tool), ['select', 'pin', 'text', 'pen', 'arrow', 'rect', 'eraser']);
	assert.deepEqual(groups.flatMap((g) => g.family?.members ?? [g.tool]), order);
	assert.equal(familyOf('text'), undefined);
});

test('tool families honour favourites, remember choices and keep keyboard selection in its slot', () => {
	const saved = { rect: 'polygon', pen: 'highlight', arrow: 'trim' };
	const favourites = ['ellipse', 'polygon', ...order];
	const idle = groupedTools(favourites, 'select', saved);
	assert.equal(idle[0].tool, 'polygon');
	assert.equal(idle.find((g) => g.id === 'pen').tool, 'highlight');
	assert.equal(idle.find((g) => g.id === 'arrow').tool, 'arrow');
	const active = groupedTools(favourites, 'ellipse', saved);
	assert.equal(active[0].tool, 'ellipse');
	assert.deepEqual(active.map((g) => g.id), idle.map((g) => g.id));
});

test('Lab keeps every pen, highlight, arrow and line in one stable slot with shortcuts and favourites', () => {
	const pen = familyOf('pen', true);
	assert.deepEqual(pen.members, ['pen', 'highlight', 'arrow', 'line']);
	for (const member of pen.members) {
		assert.equal(familyOf(member, true), pen);
		const groups = groupedTools(['line', ...order], member, { pen: 'highlight', arrow: 'line' }, true);
		assert.equal(groups.length, 6);
		assert.equal(groups[0].id, 'pen');
		assert.equal(groups[0].tool, member);
		assert.deepEqual(new Set(groups.flatMap(g => g.family?.members ?? [g.tool])),new Set(order));
	}
	assert.equal(groupedTools(order, 'select', {pen:'line'}, true)[3].tool, 'line');
});
