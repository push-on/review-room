import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { HttpError } from './files.js';
import { absolutePath, pathLimit } from '../local-paths.js';

const exec = promisify(execFile);

// Standard browser File objects do not contain the source directory. Ask
// Explorer only for selected filesystem items with the dropped names. Names
// are JSON data in an environment variable, never part of the command.
export const selectedFilesScript = String.raw`$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$names = ConvertFrom-Json -InputObject $env:RR_DROP_NAMES
$matchesFound = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
$shell = New-Object -ComObject Shell.Application
foreach ($window in $shell.Windows()) {
    try {
        if ([IO.Path]::GetFileName($window.FullName) -ine 'explorer.exe') { continue }
        $items = $window.Document.SelectedItems()
        foreach ($item in $items) {
            $file = [string]$item.Path
            if ($names -contains [IO.Path]::GetFileName($file)) {
                [void]$matchesFound.Add($file)
            }
        }
    } catch { continue }
}
ConvertTo-Json -InputObject @($matchesFound) -Compress`;

/** @param {string[]} names */
async function explorerSelection(names) {
	if (process.platform !== 'win32') return [];
	const system = process.env.SystemRoot || 'C:\\Windows';
	const executable = path.win32.join(system, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
	const { stdout } = await exec(executable,
		['-NoProfile', '-NonInteractive', '-STA', '-Command', selectedFilesScript],
		{ windowsHide: true, timeout: 4500, maxBuffer: 256 * 1024, encoding: 'utf8',
			env: { ...process.env, RR_DROP_NAMES: JSON.stringify(names) } });
	return JSON.parse(stdout);
}

/** @typedef {{name: string, size: number, lastModified: number}} DropFile */
/** @param {any} item */
function descriptor(item) {
	return item && typeof item === 'object' && Object.keys(item).length === 3 &&
		typeof item.name === 'string' && item.name.length > 0 && item.name.length <= 255 &&
		!/[\\/:<>"|?*\u0000-\u001f]/.test(item.name) && item.name !== '.' && item.name !== '..' &&
		Number.isSafeInteger(item.size) && item.size >= 0 && Number.isSafeInteger(item.lastModified);
}

/**
 * Match metadata only. Do not enumerate folders, read bytes or probe a path
 * provided by a remote client. Never choose between indistinguishable files.
 * @param {unknown} raw
 * @param {(names:string[])=>Promise<string[]>} [selected]
 * @param {(name:string)=>Promise<{isFile:()=>boolean, size:number, mtimeMs:number}>} [stat]
 */
export async function resolveDrop(raw, selected = explorerSelection, stat = (name) => fs.lstat(name)) {
	if (!Array.isArray(raw) || !raw.length || raw.length > pathLimit || !raw.every(descriptor))
		throw new HttpError(400, 'Drop up to ' + pathLimit + ' files at a time.');
	/** @type {DropFile[]} */
	const files = raw;
	const names = [...new Set(files.map((f) => f.name))];
	/** @type {Map<string, string>} */
	const candidates = new Map();
	try {
		const choices = await selected(names);
		if (!Array.isArray(choices)) return files.map(() => null);
		for (const entry of choices) {
			const file = absolutePath(entry);
			if (/^[a-z]:\\/i.test(file) && names.includes(path.win32.basename(file)))
				candidates.set(file.toLowerCase(), file);
		}
	} catch { return files.map(() => null); }
	if (candidates.size > 100) return files.map(() => null);
	const found = await Promise.all([...candidates.values()].map(async (file) => {
		try {
			const info = await stat(file);
			if (info.isFile()) return { file, name: path.win32.basename(file), size: info.size, mtime: info.mtimeMs };
		} catch { /* A selected file may have moved already. */ }
		return null;
	}));
	return files.map((file) => {
		const matches = found.filter((entry) => entry && file.name === entry.name &&
			file.size === entry.size && Math.abs(file.lastModified - entry.mtime) < 1);
		if (matches.length !== 1 || !matches[0]) return null;
		if (files.some((other) => other !== file && other.name === file.name &&
			other.size === file.size && other.lastModified === file.lastModified)) return null;
		return matches[0].file;
	});
}
