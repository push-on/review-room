import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCanvas } from '@napi-rs/canvas';
import { reviewBundle } from './fixtures/review-bundle.js';
import { drawShapes, strokeWidth } from '../src/lib/marks.js';
import { adjustedWidth, hasBrushTip, sizeGesture } from '../src/lib/client/brush-sizing.js';

const { Markup, prefs, guidePath, nextGuide, measurement, toSource, toScreen, sampleColor, FrameProbe } =
	await reviewBundle(true);

test('only the chosen modifier and a primary press can start brush sizing', () => {
	const start = { button: 0, buttons: 1, pointerType: 'mouse', shiftKey: true };
	assert.ok(sizeGesture(start));
	assert.equal(sizeGesture(start, 'Alt'), false);
	assert.ok(sizeGesture({ ...start, shiftKey: false, altKey: true }, 'Alt'));
	assert.equal(sizeGesture({ ...start, altKey: true }, 'Alt'), false);
	assert.ok(sizeGesture({ ...start, pointerType: 'pen' }));
	for (const other of [{ button: 1 }, { button: 2 }, { buttons: 3 }, { pointerType: 'touch' },
		{ shiftKey: false }, { altKey: true }, { metaKey: true }, { ctrlKey: true }])
		assert.equal(sizeGesture({ ...start, ...other }), false);
	for (const tool of ['pen', 'highlight', 'trim']) assert.ok(hasBrushTip(tool));
	for (const tool of ['select', 'pin', 'eraser', 'line', 'text', 'rect', 'arrow']) assert.ok(!hasBrushTip(tool));
	assert.equal(adjustedWidth('pen', 2, -100), .5);
	assert.equal(adjustedWidth('highlight', 2, 500), 24);
	assert.equal(adjustedWidth('pen', 2, 5), 2.5);
	assert.equal(adjustedWidth('trim', 28, -300), 4);
	assert.equal(adjustedWidth('trim', 28, 300), 192);
});

test('keyboard sizing uses separate brush and cut widths without creating edits', () => {
	const m = new Markup(() => 1);
	m.choose('pen');
	m.stepBrush(1);
	assert.equal(m.size, 2.5);
	m.stepBrush(-5);
	assert.equal(m.size, .5);
	m.choose('trim');
	m.stepBrush(5);
	assert.equal(m.trimDiameter, 38);
	assert.equal(m.size, .5);
	m.choose('select');
	m.stepBrush(100);
	assert.equal(m.size, .5);
	assert.ok(!m.dirty && !m.canUndo);
});

test('sizing keeps the draft, selected slot, redo stack and last committed width until release', () => {
	const m = new Markup(() => 16/9);
	m.choose('pen');
	m.begin([.3, .4], 800, 450);
	m.end();
	m.undo();
	const before = m.data;
	m.startSizing(1, 17, [135, 130], 150);
	m.adjustBrush(200);
	assert.equal(m.brushWidth, 7);
	assert.equal(m.size, 2);
	assert.equal(m.sizing.slot, 1);
	assert.equal(m.cancel(), true);
	assert.equal(m.brushWidth, 2);
	m.startSizing(1, 17, [135, 130], 150);
	m.adjustBrush(200, true);
	assert.equal(m.size, 7);
	assert.equal(m.sizing, null);
	assert.equal(m.data, before);
	assert.equal(m.canUndo, false);
	assert.equal(m.canRedo, true);
	assert.equal(m.dirty, false);
	m.begin([.3, .5], 800, 450);
	m.move([.7, .5], 800, 450, false);
	m.end();
	assert.equal(m.data.draw[0].w, 7);
	m.undo();
	assert.equal(m.data, before);
	m.startSizing(0, 42, [0, 0], 0);
	m.choose('select');
	assert.equal(m.sizing, null);
	assert.equal(m.size, 7);
});

test('a tap is one undoable mark with a selectable and erasable footprint', () => {
	for (const tool of ['pen', 'highlight']) {
		const m = new Markup(() => 2);
		m.choose(tool);
		m.size = 18;
		m.begin([.5,.5], 1000, 500, .85);
		m.end();
		const original = m.data.draw[0];
		assert.deepEqual(original.pts, [[.5,.5], [.5,.5]]);
		m.undo();
		assert.equal(m.data.draw.length, 0);
		m.redo();
		m.choose('select');
		m.select([original.id]);
		m.resize(1.1);
		assert.ok(m.data.draw[0].w > 18);
		m.choose('trim');
		m.trimDiameter = 6;
		m.begin([.52,.5], 1000, 500);
		m.end();
		assert.equal(m.data.draw.length, 0);
		m.undo();
		assert.equal(m.data.draw.length, 1);
		m.choose('eraser');
		m.begin([.5,.5], 1000, 500);
		m.end();
		assert.equal(m.data.draw.length, 0);
	}
});

test('stroke eraser width is independent and the cut matches its preview diameter', () => {
	const m = new Markup(() => 2);
	m.choose('pen');
	m.begin([.1, .5], 1000, 500);
	m.move([.9, .5], 1000, 500, false);
	m.end();
	m.choose('trim');
	m.startSizing(0, 6, [500, 250], 500);
	m.adjustBrush(532, true);
	assert.equal(m.brushWidth, 60);
	m.begin([.5, .5], 1000, 500);
	m.end();
	const [a, b] = m.data.draw;
	assert.ok(Math.abs(1000 * (b.pts[0][0] - a.pts.at(-1)[0]) - 60) < 1e-5);
	m.undo();
	assert.equal(m.data.draw.length, 1);
	m.choose('pen');
	assert.equal(m.size, 2);
});

