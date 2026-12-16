// Integration with https://github.com/push-on/scribe. Discover by location only.
// Opening a panel must never run a process, start a download or inspect saved keys.
import fs from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { HttpError } from './files.js';
import { canInstall, checkInstallation, downloadBytes, hasManagedFiles, installBase, installedBytes, installedFolder } from './scribe-install.js';

const execute = promisify(execFile);
const missing = () => new HttpError(409, 'Scribe 2 was not found. Open Transcript to set it up.');
/** @typedef {{exe:string, models:string, managed:boolean, accurate:boolean, fast:boolean}} ScribeApp */
/** @param {string} filename */
function isFile(filename) {
	try { return !!fs.statSync(filename, { throwIfNoEntry: false })?.isFile(); }
	catch { return false; }
}

/** @param {string} folder @param {string} [override] @returns {ScribeApp|undefined} */
function existing(folder, override) {
	if (!path.isAbsolute(folder) || folder.startsWith('\\\\')) return;
	const exe = path.join(folder, 'scribe.exe');
	if (!isFile(exe)) return;
	const models = override || path.dirname(folder);
	const offline = isFile(path.join(folder, 'scribe-local.exe'));
	const accurate = offline && ['encoder-model.int8.onnx', 'decoder_joint-model.int8.onnx', 'nemo128.onnx', 'vocab.txt']
		.every((name) => isFile(path.join(models, 'orukeet', name)));
	let fast = false;
	if (offline) {
		const dir = path.join(models, 'canary 180m', 'snapshots');
		try {
			fast = fs.readdirSync(dir).some((id) => isFile(path.join(dir, id, 'canary-180m-flash-Q8_0.gguf')));
		} catch { /* Optional model. */ }
	}
	return { exe, models, managed: false, accurate, fast };
}

/** @param {NodeJS.ProcessEnv} [env] */
export function findScribe(env = process.env) {
	if (process.platform !== 'win32') return {};
	const override = env.REVIEWROOM_SCRIBE;
	const root = env.SCRIBE_MODELS;
	const locations = override ? [path.dirname(override)] : [
		...(root ? [path.join(root, 'bin')] : []),
		...(env.LOCALAPPDATA ? [path.join(env.LOCALAPPDATA, 'Programs', 'Scribe', 'bin'),
			path.join(env.LOCALAPPDATA, 'Scribe', 'bin')] : []),
		...(env.PATH || '').split(path.delimiter).map((p) => p.replace(/^"|"$/g, '')),
		'D:\\Code\\Voice Models\\bin'
	];
	/** @type {ScribeApp|undefined} */
	let app;
	for (const dir of new Set(locations)) {
		const candidate = existing(dir, root);
		if (!candidate) continue;
		app ??= candidate;
		if (candidate.accurate || candidate.fast) return { app: candidate, offline: candidate };
	}
	const dir = installedFolder();
	if (path.isAbsolute(dir) && hasManagedFiles(dir)) {
		const addon = { exe: path.join(dir, 'scribe.exe'), managed: true, models: installBase(), accurate: false, fast: true };
		return { app: app || addon, offline: addon };
	}
	return { app };
}

export function appStatus() {
	const { app, offline } = findScribe();
	return {
		installed: !!app, accurate: !!offline?.accurate, fast: !!offline?.fast,
		installable: !offline && canInstall(), downloadBytes, installedBytes
	};
}

/** @param {ScribeApp} app @param {AbortSignal} signal */
export async function verifyApp(app, signal) {
	if (app.managed) await checkInstallation(path.dirname(app.exe), signal);
	try {
		const { stdout } = await execute(app.exe, ['--version'], {
			windowsHide: true, timeout: 6000, maxBuffer: 4096, cwd: path.dirname(app.exe), signal
		});
		if (/^scribe 2\.\d+\.\d+\s*$/.test(stdout)) return;
	} catch { signal.throwIfAborted(); }
	throw new HttpError(409, 'This installation could not run Scribe 2. Check the app or REVIEWROOM_SCRIBE.');
}

/** Explicit owner click only. The key editor belongs to Scribe. Neither the
 * editor address nor any provider credentials pass through Review Room. */
export async function openScribeKeys() {
	const { app } = findScribe();
	if (!app) throw missing();
	await verifyApp(app, AbortSignal.timeout(15000));
	await new Promise((resolve, reject) => {
		const proc = spawn(app.exe, ['keys', '--models', app.models], {
			windowsHide: true, cwd: path.dirname(app.exe), stdio: 'ignore'
		});
		proc.once('error', () => reject(new HttpError(503, 'Could not open the Scribe key manager.')));
		proc.once('spawn', () => { proc.unref(); resolve(undefined); });
	});
}

