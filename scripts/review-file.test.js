import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from '../src/lib/server/core.js';
import { fingerprint } from '../src/lib/server/files.js';
import { desktopCommand, reviewFile } from '../src/lib/server/review-file.js';

function fixture(t) {
	const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'rr-reveal-')));
	t.after(() => fs.rmSync(root, { recursive: true, force: true }));
	const store = new Store(path.join(root, 'data'));
	const media = path.join(store.pdir('studio'), 'media', 'art');
	const original = path.join(root, 'one & two, 影.wav');
	const pair = path.join(media, 'v2.pair');
	fs.mkdirSync(pair, { recursive: true });
	fs.writeFileSync(original, 'linked');
	fs.writeFileSync(path.join(media, 'v1.link.json'), JSON.stringify({ render: fingerprint(store.root, original) }));
	for (const side of ['render', 'reference']) fs.writeFileSync(path.join(pair, side + '.png'), side);
	fs.writeFileSync(path.join(media, 'v3.mp4'), 'copy');
	store._save({ id: 'studio', assets: [{ id: 'art', versions: [
		{ n: 1, linked: true, file: 'v1.wav', kind: 'audio' },
		{ n: 2, kind: 'pair', file: 'v2.render.png', pair: { reference: 'v2.reference.png' } },
		{ n: 3, file: 'v3.mp4', kind: 'video' }
	] }] });
	const resolve = (request) => reviewFile(store, 'studio', 'art', { action: 'reveal', side: 'render', ...request });
	return { resolve, pair, media, original, store };
}

test('file actions follow the chosen revision and side without exposing a proxy or thumbnail', (t) => {
	const { resolve, pair, media, original } = fixture(t);
	assert.deepEqual(resolve({ version: 1, action: 'copy-path' }), { file: original, action: 'copy-path' });
	assert.equal(resolve({ version: 2 }).file, path.join(pair, 'render.png'));
	assert.equal(resolve({ version: 2, side: 'reference' }).file, path.join(pair, 'reference.png'));
	assert.equal(resolve({ version: 3 }).file, path.join(media, 'v3.mp4'));
	fs.writeFileSync(original, 'replaced');
	assert.throws(() => resolve({ version: 1 }), /missing or changed/);
	fs.unlinkSync(path.join(pair, 'reference.png'));
	assert.throws(() => resolve({ version: 2, side: 'reference' }), /missing/);
});

test('file actions require a real project version and decline paths and unrecognised actions', (t) => {
	const { resolve, original, store } = fixture(t);
	for (const version of [undefined, 0, -1, 1.1, '1', 4, null]) assert.throws(() => resolve({ version }));
	for (const input of [{ path: original }, { action: 'launch' }, { side: 'reference' }, { side: 'both' }])
		assert.throws(() => resolve({ version: 3, ...input }));
	assert.throws(() => reviewFile(store, 'studio', 'gone', { action: 'reveal', version: 3, side: 'render' }));
});

test('desktop actions keep filenames separate from commands and preserve Unicode clipboard text', () => {
	const file = 'C:\\Studio\\one & two, 影.mp4';
	const reveal = desktopCommand(file, 'reveal', 'win32');
	assert.match(reveal.program, /\\explorer\.exe$/i);
	assert.deepEqual(reveal.args, ['/select,', file]);
	const copy = desktopCommand(file, 'copy-path', 'win32');
	assert.equal(copy.input.toString('utf16le'), file);
	assert.deepEqual(copy.args, []);
	assert.deepEqual(desktopCommand('/tmp/a.mp4', 'reveal', 'darwin').args, ['-R', '/tmp/a.mp4']);
	assert.deepEqual(desktopCommand('/tmp/a.mp4', 'reveal', 'linux').args, ['/tmp']);
	assert.throws(() => desktopCommand(file, 'open'));
});
