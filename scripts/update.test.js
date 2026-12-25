import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import { EventEmitter, once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import { Worker } from 'node:worker_threads';
import { gzipSync } from 'node:zlib';
import {
	authenticate,
	cached,
	current,
	enabled,
	fetchBundle,
	installation,
	latest,
	manifestName,
	newer,
	prune,
	readState,
	sha,
	signatureInput,
	stage,
	validateNames,
	writeState
} from '../bin/update.mjs';
import { prepareUpdate, supervise, watchServer } from '../bin/supervisor.mjs';
import { signBundle } from './package-update.mjs';
import { Store, VERSION } from '../src/lib/server/core.js';

const { privateKey, publicKey: key } = generateKeyPairSync('ed25519');
const make = (t) => {
	const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-auto-'));
	t.after(() => fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5 }));
	const host = { ...installation(path.resolve('.'), temp), version: '1.0.0' };
	const app = path.join(temp, 'app');
	const write = (name, contents) => {
		const file = path.join(app, name);
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, contents);
	};
	function bundle(version = '1.0.1') {
		write(
			'package.json',
			JSON.stringify({ name: 'review-room', type: 'module', version, dependencies: host.dependencies })
		);
		write('bin/cli.js', 'throw Error("Simulated startup failure");');
		write('build/index.js', 'export {};');
		return signBundle(app, version, privateKey);
	}
	return { temp, host, app, write, bundle };
};

test('only stable upgrades in the installed copy or main checkout may be applied', (t) => {
	const { temp } = make(t);
	for (const bad of [
		'v1.0.2',
		'1.0.1-rc.2',
		'1.0.3+build',
		'1.02.0',
		'0.99.9',
		'1.0.0',
		'1.0',
		'../',
		{},
		undefined
	])
		assert.equal(newer(bad, '1.0.0'), false);
	assert.ok(newer('1.10.0', '1.9.9'));
	assert.ok(newer('2.0.0', '1.99.99'));
	assert.ok(enabled(temp, ['serve'], {}));
	assert.ok(!enabled(temp, ['serve', '--no-update'], {}));
	for (const env of [{ CI: 'true' }, { NODE_TEST_CONTEXT: 'child-v8' }, { REVIEWROOM_NO_UPDATE: '1' }])
		assert.ok(!enabled(temp, ['serve'], env));
	const git = path.join(temp, '.git');
	fs.writeFileSync(git, 'gitdir: unlinked');
	assert.ok(!enabled(temp, ['serve'], {}));
	fs.unlinkSync(git);
	fs.mkdirSync(git);
	for (const branch of ['codex/review-room-dev', 'codex/review-room-experimental', 'release', 'main']) {
		fs.writeFileSync(path.join(git, 'HEAD'), 'ref: refs/heads/' + branch + '\n');
		assert.equal(enabled(temp, ['serve'], {}), branch === 'main');
	}
});

test('signed metadata binds the complete archive, version, byte count and expanded tree', (t) => {
	const { bundle, host } = make(t);
	const { meta, bytes } = bundle();
	assert.equal(authenticate(meta, key), meta);
	assert.throws(() => authenticate(meta)); // A test key must never be trusted by the production feed.
	for (const change of [
		{ format: 2 },
		{ version: '2.0.0' },
		{ bytes: 0 },
		{ bytes: meta.bytes + 1 },
		{ digest: sha('other') },
		{ tree: sha('other') },
		{ signature: '' }
	]) {
		assert.throws(() => authenticate({ ...meta, ...change }, key));
	}
	const corrupt = Buffer.from(bytes);
	corrupt[5] ^= 1;
	assert.throws(() => stage(host, meta, corrupt, key));
	assert.throws(() => stage(host, meta, bytes.subarray(1), key));
	assert.throws(() => stage({ ...host, version: meta.version }, meta, bytes, key));
	assert.equal(fs.existsSync(host.cache), false);
});

test('rejected file paths, collisions and unsupported dependencies never reach the installation', (t) => {
	const { host, temp, bundle } = make(t);
	const valid = ['package.json', 'bin/cli.js', 'build/index.js'];
	for (const name of [
		'data/clip.mp4',
		'build/../escape',
		'build//bad',
		'build/./escape',
		'/build/unsafe',
		'bin\\file.js',
		'build/C:/test',
		'build/name:ads',
		'build/con.js',
		'src/lib/.git/HEAD',
		'bin/node_modules/test',
		'build/INDEX.js',
		'build/xyz.',
		'build/trailing ',
		'bin/\0',
		'bin/bad\nname'
	])
		assert.throws(() => validateNames([...valid, name]), name);
	const raw = Buffer.from(JSON.stringify([...valid, 'build/../../../../escape'].map((name) => [name, 'eA=='])));
	const bytes = gzipSync(raw);
	const meta = { format: 1, version: '1.0.2', bytes: bytes.length, digest: sha(bytes), tree: sha(raw) };
	meta.signature = sign(null, signatureInput(meta), privateKey).toString('base64');
	assert.throws(() => stage(host, meta, bytes, key));
	assert.equal(fs.existsSync(path.join(temp, 'escape')), false);
	const good = bundle();
	assert.throws(() => stage({ ...host, dependencies: {} }, good.meta, good.bytes, key));
	assert.deepEqual(fs.readdirSync(host.cache), []);
});

