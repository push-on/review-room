// Only the server checks GitHub. CLI and MCP processes read the last working version locally.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker, workerData } from 'node:worker_threads';
import { cached, current, fetchBundle, installation, latest, newer, prune, readState, stage, writeState } from './update.mjs';

const fourHours = 4 * 60 * 60 * 1000;
const normal = 'Automatic updates on';

export function watchServer(server, port, idleMs = workerData?.idleMs ?? 60000) {
	// Each tab holds a live event stream. Also count uploads, responses, overflow
	// review leases and jobs still running after a client disconnects.
	let responses = 0,
		last = Date.now(),
		timer;
	globalThis.__rrUpdate = normal;
	server.prependListener('request', (_, res) => {
		responses++;
		res.once('close', () => {
			responses--;
			last = Date.now();
		});
	});
	function trySwitch() {
		if (responses || globalThis.__rrActive?.size || globalThis.__rrJobsBusy?.()) {
			last = Date.now();
			return;
		}
		if (Date.now() - last < idleMs) return;
		clearInterval(timer);
		server.close(() => port.postMessage({ type: 'idle' }));
	}
	port.on('message', (message) => {
		if (message.type === 'status') {
			globalThis.__rrUpdate = message.text;
			// Older installed supervisors save a previous slot immediately before the first status.
			if (!workerData?.singleRelease && process.env.REVIEWROOM_INSTALL && message.text === normal) {
				const host = installation(process.env.REVIEWROOM_INSTALL);
				const state = readState(host);
				if (state.active && !state.pending && cached(host, state.active)?.app === process.env.REVIEWROOM_APP)
					remember(host, { version: state.active });
			}
		}
		if (message.type === 'pending' && !timer) {
			timer = setInterval(trySwitch, Math.min(5000, idleMs)).unref();
			trySwitch();
		}
	});
}

function start(host, selected, args, { probe = false, idleMs } = {}) {
	const env = { ...process.env, REVIEWROOM_INSTALL: host.install, REVIEWROOM_APP: selected.app };
	if (probe) {
		for (const name of ['SOCKET_PATH', 'LISTEN_PID', 'LISTEN_FDS', 'ORIGIN', 'PORT', 'HOST']) delete env[name];
	}
	const worker = new Worker(path.join(selected.app, 'bin', 'cli.js'), {
		argv: args,
		env,
		workerData: { reviewRoom: true, idleMs, singleRelease: true },
		stdout: probe,
		stderr: probe,
		execArgv: []
	});
	if (probe) {
		worker.stdout.resume();
		worker.stderr.resume();
	}
	const ready = new Promise((resolve, reject) => {
		const timeout = setTimeout(() => reject(Error('Review Room startup timed out')), 90000).unref();
		function cleanup() {
			clearTimeout(timeout);
		}
		worker.once('error', (err) => {
			cleanup();
			reject(err);
		});
		worker.once('exit', () => {
			cleanup();
			reject(Error('Review Room exited before startup'));
		});
		worker.once('message', (msg) => {
			cleanup();
			if (msg.type === 'ready' && msg.version === selected.version) resolve(msg.port);
			else reject(Error('Unexpected Review Room version'));
		});
	});
	return { worker, ready };
}

// Boot a real server on an OS-assigned loopback port with a disposable library.
// This happens before marking a download ready and before touching the running server.
export async function probeRelease(host, selected) {
	const data = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-update-probe-'));
	let probe;
	try {
		probe = start(host, selected, ['serve', '--port', '0', '--data', data], { probe: true });
		const port = await probe.ready;
		const get = async (route) => {
			const res = await fetch('http://127.0.0.1:' + port + route, {
				signal: AbortSignal.timeout(15000),
				redirect: 'error'
			});
			if (!res.ok) throw Error('Update health check failed');
			return res;
		};
		const info = await (await get('/api/info')).json();
		if (info.app !== 'review-room' || info.version !== selected.version || info.share || info.role !== 'owner')
			throw Error('Update identity check failed');
		const storage = await (await get('/api/storage')).json();
		if (storage.root !== data || !(await (await get('/')).text()).includes('Review Room'))
			throw Error('Update library check failed');
	} finally {
		await probe?.worker.terminate();
		fs.rmSync(data, { recursive: true, force: true, maxRetries: 4 });
	}
}

export async function prepareUpdate(host, running, { request, key, notify = () => {} } = {}) {
	const state = readState(host);
	const meta = await latest(request, key);
	if (
		!newer(meta.version, running.version) ||
		!newer(meta.version, host.version) ||
		newer(state.active, meta.version) ||
		newer(state.pending, meta.version)
	)
		return null;
	notify('Downloading v' + meta.version);
	const selected =
		cached(host, meta.version, key) || stage(host, meta, await fetchBundle(meta, request, key), key);
	await probeRelease(host, selected);
	writeState(host, { ...state, pending: selected.version });
	return selected;
}

export function remember(host, selected, key) {
	const state = { active: selected.version };
	try {
		writeState(host, state);
		prune(host, state, key);
	} catch {
		console.error('Could not finish Review Room update cleanup. Will retry on startup.');
	}
}

async function selectRelease(host, version, options) {
	const verified = cached(host, version, options.key);
	if (verified) return verified;
	// Repair from the signed feed without ever selecting an older app.
	const meta = await latest(options.request, options.key);
	if (newer(version, meta.version)) throw Error('Stable feed is older than v' + version);
	const repaired = stage(host, meta, await fetchBundle(meta, options.request, options.key), options.key);
	await probeRelease(host, repaired);
	writeState(host, { ...readState(host), pending: repaired.version });
	return repaired;
}

export async function supervise(host, args, options = {}) {
	const initial = readState(host);
	const target = newer(initial.pending, initial.active || host.version) ? initial.pending : initial.active;
	let selected = newer(target, host.version)
		? await selectRelease(host, target, options)
		: current(host, initial, options.key);
	let launchArgs = args;
	for (;;) {
		const { worker, ready } = start(host, selected, launchArgs, options);
		let idle = false;
		const finish = new Promise((resolve) => {
			worker.on('message', (msg) => {
				if (msg.type === 'idle') {
					idle = true;
					void worker.terminate();
				}
			});
			worker.once('exit', resolve);
		});
		try {
			await ready;
		} catch (error) {
			await worker.terminate();
			throw error;
		}
		remember(host, selected, options.key);
		const running = selected;
		// An unattended switch must never open another tab.
		launchArgs = args.filter((arg) => !/^--open(?:=|$)/.test(arg));
		const notify = (text) => worker.postMessage({ type: 'status', text });
		notify(normal);
		let timer,
			stopped = false;
		const check = async () => {
			try {
				const update = await prepareUpdate(host, running, { ...options, notify });
				if (stopped) return;
				if (update) {
					selected = update;
					notify('v' + update.version + ' ready · installs when idle');
					worker.postMessage({ type: 'pending' });
					return;
				}
				notify(normal);
			} catch {
				notify('Update unavailable · will retry');
			}
			if (!stopped) timer = setTimeout(check, fourHours).unref();
		};
		timer = setTimeout(check, options.firstCheckMs ?? 15000).unref();
		const exitCode = await finish;
		stopped = true;
		clearTimeout(timer);
		if (!idle) {
			process.exitCode = exitCode;
			return;
		}
		// The slot must still be signed and intact after a potentially long review.
		selected = await selectRelease(host, selected.version, options);
	}
}
