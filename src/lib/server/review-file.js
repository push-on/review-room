import { spawn } from 'node:child_process';
import { lstatSync } from 'node:fs';
import path from 'node:path';
import { HttpError, Store } from './core.js';
import { sourceOf } from './media.js';

// Resolve only the registered version. Never accept a desktop path or a program from the browser.
/** @param {Store} store @param {string} pid @param {string} aid @param {Record<string, unknown>} request */
export function reviewFile(store, pid, aid, request) {
	const { version, side, action } = request;
	if (
		Object.keys(request).some((key) => !['version', 'side', 'action'].includes(key)) ||
		typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1 ||
		(side !== 'render' && side !== 'reference') ||
		(action !== 'reveal' && action !== 'copy-path')
	) throw new HttpError(400, 'Choose a file and version to review.');
	const asset = Store.asset(store.require(pid), aid);
	const v = Store.version(asset, version);
	if (side === 'reference' && !v.pair) throw new HttpError(404, 'This version has no paired image.');
	try {
		const file = sourceOf(store, pid, aid, v, side === 'reference');
		if (!path.isAbsolute(file) || !lstatSync(file, { throwIfNoEntry: false })?.isFile())
			throw new HttpError(404, 'Review file is missing.');
		return { file, action };
	} catch (error) {
		if (error instanceof HttpError) throw error;
		throw new HttpError(409, 'Cannot access the review file. Check its location.');
	}
}

/** @param {string} file @param {string} action @param {NodeJS.Platform} [platform] */
export function desktopCommand(file, action, platform = process.platform) {
	const windows = process.env.SystemRoot || 'C:\\Windows';
	if (action === 'reveal') {
		if (platform === 'win32')
			return { program: path.win32.join(windows, 'explorer.exe'), args: ['/select,', file] };
		if (platform === 'darwin') return { program: '/usr/bin/open', args: ['-R', file] };
		return { program: 'xdg-open', args: [path.posix.dirname(file)] };
	}
	if (action !== 'copy-path') throw new HttpError(400, 'Unknown file action.');
	// Write the path locally. Neither the link record nor a filesystem path goes over HTTP.
	if (platform === 'win32')
		return { program: path.win32.join(windows, 'System32', 'clip.exe'), args: [], input: Buffer.from(file, 'utf16le') };
	const input = Buffer.from(file);
	if (platform === 'darwin') return { program: '/usr/bin/pbcopy', args: [], input };
	if (process.env.WAYLAND_DISPLAY) return { program: 'wl-copy', args: [], input };
	return { program: 'xclip', args: ['-selection', 'clipboard'], input };
}

/** @param {{file:string, action:string}} target */
export function runFileAction({ file, action }) {
	const { program, args, input } = desktopCommand(file, action);
	return new Promise((resolve, reject) => {
		const fail = () => reject(new HttpError(503, input ? 'Clipboard unavailable.' : 'Cannot open the file manager.'));
		// Explorer must receive a normal window state. Hide only the clipboard helper.
		const child = spawn(program, args, {
			windowsHide: !!input, shell: false, stdio: [input ? 'pipe' : 'ignore', 'ignore', 'ignore']
		});
		child.once('error', fail);
		// Explorer may forward the request to an existing shell and exit with code 1.
		if (action === 'reveal' && process.platform === 'win32') {
			child.once('spawn', () => {
				child.unref();
				resolve(true);
			});
			return;
		}
		child.once('exit', (code) => code === 0 ? resolve(true) : fail());
		if (input && child.stdin) {
			child.stdin.on('error', fail);
			child.stdin.end(input);
		}
	});
}
