import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createCanvas, Image } from '@napi-rs/canvas';
import { ff, Store } from '../src/lib/server/core.js';
import { segment } from '../src/lib/server/segments.js';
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
		assert.equal(inventory(store).policy.mode, 'link');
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
		assert.throws(() => moveToTrash(store, { pid, aid: asset }), /whole projects/);
		const id = moveToTrash(store, { pid });
		restore(store, id);
		assert.equal(locate(store, pid, asset, 'v1.mp4').file, moved);
		purge(store, moveToTrash(store, { pid }));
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
	assert.ok(generate(store, pid, asset, 'v1.peaks.json').length > 0);
	const envelope = JSON.parse(fs.readFileSync(locate(store, pid, asset, 'v1.peaks.json').file));
	assert.equal(envelope.bands.length, 2);
	assert.ok(envelope.bands[0].length >= 199 && envelope.bands[0].some((x) => x > 0));
	const mp3 = sample('mix.mp3', 'sine=frequency=330:duration=2', '-b:a', '320k');
	const m4a = sample('mix.m4a', 'sine=frequency=220:duration=2', '-c:a', 'aac');
	add(mp3, {
		asset,
		summary: 'Adjusted gain',
		changes: [{ kind: 'music', from: 0.2, text: 'quieter' }],
		addresses: [note.id]
	});
	assert.throws(() => store.trash(pid, asset, 2), /whole projects/);
	const id = moveToTrash(store, { pid });
	restore(store, id);
	assert.equal(add(m4a, { asset }).v, 3);
	const p = store.require(pid);
	assert.deepEqual(
		p.assets[0].versions.map((v) => v.n),
		[1, 2, 3]
	);
	assert.equal(p.assets[0].versions[1].audioBitrate, 320000);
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

test('identical managed references reuse physical files and outlive another project', requiresMedia, (t) => {
	const { store, pid, sample } = workspace(t);
	const a = sample('a.png', 'color=white:s=160x90', '-frames:v', '1');
	const b = sample('b.png', 'color=blue:s=160x90', '-frames:v', '1');
	saveSettings(store, { mode: 'copy' });
	const { asset } = store.addPair(pid, a, b);
	const sibling = store.create('Another project').id;
	const other = store.addPair(sibling, a, b).asset;
	const p1 = locate(store, pid, asset, 'v1.reference.png').file,
		p2 = locate(store, sibling, other, 'v1.reference.png').file;
	const stats = inventory(store);
	const preview1 = locate(store, pid, asset, 'v1.reference.0.0.png').file;
	const preview2 = locate(store, sibling, other, 'v1.reference.0.0.png').file;
	if (fs.statSync(p1).nlink > 1) {
		assert.equal(fs.statSync(p1).ino, fs.statSync(p2).ino);
		assert.equal(fs.statSync(preview1).ino, fs.statSync(preview2).ino);
		assert.equal(preview1,preview2); // One shared entry outside both recoverable bundles.
		assert.ok(stats.evictable >= fs.statSync(preview1).size);
		clearCache(store);
		generate(store, pid, asset, 'v1.reference.0.0.png');
		generate(store, sibling, other, 'v1.reference.0.0.png');
		assert.equal(fs.statSync(preview1).ino, fs.statSync(preview2).ino);
		assert.equal(stats.bytes.media, fs.statSync(a).size + fs.statSync(b).size);
	}
	const id = moveToTrash(store, { pid });
	purge(store, id);
	assert.deepEqual(fs.readFileSync(p2), fs.readFileSync(b));
	assert.ok(fs.existsSync(a));
});

