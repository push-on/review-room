// The installed launcher is the trust anchor. An update can never replace this copy.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, createPublicKey, randomUUID, verify } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const releases = 'https://github.com/push-on/review-room/releases/';
const publicKey = createPublicKey({
	key: Buffer.from('MCowBQYDK2VwAyEAe2OuIFDhKrJW771jgtnjx+ykYSRdpNWtb8b8rnLal4M=', 'base64'),
	format: 'der',
	type: 'spki'
});
export const manifestName = 'review-room-update.json';
export const bundleName = (version) => 'review-room-' + version + '.rr.gz';
export const maxBundle = 24 * 1024 * 1024;
const maxTree = 96 * 1024 * 1024;
const versionPattern = /^(?:0|[1-9]\d{0,5})\.(?:0|[1-9]\d{0,5})\.(?:0|[1-9]\d{0,5})$/;
const stable = (value) => typeof value === 'string' && versionPattern.test(value);
export const sha = (content) => createHash('sha256').update(content).digest('hex');
const pkg = (app) => JSON.parse(fs.readFileSync(path.join(app, 'package.json'), 'utf8'));
const isDir = (dir) => fs.lstatSync(dir).isDirectory();
const ensure = (ok) => {
	if (!ok) throw Error('Invalid Review Room update');
};

export function newer(a, b) {
	if (!stable(a) || !stable(b)) return false;
	const previous = b.split('.').map(Number);
	for (const [i, part] of a.split('.').map(Number).entries()) {
		if (part !== previous[i]) return part > previous[i];
	}
	return false;
}

export function enabled(install, args = process.argv.slice(2), env = process.env) {
	if (env.CI || env.NODE_TEST_CONTEXT || env.REVIEWROOM_NO_UPDATE === '1' || args.includes('--no-update'))
		return false;
	// Vite, linked worktrees, experiments and detached builds always use their own files.
	const git = path.join(install, '.git');
	if (!fs.existsSync(git)) return true;
	try {
		return isDir(git) && fs.readFileSync(path.join(git, 'HEAD'), 'utf8').trim() === 'ref: refs/heads/main';
	} catch {
		return false;
	}
}

export function installation(install, home = os.homedir()) {
	const base = pkg(install);
	const id = sha(process.platform === 'win32' ? install.toLowerCase() : install).slice(0, 20);
	return {
		install,
		version: base.version,
		dependencies: base.dependencies,
		cache: path.join(home, '.review-room', 'updates', id)
	};
}

export const signatureInput = ({ version, bytes, digest, tree }) =>
	Buffer.from(['review-room-update-v1', version, bytes, digest, tree].join('\n'));

export function authenticate(meta, key = publicKey) {
	ensure(
		meta?.format === 1 &&
			stable(meta.version) &&
			Number.isSafeInteger(meta.bytes) &&
			meta.bytes > 0 &&
			meta.bytes <= maxBundle &&
			[meta.digest, meta.tree].every((s) => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s)) &&
			typeof meta.signature === 'string' &&
			/^[A-Za-z0-9+/]{86}==$/.test(meta.signature) &&
			verify(null, signatureInput(meta), key, Buffer.from(meta.signature, 'base64'))
	);
	return meta;
}

