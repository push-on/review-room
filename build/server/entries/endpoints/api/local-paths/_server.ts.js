import { r as json } from "../../../../chunks/exports.js";
import { L as HttpError, a as guardWrite, c as route, r as body, s as needOwner } from "../../../../chunks/app.js";
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { t as absolutePath } from "../../../../chunks/local-paths.js";
// src/lib/server/drop-resolver.js
var exec = promisify(execFile);
var selectedFilesScript = String.raw`$ErrorActionPreference = 'Stop'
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
	if (process.platform !== "win32") return [];
	const system = process.env.SystemRoot || "C:\\Windows";
	const { stdout } = await exec(path.win32.join(system, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"), [
		"-NoProfile",
		"-NonInteractive",
		"-STA",
		"-Command",
		selectedFilesScript
	], {
		windowsHide: true,
		timeout: 4500,
		maxBuffer: 262144,
		encoding: "utf8",
		env: {
			...process.env,
			RR_DROP_NAMES: JSON.stringify(names)
		}
	});
	return JSON.parse(stdout);
}
/** @typedef {{name: string, size: number, lastModified: number}} DropFile */
/** @param {any} item */
function descriptor(item) {
	return item && typeof item === "object" && Object.keys(item).length === 3 && typeof item.name === "string" && item.name.length > 0 && item.name.length <= 255 && !/[\\/:<>"|?*\u0000-\u001f]/.test(item.name) && item.name !== "." && item.name !== ".." && Number.isSafeInteger(item.size) && item.size >= 0 && Number.isSafeInteger(item.lastModified);
}
/**
* Match metadata only. Do not enumerate folders, read bytes or probe a path
* provided by a remote client. Never choose between indistinguishable files.
* @param {unknown} raw
* @param {(names:string[])=>Promise<string[]>} [selected]
* @param {(name:string)=>Promise<{isFile:()=>boolean, size:number, mtimeMs:number}>} [stat]
*/
async function resolveDrop(raw, selected = explorerSelection, stat = (name) => fs.lstat(name)) {
	if (!Array.isArray(raw) || !raw.length || raw.length > 20 || !raw.every(descriptor)) throw new HttpError(400, "Drop up to 20 files at a time.");
	/** @type {DropFile[]} */
	const files = raw;
	const names = [...new Set(files.map((f) => f.name))];
	/** @type {Map<string, string>} */
	const candidates = /* @__PURE__ */ new Map();
	try {
		const choices = await selected(names);
		if (!Array.isArray(choices)) return files.map(() => null);
		for (const entry of choices) {
			const file = absolutePath(entry);
			if (/^[a-z]:\\/i.test(file) && names.includes(path.win32.basename(file))) candidates.set(file.toLowerCase(), file);
		}
	} catch {
		return files.map(() => null);
	}
	if (candidates.size > 100) return files.map(() => null);
	const found = await Promise.all([...candidates.values()].map(async (file) => {
		try {
			const info = await stat(file);
			if (info.isFile()) return {
				file,
				name: path.win32.basename(file),
				size: info.size,
				mtime: info.mtimeMs
			};
		} catch {}
		return null;
	}));
	return files.map((file) => {
		const matches = found.filter((entry) => entry && file.name === entry.name && file.size === entry.size && Math.abs(file.lastModified - entry.mtime) < 1);
		if (matches.length !== 1 || !matches[0]) return null;
		if (files.some((other) => other !== file && other.name === file.name && other.size === file.size && other.lastModified === file.lastModified)) return null;
		return matches[0].file;
	});
}
// src/routes/api/local-paths/+server.ts
var resolving = false;
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const headers = e.request.headers;
	const origin = headers.get("origin"), site = headers.get("sec-fetch-site");
	if (!origin || site && site !== "same-origin" || origin !== "http://" + headers.get("host") && origin !== e.url.origin) throw new HttpError(403, "Drop files into the local Review Room tab.");
	const data = await body(e);
	if (Object.keys(data).length !== 1) throw new HttpError(400, "Expected file metadata only.");
	if (resolving) throw new HttpError(409, "Please wait for the previous drop to finish.");
	resolving = true;
	try {
		const paths = await resolveDrop(data.files);
		return json({ paths }, { headers: { "cache-control": "no-store" } });
	} finally {
		resolving = false;
	}
});
export { POST };