test('update checks are bounded, offline-safe and follow only GitHub HTTPS downloads', async (t) => {
	const { bundle, host } = make(t);
	const { meta, bytes } = bundle();
	const manifest = JSON.stringify(meta);
	const visited = [];
	const request = async (url) => {
		visited.push(url.href);
		return url.href.endsWith(manifestName) ? new Response(manifest) : new Response(bytes);
	};
	assert.deepEqual(await latest(request, key), meta);
	assert.deepEqual(await fetchBundle(meta, request, key), bytes);
	assert.deepEqual(visited, [
		'https://github.com/push-on/review-room/releases/latest/download/review-room-update.json',
		'https://github.com/push-on/review-room/releases/download/v1.0.1/review-room-1.0.1.rr.gz'
	]);
	for (const url of [
		'http://github.com/test',
		'https://github.com.example.org/bad',
		'https://127.0.0.1/private',
		'https://github.com:8080/file',
		'https://repo@github.com/bad'
	]) {
		let calls = 0;
		await assert.rejects(
			latest(async () => {
				calls++;
				return Response.redirect(url);
			}, key)
		);
		assert.equal(calls, 1);
	}
	let redirected = 0;
	assert.deepEqual(
		await latest(
			async () =>
				++redirected === 1
					? Response.redirect('https://release-assets.githubusercontent.com/asset')
					: new Response(manifest),
			key
		),
		meta
	);
	for (const fail of [
		() => {
			throw Error('offline');
		},
		() => new Response('unavailable', { status: 503 }),
		() => new Response(' '.repeat(4097)),
		() => new Response(manifest, { headers: { 'content-length': '99999999' } }),
		() => Response.redirect('https://github.com/loop'),
		() => new Response('{}')
	])
		await assert.rejects(prepareUpdate(host, host, { request: fail, key }));
	assert.equal(await prepareUpdate(host, { version: meta.version }, { request, key }), null);
	assert.equal(fs.existsSync(host.cache), false);
	await assert.rejects(prepareUpdate(host, host, { request, key }), /Simulated startup failure|exited/);
	assert.deepEqual(readState(host), {});
	assert.equal(current(host, {}, key).app, host.install);
});

test('cached versions retire older signed slots and refuse a damaged active version', (t) => {
	const { host, bundle } = make(t);
	const slots = [];
	for (const version of ['1.0.1', '1.0.2', '1.0.3']) {
		const { meta, bytes } = bundle(version);
		slots.push(stage(host, meta, bytes, key));
		assert.deepEqual(cached(host, version, key), slots.at(-1));
	}
	const state = { active: '1.0.3' };
	writeState(host, { ...state, previous: '1.0.2', blocked: '1.0.4', pending: '../projects', other: '1.0.4' });
	assert.deepEqual(readState(host), state);
	assert.deepEqual(current(host, readState(host), key), slots[2]);
	const upgraded = { ...host, version: state.active };
	assert.deepEqual(current(upgraded, readState(upgraded), key), slots[2]);
	const unrelated = path.join(host.cache, 'v1.0.0');
	fs.mkdirSync(unrelated);
	fs.writeFileSync(path.join(unrelated, 'example'), 'keep');
	prune(host, state, key);
	assert.ok(fs.existsSync(unrelated));
	assert.ok(!fs.existsSync(slots[0].app));
	fs.appendFileSync(path.join(slots[2].app, 'bin/cli.js'), '\n// damaged');
	assert.ok(!fs.existsSync(slots[1].app));
	assert.throws(() => current(host, state, key), /damaged/);
	fs.writeFileSync(path.join(host.cache, 'state.json'), '{');
	assert.deepEqual(readState(host), {});
});

test('startup refuses a failing staged release and never downloads a downgrade', async (t) => {
	const { host, bundle } = make(t);
	const { meta, bytes } = bundle();
	stage(host, meta, bytes, key);
	writeState(host, { pending: meta.version });
	await assert.rejects(supervise(host, ['serve'], { key }), /Simulated startup failure|exited/);
	assert.deepEqual(readState(host), { pending: meta.version });
	writeState(host, { active: '1.0.2' });
	await assert.rejects(supervise(host, ['serve'], {
		key, request: async () => new Response(JSON.stringify(meta))
	}), /older than/);
	assert.deepEqual(readState(host), { active: '1.0.2' });
});

