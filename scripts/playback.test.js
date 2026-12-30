import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reviewBundle } from './fixtures/review-bundle.js';

const { Playback, Review, prefs, ImageTiles, imageResolution } = await reviewBundle();
test('image footer uses the long edge and preserves original pixel order', () => {
	assert.equal(imageResolution(1024, 768), '1K (1024 × 768)');
	assert.equal(imageResolution(7268, 9088), '9K (7268 × 9088)');
	assert.equal(imageResolution(24576, 19660), '24K (24576 × 19660)');
	assert.equal(imageResolution(3840, 2160), '4K (3840 × 2160)');
	assert.equal(imageResolution(undefined, undefined), '');
});

test('a still can move by fractional pixels without repainting every tile and returns to sharp detail', (t) => {
	const old = { Image: globalThis.Image, requestAnimationFrame: globalThis.requestAnimationFrame,
		cancelAnimationFrame: globalThis.cancelAnimationFrame };
	t.after(() => Object.assign(globalThis, old));
	const images = [];
	let draws = 0;
	globalThis.Image = class {
		constructor() { images.push(this); }
		removeAttribute() {}
	};
	globalThis.requestAnimationFrame = () => 1;
	globalThis.cancelAnimationFrame = () => {};
	const context = { clearRect() {}, drawImage() { draws++; } };
	const canvas = { style: {}, getContext: () => context };
	const layer = new ImageTiles(canvas, { base: 'test', w: 1920, h: 1080, tile: 512, levels: 2 }, () => {});
	const view = { width: 800, height: 450, dpr: 2, scale: .75, x: 840, y: 540 };
	layer.update(view, true);
	for (const img of images) img.onload();
	layer.update(view, true);
	const count = draws;
	assert.ok(count > 0);
	assert.ok(canvas.width * canvas.height - 1600 * 900 <= 1024 * 1024);
	const offset = () => Number(canvas.style.transform.split('(')[1].split('px')[0]);
	const initial = offset();
	for (let n = 1; n <= 64; n++) {
		layer.update({ ...view, x: view.x + n / 4 }, true);
		assert.equal(offset(), initial - .75 * n / 4);
	}
	assert.equal(draws, count);
	for (let n = 1; n <= 80; n++) {
		layer.update({ ...view, scale: view.scale * (1 + n / 200) }, true);
	}
	assert.equal(draws, count);
	assert.match(canvas.style.transform, /scale\(1\.399|scale\(1\.4/);
	layer.update({ ...view, x: view.x + 140 }, true);
	assert.ok(draws > count);
	layer.update(view, false);
	assert.equal(canvas.width, 1600);
	assert.equal(canvas.height, 900);
	assert.equal(canvas.style.transform, '');
	assert.equal(canvas.style.width, '');
	layer.dispose();
});

function media(duration = 60) {
	let seconds = 0;
	return {
		readyState: 4, paused: true, ended: false, seeking: false, duration, seeks: [],
		get currentTime() { return seconds; },
		set currentTime(t) { this.seeks.push(t); this.ended = false; seconds = t; },
		advance(t) { seconds = t; },
		pause() { this.paused = true; },
		async play() { this.paused = false; }
	};
}

function animation(t) {
	const frames = new Map();
	let id = 0;
	globalThis.requestAnimationFrame = (fn) => { frames.set(++id, fn); return id; };
	globalThis.cancelAnimationFrame = (key) => frames.delete(key);
	t.after(() => {
		delete globalThis.requestAnimationFrame;
		delete globalThis.cancelAnimationFrame;
		prefs.rate = 1;
	});
	return (dt = 16) => {
		const queue = [...frames.values()];
		frames.clear();
		for (const frame of queue) frame(performance.now() + dt);
	};
}

function player(a, b) {
	const versions = [a, b].filter(Boolean).map((el, i) => ({ n: i + 1, dur: el.duration, kind: 'video' }));
	const p = new Playback(versions, versions[0], versions[1]);
	p.tracks[0].el = a;
	p.loaded(0);
	if (b) {
		p.tracks[1].el = b;
		p.loaded(1);
	}
	return p;
}

test('pause keeps the media position between refreshes, including an immediate resume at 4×', (t) => {
	const frame = animation(t);
	const a = media(), p = player(a);
	prefs.rate = 4;
	p.seek(10);
	a.seeks.length = 0;
	p.toggle();
	a.advance(10.36);
	frame(90);
	assert.equal(p.clock, 10.36);
	a.advance(10.42918);
	p.toggle();
	assert.equal(p.clock, 10.42918);
	assert.equal(a.currentTime, 10.42918);
	assert.equal(a.paused, true);
	for (let i = 0; i < 12; i++) {
		p.play();
		a.advance(a.currentTime + 0.031);
		p.pause();
		assert.equal(p.clock, a.currentTime);
	}
	frame();
	assert.deepEqual(a.seeks, [], 'ordinary play and pause should never trigger a decoder seek');
});

test('a pending seek wins over stale native time and replay starts at the intended boundary', (t) => {
	const frame = animation(t);
	const a = media(), p = player(a);
	p.play();
	p.seek(7, true);
	p.pause();
	assert.equal(p.clock, 7);
	frame();
	assert.equal(a.currentTime, 7);
	p.play();
	p.seek(18);
	a.seeking = true;
	a.advance(7.2);
	frame();
	p.pause();
	assert.equal(p.clock, 18);
	assert.deepEqual(a.seeks, [7, 18]);
	a.seeking = false;
	a.advance(18);
	p.play();
	a.advance(60);
	a.ended = true;
	frame();
	assert.equal(p.playing, false);
	assert.equal(p.clock, 60);
	p.play();
	assert.equal(a.currentTime, 0);
	p.range(13, 15);
	p.loop = true;
	p.seek(14);
	a.advance(15.04);
	frame();
	assert.equal(a.currentTime, 13);
	p.pause();
});

test('comparison pauses on the leading cut and maps the other side, including a longer second cut', (t) => {
	const frame = animation(t);
	const a = media(20), b = media(40), p = player(a, b);
	p.setAlignment(false, 1.5);
	p.seek(8);
	p.play();
	a.advance(8.047);
	b.advance(9.51);
	p.pause();
	assert.equal(p.clock, 8.047);
	assert.equal(b.currentTime, 9.547);
	assert.deepEqual(a.seeks, [8]);
	p.seek(25);
	p.play();
	b.advance(26.75);
	frame();
	b.advance(26.775);
	p.pause();
	assert.equal(p.clock, 25.275);
	assert.equal(b.currentTime, 26.775);
});

test('reverse playback stays on its own clock and frame stepping still seeks exactly once', (t) => {
	const frame = animation(t);
	const a = media(), p = player(a);
	p.seek(10);
	p.play(true);
	frame(80);
	const reverseTime = p.clock;
	assert.ok(reverseTime < 10);
	a.advance(9.99);
	p.pause();
	assert.equal(p.clock, reverseTime);
	p.seek(6);
	p.play();
	a.advance(6.08);
	a.seeks.length = 0;
	p.step(1, 25);
	assert.equal(a.currentTime, 6.12);
	assert.deepEqual(a.seeks, [6.12]);
});

test('loading a second video cannot rewind playback, and switching versions preserves a sub-frame seek', (t) => {
	animation(t);
	const a = media(), b = media(), comparison = player(a, b);
	comparison.play();
	a.advance(0.035);
	comparison.loaded(1);
	assert.deepEqual(a.seeks, []);
	comparison.pause();
	const first = player(media());
	first.seek(0.035);
	first.play();
	const replacement = media();
	const second = player(replacement);
	second.continueFrom(first);
	second.loaded(0);
	assert.equal(second.playing, true);
	assert.deepEqual(replacement.seeks, [0.035]);
	second.pause();
	first.pause();
});

test('the header and transport keep their layout slots while the controls fade', () => {
	for (const kind of ['video', 'audio', 'comparison']) {
		const compare = kind === 'comparison';
		const type = compare ? 'video' : kind;
		const versions = [{ kind: type, dur: 120, n: 1 }, { kind: type, dur: 100, n: 2 }];
		const project = { id: 'p', assets: [{ id: 'film', versions }], comments: [] };
		const r = new Review(project, 'film', true, new URLSearchParams(), compare);
		for (const mode of ['normal', 'theater', 'fullscreen', 'focus']) {
			r.theater = mode === 'theater';
			r.full = mode === 'fullscreen';
			r.focus = mode === 'focus';
			for (const panel of ['header', 'transport']) {
				for (const layout of ['auto', 'pinned', 'hidden']) {
					r.layout[panel] = layout;
					r.player.playing = false;
					r.idle = false;
					const mounted = r.rowMounted(panel);
					const cinema = kind !== 'audio' && (r.theater || r.full);
					assert.equal(mounted, cinema ? panel === 'transport' :
						layout === 'pinned' || (mode !== 'focus' && layout === 'auto'));
					assert.equal(r.visible(panel), mounted);
					r.player.playing = true;
					assert.equal(r.rowMounted(panel), mounted);
					r.idle = true;
					assert.equal(r.rowMounted(panel), mounted);
					if (layout === 'auto') assert.equal(r.visible(panel), false);
					r.player.playing = false;
					assert.equal(r.rowMounted(panel), mounted);
				}
				r.layout[panel] = 'auto';
			}
		}
	}
});

test('audio controls allow the volume value above the row and leave space around keyboard focus', () => {
	const transport = fs.readFileSync('src/lib/components/review/Transport.svelte', 'utf8');
	const [wide, compact] = transport.split('@container (max-width:760px)');
	assert.match(wide, /\.row\s*\{[^}]*overflow:\s*visible/);
	assert.match(compact, /\.extras :global\(\.volume\)[^{]*\{\s*display:\s*none/);
	const row = compact.match(/\.row\s*\{([^}]+)\}/)[1];
	assert.match(row, /overflow-x:\s*auto/);
	const gap = Number(row.match(/\bpadding:\s*(\d+)px/)[1]);
	const css = fs.readFileSync('src/routes/room.css', 'utf8');
	const focus = css.match(/:is\(button,[^)]*\):focus-visible\s*\{([^}]+)\}/)[1];
	assert.match(focus, /outline: none/);
	assert.match(focus, /background-image: linear-gradient\(var\(--focus-fill\)/);
	assert.ok(gap >= 4);
	assert.equal(gap, -Number(row.match(/margin:\s*(-?\d+)px/)[1]));
});

test('the played bar and playhead share a single solid color and continuous media position', () => {
	const css = fs.readFileSync('src/lib/components/review/Timeline.svelte', 'utf8');
	const played = css.match(/\.slim :global\(\.playhead \[data-slot='slider-range'\]\)\s*\{([^}]+)\}/)[1];
	const dot = css.match(/\n\s*\.dot\s*\{([^}]+background:[^}]+)\}/)[1];
	for (const rule of [played, dot]) assert.match(rule, /background:\s*var\(--play-color\);/);
	assert.match(played, /width:\s*var\(--played\)/);
	assert.doesNotMatch(played + dot, /gradient/);
});

