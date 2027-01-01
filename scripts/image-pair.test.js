import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { moveToTrash, restore, saveSettings, trashVersions } from '../src/lib/server/retention.js';
import { locate } from '../src/lib/server/media.js';
import { Store, ff, probe } from '../src/lib/server/core.js';

test(
	'still pairs keep native pixels, annotations, revisions and undoable removal together',
	{ skip: !ff().ffmpeg || !ff().ffprobe },
	(t) => {
		const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-pair-test-'));
		t.after(() => {
			if (
				path.dirname(temp) === path.resolve(os.tmpdir()) &&
				path.basename(temp).startsWith('rr-pair-test-')
			) {
				fs.rmSync(temp, { recursive: true, force: true });
			}
		});
		const store = new Store(temp);
		saveSettings(store, { mode: 'copy' });
		const project = store.create('Test views').id;
		const render = path.join(temp, 'render.png'),
			reference = path.join(temp, 'reference.png');
		const small = path.join(temp, 'small.png');
		function fixture(file, color, size) {
			execFileSync('ffmpeg', [
				'-v',
				'error',
				'-f',
				'lavfi',
				'-i',
				`color=${color}:s=${size},format=rgba`,
				'-frames:v',
				'1',
				file
			]);
		}
		fixture(render, 'blue@0.75', '2025x1027');
		fixture(reference, 'red', '2025x1027');
		fixture(small, 'green', '255x255');
		const areas = [{ label: 'Detail', x: 40, y: 70, width: 900, height: 540 }];
		assert.throws(() => store.addPair(project, render, small), /equal pixel/);
		assert.throws(
			() => store.addPair(project, render, reference, { areas: [{ ...areas[0], x: -9 }] }),
			/rectangle/
		);
		assert.equal(store.require(project).assets.length, 0);
		const a = store.addPair(project, render, reference, { title: 'Front', areas });
		assert.deepEqual(a, { asset: 'front', v: 1 });
		const v = store.require(project).assets[0].versions[0];
		assert.equal(v.w, 2025);
		assert.equal(v.h, 1027);
		assert.deepEqual(v.pair.areas, areas);
		const dir = path.join(store.pdir(project), 'media', a.asset, 'v1.pair');
		assert.deepEqual(fs.readFileSync(path.join(dir, 'reference.png')), fs.readFileSync(reference));
		assert.deepEqual(fs.readFileSync(path.join(dir, 'render.png')), fs.readFileSync(render));
		assert.equal(probe(locate(store,project,a.asset,'v1.render.0.3.png').file).w, 1024);
		assert.equal(v.poster, 'v1.poster.png');
		const poster = locate(store, project, a.asset, v.poster).file;
		assert.equal(probe(poster).h, 360);
		const pixel = execFileSync(ff().ffmpeg, ['-loglevel','error','-i',poster,'-vf','crop=1:1:0:0','-pix_fmt','rgba','-f','rawvideo','-']);
		assert.equal(pixel[3], 0);
		const c = store.addComment(project, {
			asset: a.asset,
			v: 1,
			t: 0,
			text: 'Compare the edge',
			pins: [{ x: 0.43, y: 0.55, note: 'Look here' }],
			draw: [
				{
					tool: 'rect',
					pts: [
						[0.34, 0.4],
						[0.5, 0.62]
					],
					c: '#ff3b30',
					w: 2
				}
			]
		});
		const frame = path.join(temp, 'detail.jpg');
		store.frame(c.id, frame);
		assert.equal(probe(frame).w, 1800);
		const revision = store.addPair(project, reference, render, { asset: a.asset });
		assert.equal(revision.v, 2);
		assert.equal(store.findComment(c.id).c.v, 1);
		store.setStatus(project, a.asset, 'approved', 2);
		assert.equal(store.require(project).assets[0].versions[1].status, 'approved');
		assert.throws(() => store.trash(project, a.asset, 2), /whole projects/);
		store.setStatus(project,a.asset,'rejected',1);
		const {removed}=trashVersions(store,{project,rev:store.require(project).rev,items:[{asset:a.asset,version:1}]});
		assert.equal(fs.existsSync(dir),false);
		assert.equal(fs.existsSync(path.join(dir,'..','v2.pair')),true);
		restore(store,removed[0].trash_id);
		assert.deepEqual(store.findComment(c.id).c,c);
		assert.deepEqual(fs.readFileSync(path.join(dir,'reference.png')),fs.readFileSync(reference));
		assert.deepEqual(fs.readFileSync(path.join(dir,'render.png')),fs.readFileSync(render));
		const id = moveToTrash(store, { pid: project });
		assert.equal(fs.existsSync(dir), false);
		restore(store, id);
		assert.equal(store.require(project).assets[0].versions.length, 2);
		assert.equal(store.require(project).comments.length, 1);
		assert.equal(fs.existsSync(dir), true);
		assert.equal(fs.existsSync(path.join(dir, '..', 'v2.pair')), true);
		assert.equal(store.summary(store.require(project)).pairs, 1);
	}
);
