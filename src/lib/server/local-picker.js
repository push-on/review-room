import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { HttpError } from './files.js';
import { detect } from './media.js';
import { pathLimit } from '../local-paths.js';

const exec = promisify(execFile);
const fileTypes = '*.mp4;*.mov;*.m4v;*.webm;*.mp3;*.wav;*.m4a;*.png;*.jpg;*.jpeg;*.webp';

// No path or program supplied by the page is executed. Only the owner can open
// a picker. The shell is hidden and the user sees the native selection dialog.
/** @param {boolean} folder @param {NodeJS.Platform} [platform] */
export function pickerCommand(folder, platform = process.platform) {
	if (platform === 'win32') {
		const script = [
			"$ErrorActionPreference='Stop'",
			'[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)',
			'Add-Type -AssemblyName System.Windows.Forms',
			'[System.Windows.Forms.Application]::EnableVisualStyles()',
			folder ? '$dialog=New-Object System.Windows.Forms.FolderBrowserDialog' :
				'$dialog=New-Object System.Windows.Forms.OpenFileDialog',
			folder ? "$dialog.Description='Find matching original media in this folder and its subfolders'; $dialog.ShowNewFolderButton=$false" :
				"$dialog.Title='Choose original media'; $dialog.Multiselect=$true; $dialog.RestoreDirectory=$true; $dialog.Filter='Media|" + fileTypes + "'",
			'$files=@()',
			'try { if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { $files=@(' +
				(folder ? '$dialog.SelectedPath' : '$dialog.FileNames') + ') } } finally { $dialog.Dispose() }',
			'ConvertTo-Json -Compress -InputObject $files'
		].join('\n');
		return { exe: path.win32.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell',
			'v1.0', 'powershell.exe'), args: ['-NoProfile', '-NonInteractive', '-STA', '-Command', script] };
	}
	if (platform === 'darwin') {
		const script = folder ? 'return POSIX path of (choose folder with prompt "Find matching original media")' :
			'set output to ""\nrepeat with f in (choose file with prompt "Choose original media" with multiple selections allowed)\nset output to output & POSIX path of f & linefeed\nend repeat\nreturn text 1 thru -2 of output';
		return { exe: '/usr/bin/osascript', args: ['-e', script] };
	}
	return { exe: 'zenity', args: ['--file-selection', '--title=Review Room',
		...(folder ? ['--directory'] : ['--multiple', '--separator=\n'])] };
}

let choosing = false;
/** @param {boolean} [folder] */
export async function pickLocal(folder = false) {
	if (choosing) throw new HttpError(409, 'A file picker is already open.');
	choosing = true;
	try {
		const { exe, args } = pickerCommand(folder);
		const { stdout } = await exec(exe, args, { windowsHide: true, timeout: 180000, maxBuffer: 256 * 1024, encoding: 'utf8' });
		const raw = stdout.replace(/\r?\n$/, '');
		/** @type {string[]} */
		const files = process.platform === 'win32' ? JSON.parse(raw) : raw ? raw.split('\n') : [];
		if (!Array.isArray(files) || files.some((file) => !path.isAbsolute(file))) throw Error();
		return files;
	} catch (error) {
		const cause = /** @type {{code?: number, stderr?: string}} */ (error);
		if ((process.platform === 'darwin' && cause.stderr?.includes('(-128)')) ||
			(process.platform === 'linux' && cause.code === 1)) return [];
		throw new HttpError(503, 'Could not open the file picker. Use the local CLI with --link.');
	} finally {
		choosing = false;
	}
}

/** @param {string} file */
function identity(file) {
	const stat = fs.lstatSync(file, { throwIfNoEntry: false });
	if (!stat?.isFile() || !stat.size) throw new HttpError(400, 'Choose a nonempty media file.');
	return { size: stat.size, stamp: [stat.dev, stat.ino, stat.size, stat.mtimeMs, stat.ctimeMs].join('/') };
}

/** @param {string} root @param {string[]} paths */
export function describeSelection(root, paths) {
	if (paths.length > pathLimit || !paths.length) throw new HttpError(400, 'Choose up to ' + pathLimit + ' files.');
	return paths.map((input) => {
		const file = fs.realpathSync(input);
		const rel = path.relative(fs.realpathSync(root), file);
		if (!rel || (!path.isAbsolute(rel) && !rel.startsWith('..' + path.sep)))
			throw new HttpError(400, 'Choose originals outside the Review Room library.');
		const name = path.basename(file);
		return { file, name, kind: detect(name), ...identity(file) };
	});
}

/** @param {ReturnType<typeof describeSelection>} items */
export function verifySelection(items) {
	for (const { file, stamp } of items)
		if (identity(file).stamp !== stamp) throw new HttpError(409, 'The selection changed. Choose the file again.');
}

// Use one-shot, short-lived handles. No endpoint accepts arbitrary host paths.
/** @template T @param {number} [ttl] @param {()=>number} [clock] */
export function createTickets(ttl = 300000, clock = Date.now) {
	/** @type {Map<string,{expires:number, value:T}>} */
	const pending = new Map();
	return {
		/** @param {T} value */
		issue(value) {
			for (const [key, ticket] of pending) if (ticket.expires <= clock()) pending.delete(key);
			if (pending.size >= 64) pending.delete(pending.keys().next().value || '');
			const id = randomUUID();
			pending.set(id, { value, expires: clock() + ttl });
			return id;
		},
		/** @param {unknown} id */
		take(id) {
			const ticket = typeof id === 'string' && pending.get(id);
			if (!ticket || ticket.expires <= clock()) throw new HttpError(409, 'Selection expired. Choose again.');
			pending.delete(String(id));
			return ticket.value;
		}
	};
}
