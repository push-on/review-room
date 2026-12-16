// Windows x64 opt-in package. No executable, URL, digest or destination comes
// from a browser request. Verify the archives before extraction and the files
// before use. The working installation and any separately installed Scribe
// (including its key store) are never replaced.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pipeline } from 'node:stream/promises';
import { gunzipSync } from 'node:zlib';
import { HttpError } from './files.js';

const runFile = promisify(execFile);
const slug = 'sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8';
const files = [
	['scribe.exe', 2620928, '4a63f4af0afcae81e85909bb058c1b5446d2743de80030aa6e3b3c88381eb64f'],
	['scribe-local.exe', 18944, 'acb69ec7a4917b641978ed52fb3e5fe36db90cc6341336dc90bfc24395c53849'],
	['NOTICES.txt', 211693, '129c802e84ef45c3dba833b8db1c8756fda86667f129132b5711bfff0830254c'],
	['onnxruntime_providers_shared.dll', 104960, '551d0e1fe4c227d8542314ba718d52f4379e0c7bfe729a37c59833a884e27b4d'],
	['onnxruntime.dll', 17799168, '7f66f939a881baf4f46a2216496798edf4a1429878b646d12674aa62f27d8a25'],
	['sherpa-onnx-c-api.dll', 5864960, 'a04ecaa783110bb823e712e0b15f9c38382d793e40410ba9350929b6716c07ec'],
	['decoder.int8.onnx', 74437848, 'e41a2ab9c0c2fe81a1e8ade5a45fb02a74bc4db7d1f91b89a54a25e2cf79cba2'],
	['encoder.int8.onnx', 132678643, '7a75b4e2a5857a6dcc0819503bbe3fad66943db4a3ccf21d3f27c633667d303f'],
	['tokens.txt', 53555, '2dae6fc7815f9640645e0c765522b278ee0cef49b482d91f6913e334628d3e77']
].map(([name, size, hash]) => ({ name: String(name), size: Number(size), hash: String(hash) }));

const packages = [
	{
		url: 'https://raw.githubusercontent.com/push-on/review-room/5ed645ed642fee078967fae6c6fba20789469d3f/scripts/scribe/windows-x64.gz',
		hash: '96941fc3fd6b515ebd9162d86d1a9d5d0b040838c1cbbd1a376d08c02697bd7d',
		size: 1707351, names: files.slice(0, 3), folder: ''
	},
	{
		url: 'https://registry.npmjs.org/sherpa-onnx-win-x64/-/sherpa-onnx-win-x64-2.0.4.tgz',
		hash: 'c06fd841b2b3c62b2c4f31b47a5262c4924d30872c2f4b6ba415f8cc40e44cee',
		size: 9321134, names: files.slice(3, 6), folder: 'package'
	},
	{
		url: 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/' + slug + '.tar.bz2',
		hash: '7a38ed8b13f014ad632b09ff8d22e0c6f1359dd046af9235d281dfae841b9ab9',
		size: 153692328, names: files.slice(6), folder: slug
	}
];

export const downloadBytes = packages.reduce((n, p) => n + p.size, 0);
export const installedBytes = files.reduce((n, p) => n + p.size, 0);
const edition = '2.2.1-canary-1';
const badDownload = () => new HttpError(502, 'The Scribe download failed verification. No files were installed.');
const damaged = () => new HttpError(409, 'The Review Room Scribe add-on is incomplete or changed. Check the installation.');
const archiver = () => path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');

export function installBase() {
	return process.env.REVIEWROOM_SCRIBE_HOME || path.join(process.env.LOCALAPPDATA || '', 'ReviewRoom', 'Scribe');
}
export function canInstall() {
	return process.platform === 'win32' && process.arch === 'x64' && path.isAbsolute(installBase()) && fs.existsSync(archiver());
}
export function installedFolder(base = installBase()) {
	return path.join(base, edition);
}
export function hasManagedFiles(dir = installedFolder()) {
	try {
		return files.every(({ name, size }) => {
			const entry = fs.lstatSync(path.join(dir, name), { throwIfNoEntry: false });
			return entry?.isFile() && entry.size === size;
		});
	} catch { return false; }
}

/** @param {string} dir @param {AbortSignal} signal */
export async function checkInstallation(dir, signal) {
	if (!hasManagedFiles(dir)) throw damaged();
	for (const { name, hash } of files) {
		signal.throwIfAborted();
		const digest = createHash('sha256');
		for await (const part of fs.createReadStream(path.join(dir, name), { signal })) digest.update(part);
		if (digest.digest('hex') !== hash) throw damaged();
	}
}

