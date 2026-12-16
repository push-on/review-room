import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SAFE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export class HttpError extends Error {
	/** @param {number} code @param {string} msg */
	constructor(code, msg) {
		super(msg);
		this.code = code;
	}
}

export const now = () => {
	const d = new Date(),
		p = (/** @type {number} */ n) => String(n).padStart(2, '0');
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
export const newId = () => crypto.randomBytes(5).toString('hex');

// ---------------------------------------------------------------- lock shared by the server, the CLI and the MCP server
/** @template T @param {string} file @param {() => T} fn @returns {T} */
export function withLock(file, fn) {
	const end = Date.now() + 15000;
	let fd;
	for (;;) {
		try {
			fd = fs.openSync(file, 'wx');
			fs.writeSync(fd, String(process.pid));
			break;
		} catch (e) {
			if (/** @type {any} */ (e).code !== 'EEXIST') throw e;
			try {
				if (Date.now() - fs.statSync(file).mtimeMs > 60000 && !alive(Number(fs.readFileSync(file, 'utf8'))))
					fs.unlinkSync(file);
			} catch {}
			if (Date.now() > end) throw new HttpError(503, 'the data folder is locked by another process');
			Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15);
		}
	}
	try {
		return fn();
	} finally {
		fs.closeSync(fd);
		try {
			fs.unlinkSync(file);
		} catch {}
	}
}

/** @param {number} pid */
export function alive(pid) {
	if (!Number.isInteger(pid) || pid < 1) return false;
	try {
		process.kill(pid, 0);
		return true;
	} catch (e) {
		return /** @type {NodeJS.ErrnoException} */ (e).code !== 'ESRCH';
	}
}

/** @param {string} file @param {any} [missing] @returns {any} */
export function readJSON(file, missing = null) {
	try {
		return JSON.parse(fs.readFileSync(file, 'utf8'));
	} catch (e) {
		if (/** @type {NodeJS.ErrnoException} */ (e).code === 'ENOENT') return missing;
		throw e;
	}
}

/** Same-volume atomic replacement. @param {string} file @param {any} value */
export function writeJSON(file, value) {
	const tmp = file + '.' + newId() + '.tmp';
	try {
		fs.writeFileSync(tmp, JSON.stringify(value, null, 1), { mode: 0o600, flag: 'wx' });
		// An overlapping Windows read can briefly deny replacement. Keep the
		// old JSON intact and retry only the same-volume atomic rename.
		for (let delay = 8; ; delay *= 2) {
			try {
				fs.renameSync(tmp, file);
				break;
			} catch (error) {
				const code = /** @type {NodeJS.ErrnoException} */ (error).code || '';
				if (process.platform !== 'win32' || delay > 128 || !['EPERM', 'EACCES', 'EBUSY'].includes(code))
					throw error;
				Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
			}
		}
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}

/** @param {string} file @param {(n:number)=>void} [progress] */
export function digest(file, progress) {
	const hash = crypto.createHash('sha256'),
		chunk = Buffer.allocUnsafe(1024 * 1024);
	const fd = fs.openSync(file, 'r');
	try {
		for (;;) {
			const n = fs.readSync(fd, chunk, 0, chunk.length, null);
			if (!n) break;
			hash.update(chunk.subarray(0, n));
			progress?.(n);
		}
	} finally {
		fs.closeSync(fd);
	}
	return hash.digest('hex');
}

/** @param {string} dir */
export function entries(dir) {
	try {
		return fs.readdirSync(dir, { withFileTypes: true });
	} catch (e) {
		if (/** @type {NodeJS.ErrnoException} */ (e).code === 'ENOENT') return [];
		throw e;
	}
}

/** Never cross a symlink or directory junction when managing library files.
 * @param {string} root @param {...string} parts */
export function managed(root, ...parts) {
	let here = path.resolve(root);
	for (const part of parts) {
		if (!part || /[\\/:]/.test(part) || part === '.' || part === '..')
			throw new HttpError(400, 'Invalid library path');
		here = path.join(here, part);
		if (fs.lstatSync(here, { throwIfNoEntry: false })?.isSymbolicLink())
			throw new HttpError(409, 'Library links cannot be moved or removed');
	}
	return here;
}

/** @param {string} dir @param {(file:string, stat:fs.Stats)=>void} visit */
export function walk(dir, visit) {
	for (const d of entries(dir)) {
		const f = path.join(dir, d.name);
		if (d.isDirectory()) walk(f, visit);
		else if (d.isFile()) {
			const stat = fs.lstatSync(f, { throwIfNoEntry: false });
			if (stat?.isFile()) visit(f, stat);
		}
	}
}

/** Only transient working directories and verified Trash entries are disposable.
 * @param {string} root @param {'.jobs'|'trash'} area @param {string} id */
export function discard(root, area, id) {
	if (!/^[0-9a-f]{20}$/.test(id)) throw new HttpError(400, 'Invalid item ID');
	const dir = managed(root, area, id);
	if (path.dirname(dir) !== path.join(path.resolve(root), area)) throw new HttpError(400, 'Unsafe directory');
	fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
}

/** A stable, private sidecar records where a linked review lives. Registration is local to
 * the host, through its picker, CLI or MCP. Never serialise it into project.json or a response.
 * @param {string} root @param {string} source @param {(n:number)=>void} [progress] */
export function fingerprint(root, source, progress) {
	const file = fs.realpathSync(source);
	const rel = path.relative(fs.realpathSync(root), file);
	if (!rel || (!rel.startsWith('..' + path.sep) && !path.isAbsolute(rel))) {
		throw new HttpError(400, 'Linked sources must be outside the Review Room data folder');
	}
	return inspectFile(file, progress);
}

/** @param {string} file @param {(n:number)=>void} [progress] */
export function inspectFile(file, progress) {
	const stat = fs.lstatSync(file);
	if (!stat.isFile()) throw new HttpError(400, 'Choose a regular media file');
	const record = {
		file,
		size: stat.size,
		mtime: stat.mtimeMs,
		ctime: stat.ctimeMs,
		ino: stat.ino,
		dev: stat.dev,
		hash: digest(file, progress)
	};
	checkLink(record);
	return record;
}

/** @param {ReturnType<typeof fingerprint>} record @returns {string} */
export function checkLink(record) {
	const s = record?.file && fs.lstatSync(record.file, { throwIfNoEntry: false });
	if (
		!s ||
		!s.isFile() ||
		s.size !== record.size ||
		s.mtimeMs !== record.mtime ||
		s.ctimeMs !== record.ctime ||
		s.ino !== record.ino ||
		s.dev !== record.dev
	) {
		throw new HttpError(
			409,
			'Linked media changed or is missing. Relink the original or import a new version.'
		);
	}
	return record.file;
}
