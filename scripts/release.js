// Publish the prebuilt app that npm installs from github:push-on/review-room#release.
// Build into a temporary package, exercise an actual clean install there, then make
// an ordinary fast-forward commit with the previous release as its parent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import net from 'node:net';
import { VERSION } from '../src/lib/server/core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dry = process.argv.includes('--dry-run');
if (!process.env.npm_execpath) throw Error('Run this script using npm run release.');
if (process.argv.slice(2).some((a) => a !== '--dry-run')) throw Error('The only optional flag is --dry-run.');
const run = (command, args, cwd = root, log = false) =>
	execFileSync(command, args, {
		cwd,
		windowsHide: true,
		encoding: 'utf8',
		stdio: log ? 'inherit' : ['ignore', 'pipe', 'inherit'],
		maxBuffer: 16 * 1024 * 1024
	})?.trim();
const git = (...args) => run('git', args);
const npm = (args, cwd = root, log = true) => run(process.execPath, [process.env.npm_execpath, ...args], cwd, log);
const head = git('rev-parse', 'HEAD');
if (!dry) {
	if (git('branch', '--show-current') !== 'main' || git('status', '--porcelain'))
		throw Error('Commit the changes on main first.');
	if (!git('ls-remote', 'origin', 'refs/heads/main').startsWith(head + '\t'))
		throw Error('Push the tested commit to main before publishing.');
}

async function smokeTest(staging, dir) {
	const install = path.join(staging, 'install');
	fs.mkdirSync(install);
	fs.writeFileSync(path.join(install, 'package.json'), '{"private":true}\n');
	const filename = JSON.parse(
		npm(['pack', '--ignore-scripts', '--json', '--pack-destination', install], dir, false)
	)[0].filename;
	npm(['install', '--no-audit', '--no-fund', '--omit=dev', '--no-save', path.join(install, filename)], install);
	const data = path.join(staging, 'library');
	const app = path.join(install, 'node_modules', 'review-room', 'bin', 'reviewroom.js');
	const socket = net.createServer();
	socket.listen(0, '127.0.0.1');
	await once(socket, 'listening');
	const port = String(socket.address().port);
	await new Promise((resolve) => socket.close(resolve));
	const server = spawn(process.execPath, [app, 'serve', '--port', port, '--data', data], {
		cwd: install,
		windowsHide: true,
		stdio: 'inherit'
	});
	const get = (route) => fetch('http://127.0.0.1:' + port + route, { signal: AbortSignal.timeout(5000) });
	try {
		let info;
		for (let i = 0; i < 80 && server.exitCode === null; i++) {
			try {
				info = await (await get('/api/info')).json();
				break;
			} catch {}
			await wait(100);
		}
		if (info?.app !== 'review-room' || info.version !== VERSION) throw Error('Installed version check failed.');
		const page = await get('/');
		if (!page.ok || !(await page.text()).includes('Review Room'))
			throw Error('Installed library could not render.');
		const storage = await get('/api/storage');
		if (!storage.ok || (await storage.json()).root !== data)
			throw Error('Installed storage worker did not use the temporary library.');
		// Exercise the installed MCP entry point in the same empty, temporary library.
		const requests = ['initialize', 'tools/list', 'tools/call', 'tools/call'].map((method, id) =>
			JSON.stringify({
				jsonrpc: '2.0',
				id,
				method,
				params: id === 2 ? { name: 'list_projects', arguments: {} } :
					id === 3 ? { name: 'list_favorites', arguments: { kind: 'image' } } : {}
			})
		);
		const [init, catalog, projects, stars] = execFileSync(process.execPath, [app, 'mcp', '--data', data], {
			cwd: install,
			encoding: 'utf8',
			windowsHide: true,
			input: requests.join('\n') + '\n'
		})
			.trim()
			.split('\n')
			.map((line) => JSON.parse(line).result);
		if (init?.serverInfo?.version !== VERSION || projects?.content?.[0]?.text !== 'no projects')
			throw Error('Installed MCP did not open the expected version and library.');
		if (stars?.structuredContent?.total !== 0) throw Error('Installed MCP could not list favourite images.');
		const available = new Set(catalog.tools.map((tool) => tool.name));
		for (const name of [
			'add_image',
			'add_image_pair',
			'add_video',
			'add_audio',
			'add_reference',
			'list_references',
			'remove_reference',
			'set_status',
			'add_comment',
			'get_frame',
			'list_projects',
			'list_favorites',
			'set_favorite',
			'list_comments',
			'reply',
			'resolve',
			'relink_media',
			'storage_usage'
		]) {
			if (!available.has(name)) throw Error('Installed MCP is missing ' + name);
		}
		console.log('Verified clean install, library, media worker and ' + available.size + ' MCP tools.');
	} finally {
		if (server.pid && server.exitCode === null) {
			const stopped = once(server, 'exit');
			server.kill();
			await stopped;
		}
	}
}