/** @param {string} url @param {AbortSignal} signal @param {typeof fetch} request */
async function response(url, signal, request) {
	for (let count = 0; count < 4; count++) {
		const res = await request(url, { redirect: 'manual', credentials: 'omit', signal });
		if (res.status === 200 && res.body) return res;
		await res.body?.cancel();
		const next = res.headers.get('location');
		if (!next || res.status < 300 || res.status > 399) break;
		const dest = new URL(next, url);
		if (dest.protocol !== 'https:' || dest.username || dest.password ||
			!['release-assets.githubusercontent.com', 'objects.githubusercontent.com'].includes(dest.host)) break;
		url = dest.href;
	}
	throw new HttpError(502, 'Could not download Scribe. Check access to GitHub and npm, then try again.');
}

/** @param {typeof packages[number]} pkg @param {string} archive @param {AbortSignal} signal
 * @param {typeof fetch} request @param {(bytes:number)=>void} progress */
async function download(pkg, archive, signal, request, progress) {
	const res = await response(pkg.url, signal, request);
	if (!res.body) throw badDownload();
	const reader = res.body.getReader();
	const digest = createHash('sha256');
	let received = 0;
	async function* chunks() {
		try {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				received += value.byteLength;
				if (received > pkg.size) throw badDownload();
				digest.update(value);
				progress(received);
				yield value;
			}
		} finally { await reader.cancel().catch(() => {}); }
	}
	await pipeline(chunks(), fs.createWriteStream(archive, { flags: 'wx' }), { signal });
	if (received !== pkg.size || digest.digest('hex') !== pkg.hash) throw badDownload();
}

const pending = new Set();
/** The caller has already validated owner, local-only provider and explicit installation consent.
 * @param {AbortSignal} signal @param {(stage:string,percent:number|null)=>void} progress
 * @param {typeof fetch} [request] @param {string} [base] */
export async function installScribe(signal, progress, request = fetch, base = installBase()) {
	signal.throwIfAborted();
	if (!canInstall()) throw new HttpError(400, 'Automatic Scribe setup requires Windows x64 with Windows tar.');
	if (pending.has(base)) throw new HttpError(409, 'Scribe is already installing. Wait for setup to finish.');
	const target = installedFolder(base);
	if (fs.existsSync(target)) {
		await checkInstallation(target, signal);
		return target;
	}
	pending.add(base);
	let stage;
	try {
		fs.mkdirSync(base, { recursive: true });
		const { bavail, bsize } = fs.statfsSync(base);
		if (bavail * bsize < installedBytes + downloadBytes + 32e6)
			throw new HttpError(507, 'Free at least 435 MB on the Scribe drive for setup.');
		stage = fs.mkdtempSync(path.join(base, '.install-'));
		const archive = path.join(stage, 'download');
		let loaded = 0;
		for (const pkg of packages) {
			signal.throwIfAborted();
			await download(pkg, archive, signal, request, (n) =>
				progress('downloading', Math.floor((loaded + n) * 100 / downloadBytes)));
			loaded += pkg.size;
			progress('installing', null);
			if (pkg.folder) {
				const entries = pkg.names.map(({ name }) => pkg.folder + '/' + name);
				await runFile(archiver(), ['-xf', 'download', '--strip-components=1', ...entries],
					{ cwd: stage, signal, windowsHide: true, timeout: 120000 });
			} else {
				const data = JSON.parse(gunzipSync(fs.readFileSync(archive), { maxOutputLength: 5e6 }).toString());
				for (const { name } of pkg.names)
					fs.writeFileSync(path.join(stage, name), Buffer.from(data[name], 'base64'), { flag: 'wx' });
			}
			fs.unlinkSync(archive);
		}
		progress('verifying', null);
		await checkInstallation(stage, signal);
		signal.throwIfAborted();
		fs.renameSync(stage, target);
		stage = undefined;
		return target;
	} catch (err) {
		signal.throwIfAborted();
		if (err instanceof HttpError) throw err;
		throw new HttpError(503, 'Could not install Scribe. Check your network, storage and Windows permissions.');
	} finally {
		pending.delete(base);
		if (stage && path.dirname(stage) === path.resolve(base) && /^\.install-[\w-]+$/.test(path.basename(stage)))
			fs.rmSync(stage, { recursive: true, force: true, maxRetries: 3 });
	}
}
