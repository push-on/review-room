import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { releaseWorkerCache, reserveImport } from '../src/lib/server/cache.js';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import {
	cacheMeter,
	cachePath,
	keyOfCache,
	reserveCache,
	maintainCache,
	readCache
} from '../src/lib/server/cache.js';
import { Store } from '../src/lib/server/core.js';
import { clearCache, saveSettings } from '../src/lib/server/retention.js';
import { settings, GB } from '../src/lib/server/space.js';

function fixture(t) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-drive-'));
	const previous = process.env.REVIEWROOM_CACHE_INDEX;
	process.env.REVIEWROOM_CACHE_INDEX = path.join(dir, 'index');
	const a = new Store(path.join(dir, 'a')),
		b = new Store(path.join(dir, 'b'));
	t.after(() => {
		if (previous) process.env.REVIEWROOM_CACHE_INDEX = previous;
		else delete process.env.REVIEWROOM_CACHE_INDEX;
		fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
	});
	const file = (s, id, kind = 'tile') => cachePath(s.root, keyOfCache(id) + '.' + kind);
	cacheMeter(a.root);
	cacheMeter(b.root);
	return { a, b, dir, file };
}
function write(store, file, n) {
	const w = reserveCache(store.root, file, n);
	try {
		w.write(Buffer.alloc(n, 7));
		w.finish(() => true);
	} catch (e) {
		w.cancel();
		throw e;
	}
}
test('exact decimal drive limit, finalization headroom, no second library allowance', (t) => {
	const { a, b, file } = fixture(t);
	const real = fs.statfsSync;
	t.mock.method(fs, 'statfsSync', (dir) => ({ ...real(dir), bsize: 512, bavail: 50000000 }));
	const initial = cacheMeter(a.root);
	assert.equal(initial.limit, 10000000000);
	const max = initial.remaining - 1024;
	const w = reserveCache(a.root, file(a, 0, 'segment'), max);
	try {
		const m = cacheMeter(b.root);
		assert.equal(m.used + m.reserved, 10 * GB);
		assert.equal(m.remaining, 0);
		assert.throws(() => reserveCache(b.root, file(b, 1, 'peaks'), 1), /Cache full/);
		for (let i = 0; i < 4; i++) {
			w.write(Buffer.alloc(65536));
			const s = cacheMeter(a.root);
			assert.equal(s.used + s.reserved, 10 * GB);
			assert.ok(s.reserved < m.reserved);
		}
		w.finish(() => true);
		assert.equal(cacheMeter(b.root).reserved, 0);
	} finally {
		w.cancel();
	}
});

test('legacy budgets, disk caching off, full disk, quota and variable output fail closed', (t) => {
	const { a, b, file } = fixture(t);
	for (const cacheGB of [0, 99]) {
		saveSettings(a, { cacheGB });
		assert.equal(settings(a.root).cacheGB, 10);
	}
	saveSettings(a, { cacheGB: 0.001 });
	assert.equal(cacheMeter(b.root).limit, 1000000);
	saveSettings(a, { cacheEnabled: false });
	assert.throws(() => reserveCache(a.root, file(a, 1), 1), /Original only/);
	saveSettings(a, { cacheEnabled: true, limitGB: 0.00001 });
	assert.throws(() => reserveCache(a.root, file(a, 1), 100000), /Cache full/);
	saveSettings(a, { limitGB: 0 });
	const w = reserveCache(a.root, file(a, 1), 100);
	w.write(Buffer.alloc(90));
	assert.throws(() => w.write(Buffer.alloc(11)), /Cache full/);
	w.cancel();
	assert.equal(cacheMeter(b.root).reserved, 0);
	assert.deepEqual(fs.readdirSync(path.join(a.root, '.rr-cache')), []);
	const real = fs.statfsSync;
	t.mock.method(fs, 'statfsSync', (dir) => ({ ...real(dir), bavail: 1 }));
	assert.throws(() => reserveCache(a.root, file(a, 2), 1), /Cache full/);
});

test('rename failure, locked entry, cache LRU and library isolation', (t) => {
	const { a, b, file } = fixture(t);
	const out = file(a, 'partial');
	const w = reserveCache(a.root, out, 16);
	w.write(Buffer.alloc(16));
	const rename = t.mock.method(fs, 'renameSync', () => {
		throw Error('locked');
	});
	assert.throws(() => w.finish(() => true), /locked/);
	rename.mock.restore();
	w.cancel();
	write(a, file(a, 1), 100000);
	write(a, file(a, 2), 100000);
	write(b, file(b, 3), 100000);
	fs.utimesSync(file(a, 1), 1, 1);
	fs.utimesSync(file(a, 2), 2, 2);
	const response = readCache(a.root, file(a, 1));
	saveSettings(a, { cacheGB: 0.00033 });
	maintainCache(a.root);
	assert.ok(fs.existsSync(file(a, 1)) && !fs.existsSync(file(a, 2)) && fs.existsSync(file(b, 3)));
	const unlink = fs.unlinkSync;
	const lock = t.mock.method(fs, 'unlinkSync', (f) => {
		if (f === file(a, 1)) throw Error('locked');
		unlink(f);
	});
	assert.equal(clearCache(a), 0);
	lock.mock.restore();
	assert.ok(clearCache(a) > 0);
	assert.equal(response.length, 100000);
	assert.ok(fs.existsSync(file(b, 3)));
});