// No archive paths, modes, symlinks, device names or commands are handed to an extractor.
export function validateNames(names) {
	ensure(names.length > 0 && names.length <= 4096);
	const seen = new Set();
	for (const name of names) {
		ensure(
			typeof name === 'string' &&
				name.length <= 240 &&
				/^(?:package\.json|(?:README|AGENTS|CLAUDE)\.md|(?:bin|build|docs|src\/lib)\/.+)$/.test(name)
		);
		for (const segment of name.split('/')) {
			ensure(
				/^[a-zA-Z0-9_.+@[\]-]+$/.test(segment) &&
					!segment.endsWith('.') &&
					!/^(?:node_modules|\.git|con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(segment)
			);
		}
		ensure(!seen.has(name.toLowerCase()));
		seen.add(name.toLowerCase());
	}
	for (const file of ['package.json', 'bin/cli.js', 'build/index.js']) ensure(seen.has(file));
}

export function treeBytes(dir) {
	const files = [];
	let size = 0;
	function visit(prefix) {
		for (const entry of fs.readdirSync(path.join(dir, prefix), { withFileTypes: true })) {
			const name = prefix + entry.name;
			ensure(name.length <= 240 && (entry.isFile() || entry.isDirectory()));
			if (entry.isDirectory()) visit(name + '/');
			else {
				size += fs.statSync(path.join(dir, name)).size;
				ensure(size <= maxTree && files.length < 4096);
				files.push(name);
			}
		}
	}
	visit('');
	validateNames(files);
	const data = Buffer.from(
		JSON.stringify(files.sort().map((name) => [name, fs.readFileSync(path.join(dir, name), 'base64')]))
	);
	ensure(data.length <= maxTree);
	return data;
}

async function download(url, limit, request = fetch) {
	const signal = AbortSignal.timeout(limit <= 4096 ? 15000 : 120000);
	for (let i = 0; i < 5; i++) {
		const target = new URL(url);
		ensure(
			target.protocol === 'https:' &&
				!target.username &&
				!target.password &&
				!target.port &&
				(target.hostname === 'github.com' || target.hostname.endsWith('.githubusercontent.com'))
		);
		const res = await request(target, {
			redirect: 'manual',
			signal,
			headers: { 'User-Agent': 'Review-Room-Updater', 'Cache-Control': 'no-cache' }
		});
		if ([301, 302, 303, 307, 308].includes(res.status) && res.headers.has('location')) {
			await res.body?.cancel();
			url = new URL(res.headers.get('location'), target);
			continue;
		}
		if (res.status !== 200 || !res.body || Number(res.headers.get('content-length')) > limit) {
			await res.body?.cancel();
			throw Error('Update download unavailable');
		}
		const parts = [];
		let size = 0;
		for await (const chunk of res.body) {
			size += chunk.byteLength;
			ensure(size <= limit);
			parts.push(chunk);
		}
		return Buffer.concat(parts);
	}
	throw Error('Too many redirects');
}

export async function latest(request, key) {
	const meta = await download(releases + 'latest/download/' + manifestName, 4096, request);
	return authenticate(JSON.parse(meta.toString('utf8')), key);
}

export async function fetchBundle(meta, request, key) {
	authenticate(meta, key);
	const bytes = await download(
		releases + 'download/v' + meta.version + '/' + bundleName(meta.version),
		meta.bytes,
		request
	);
	ensure(bytes.length === meta.bytes && sha(bytes) === meta.digest);
	return bytes;
}

const slot = (host, version) => {
	ensure(stable(version));
	return path.join(host.cache, 'v' + version);
};

function verifySlot(host, dir, version, key) {
	const app = path.join(dir, 'app');
	ensure(isDir(dir) && isDir(app));
	const meta = authenticate(JSON.parse(fs.readFileSync(path.join(dir, manifestName), 'utf8')), key);
	ensure(meta.version === version && sha(treeBytes(app)) === meta.tree);
	const info = pkg(app);
	ensure(
		info.name === 'review-room' &&
			info.version === version &&
			JSON.stringify(info.dependencies) === JSON.stringify(host.dependencies)
	);
	return { app, version };
}

export function cached(host, version, key) {
	// A source checkout may have been fast-forwarded while the old build was in use.
	// An explicitly staged signed build of the same version is valid on the next launch.
	if (!stable(version) || (version !== host.version && !newer(version, host.version))) return null;
	try {
		return verifySlot(host, slot(host, version), version, key);
	} catch {
		return null;
	}
}

export function stage(host, meta, bytes, key) {
	authenticate(meta, key);
	ensure(newer(meta.version, host.version) && bytes.length === meta.bytes && sha(bytes) === meta.digest);
	const data = gunzipSync(bytes, { maxOutputLength: maxTree });
	ensure(sha(data) === meta.tree);
	const entries = JSON.parse(data.toString('utf8'));
	ensure(
		Array.isArray(entries) &&
			entries.every((item) => Array.isArray(item) && item.length === 2 && typeof item[1] === 'string')
	);
	validateNames(entries.map(([name]) => name));
	const existing = cached(host, meta.version, key);
	if (existing) return existing;
	fs.mkdirSync(host.cache, { recursive: true, mode: 0o700 });
	const temporary = fs.mkdtempSync(path.join(host.cache, '.stage-'));
	try {
		for (const [name, base64] of entries) {
			const dest = path.join(temporary, 'app', name);
			fs.mkdirSync(path.dirname(dest), { recursive: true, mode: 0o700 });
			fs.writeFileSync(dest, base64, { encoding: 'base64', mode: 0o600, flag: 'wx' });
		}
		fs.writeFileSync(path.join(temporary, manifestName), JSON.stringify(meta), { mode: 0o600, flag: 'wx' });
		verifySlot(host, temporary, meta.version, key);
		const target = slot(host, meta.version);
		if (fs.existsSync(target)) {
			// Preserve a damaged slot for recovery. Never overwrite an active installation in place.
			if (cached(host, meta.version, key)) return cached(host, meta.version, key);
			fs.renameSync(target, path.join(host.cache, '.damaged-' + randomUUID()));
		}
		fs.renameSync(temporary, target);
		return { app: path.join(target, 'app'), version: meta.version };
	} finally {
		fs.rmSync(temporary, { recursive: true, force: true });
	}
}

export function readState(host) {
	try {
		const value = JSON.parse(fs.readFileSync(path.join(host.cache, 'state.json'), 'utf8'));
		return Object.fromEntries(
			['active', 'previous', 'pending', 'blocked']
				.filter(
					(k) =>
						newer(value[k], host.version) || ((k === 'active' || k === 'previous') && value[k] === host.version)
				)
				.map((k) => [k, value[k]])
		);
	} catch {
		return {};
	}
}

export function writeState(host, state) {
	fs.mkdirSync(host.cache, { recursive: true, mode: 0o700 });
	const tmp = path.join(host.cache, '.' + randomUUID() + '.tmp');
	try {
		fs.writeFileSync(tmp, JSON.stringify(state), { mode: 0o600, flag: 'wx', flush: true });
		fs.renameSync(tmp, path.join(host.cache, 'state.json'));
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}

export function current(host, state = readState(host), key) {
	return (
		cached(host, state.active, key) ||
		cached(host, state.previous, key) || { version: host.version, app: host.install }
	);
}

// Retain the previous good release. Only retire verified, inactive updater-owned directories.
export function prune(host, state, key) {
	for (const entry of fs.readdirSync(host.cache, { withFileTypes: true })) {
		const version = entry.name.slice(1);
		if (
			!entry.isDirectory() ||
			!entry.name.startsWith('v') ||
			!stable(version) ||
			Object.values(state).includes(version) ||
			!newer(state.active || host.version, version)
		)
			continue;
		const dir = slot(host, version);
		try {
			verifySlot(host, dir, version, key);
			if (fs.readdirSync(dir).length === 2) fs.rmSync(dir, { recursive: true, force: true });
		} catch {
			/* A locked or unknown directory is never required to start the app. */
		}
	}
}
