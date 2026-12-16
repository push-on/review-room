// Production loopback timings. A fresh temporary library keeps measurements
// independent of the owner's files and of any existing cleanup policy.
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { Store } from '../src/lib/server/core.js';
import { ff } from '../src/lib/server/media.js';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!fs.existsSync(path.join(app, 'build/index.js'))) throw Error('Build the production app first.');
if (!ff().ffmpeg || !ff().ffprobe) throw Error('FFmpeg and FFprobe are needed for this benchmark.');

function summarize(samples) {
	const times = [...samples].sort((a, b) => a - b);
	const percentile = (q) => Math.round(times[Math.ceil(times.length * q) - 1] * 10) / 10;
	return { samples: times.length, medianMs: percentile(0.5), p95Ms: percentile(0.95), worstMs: percentile(1) };
}

async function port() {
	const server = net.createServer();
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const { port } = server.address();
	await new Promise((resolve) => server.close(resolve));
	return String(port);
}

const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-bench-'));
const library = path.join(fixture, 'data');
let server;
try {
	const make = (name, src, ...args) => {
		const target = path.join(fixture, name);
		execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', src, ...args, target], { windowsHide: true });
		return target;
	};
	const clip = make('sample.mp4', 'testsrc2=size=640x360:duration=2', '-c:v', 'libx264');
	const still = make('still.png', 'testsrc2=size=3840x2160', '-frames:v', '1');
	const upload = fs.readFileSync(still);
	const store = new Store(library);
	const pid = store.create('Benchmark').id;
	const aids = Array.from(
		{ length: 20 },
		(_, i) => store.addMedia(pid, clip, 'sample.mp4', { title: 'Cut ' + (i + 1), mode: 'link' }).asset
	);
	for (const asset of aids)
		for (let i = 0; i < 5; i++) store.addComment(pid, { asset, t: i / 5, text: 'Sample ' + i });
	const socket = await port(),
		base = 'http://127.0.0.1:' + socket;
	server = spawn(
		process.execPath,
		[path.join(app, 'bin/reviewroom.js'), 'serve', '--port', socket, '--data', library],
		{ cwd: fixture, windowsHide: true, stdio: ['ignore', 'ignore', 'inherit'] }
	);
	let online = false;
	for (let i = 0; i < 100 && server.exitCode === null; i++) {
		try {
			if ((await fetch(base + '/api/info')).ok) {
				online = true;
				break;
			}
		} catch {}
		await wait(100);
	}
	if (!online) throw Error('Benchmark server did not start.');
	const project = '/api/projects/' + pid;
	async function measure(url, options = {}) {
		const start = performance.now();
		const response = await fetch(base + url, { signal: AbortSignal.timeout(60000), ...options });
		const bytes = await response.arrayBuffer();
		if (!response.ok) throw Error(url + ' returned ' + response.status);
		return { ms: performance.now() - start, bytes: bytes.byteLength };
	}
	const timings = {};
	const timed = async (name, url, options) => {
		const { ms } = await measure(url, options);
		(timings[name] ??= []).push(ms);
	};
	const whole = await measure(project);
	const compact = await measure(project + '?asset=' + aids[0]);
	await measure('/p/' + pid);
	await measure('/p/' + pid + '/a/' + aids[0]);
	for (const asset of aids) {
		await timed('sidebarMeter', '/api/storage?meter=1');
		await timed('projectHtml', '/p/' + pid);
		await timed('reviewHtml', '/p/' + pid + '/a/' + asset);
		await timed('assetData', project + '?asset=' + asset);
		await timed('firstVideoRange', '/media/' + pid + '/' + asset + '/v1.mp4', {
			headers: { range: 'bytes=0-65535' }
		});
	}

	// Compare normal navigation with opening a linked, version-pinned comparison.
	for (const [index, asset] of aids.entries()) {
		const source = aids[(index + 1) % aids.length];
		await timed('attachReference', project + '/assets/' + asset + '/references', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ reference_asset: source, reference_version: 1 })
		});
		await timed('comparisonHtml', '/p/' + pid + '/a/' + asset + '?v=1');
	}

	const uploads = [];
	let indexing = false;
	for (let i = 0; i < 40; i++) {
		if (!indexing) {
			indexing = true;
			uploads.push(
				timed('imageImport', project + '/upload?mode=copy&name=review.png', {
					method: 'POST',
					headers: { 'content-type': 'image/png' },
					body: upload
				}).finally(() => {
					indexing = false;
				})
			);
		}
		await wait(10);
		await timed('noteUnderImport', project + '/comments', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ asset: aids[i % aids.length], t: (i % 20) / 10, text: 'Timing sample ' + i })
		});
	}
	await Promise.all(uploads);
	console.log(
		JSON.stringify(
			{
				environment: { platform: process.platform, node: process.version, assets: 20, notesAtStart: 100 },
				wholeProjectBytes: whole.bytes,
				activeReviewBytes: compact.bytes,
				...Object.fromEntries(Object.entries(timings).map(([k, v]) => [k, summarize(v)]))
			},
			null,
			2
		)
	);
} finally {
	if (server?.pid && server.exitCode === null) {
		const exited = once(server, 'exit');
		server.kill();
		await exited;
	}
	fs.rmSync(fixture, { recursive: true, force: true, maxRetries: 5 });
}