/** @param {any} payload @param {number} duration */
export function scribeLines(payload, duration) {
	if (payload?.errors > 0) throw new HttpError(422, 'Scribe reported incomplete audio. Check this version and retry.');
	/** @type {{start:number,end:number,text:string}[]} */
	const lines = [];
	for (const token of Array.isArray(payload?.segments) ? payload.segments : []) {
		if (typeof token?.text !== 'string' || !Number.isFinite(token.start) || !Number.isFinite(token.end)) continue;
		const text = token.text.replace(/\s+/gu, ' ').trim();
		const start = Math.max(0, token.start), end = Math.min(duration, token.end);
		if (!text || end <= start) continue;
		const prev = lines.at(-1);
		if (prev && start < prev.start) continue;
		if (prev && start === prev.start) {
			prev.text += ' ' + text;
			prev.end = Math.max(prev.end, end);
			continue;
		}
		if (prev && prev.end > start) prev.end = start;
		lines.push({ start, end, text });
	}
	if (!lines.length) throw new HttpError(422, 'Scribe found no timed speech in this version.');
	return lines;
}

/** @param {string} provider @param {string} model @param {string} language
 * @param {string} input @param {string} folder */
export function scribeArgs(provider, model, language, input, folder) {
	const args = ['--engine', provider, '--models', folder, '--out', '.', '--print', 'json', '--force'];
	if (provider === 'local') {
		args.push('--mode', model);
		if (model === 'accurate') args.push('--words');
	}
	if (language) args.push('--lang', language);
	return [...args, input];
}

/** @param {string} executable @param {string[]} args @param {string} dir @param {AbortSignal} signal
 * @param {(n:number)=>void} progress @param {boolean} offline */
function invoke(executable, args, dir, signal, progress, offline) {
	signal.throwIfAborted();
	return new Promise((resolve, reject) => {
		/** @type {NodeJS.ProcessEnv} */
		const env = { TMP: dir, TEMP: dir, TMPDIR: dir };
		for (const name of ['PATH', 'SystemRoot', 'WINDIR', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'PROGRAMDATA'])
			if (process.env[name]) env[name] = process.env[name];
		const child = spawn(executable, args, { cwd: dir, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env });
		let bytes = 0, failed = false, rest = '';
		/** @type {Buffer[]} */
		const data = [];
		// The CLI starts its own offline process. End only this job's process tree.
		const stop = () => {
			if (!child.pid || child.exitCode != null || child.signalCode != null) return;
			const kill = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe');
			execFile(kill, ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, timeout: 5000 },
				(error) => { if (error && child.exitCode == null) child.kill(); });
		};
		signal.addEventListener('abort', stop, { once: true });
		child.once('error', () => { failed = true; });
		child.stdout.on('data', (part) => {
			bytes += part.length;
			if (bytes <= 32 * 1024 * 1024) data.push(part);
			else if (!failed) { failed = true; stop(); }
		});
		child.stderr.setEncoding('utf8');
		child.stderr.on('data', (chunk) => {
			// Scribe diagnostics may contain filenames or provider text. Never relay them.
			const rows = (rest + chunk).split('\n');
			rest = (rows.pop() || '').slice(-80);
			for (const row of rows) {
				const match = /^rr-progress (\d{1,3})\s*$/.exec(row);
				if (match) progress(Math.min(100, Number(match[1])));
			}
		});
		child.once('close', (code) => {
			signal.removeEventListener('abort', stop);
			if (signal.aborted) return reject(signal.reason);
			if (failed || code !== 0) return reject(new HttpError(422, offline
				? 'Scribe could not read the audio or load this model. Check the installation or try another model.'
				: 'Scribe could not complete this request. Check Scribe keys, provider credits and connectivity.'));
			try { resolve(JSON.parse(Buffer.concat(data).toString('utf8').replace(/^\uFEFF/, ''))); }
			catch { reject(new HttpError(422, 'Scribe returned an unreadable transcript.')); }
		});
	});
}

/** @param {ScribeApp} app @param {string} audio @param {string} provider @param {string} model
 * @param {string} language @param {AbortSignal} signal @param {(n:number)=>void} progress */
export async function transcribeApp(app, audio, provider, model, language, signal, progress) {
	const dir = path.dirname(audio);
	const offline = provider === 'local';
	const support = path.join(dir, 'support');
	fs.mkdirSync(support);
	// Scribe 2 cleans its models/cache after a run. Isolate that housekeeping
	// and its temporary files from the host. Only expose the requested model
	// (or Scribe's own encrypted key directory for an explicit cloud request).
	const resource = offline ? (model === 'accurate' ? 'orukeet' : 'canary 180m') : 'keys';
	const link = path.join(support, resource);
	const requiresLink = !offline || !app.managed;
	if (requiresLink) {
		try {
			const folder = path.join(app.models, resource);
			if (!fs.statSync(folder).isDirectory()) throw Error();
			fs.symlinkSync(folder, link, 'junction');
		} catch {
			throw new HttpError(409, offline ? 'Scribe cannot access this model. Check the installation and library drive.'
				: 'Open Scribe keys and add a key for this provider.');
		}
	}
	try {
		const args = scribeArgs(provider, model, language, path.basename(audio), support);
		return await invoke(app.exe, args, dir, signal, progress, offline);
	} finally {
		if (requiresLink) fs.unlinkSync(link);
	}
}
