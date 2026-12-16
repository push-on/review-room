// File references are local metadata. Neither a drop nor reading feedback should
// open, import, serve, upload or later delete a referenced file.
export const pathLimit = 20;

/** @param {unknown} raw */
export function absolutePath(raw) {
	if (typeof raw !== 'string') return '';
	let value = raw.trim();
	if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
	if (/^file:\/\//i.test(value)) {
		try {
			const url = new URL(value);
			value = (url.hostname ? '//' + url.hostname : '') + decodeURIComponent(url.pathname);
			if (/^\/[a-z]:\//i.test(value)) value = value.slice(1);
		} catch { return ''; }
	}
	if (value.length > 4096 || /[\u0000-\u001f\u007f]/.test(value) || /[\\/]$/.test(value)) return '';
	if (/^(?:[a-z]:[\\/]|[\\/]{2}[^\\/]+[\\/])/i.test(value)) {
		value = value.replaceAll('/', '\\');
		if (/^[a-z]:\\fakepath\\/i.test(value) || /^\\\\[.?]\\/.test(value) ||
			/[<>:"|?*]/.test(value.slice(2))) return '';
	} else if (!/^\/[^/]/.test(value)) return '';
	if (value.split(/[\\/]/).some(item => item === '.' || item === '..')) return '';
	return value;
}

/** @param {string} file */
export const pathName = (file) => file.split(/[\\/]/).at(-1) || file;
/** @param {string} path */
const key = (path) => path.startsWith('/') ? path : path.toLowerCase();

/** @param {unknown} input @returns {string[] | null} */
export function localPaths(input) {
	if (!Array.isArray(input) || input.length > pathLimit) return null;
	const seen = new Set();
	const paths = [];
	for (const raw of input) {
		const file = absolutePath(raw);
		if (!file) return null;
		if (seen.has(key(file))) continue;
		seen.add(key(file));
		paths.push(file);
	}
	return paths;
}

/** @param {string} value */
export function copiedPaths(value) {
	const rows = value.split(/\r?\n/).map(row => row.trim()).filter(row => row && !row.startsWith('#'));
	return localPaths(rows);
}

/** Read the drag store synchronously, while it is valid. Destructure only
 * metadata, never pass File objects or their contents to the local API.
 * @param {DataTransfer} data
 */
export function readDrop(data) {
	const files = Array.from(data.files || []);
	const supplied = files.map(file => /** @type {File & {path?:string}} */ (file).path);
	const direct = localPaths(supplied);
	const text = data.getData('text/uri-list') || data.getData('text/plain') || '';
	const pasted = copiedPaths(text);
	if (!files.length && !pasted) {
		// A large Copy as path paste must not fall through into shared note text.
		const rows = text.split(/\r?\n/).filter(row => row.trim());
		if (rows.length > pathLimit && rows.every(row => absolutePath(row))) return { paths: rows, files: [] };
	}
	if (!files.length) return { paths: pasted ?? [], files: [] };
	for (const paths of [direct, pasted]) {
		if (paths?.length === files.length && files.every((file, i) => pathName(paths[i]) === file.name))
			return { paths, files: [] };
	}
	return { paths: [], files: files.map(({ name, size, lastModified }) => ({ name, size, lastModified })) };
}