test('manual scale holds device pixels across zoom changes and Fit stays automatic', () => {
	const r = { cameras: [{ scale: 2 }, null], dpr: 1, motion: { stop() {} } };
	for (const ratio of [1.25, 2, 0.8, 1]) {
		Review.prototype.setPixelRatio.call(r, ratio);
		assert.equal(r.cameras[0].scale * r.dpr, 2);
		assert.equal(r.cameras[1], null);
	}
});

test('Ctrl and Command zoom only the viewer and leave browser reset available', (t) => {
	const prior = { document: globalThis.document, Element: globalThis.Element, HTMLElement: globalThis.HTMLElement };
	t.after(() => Object.assign(globalThis, prior));
	class Target { closest() { return null; } }
	Object.assign(globalThis, { document: { querySelector: () => null }, Element: Target, HTMLElement: Target });
	const scales = [];
	const viewer = { customGuides: {}, probe: {}, mark: {}, player: { zoom: 2, setZoom: n => scales.push(n) },
		wake() {}, zoom: n => scales.push(n) };
	function press(key, extra = {}) {
		const event = { key, target: new Target(), ctrlKey: true, defaultPrevented: false,
			preventDefault() { this.defaultPrevented = true; }, ...extra };
		Review.prototype.keys.call(viewer, event);
		return event.defaultPrevented;
	}
	assert.equal(press('='), true);
	assert.equal(press('+', { shiftKey: true }), true);
	assert.equal(press('-', { ctrlKey: false, metaKey: true }), true);
	assert.equal(press('0'), false);
	assert.equal(press('+', { altKey: true }), false);
	assert.equal(press('+', { target: Object.assign(new Target(), { tagName: 'INPUT' }) }), true);
	viewer.audio = true;
	assert.equal(press('Add', { code: 'NumpadAdd' }), true);
	assert.deepEqual(scales, [1.25, 1.25, 0.8, 2.5]);
});
