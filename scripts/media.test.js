import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createCanvas, Image } from '@napi-rs/canvas';
import { ff, Store } from '../src/lib/server/core.js';
import { generate, locate, relink } from '../src/lib/server/media.js';
import { inventory, moveToTrash, restore, purge, saveSettings, clearCache } from '../src/lib/server/retention.js';
import { cutMap, alignedTime, cleanChanges } from '../src/lib/history.js';

const requiresMedia = { skip: !ff().ffmpeg || !ff().ffprobe };
function workspace(t) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-media-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
	const store = new Store(path.join(dir, 'library'));
	const pid = store.create('Studio').id;
	const sample = (name, ...args) => {
		const file = path.join(dir, name);
		execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', ...args, file], {
			windowsHide: true
		});
		return file;
	};
	const add = (file, options) => store.addMedia(pid, file, path.basename(file), options);
	return { dir, store, pid, sample, add };
}

test(
	'linked video imports stay outside the managed folder and restore never touches sources',
	requiresMedia,
	(t) => {
		const { dir, store, pid, add, sample } = workspace(t);
		const original = sample('render.mp4', 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
		saveSettings(store, { mode: 'link' });
		const { asset } = add(original);
		const media = path.join(store.pdir(pid), 'media', asset);
		assert.ok(!fs.existsSync(path.join(media, 'v1.mp4')));
		assert.equal(locate(store, pid, asset, 'v1.mp4').file, original);
		assert.ok(!JSON.stringify(store.view(store.require(pid))).includes('rr-media-'));
		assert.throws(() => locate(store, pid, asset, 'v1.link.json'), /Unknown/);
		fs.renameSync(original, path.join(dir, 'moved.mp4'));
		assert.throws(() => locate(store, pid, asset, 'v1.mp4'), /missing/);
		assert.equal(store.view(store.require(pid)).assets[0].versions[0].unavailable, true);
		const other = sample('different.mp4', 'color=red:size=320x180:duration=1', '-c:v', 'libx264');
		assert.throws(() => relink(store, pid, asset, 1, other), /Different/);
		const moved = path.join(dir, 'moved.mp4');
		relink(store, pid, asset, 1, moved);
		assert.equal(locate(store, pid, asset, 'v1.mp4').file, moved);
		const id = moveToTrash(store, { pid, aid: asset });
		restore(store, id);
		assert.equal(locate(store, pid, asset, 'v1.mp4').file, moved);
		purge(store, store.trash(pid, asset));
		assert.ok(fs.statSync(moved).size > 0);
	}
);

test('time ranges, waveform generation, revision history and status survive audio imports', requiresMedia, (t) => {
	const { store, pid, add, sample } = workspace(t);
	const file = sample('mix.wav', 'sine=frequency=440:duration=2', '-ac', '2');
	const { asset } = add(file);
	const note = store.addComment(pid, { asset, t: 0.12, end: 0.95, text: 'Lower this chord' });
	assert.equal(note.end, 0.95);
	assert.throws(() => store.addComment(pid, { asset, t: 1, end: 0.2, text: 'bad' }), /Range/);
	assert.throws(() => store.addComment(pid, { asset, t: 1, pins: [{ x: 0, y: 0 }] }), /Audio/);
	generate(store, pid, asset, 'v1.peaks.json');
	const envelope = JSON.parse(fs.readFileSync(locate(store, pid, asset, 'v1.peaks.json').file));
	assert.equal(envelope.bands.length, 2);
	assert.ok(envelope.bands[0].length >= 199 && envelope.bands[0].some((x) => x > 0));
	const mp3 = sample('mix.mp3', 'sine=frequency=330:duration=2');
	const m4a = sample('mix.m4a', 'sine=frequency=220:duration=2', '-c:a', 'aac');
	add(mp3, {
		asset,
		summary: 'Adjusted gain',
		changes: [{ kind: 'music', from: 0.2, text: 'quieter' }],
		addresses: [note.id]
	});
	const id = store.trash(pid, asset, 2);
	assert.equal(add(m4a, { asset }).v, 3);
	restore(store, id);
	const p = store.require(pid);
	assert.deepEqual(
		p.assets[0].versions.map((v) => v.n),
		[1, 2, 3]
	);
	assert.deepEqual(p.assets[0].versions[1].addresses, [note.id]);
	assert.equal(p.comments[0].status, 'open');
	assert.equal(p.comments[0].v, 1);
	assert.ok(clearCache(store) > 0);
	assert.equal(fs.existsSync(locate(store, pid, asset, 'v1.peaks.json').file), false);
	generate(store, pid, asset, 'v1.peaks.json');
	assert.ok(fs.existsSync(locate(store, pid, asset, 'v1.peaks.json').file));
});

test(
	'images render faithful coloured shapes, support linked and managed versions, and recover evicted tiles',
	requiresMedia,
	(t) => {
		const { dir, store, pid, add, sample } = workspace(t);
		const file = sample('red.png', 'color=black:s=1024x768', '-frames:v', '1');
		const { asset } = add(file);
		const c = store.addComment(pid, {
			asset,
			t: 4,
			draw: [
				{
					tool: 'arrow',
					pts: [
						[0.1, 0.5],
						[0.8, 0.5]
					],
					w: 4,
					c: '#00ff00'
				},
				{
					tool: 'text',
					text: 'Title',
					pts: [
						[0.2, 0.1],
						[0.8, 0.3]
					],
					w: 4,
					c: '#ffffff',
					font: 64
				}
			]
		});
		assert.equal(c.t, 0);
		const frame = store.frame(c.id, path.join(dir, 'note.png'));
		const image = new Image();
		image.src = fs.readFileSync(frame.file);
		const ctx = createCanvas(1024, 768).getContext('2d');
		ctx.drawImage(image, 0, 0);
		assert.ok(ctx.getImageData(512, 384, 1, 1).data[1] > 240);
		assert.ok(ctx.getImageData(512, 100, 1, 1).data[0] < 10);
		const jpg = sample('gray.jpg', 'color=gray:s=320x480', '-frames:v', '1');
		const webp = sample('gray.webp', 'color=gray:s=512x512', '-frames:v', '1');
		add(jpg, { asset, mode: 'link' });
		add(webp, { asset });
		assert.equal(locate(store, pid, asset, 'v2.render.jpg').file, jpg);
		assert.ok(fs.existsSync(locate(store, pid, asset, 'v3.render.webp').file));
		clearCache(store);
		generate(store, pid, asset, 'v1.render.0.0.png');
		assert.ok(fs.existsSync(locate(store, pid, asset, 'v1.render.0.0.png').file));
		saveSettings(store, { cacheGB: 0.0000001 });
		clearCache(store);
		assert.ok(generate(store, pid, asset, 'v1.render.0.0.png').length > 0);
		assert.equal(fs.existsSync(locate(store, pid, asset, 'v1.render.0.0.png').file), false);
		assert.ok(fs.existsSync(locate(store, pid, asset, 'v1.render.png').file));
		const audio = sample('mix.wav', 'sine=frequency=330:duration=1');
		assert.throws(() => add(audio, { asset }), /same media type/);
		assert.equal(store.require(pid).assets[0].versions.length, 3);
	}
);

test('identical managed references reuse physical files and outlive independent removals', requiresMedia, (t) => {
	const { store, pid, sample } = workspace(t);
	const a = sample('a.png', 'color=white:s=160x90', '-frames:v', '1');
	const b = sample('b.png', 'color=blue:s=160x90', '-frames:v', '1');
	const { asset } = store.addPair(pid, a, b);
	store.addPair(pid, a, b, { asset });
	const p1 = locate(store, pid, asset, 'v1.reference.png').file,
		p2 = locate(store, pid, asset, 'v2.reference.png').file;
	const stats = inventory(store);
	const preview1 = locate(store, pid, asset, 'v1.reference.0.0.png').file;
	const preview2 = locate(store, pid, asset, 'v2.reference.0.0.png').file;
	if (fs.statSync(p1).nlink > 1) {
		assert.equal(fs.statSync(p1).ino, fs.statSync(p2).ino);
		assert.equal(fs.statSync(preview1).ino, fs.statSync(preview2).ino);
		assert.ok(fs.statSync(preview2).nlink >= 2);
		assert.ok(stats.evictable >= fs.statSync(preview1).size);
		clearCache(store);
		generate(store, pid, asset, 'v1.reference.0.0.png');
		generate(store, pid, asset, 'v2.reference.0.0.png');
		assert.equal(fs.statSync(preview1).ino, fs.statSync(preview2).ino);
		assert.equal(stats.bytes.media, fs.statSync(a).size + fs.statSync(b).size);
	}
	const id = store.trash(pid, asset, 1);
	purge(store, id);
	assert.deepEqual(fs.readFileSync(p2), fs.readFileSync(b));
	assert.ok(fs.existsSync(a));
});

test('a failed over-cap import leaves no staging files and no partial version', requiresMedia, (t) => {
	const { dir, store, pid, add, sample } = workspace(t);
	const source = sample('waiting.wav', 'sine=duration=1');
	saveSettings(store, { limitGB: 0.00001 });
	assert.throws(() => add(source), /space/);
	assert.deepEqual(store.require(pid).assets, []);
	assert.ok(fs.existsSync(path.join(dir, 'waiting.wav')));
	assert.equal(inventory(store).bytes.temporary, 0);
});

test('a cut maps corresponding moments, deleted passages and missing ancestry explicitly', () => {
	const mapping = cutMap(
		[
			{ n: 1 },
			{
				n: 2,
				parent: 1,
				changes: cleanChanges([
					{ kind: 'cut', from: 2, removed: 1 },
					{ kind: 'cut', from: 4, removed: 2 }
				])
			},
			{ n: 3, parent: 2, changes: [{ kind: 'cut', from: 1, removed: 1 }] }
		],
		1,
		3
	);
	assert.equal(alignedTime(mapping, 4, true), 8);
	assert.equal(alignedTime(mapping, 8, false), 4);
	assert.equal(alignedTime(mapping, 2.5, false), null);
	assert.equal(cutMap([{ n: 1 }, { n: 3, parent: 2 }], 1, 3), null);
	assert.throws(() => cleanChanges([{ kind: 'cut', from: 3, removed: -1 }]), /Invalid/);
});
