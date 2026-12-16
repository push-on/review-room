import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seekPreview } from '../src/lib/client/seek-preview.js';

class Video extends EventTarget {
	videoWidth = 3840;
	videoHeight = 2160;
	duration = 120;
	readyState = 0;
	position = 0;
	seeking = false;
	seeks = [];
	set currentTime(t) {
		assert.ok(!this.seeking, 'only one seek may be in flight');
		this.seeks.push(t);
		this.position = t;
		this.seeking = true;
	}
	get currentTime() { return this.position; }
	finish() {
		this.readyState = 2;
		this.seeking = false;
		this.onseeked?.();
		this.dispatchEvent(new Event('seeked'));
	}
	removeAttribute(name) { delete this[name]; }
	load() { this.unloaded = true; }
}

function fixture(t) {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	let now = 0;
	t.mock.method(performance, 'now', () => now);
	const tick = (ms = 61) => {
		now += ms;
		t.mock.timers.tick(ms);
	};
	const videos = [], canvases = [], shown = [];
	const previous = globalThis.document;
	globalThis.document = {
		createElement(tag) {
			if (tag === 'video') {
				const video = new Video();
				videos.push(video);
				return video;
			}
			assert.equal(tag, 'canvas');
			const canvas = { getContext: () => ({
				drawImage(video) { canvas.sample = video.currentTime; }
			}) };
			canvases.push(canvas);
			return canvas;
		}
	};
	const preview = seekPreview('/media/one', 30, (canvas) => shown.push(canvas?.sample ?? null));
	t.after(() => {
		preview.destroy();
		if (previous) globalThis.document = previous;
		else delete globalThis.document;
	});
	function start(time) {
		preview.request(time);
		tick(40);
		const video = videos.at(-1);
		video.readyState = 1;
		video.onloadedmetadata();
		tick(1);
		return video;
	}
	return { ...preview, videos, canvases, shown, tick, start };
}

test('a passing pointer never opens media, sustained hover coalesces seeks and reuses frames', (t) => {
	const { request, start, tick, videos, shown, canvases } = fixture(t);
	request(1);
	tick(32);
	request(null);
	tick(100);
	assert.equal(videos.length, 0);
	const video = start(2);
	assert.equal(video.muted, true);
	for (let i = 0; i < 100; i++) request(3 + i / 10);
	tick(100);
	assert.deepEqual(video.seeks, [2]);
	video.finish();
	assert.equal(shown.at(-1), 2, 'a continuous sweep still produces thumbnails');
	tick();
	assert.deepEqual(video.seeks, [2, 12.9]);
	video.finish();
	assert.equal(shown.at(-1), 12.9);
	assert.equal(canvases.at(-1).width, 320);
	assert.equal(canvases.at(-1).height, 180);
	request(null);
	tick(350);
	request(12.901);
	assert.equal(shown.at(-1), 12.9);
	request(27);
	tick();
	video.finish();
	assert.equal(videos.length, 1);
	request(12.9);
	tick();
	assert.deepEqual(video.seeks, [2, 12.9, 27]);
	assert.equal(shown.at(-1), 12.9);
});

test('a precision drag samples the existing player without opening, seeking or unloading it', (t) => {
	const { request, tick, shown, canvases, videos, destroy } = fixture(t);
	const player = new Video();
	player.videoWidth = 1080;
	player.videoHeight = 1920;
	request(4, player);
	tick(300);
	assert.equal(videos.length, 0);
	player.position = 4;
	player.finish();
	assert.equal(shown.at(-1), 4);
	assert.equal(canvases[0].height, 216);
	request(5, player);
	player.position = 5;
	player.finish();
	assert.equal(shown.at(-1), 5);
	request(null);
	player.finish();
	assert.equal(shown.at(-1), null);
	destroy();
	assert.deepEqual(player.seeks, []);
	assert.ok(!player.unloaded);
});

test('in-flight seeks cannot overwrite a cached hit or leak to another version', (t) => {
	const { request, start, tick, shown, destroy } = fixture(t);
	const video = start(8);
	video.finish();
	request(18);
	tick();
	request(8);
	video.finish();
	assert.equal(shown.at(-1), 8);
	request(10);
	tick();
	const stale = video.onseeked;
	destroy();
	stale();
	tick(5000);
	assert.ok(video.unloaded);
	assert.equal(shown.at(-1), null);
});

test('leaving and immediately re-entering never paints the abandoned seek', (t) => {
	const { start, request, tick, shown } = fixture(t);
	const video = start(20);
	request(null);
	request(35);
	video.finish();
	assert.equal(shown.at(-1), null);
	tick();
	video.position = 34.999; // media clocks can round a seek across a frame boundary
	video.finish();
	tick(500);
	assert.equal(shown.at(-1), 34.999);
	assert.deepEqual(video.seeks, [20, 35]);
});

test('hover memory is bounded, the decoder sleeps first and the frame cache expires', (t) => {
	const { request, start, tick, videos, canvases, shown } = fixture(t);
	const video = start(1);
	video.finish();
	for (let i = 2; i <= 30; i++) {
		request(i);
		tick();
		video.finish();
	}
	assert.equal(canvases.length, 12);
	request(null);
	tick(2501);
	assert.equal(video.unloaded, true);
	request(30);
	assert.equal(shown.at(-1), 30);
	tick(100);
	assert.equal(videos.length, 1);
	request(null);
	tick(15001);
	request(30);
	tick(41);
	assert.equal(videos.length, 2);
});

test('source end and preview decode errors leave the timeline usable and retry on re-entry', (t) => {
	const { start, request, shown, videos } = fixture(t);
	const video = start(120);
	assert.ok(video.currentTime < 120 && video.currentTime > 119.96);
	video.onerror();
	assert.ok(video.unloaded);
	assert.equal(shown.at(-1), null);
	request(null);
	start(1).finish();
	assert.equal(videos.length, 2);
	assert.equal(shown.at(-1), 1);
});