test('the tip matches painted coverage at different scales, tip styles and pen pressures', () => {
	for (const width of [400, 1000, 1920]) {
		for (const [tool, pressure, appearance] of [
			['pen', undefined, 'round'], ['pen', .8, 'flat'], ['pen', .15, 'round'], ['highlight', undefined, 'flat']
		]) {
			const canvas = createCanvas(width, 240);
			const ctx = canvas.getContext('2d');
			drawShapes(ctx, [{
				tool, c: '#00ffff', pts: [[.2, .5], [.8, .5]], w: 7, appearance,
				pressure: pressure == null ? undefined : [pressure, pressure]
			}], width, 240);
			const pixels = ctx.getImageData(width / 2, 0, 1, 240).data;
			const coverage = pixels.filter((value, i) => i % 4 === 3 && value > 0).length;
			assert.ok(Math.abs(coverage - strokeWidth(width, 7, tool, pressure)) <= 2);
		}
	}
});

test('switching off the trial restores the normal Shift gesture', () => {
	try {
		prefs.labBrush = false;
		const m = new Markup(() => 1);
		m.choose('pen');
		m.startSizing(0, 3, [100, 100], 50);
		assert.equal(m.sizing, null);
		assert.equal(m.brushEnabled, false);
	} finally {
		prefs.labBrush = true;
	}
});

test('guides follow the source frame through fit, letterboxing, pan and high DPI zoom', () => {
	const v = { width: 960, height: 540, x: 960, y: 540, w: 1920, h: 1080, scale: .5, dpr: 2 };
	assert.equal(guidePath('thirds', v), 'M320 0v540M0 180h960 M640 0v540M0 360h960');
	assert.equal(guidePath('centre', { ...v, scale: 1, x: 1060 }), 'M380 -270v1080M-580 270h1920');
	assert.equal(guidePath('margins', v), 'M48 27H912V513H48Z M96 54H864V486H96Z');
	const portrait = { ...v, w: 1080, h: 1920, x: 540, y: 960, scale: .28125 };
	assert.equal(guidePath('centre', portrait), 'M480 0v540M328.125 270h303.75');
	let guide = 'off';
	for (const next of ['thirds', 'centre', 'margins', 'off']) {
		guide = nextGuide(guide);
		assert.equal(guide, next);
	}
	assert.equal(guidePath(guide, v), '');
});

test('ruler distance and angle are measured in source pixels and can be reprojected', () => {
	const v = { width: 960, height: 540, x: 960, y: 540, w: 1920, h: 1080, scale: .5, dpr: 2 };
	const start = toSource([300, 200], v), end = toSource([450, 400], v);
	assert.deepEqual(measurement(start, end), { length: 500, width: 300, height: 400, angle: -53.1 });
	assert.deepEqual(toScreen(start, { ...v, scale: 1 }), [120, 130]);
	assert.deepEqual(toScreen(end, v), [450, 400]);
	assert.deepEqual(measurement(start, start), { width: 0, height: 0, length: 0, angle: 0 });
});

test('one-shot inspection stays on the chosen pane and off the draft, with clean cancellation', () => {
	const probe = new FrameProbe();
	const view = { width: 600, height: 600, x: 300, y: 200, w: 600, h: 400, scale: 1, dpr: 1 };
	const currentTarget = { getBoundingClientRect: () => ({ left: 70, top: 45 }), setPointerCapture() {} };
	const e = { currentTarget, clientX: 320, clientY: 145, button: 0, buttons: 1, pointerId: 3,
		type: 'pointermove', preventDefault() {} };
	probe.arm();
	probe.start(1, { ...e, clientY: 50 }, view);
	assert.ok(probe.armed && !probe.dragging, 'letterbox is outside the picture');
	probe.start(1, e, view);
	assert.ok(!probe.armed && probe.dragging);
	assert.equal(probe.update(0, e, view), false);
	assert.equal(probe.update(1, { ...e, pointerId: 4 }, view), false);
	probe.update(1, { ...e, clientX: 750, clientY: 630, type: 'pointerup', buttons: 0 }, view);
	assert.deepEqual(probe.reading.start, [250, 0]);
	assert.deepEqual(probe.reading.end, [600, 400]);
	assert.ok(probe.reading.ruler && !probe.dragging);
	probe.update(1, { ...e, type: 'lostpointercapture' }, view);
	assert.ok(probe.active, 'post-release capture loss keeps the result');
	for (const type of ['pointercancel', 'lostpointercapture', 'pointermove']) {
		probe.start(1, e, view);
		probe.update(1, { ...e, type, buttons: 0 }, view);
		assert.ok(!probe.active);
	}
});

test('colour samples use a single source pixel, keep transparency and fail safely', (t) => {
	const old = globalThis.HTMLCanvasElement;
	t.after(() => { globalThis.HTMLCanvasElement = old; });
	const canvas = createCanvas(200, 200);
	const ctx = canvas.getContext('2d');
	ctx.fillStyle = '#00AAFF';
	ctx.fillRect(100, 60, 1, 1);
	globalThis.HTMLCanvasElement = class {
		width = 200;
		height = 200;
		getContext() { return ctx; }
		getBoundingClientRect() { return { left: 5, top: 10, width: 100, height: 100 }; }
	};
	const source = new globalThis.HTMLCanvasElement();
	const parent = { querySelector: (selector) => selector === '[data-probe-source]' ? source : null };
	assert.equal(sampleColor(parent, 55, 40), '#00AAFF');
	assert.equal(sampleColor(parent, 56, 40), '#00000000');
	assert.equal(sampleColor(parent, -5, 0), undefined);
	source.getContext = () => { throw Error('unreadable'); };
	assert.equal(sampleColor(parent, 55, 40), undefined);
});
