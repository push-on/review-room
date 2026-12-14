// Run after npm run build. Exercises the production adapter from a different cwd.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
import os from 'node:os';
import { ff } from '../src/lib/server/media.js';

test('MCP announces and exposes the preview tools for all review media', (t) => {
	const data = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-tools-'));
	t.after(() => fs.rmSync(data, { recursive: true, force: true }));
	const input =
		['initialize', 'tools/list']
			.map((method, id) => JSON.stringify({ jsonrpc: '2.0', id, method, params: {} }))
			.join('\n') + '\n';
	const out = execFileSync(process.execPath, ['bin/reviewroom.js', 'mcp', '--data', data], {
		encoding: 'utf8',
		windowsHide: true,
		input
	});
	const [init, list] = out
		.trim()
		.split('\n')
		.map((line) => JSON.parse(line).result);
	for (const name of ['add_video', 'add_image', 'add_image_pair', 'add_audio']) {
		assert.ok(
			list.tools.some((tool) => tool.name === name),
			name
		);
		assert.ok(init.instructions.includes(name), name);
	}
});

test(
	'CLI, MCP, worker queue, partial events, ranges, limits, preview and restore share one library',
	{ skip: !ff().ffmpeg || !fs.existsSync('build/index.js'), timeout: 90000 },
	async (t) => {
		const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-http-'));
		const data = path.join(fixture, 'data');
		const bin = path.resolve('bin/reviewroom.js');
		const cli = (...args) =>
			execFileSync(process.execPath, [bin, ...args, '--data', data], {
				encoding: 'utf8',
				windowsHide: true,
				cwd: fixture
			});
		const file = path.join(fixture, 'tone.wav');
		const clip = path.join(fixture, 'clip.mp4');
		const poster = path.join(fixture, 'poster.png');
		const make = (target, ...args) =>
			execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', ...args, target], { windowsHide: true });
		make(file, 'sine=frequency=500:duration=3');
		make(clip, 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
		make(poster, 'color=white:size=320x280', '-frames:v', '1');
		assert.equal(
			JSON.parse(cli('add', file, '--project', 'Studio', '--dry-run')).bytes,
			fs.statSync(file).size
		);
		assert.match(cli('add', file, '--link', '--project', 'Studio'), /studio\/tone v1/);
		const mcp = (messages) => {
			const input =
				messages
					.map(([name, args], i) =>
						JSON.stringify({
							jsonrpc: '2.0',
							id: i + 1,
							method: 'tools/call',
							params: { name, arguments: args }
						})
					)
					.join('\n') + '\n';
			const output = execFileSync(process.execPath, [bin, 'mcp', '--data', data], {
				input,
				encoding: 'utf8',
				windowsHide: true,
				cwd: fixture
			});
			return output
				.trim()
				.split('\n')
				.map((line) => JSON.parse(line).result);
		};
		const [image, video, audio, note, list] = mcp([
			['add_image', { file: poster, project: 'Studio' }],
			['add_video', { file: clip, project: 'Studio' }],
			['add_audio', { file, project: 'Studio', asset: 'tone', summary: 'Second pass' }],
			['add_comment', { asset: 'tone', project: 'Studio', t: 0.5, end: 1.1, text: 'test' }],
			['list_comments', { structured: true }]
		]);
		for (const r of [image, video, audio, note, list]) assert.ok(!r.isError, r.content[0].text);
		assert.equal(JSON.parse(list.content[0].text)[0].end, 1.1);

		const find = net.createServer();
		find.listen(0, '127.0.0.1');
		await once(find, 'listening');
		const port = find.address().port;
		await new Promise((resolve) => find.close(resolve));
		const base = 'http://127.0.0.1:' + port;
		const app = spawn(process.execPath, [bin, 'serve', '--port', String(port), '--data', data], {
			windowsHide: true,
			cwd: fixture
		});
		let log = '';
		app.stdout.on('data', (d) => (log += d));
		app.stderr.on('data', (d) => (log += d));
		t.after(async () => {
			if (app.exitCode === null) {
				const done = once(app, 'exit');
				app.kill();
				await done;
			}
			fs.rmSync(fixture, { force: true, recursive: true, maxRetries: 5 });
		});
		let online = false;
		for (let i = 0; i < 60 && app.exitCode === null; i++) {
			try {
				const info = await fetch(base + '/api/info');
				online = info.ok;
				if (online) break;
			} catch {}
			await wait(100);
		}
		assert.ok(online, log);
		const get = (route, init = {}) => fetch(base + route, init);
		const post = (route, payload) =>
			get(route, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(payload)
			});
		const parse = async (response) => {
			const text = await response.text();
			assert.ok(response.ok, [response.status, text, log].join('\n'));
			return JSON.parse(text);
		};
		const pathTo = '/api/projects/studio';
		const project = await parse(await get(pathTo + '?asset=tone'));
		assert.equal(project.comments.length, 1);
		assert.equal(project.assets.length, 3);
		assert.ok(!JSON.stringify(project).includes('rr-http-'));
		const wav = await get('/media/studio/tone/v1.wav', { headers: { range: 'bytes=0-3' } });
		assert.equal(wav.status, 206);
		assert.equal(await wav.text(), 'RIFF');
		assert.equal(
			(await get('/media/studio/tone/v1.wav', { headers: { range: 'bytes=99999999-' } })).status,
			416
		);
		const peaks = await parse(await get('/media/studio/tone/v1.peaks.json'));
		assert.ok(peaks.bands[0].length > 100);
		const proxy = await get('/media/studio/clip/v1.proxy.mp4', { headers: { range: 'bytes=0-20' } });
		assert.equal(proxy.status, 206, proxy.ok ? '' : await proxy.text());
		assert.equal((await proxy.arrayBuffer()).byteLength, 21);

		const controller = new AbortController();
		const events = await get('/api/events?project=studio&asset=tone', { signal: controller.signal });
		const reader = events.body.getReader(),
			decoder = new TextDecoder();
		const first = decoder.decode((await reader.read()).value);
		assert.match(first, /hello/);
		const next = await parse(await post(pathTo + '/comments', { asset: 'tone', text: 'listen', t: 1, end: 2 }));
		const update = decoder.decode((await reader.read()).value);
		assert.match(update, /event: patch/);
		assert.ok(update.includes(next.id));
		assert.ok(!update.includes('poster.png'));
		controller.abort();

		const store = (d) => post('/api/storage', d);
		const save = (options) => store({ action: 'save', options });
		assert.equal((await save({ cleanup: true })).status, 409);
		const preview = await parse(await store({ action: 'preview', options: { cleanup: true } }));
		assert.equal(preview.report.policy.cleanup, true);
		assert.equal(
			(await parse(await store({ action: 'save', options: { cleanup: true }, token: preview.token })))
				.cleanup,
			true
		);
		await parse(await save({ cleanup: false, limitGB: 0.00001 }));
		const upload = () =>
			get(pathTo + '/upload?name=alternate.wav', {
				method: 'POST',
				body: fs.readFileSync(file),
				headers: { 'content-type': 'audio/wav' }
			});
		assert.equal((await upload()).status, 507);
		await parse(await save({ limitGB: 0, mode: 'link' }));
		const incoming = await parse(await upload());
		assert.equal(incoming.asset, 'alternate');
		const report = await parse(await get('/api/storage'));
		assert.equal(report.rows.find((r) => r.aid === 'alternate').linked, false);
		assert.equal(report.bytes.temporary, 0);
		const target = { pid: 'studio', aid: 'tone', v: 2 };
		assert.equal((await parse(await store({ action: 'trash', items: [target] }))).done, 1);
		const { trash } = await parse(await get('/api/storage'));
		assert.equal(trash.length, 1);
		assert.equal((await store({ action: 'purge', items: [trash[0].id] })).status, 400);
		assert.equal((await parse(await store({ action: 'restore', items: [trash[0].id] }))).done, 1);
		assert.ok((await parse(await get(pathTo))).comments.find((c) => c.id === next.id));
		// Racing browser uploads share a single library-wide allowance, including staging.
		const totals = await parse(await get('/api/storage'));
		const bytes = fs.statSync(file).size;
		const cap = totals.used + Math.floor(bytes * 1.5);
		await parse(await save({ limitGB: cap / 1e9 }));
		const race = await Promise.all([upload(), upload()]);
		assert.deepEqual(race.map((r) => r.status).sort(), [201, 507]);
		const final = await parse(await get('/api/storage'));
		assert.ok(final.used <= cap);
		assert.equal(final.bytes.temporary, 0);
		assert.equal(final.reserved, 0);
		await parse(await save({ limitGB: 0 }));
		const r = await get('/p/studio/a/poster');
		assert.ok(r.ok, log);
		assert.equal((await get('/api/storage?meter=1')).status, 200);
	}
);