const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-release-'));
try {
	process.env.REVIEWROOM_DATA = path.join(staging, 'build-data');
	npm(['run', 'build']);
	npm(['test']);
	const packed = JSON.parse(
		npm(['pack', '--ignore-scripts', '--json', '--pack-destination', staging], root, false)
	)[0];
	for (const { path: file } of packed.files) {
		if (
			!/^(?:(?:AGENTS|CLAUDE|README)\.md|package\.json|bin\/reviewroom\.js|build\/.+|docs\/[^/]+\.md|src\/lib\/(?:server\/[\w-]+|history|marks)\.js)$/.test(
				file
			) ||
			/\.(map|mp4|mov|webm|mp3|wav|m4a|png|jpg|jpeg|webp)$/i.test(file)
		)
			throw Error('Unexpected file in release package: ' + file);
	}
	run('tar', ['-xzf', packed.filename], staging);
	const dir = path.join(staging, 'package'),
		manifest = path.join(dir, 'package.json');
	const pkg = JSON.parse(fs.readFileSync(manifest, 'utf8'));
	if (pkg.version !== VERSION) throw Error('CLI and package versions differ.');
	delete pkg.devDependencies;
	pkg.scripts = { start: pkg.scripts.start, mcp: pkg.scripts.mcp };
	fs.writeFileSync(manifest, JSON.stringify(pkg, null, '\t') + '\n');
	for (const { path: file } of packed.files) {
		if (!file.endsWith('.js') || !file.startsWith('build/server/')) continue;
		const full = path.join(dir, file);
		const source = fs.readFileSync(full, 'utf8');
		fs.writeFileSync(full, source.replace(/\n\/\/# sourceMappingURL=[^\n]+\n?$/, '\n'));
	}
	await smokeTest(staging, dir);
	if (dry) console.log('Dry run complete. Nothing published.');
	else {
		if (git('rev-parse', 'HEAD') !== head || git('status', '--porcelain'))
			throw Error('The source changed during packaging.');
		const release = (...args) => run('git', ['-c', 'core.autocrlf=false', ...args], dir);
		release('init', '-q', '-b', 'release');
		release('remote', 'add', 'origin', git('remote', 'get-url', 'origin'));
		release('fetch', '--quiet', '--depth=1', 'origin', 'refs/heads/release');
		const parent = release('rev-parse', 'FETCH_HEAD');
		release('add', '-A');
		const files = release('ls-files').split('\n');
		if (files.length !== packed.files.length) throw Error('Git would omit files from the tested package.');
		const tree = release('write-tree');
		const revision = release(
			'-c',
			'user.name=Review Room release',
			'-c',
			'user.email=release@localhost',
			'commit-tree',
			tree,
			'-p',
			parent,
			'-m',
			'Release ' + VERSION + ' (main ' + head.slice(0, 10) + ')'
		);
		release('push', 'origin', revision + ':refs/heads/release');
		if (!git('ls-remote', 'origin', 'refs/heads/release').startsWith(revision + '\t'))
			throw Error('Could not verify the release commit.');
		console.log('Published Review Room ' + VERSION + ' at ' + revision + '.');
	}
} finally {
	fs.rmSync(staging, { recursive: true, force: true, maxRetries: 5 });
}