test('a failed over-cap import leaves no staging files and no partial version', requiresMedia, (t) => {
	const { dir, store, pid, add, sample } = workspace(t);
	const source = sample('waiting.wav', 'sine=duration=1');
	saveSettings(store, { limitGB: 0.00001, mode: 'copy' });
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

test(
	'references stay pinned across revisions, cleanup, relinking, manual removal and restore',
	requiresMedia,
	(t) => {
		const { dir, store, pid, sample, add } = workspace(t);
		const first = sample('first.png', 'color=blue:size=256x144', '-frames:v', '1');
		const second = sample('second.png', 'color=yellow:size=256x144', '-frames:v', '1');
		const clip = sample('preview.mp4', 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
		const { asset: target } = add(clip, { mode: 'link' });
		const { asset: source } = add(first, { mode: 'link' });
		const comment = store.addComment(pid, { asset: source, t: 0, text: 'Keep this source note' });
		const initial = store.addReference(pid, target, source);
		const selection = () => store.require(pid).assets.find((a) => a.id === target);
		const token = selection().referenceEvent;
		assert.equal(initial.version, 1);
		assert.equal(store.addReference(pid, target, source, 1).id, initial.id);
		assert.notEqual(selection().referenceEvent, token);
		assert.equal(selection().versions.length, 1);
		assert.deepEqual(selection().references, [initial]);
		assert.equal(store.listReferences(pid, target)[0].available, true);
		assert.throws(() => store.addReference(pid, target, target), /different asset/);
		for (const version of [0, -1, 1.5, '1', null, 5])
			assert.throws(() => store.addReference(pid, target, source, version), /version/);
		assert.throws(() => store.addReference(pid, target, 'other'), /no asset/);
		assert.throws(() => store.removeReference(pid, source, initial.id), /attachment/);
		add(second, { asset: source, mode: 'link' });
		add(clip, { asset: target, mode: 'link' });
		assert.deepEqual(selection().references, [initial]);
		const newer = store.addReference(pid, target, source);
		assert.deepEqual(
			store.listReferences(pid, target).map((r) => r.version),
			[2, 1]
		);
		assert.equal(store.removeReference(pid, target, newer.id).id, newer.id);
		const report = inventory(store, [], { days: 30, inactive: true }, Date.now() + 60 * 86400000);
		const pinned = report.rows.find((r) => r.aid === source && r.v === 1);
		assert.equal(pinned.skip, 'Attached reference');
		assert.equal(pinned.eligible, false);
		assert.ok(!pinned.whole);
		assert.throws(
			() => moveToTrash(store, { pid }, Date.now() + 60 * 86400000, { busy: new Set() }),
			/eligible/
		);
		const moved = path.join(dir, 'moved.png');
		fs.renameSync(first, moved);
		assert.equal(store.listReferences(pid, target)[0].available, false);
		const view = store.view(store.require(pid), target);
		assert.equal(view.assets.find((a) => a.id === source).versions[0].unavailable, true);
		assert.throws(() => store.addReference(pid, target, source, 1), /missing|changed/);
		assert.deepEqual(selection().references, [initial]);
		relink(store, pid, source, 1, moved);
		assert.equal(store.listReferences(pid, target)[0].available, true);
		assert.throws(() => moveToTrash(store, { pid, aid: source, v: 1 }), /whole projects/);
		const id = moveToTrash(store, { pid });
		assert.ok(!store.load(pid));
		restore(store, id);
		assert.equal(store.listReferences(pid, target)[0].available, true);
		assert.equal(store.findComment(comment.id).c.text, 'Keep this source note');
		store.removeReference(pid, target, initial.id);
		assert.equal(store.listReferences(pid, target).length, 0);
		assert.equal(selection().versions.length, 2);
		assert.equal(store.findComment(comment.id).c.text, 'Keep this source note');
		assert.ok(fs.statSync(moved).isFile());
		assert.throws(() => store.removeReference(pid, target, initial.id), /attachment/);
	}
);

test('file attachments follow library mode, reuse data and roll back failed imports', requiresMedia, (t) => {
	const { dir, store, pid, add, sample } = workspace(t);
	const work = sample('render.png', 'color=green:size=320x200', '-frames:v', '1');
	const motion = sample('guide.mp4', 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
	const other = sample('style.png', 'color=red:size=440x220', '-frames:v', '1');
	const mix = sample('tone.wav', 'sine=frequency=300:duration=1');
	const { asset: target } = add(work, { mode: 'copy' });
	const { asset: audio } = add(mix, { mode: 'link' });
	const options = { referenceFor: target, title: 'Style' };
	const current = () => store.require(pid);
	const baseline = current();
	assert.throws(() => add(other, { referenceFor: audio }), /image or video/);
	assert.throws(() => add(mix, options), /image or video/);
	assert.throws(() => add(other, { referenceFor: 'missing' }), /Unknown/);
	assert.throws(() => add(work, { ...options, mode: 'copy' }), /different asset/);
	assert.throws(() => store.addReference(pid, audio, target), /image/);
	assert.throws(() => store.addReference(pid, target, audio), /image/);
	assert.deepEqual(current(), baseline);
	saveSettings(store, { mode: 'copy', limitGB: 0.000001 });
	assert.throws(() => add(motion, options), /limit|space/i);
	assert.deepEqual(current(), baseline);
	assert.equal(inventory(store).reserved, 0);
	saveSettings(store, { limitGB: 0 });
	const managed = add(motion, options);
	assert.ok(managed.attachment.id);
	assert.equal(current().assets.length, 3);
	assert.equal(current().assets.at(-1).versions[0].status, '');
	assert.equal(current().assets[0].versions.length, 1);
	assert.equal(store.listReferences(pid, target)[0].kind, 'video');
	assert.ok(!store.listReferences(pid, target)[0].linked);
	assert.ok(!JSON.stringify(store.view(current(), target)).includes('referenceDigest'));
	const copy = path.join(dir, 'renamed.mp4');
	fs.copyFileSync(motion, copy);
	assert.equal(add(copy, options).attachment.id, managed.attachment.id);
	assert.equal(current().assets.length, 3);
	saveSettings(store, { mode: 'link' });
	const link = add(other, options);
	assert.equal(store.listReferences(pid, target)[0].linked, true);
	assert.equal(add(other, options).attachment.id, link.attachment.id);
	assert.equal(current().assets.length, 4);
	const bad = path.join(dir, 'broken.png');
	fs.writeFileSync(bad, 'not a png');
	const previous = current();
	assert.throws(() => add(bad, options));
	assert.deepEqual(current(), previous);
	assert.equal(inventory(store).reserved, 0);
	assert.equal(inventory(store).bytes.temporary, 0);
	const saved = locate(store, pid, managed.asset, 'v1.mp4').file;
	fs.renameSync(saved, saved + '.absent');
	assert.equal(store.listReferences(pid, target).find((r) => r.asset === managed.asset).available, false);
	assert.equal(
		store.view(current(), target).assets.find((a) => a.id === managed.asset).versions[0].unavailable,
		true
	);
	assert.throws(() => store.addReference(pid, target, managed.asset, 1), /unavailable/);
	assert.deepEqual(current(), previous);
});

test('simultaneous CLI imports share one managed reference and leave no reservations', requiresMedia, async (t) => {
	const { store, pid, add, sample } = workspace(t);
	const work = sample('work.png', 'color=black:size=300x180', '-frames:v', '1');
	const source = sample('reference.mp4', 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
	const { asset } = add(work, { mode: 'link' });
	const call = promisify(execFile);
	const imports = await Promise.all(
		Array.from({ length: 3 }, async () => {
			const { stdout } = await call(
				process.execPath,
				[
					'bin/reviewroom.js',
					'add-reference',
					source,
					'--project',
					pid,
					'--asset',
					asset,
					'--copy',
					'--data',
					store.root
				],
				{ windowsHide: true }
			);
			return JSON.parse(stdout).reference;
		})
	);
	const [first] = imports;
	assert.ok(first.available && !first.linked);
	assert.deepEqual(
		imports.map((r) => r.id),
		[first.id, first.id, first.id]
	);
	assert.equal(store.require(pid).assets.length, 2);
	assert.deepEqual(store.listReferences(pid, asset), [first]);
	const report = inventory(store);
	assert.equal(report.reserved, 0);
	assert.equal(report.bytes.temporary, 0);
	assert.equal(report.bytes.media, fs.statSync(source).size);
});

test('large linked images keep native RGB, tile boundaries and transparent padding', (t) => {
	const { store, pid, dir, add } = workspace(t);
	const file = path.join(dir, 'detail.png');
	const original = createCanvas(2101, 1401);
	const brush = original.getContext('2d');
	brush.fillStyle = '#1347cd';
	brush.fillRect(0, 0, 2101, 1401);
	brush.fillStyle = '#f51727';
	brush.fillRect(2048, 0, 1, 1401);
	fs.writeFileSync(file, original.encodeSync('png'));
	const { asset } = add(file, { mode: 'link' });
	const name = 'v1.render.0.5.png';
	generate(store, pid, asset, name);
	const image = new Image();
	image.src = fs.readFileSync(locate(store, pid, asset, name).file);
	const ctx = createCanvas(1024, 1024).getContext('2d');
	ctx.drawImage(image, 0, 0);
	const pixel = (x, y) => [...ctx.getImageData(x, y, 1, 1).data];
	assert.deepEqual(pixel(0, 376), [245, 23, 39, 255]);
	assert.deepEqual(pixel(52, 376), [19, 71, 205, 255]);
	assert.equal(pixel(53, 376)[3], 0);
	assert.equal(pixel(52, 377)[3], 0);
	fs.appendFileSync(file, 'changed');
	assert.throws(() => generate(store, pid, asset, 'v1.render.0.4.png'), /missing or changed/);
});

test('continuous fast fragments preserve stereo AAC and match four-second video boundaries', requiresMedia, async t => {
	const {store, pid, add, dir} = workspace(t);
	const file = path.join(dir, 'av.mp4');
	execFileSync('ffmpeg', ['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=320x180:rate=60',
		'-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','8','-c:v','libx264',
		'-c:a','aac','-ac','2',file], {windowsHide:true});
	const {asset:aid} = add(file);
	const request = {pid,aid,version:1,height:720,fast:true,cancel:new Int32Array(new SharedArrayBuffer(4))};
	for(const start of [0,4]) {
		const bytes = await segment(store,{...request,start});
		const pathOut = path.join(dir,'part'+start+'.mp4');
		fs.writeFileSync(pathOut,bytes);
		const [v,a] = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',pathOut],
			{windowsHide:true})).streams;
		assert.deepEqual([v.codec_name,v.width,v.height,Number(v.duration),Number(v.start_time)],['h264',320,180,4,0]);
		assert.deepEqual([a.codec_name,a.channels,Number(a.sample_rate)],['aac',2,48000]);
		assert.ok(Math.abs(Number(a.duration)-4)<0.025);
	}
	await assert.rejects(segment(store,{...request,height:1080,start:0}),/Invalid segment/);
});

test('playback copies cancel, never upscale, reuse exact segments and preserve the original',requiresMedia,async t=>{
	const {store,pid,sample,add}=workspace(t);
	const file=sample('clip.mp4','testsrc2=size=320x180:duration=5','-c:v','libx264');
	const original=fs.readFileSync(file);
	const {asset:aid}=add(file);
	const cancel=new Int32Array(new SharedArrayBuffer(4));
	const request={pid,aid,version:1,height:720,start:0,cancel};
	const task=segment(store,request);
	Atomics.store(cancel,0,1);
	await assert.rejects(task,/Cancelled|unavailable/);
	assert.equal(inventory(store).cache.reserved,0);
	Atomics.store(cancel,0,0);
	const data=await segment(store,{...request,start:4});
	assert.deepEqual(await segment(store,{...request,start:4}),data);
	const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json','pipe:0'],
		{input:data,windowsHide:true})).streams[0];
	assert.deepEqual([meta.codec_name,meta.width,meta.height],['h264',320,180]);
	saveSettings(store,{playback:'original'});
	await assert.rejects(segment(store,{...request,start:4}),/Original only/);
	clearCache(store);
	assert.deepEqual(fs.readFileSync(file),original);
});