test('charge hard links once and legacy Trash without touching originals or project records', (t) => {
	const { a, b, dir, file } = fixture(t);
	const pid = a.create('Protected').id;
	a.edit(pid, (p) => {
		p.keep = true;
		p.comments.push({ text: 'Retain' });
	});
	const project = path.join(a.pdir(pid), 'project.json');
	const before = fs.readFileSync(project);
	const original = path.join(dir, 'original.mov');
	fs.writeFileSync(original, Buffer.alloc(64000, 8));
	for (const store of [a, b]) fs.mkdirSync(path.join(store.root, '.rr-cache'));
	fs.linkSync(original, file(a, 1));
	fs.linkSync(original, file(b, 1));
	const first = cacheMeter(a.root);
	assert.ok(first.used >= 64000 && first.used < 90000);
	const trash = path.join(a.root, 'trash', 'old', 'files', 'cut');
	fs.mkdirSync(trash, { recursive: true });
	const legacy = path.join(trash, 'v1.proxy.mp4');
	fs.writeFileSync(legacy, Buffer.alloc(100000));
	saveSettings(a, { cacheGB: 0.0001 });
	assert.ok(cacheMeter(a.root).over > 0);
	assert.throws(() => reserveCache(a.root, file(a, 3), 1), /Cache full/);
	assert.equal(clearCache(a), 0);
	assert.deepEqual(fs.readFileSync(original), Buffer.alloc(64000, 8));
	assert.deepEqual(fs.readFileSync(project), before);
	assert.equal(fs.statSync(legacy).size, 100000);
	const link = path.join(a.root, '.rr-cache', 'foreign');
	fs.symlinkSync(dir, link, process.platform === 'win32' ? 'junction' : 'dir');
	assert.equal(clearCache(a), 0);
	assert.ok(fs.lstatSync(link).isSymbolicLink());
});

test('live encoder blocks a peer, dead owner releases partial, no other library evicted', async (t) => {
	const { a, b, file } = fixture(t);
	const child = spawn(
		process.execPath,
		[
			'--input-type=module',
			'-e',
			"import {reserveCache} from './src/lib/server/cache.js';const w=reserveCache(process.argv[1],process.argv[2],800000);w.write(Buffer.alloc(5000));console.log('ready');process.stdin.once('data',()=>process.exit(0));",
			a.root,
			file(a, 2, 'segment')
		],
		{ windowsHide: true, stdio: ['pipe', 'pipe', 'inherit'] }
	);
	t.after(() => {
		if (child.exitCode === null) child.kill();
	});
	await once(child.stdout, 'data');
	assert.throws(() => reserveCache(b.root, file(b, 3, 'segment'), 20000), /busy/);
	assert.ok(cacheMeter(b.root).reserved > 0);
	assert.equal(clearCache(a), 0);
	const exit = once(child, 'exit');
	child.stdin.end('exit');
	await exit;
	assert.equal(cacheMeter(b.root).reserved, 0);
	assert.equal(maintainCache(b.root), 0);
	assert.ok(maintainCache(a.root) > 0);
	assert.equal(fs.readdirSync(path.join(a.root, '.rr-cache')).length, 0);
});

test('terminated worker releases only its own reservation while the parent stays alive', async (t) => {
	const { a, b, file } = fixture(t);
	const other = reserveCache(a.root, file(a, 11), 8000);
	const script =
		"import {reserveCache} from '" +
		new URL('../src/lib/server/cache.js', import.meta.url).href +
		"';" +
		"import {workerData,parentPort} from 'node:worker_threads';" +
		'const w=reserveCache(...workerData);w.write(Buffer.alloc(1000));parentPort.postMessage(true);setInterval(()=>{},1000)';
	const worker = new Worker(new URL('data:text/javascript,' + encodeURIComponent(script)), {
		workerData: [a.root, file(a, 12, 'segment'), 60000]
	});
	const id = worker.threadId;
	t.after(() => worker.terminate());
	await once(worker, 'message');
	const busy = cacheMeter(b.root);
	await worker.terminate();
	releaseWorkerCache(a.root, id);
	const after = cacheMeter(b.root);
	assert.ok(after.reserved > 0 && after.reserved < busy.reserved);
	other.cancel();
	assert.equal(cacheMeter(a.root).reserved, 0);
});

test('an import can reclaim idle previews under the drive lock before retrying its quota', (t) => {
	const { a, b, file } = fixture(t);
	write(a, file(a, 1), 100000);
	write(b, file(b, 2), 80000);
	saveSettings(a, { limitGB: 0.00015 });
	assert.ok(fs.existsSync(reserveImport(a.root, 'p', 90000)));
	assert.ok(!fs.existsSync(file(a, 1)));
	assert.ok(fs.existsSync(file(b, 2)));
});