test('an update waits for reviews, in-flight responses and media work', async () => {
	const server = new EventEmitter(),
		port = new EventEmitter(),
		res = new EventEmitter();
	let closed = false;
	server.close = (done) => {
		closed = true;
		done();
	};
	port.postMessage = (msg) => assert.equal(msg.type, 'idle');
	try {
		watchServer(server, port, 15);
		server.emit('request', {}, res);
		port.emit('message', { type: 'pending' });
		await wait(70);
		assert.equal(closed, false);
		globalThis.__rrActive = new Map([['review', 1]]);
		res.emit('close');
		await wait(70);
		assert.equal(closed, false);
		globalThis.__rrJobsBusy = () => true;
		globalThis.__rrActive.clear();
		await wait(70);
		assert.equal(closed, false);
		globalThis.__rrJobsBusy = () => false;
		await wait(80);
		assert.equal(closed, true);
	} finally {
		delete globalThis.__rrActive;
		delete globalThis.__rrJobsBusy;
		delete globalThis.__rrUpdate;
	}
});

test(
	'a real server stages over an open review and activates silently once idle',
	{
		skip: !fs.existsSync('build/review-room.version'),
		timeout: 45000
	},
	async (t) => {
		const { temp, app, write, host, bundle } = make(t);
		host.version = VERSION;
		const data = path.join(temp, 'library');
		const project = new Store(data).create('Keep this review');
		const broken = bundle('998.0.0');
		stage(host, broken.meta, broken.bytes, key);
		writeState(host, { blocked: '999.0.0' });

		// Both sides use the production adapter, worker and routes. Change just the
		// version in an isolated copy so the test never switches a real installation.
		const next = '999.0.0';
		const manifest = JSON.parse(fs.readFileSync('package.json', 'utf8'));
		write('package.json', JSON.stringify({ ...manifest, version: next }));
		for (const name of ['bin', 'build', 'src/lib/server', 'src/lib/marks.js', 'src/lib/history.js', 'src/lib/local-paths.js'])
			fs.cpSync(name, path.join(app, name), { recursive: true, filter: (file) => !file.endsWith('.map') });
		for (const name of [
			'src/lib/server/core.js',
			'build/review-room.version',
			...fs
				.readdirSync(path.join(app, 'build/server'), {
					recursive: true
				})
				.filter((file) => file.endsWith('.js'))
				.map((file) => path.join('build/server', file))
		]) {
			const contents = fs.readFileSync(path.join(app, name), 'utf8');
			if (contents.includes(VERSION)) write(name, contents.replaceAll(VERSION, next));
		}
		const { meta, bytes } = signBundle(app, next, privateKey);
		const socket = net.createServer().listen(0, '127.0.0.1');
		await once(socket, 'listening');
		const port = String(socket.address().port);
		await new Promise((resolve) => socket.close(resolve));
		const base = 'http://127.0.0.1:' + port;
		let log = '';
		const supervisor = new Worker(new URL('./fixtures/update-host.mjs', import.meta.url), {
			workerData: { host, port, data, key, meta, bytes },
			stdout: true,
			stderr: true
		});
		supervisor.on('error', (err) => {
			log += err.stack;
		});
		supervisor.stdout.on('data', (chunk) => {
			log += chunk;
		});
		supervisor.stderr.on('data', (chunk) => {
			log += chunk;
		});
		const until = async (condition) => {
			for (let i = 0; i < 180; i++) {
				if (await condition()) return;
				await wait(50);
			}
			assert.fail('Updater timed out. ' + log);
		};
		const info = async () => (await fetch(base + '/api/info', { signal: AbortSignal.timeout(3000) })).json();
		let connection;
		try {
			await until(async () => (await info().catch(() => ({}))).version === VERSION);
			assert.deepEqual(readState(host), { active: VERSION });
			const request = http.get(base + '/api/events?project=' + project.id + '&asset=example');
			[connection] = await once(request, 'response');
			assert.equal(connection.statusCode, 200);
			connection.resume();
			supervisor.postMessage('start download');
			await until(() => readState(host).pending === next);
			await wait(500);
			assert.equal(connection.destroyed, false);
			assert.equal((await info()).version, VERSION);
			assert.match((await info()).updates, /ready/);
			connection.destroy();
			await until(() => readState(host).active === next);
			assert.equal((await info()).version, next);
			assert.deepEqual(readState(host), { active: next });
			assert.equal(cached(host, broken.meta.version, key), null);
			const storage = await (await fetch(base + '/api/storage')).json();
			assert.equal(storage.root, data);
			assert.equal(new Store(data).findProject(project.id).title, 'Keep this review');
			assert.equal(current(host, readState(host), key).version, next);
			assert.match(await (await fetch(base + '/whats-new')).text(), /\/help\/find-file.webm/);
		} finally {
			connection?.destroy();
			await supervisor.terminate();
		}
	}
);
