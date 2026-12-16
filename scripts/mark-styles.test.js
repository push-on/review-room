import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCanvas } from '@napi-rs/canvas';
import { Store } from '../src/lib/server/core.js';
import { drawShapes, isTap, markStyle, strokeWidth, styleMenu, TOOLS } from '../src/lib/marks.js';

const mark = { id: 'sample', tool: 'line', c: '#1ad6f7', w: 4, pts: [[0.2, 0.5], [0.8, 0.5]] };
function draw(...strokes) {
	const canvas = createCanvas(1000, 200);
	const ctx = canvas.getContext('2d');
	drawShapes(ctx, strokes, canvas.width, canvas.height);
	const { data } = ctx.getImageData(0, 0, 1000, 200);
	const alpha = (x, y) => data[(y * 1000 + x) * 4 + 3];
	const coverage = (y) => Array.from({length: 1000}, (_, x) => alpha(x, y)).filter(Boolean).length;
	return { alpha, coverage };
}

test('single taps keep their footprint, pressure and opacity after saving or reloading', () => {
	for (const tool of ['pen', 'highlight']) for (const appearance of ['round', 'flat', 'dotted']) {
		const pressure = tool === 'pen' ? [.85, 0] : undefined;
		for (const pts of [[[.5, .5]], [[.5, .5], [.5, .5]]]) {
			const [dot] = Store.cleanDraw([{ ...mark, tool, appearance, pressure, pts, w: 8, opacity: .6 }]);
			assert.ok(isTap(dot));
			assert.equal(dot.pts.length, 2);
			const diameter = strokeWidth(1000, dot.w, tool, pressure?.[0]);
			const image = draw(dot), corner = Math.floor(.42 * diameter);
			assert.ok(Math.abs(image.alpha(500, 100) - 255 * .6 * (tool === 'pen' ? 1 : .38)) < 2);
			assert.ok(Math.abs(image.coverage(100) - diameter) < 2);
			assert.equal(image.alpha(500 + corner, 100 + corner) > 0, appearance === 'flat');
		}
	}
	assert.ok(!isTap({ ...mark, tool: 'pen', pts: [[.5,.5], [.8,.5], [.5,.5]] }));
	assert.equal(Store.cleanDraw([{...mark, pts: [[.5,.5]]}]).length, 0);
});

test('each tool persists only its own optional styles and accepts legacy defaults', () => {
	for (const tool of TOOLS) {
		const { choices } = styleMenu(tool);
		const plain = Store.cleanDraw([{ ...mark, tool }])[0];
		assert.equal('appearance' in plain, false);
		for (const appearance of [choices[0], null, 'bad', {}, ['dotted']])
			assert.deepEqual(Store.cleanDraw([{ ...mark, tool, appearance }])[0], plain);
		for (const appearance of choices.slice(1))
			assert.equal(Store.cleanDraw([{ ...mark, tool, appearance }])[0].appearance, appearance);
	}
	assert.deepEqual(markStyle('text', 'dotted'), {});
	assert.deepEqual(markStyle('pen', 'label'), {});
	assert.deepEqual(markStyle('rect', 'flat'), {});
	for (const tool of ['select', 'pin', 'eraser', 'trim']) assert.equal(styleMenu(tool), undefined);
});

test('strokes render with distinct endings, dash patterns and continuous pressure dots', () => {
	const pen = { ...mark, tool: 'pen' };
	assert.ok(draw(pen).alpha(197,100) > 0);
	assert.equal(draw({ ...pen, appearance: 'flat' }).alpha(197,100), 0);
	const solid = draw(mark).coverage(100);
	const dashed = draw({ ...mark, appearance: 'dashed' }).coverage(100);
	const dotted = draw({ ...mark, appearance: 'dotted' }).coverage(100);
	assert.ok(solid > dashed && dashed > dotted && dotted > 150);
	const pts = Array.from({length: 301}, (_, i) => [0.2 + i / 500, 0.5]);
	const pressureDots = draw({ ...pen, pts, pressure: pts.map(() => 0.5), appearance: 'dotted' }).coverage(100);
	assert.ok(Math.abs(pressureDots - dotted) < 10, 'pressure segments must not restart the dots');
	const second = { ...mark, pts: [[0.2, 0.8], [0.8, 0.8]] };
	assert.equal(draw({ ...mark, appearance: 'dotted' }, second).coverage(160), solid);
	const arrow = { ...mark, tool: 'arrow', head: 'both' };
	for (const appearance of ['dotted', 'dashed'])
		assert.equal(draw({ ...arrow, appearance }).coverage(116), draw(arrow).coverage(116));
});

test('text labels give a real background to all lines, plain type skips outlines', () => {
	const text = { ...mark, tool: 'text', text: 'Hi\nHi', font: 30 };
	const outline = draw(text);
	const plain = draw({ ...text, appearance: 'plain' });
	const label = draw({ ...text, appearance: 'label' });
	assert.ok(label.alpha(198, 99) && label.alpha(799, 166));
	assert.equal(plain.alpha(198, 99), 0);
	assert.equal(outline.alpha(799, 166), 0);
	assert.ok(Array.from({length: 30}, (_, i) => i + 100).some((y) => outline.coverage(y) > plain.coverage(y)));
});
