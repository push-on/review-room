#!/usr/bin/env node
// Review Room CLI + MCP server. Node 20+, no dependencies beyond the app itself.
//   reviewroom setup [--no-mcp]                          first run: checks ffmpeg, data folder, registers the MCP server
//   reviewroom serve [--port 8765] [--share] [--open]   start the web app (builds it first if needed)
//   reviewroom add VIDEO... --project NAME [--asset ID] [--title T]
//   reviewroom list | comments [--project P] [--asset A] [--open] [--json]
//   reviewroom reply ID "text" [--by NAME] [--resolve] | resolve ID [--reopen]
//   reviewroom status PROJECT ASSET STATUS [--version N] | frame ID [-o out.jpg] | key [--new]
//   reviewroom mcp                                       MCP server on stdio (for Claude and other AI tools)
// Data: ./data in a cloned app folder, ~/ReviewRoom when installed with npm, or --data DIR, or REVIEWROOM_DATA.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Store, HttpError, STATUSES, VERSION, timecode } from '../src/lib/server/core.js';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------- args
function parse(argv) {
	const pos = [], opt = {};
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a.startsWith('--')) {
			const [k, v] = a.slice(2).split('=');
			if (v !== undefined) opt[k] = v;
			else if (['share', 'open', 'json', 'resolve', 'reopen', 'new', 'no-mcp'].includes(k)) opt[k] = true;
			else opt[k] = argv[++i];
		} else if (a === '-o') opt.o = argv[++i];
		else pos.push(a);
	}
	return { pos, opt };
}
const { pos, opt } = parse(process.argv.slice(2));
const cmd = pos.shift();
// Installed with npm (inside node_modules): keep data in the home folder so updates never touch it.
// A cloned checkout keeps it next to the app, in ./data.
const INSTALLED = APP.split(path.sep).includes('node_modules');
const root = path.resolve(opt.data || process.env.REVIEWROOM_DATA || (INSTALLED ? path.join(os.homedir(), 'ReviewRoom') : path.join(APP, 'data')));
const S = new Store(root);
const die = (m) => {
	console.error('error: ' + m);
	process.exit(1);
};

// ---------------------------------------------------------------- shared helpers (CLI and MCP)
function commentList({ project, asset, open } = {}) {
	const out = [];
	for (const id of S.ids()) {
		const p = S.load(id);
		if (project && id !== project && p.title.toLowerCase() !== String(project).toLowerCase()) continue;
		const fps = Object.fromEntries(p.assets.map((a) => [a.id, a.fps || 30]));
		for (const c of [...p.comments].sort((a, b) => a.asset.localeCompare(b.asset) || a.v - b.v || a.t - b.t)) {
			if ((asset && c.asset !== asset) || (open && c.status !== 'open')) continue;
			out.push({ ...c, project: id, timecode: timecode(c.t, fps[c.asset]) });
		}
	}
	return out;
}
function commentText(list) {
	if (!list.length) return 'no comments';
	return list.map((c) => {
		const pins = Store.pinsOf(c), drw = c.draw.length ? `  drawing: ${c.draw.map((d) => d.tool).join(', ')}` : '';
		const pin = pins.length ? `  ${pins.length} pin${pins.length > 1 ? 's' : ''}` : '';
		const pinLines = pins.map((q, i) => `      pin ${String.fromCharCode(97 + i)} at ${q.x},${q.y}${q.note ? `: ${q.note}` : ''}`);
		return [`[${c.status}] ${c.id}  ${c.project}/${c.asset} v${c.v} @ ${c.timecode} (${c.t}s)${pin}${drw}`, `    ${c.author}: ${c.text}`, ...pinLines, ...c.replies.map((r) => `      > ${r.author}: ${r.text}`)].join('\n');
	}).join('\n');
}
function projectList() {
	const lines = [];
	for (const id of S.ids()) {
		const p = S.load(id);
		lines.push(`${id}  "${p.title}"  (${p.comments.filter((c) => c.status === 'open').length} open comments)`);
		for (const a of p.assets) for (const v of a.versions) lines.push(`   ${a.id} v${v.n}  ${(v.status || '-').padEnd(12)} ${v.dur ?? '?'}s  ${v.name}`);
	}
	return lines.join('\n') || 'no projects';
}
function addVideos(project, files, asset, title) {
	const p = S.findProject(project) || S.create(project);
	return files.map((f) => {
		if (!fs.statSync(f, { throwIfNoEntry: false })?.isFile()) throw new HttpError(400, `not a file: ${f}`);
		const r = S.addVideo(p.id, path.resolve(f), path.basename(f), { asset, title });
		return `${p.id}/${r.asset} v${r.v}  ${f}`;
	});
}
function reply(id, text, by = 'Claude', resolve = false) {
	const { p } = S.findComment(id);
	S.patchComment(p.id, id, { reply: text, author: by, ...(resolve ? { status: 'resolved' } : {}) });
	return `replied to ${id}${resolve ? ' and resolved it' : ''}`;
}
function setResolved(id, reopen = false, by = 'Claude') {
	const { p } = S.findComment(id);
	S.patchComment(p.id, id, { status: reopen ? 'open' : 'resolved', author: by });
	return `${reopen ? 'reopened' : 'resolved'} ${id}`;
}
function setStatus(project, asset, status, version) {
	const p = S.findProject(project);
	if (!p) throw new HttpError(404, `no project '${project}'`);
	const v = S.setStatus(p.id, asset, status, version);
	return `${p.id}/${asset} v${v.n}: ${v.status || 'none'}`;
}

// ---------------------------------------------------------------- serve
async function serve() {
	const build = path.join(APP, 'build', 'index.js');
	if (!fs.existsSync(build)) {
		console.log('First run: building the app (once)...');
		const r = spawnSync('npm run build', { cwd: APP, stdio: 'inherit', shell: true });
		if (r.status !== 0) die('build failed');
	}
	const port = opt.port || process.env.PORT || '8765';
	Object.assign(process.env, {
		PORT: String(port), HOST: opt.share ? '0.0.0.0' : '127.0.0.1', REVIEWROOM_DATA: root,
		REVIEWROOM_SHARE: opt.share ? '1' : '', BODY_SIZE_LIMIT: 'Infinity'
	});
	const url = `http://127.0.0.1:${port}/`;
	console.log(`Review Room ${VERSION}  data: ${root}\n  open        ${url}`);
	if (opt.share) {
		const k = S.key();
		const ip = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal)?.address;
		if (ip) console.log(`  share (LAN) http://${ip}:${port}/?key=${k}`);
		console.log(`  share (internet): run a tunnel to port ${port} (see README), then add ?key=${k} to its address`);
	}
	console.log('  Ctrl+C to stop');
	await import(pathToFileURL(build).href);
	if (opt.open) {
		const o = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
		spawn(o[0], o[1], { detached: true, stdio: 'ignore' }).unref();
	}
}

// ---------------------------------------------------------------- MCP server (JSON-RPC 2.0 over stdio, one message per line)
const TOOLS = [
	{ name: 'list_projects', description: 'List review projects with their videos, versions and review status.', inputSchema: { type: 'object', properties: {} } },
	{
		name: 'list_comments',
		description: 'List review comments (fix requests) with timecode, pin position, drawings and replies. Open comments are the to-do list.',
		inputSchema: { type: 'object', properties: { project: { type: 'string', description: 'project id or title' }, asset: { type: 'string', description: 'video id' }, open_only: { type: 'boolean', default: true } } }
	},
	{
		name: 'get_frame',
		description: 'Image of the exact frame a comment was made on, with its pin and drawn marks boxed in red. Look at it before fixing.',
		inputSchema: { type: 'object', properties: { comment_id: { type: 'string' } }, required: ['comment_id'] }
	},
	{
		name: 'reply',
		description: 'Reply to a comment (say what changed, in plain words). Set resolve only after the fix is rendered and checked.',
		inputSchema: { type: 'object', properties: { comment_id: { type: 'string' }, text: { type: 'string' }, resolve: { type: 'boolean', default: false }, author: { type: 'string', default: 'Claude' } }, required: ['comment_id', 'text'] }
	},
	{ name: 'resolve', description: 'Resolve (or reopen) a comment.', inputSchema: { type: 'object', properties: { comment_id: { type: 'string' }, reopen: { type: 'boolean', default: false } }, required: ['comment_id'] } },
	{
		name: 'add_comment',
		description: 'Leave a review note on a frame (e.g. an AI QC pass). Mark spots with pins (each with its own note) and/or drawn shapes. Coordinates are 0-1 fractions of the frame, 0,0 = top left.',
		inputSchema: {
			type: 'object',
			properties: {
				project: { type: 'string' }, asset: { type: 'string' }, t: { type: 'number', description: 'seconds' }, text: { type: 'string', description: 'the note (may be empty if every pin has a note)' },
				version: { type: 'integer', description: 'default: latest' },
				pins: { type: 'array', maxItems: 20, items: { type: 'object', properties: { x: { type: 'number' }, y: { type: 'number' }, note: { type: 'string' } }, required: ['x', 'y'] } },
				draw: {
					type: 'array',
					description: 'shapes: arrow = [from, to], rect/ellipse = two corners, pen = many points',
					items: { type: 'object', properties: { tool: { type: 'string', enum: ['pen', 'arrow', 'rect', 'ellipse'] }, c: { type: 'string', default: '#ff3b30' }, w: { type: 'integer', minimum: 1, maximum: 4, default: 2 }, pts: { type: 'array', items: { type: 'array', items: { type: 'number' } } } }, required: ['tool', 'pts'] }
				},
				x: { type: 'number', description: 'single pin (older form; prefer pins)' }, y: { type: 'number' }, author: { type: 'string', default: 'Claude' }
			},
			required: ['project', 'asset', 't']
		}
	},
	{
		name: 'add_video',
		description: 'Upload a rendered video file. With asset: becomes the next version of that video (comments stay tied to their version).',
		inputSchema: { type: 'object', properties: { project: { type: 'string' }, file: { type: 'string', description: 'absolute path' }, asset: { type: 'string' }, title: { type: 'string' } }, required: ['project', 'file'] }
	},
	{
		name: 'set_status',
		description: `Set a version's review status: ${STATUSES.join(', ')} or none.`,
		inputSchema: { type: 'object', properties: { project: { type: 'string' }, asset: { type: 'string' }, status: { type: 'string', enum: [...STATUSES, 'none'] }, version: { type: 'integer' } }, required: ['project', 'asset', 'status'] }
	}
];
function callTool(name, a) {
	const text = (t) => ({ content: [{ type: 'text', text: t }] });
	switch (name) {
		case 'list_projects':
			return text(projectList());
		case 'list_comments':
			return text(commentText(commentList({ project: a.project, asset: a.asset, open: a.open_only !== false })));
		case 'get_frame': {
			const out = path.join(os.tmpdir(), `reviewroom-${a.comment_id}.jpg`);
			const r = S.frame(a.comment_id, out);
			const data = fs.readFileSync(out).toString('base64');
			fs.rmSync(out, { force: true });
			return { content: [{ type: 'image', data, mimeType: 'image/jpeg' }, { type: 'text', text: commentText(commentList({ project: r.project }).filter((c) => c.id === a.comment_id)) }] };
		}
		case 'reply':
			return text(reply(a.comment_id, a.text, a.author || 'Claude', !!a.resolve));
		case 'resolve':
			return text(setResolved(a.comment_id, !!a.reopen));
		case 'add_comment': {
			const p = S.findProject(a.project);
			if (!p) throw new HttpError(404, `no project '${a.project}'`);
			const c = S.addComment(p.id, { asset: a.asset, v: a.version, t: a.t, x: a.x, y: a.y, pins: a.pins, draw: a.draw, text: a.text || '', author: a.author || 'Claude' });
			return text(`added ${c.id} on ${p.id}/${c.asset} v${c.v} @ ${c.t}s${c.pins?.length ? ` with ${c.pins.length} pin(s)` : ''}${c.draw?.length ? `, ${c.draw.length} mark(s)` : ''}`);
		}
		case 'add_video':
			return text(addVideos(a.project, [a.file], a.asset, a.title).join('\n'));
		case 'set_status':
			return text(setStatus(a.project, a.asset, a.status, a.version));
	}
	throw new HttpError(404, `unknown tool ${name}`);
}
function mcp() {
	const send = (m) => process.stdout.write(JSON.stringify(m) + '\n');
	let buf = '';
	process.stdin.setEncoding('utf8');
	process.stdin.on('data', (chunk) => {
		buf += chunk;
		let i;
		while ((i = buf.indexOf('\n')) >= 0) {
			const line = buf.slice(0, i).trim();
			buf = buf.slice(i + 1);
			if (!line) continue;
			let m;
			try {
				m = JSON.parse(line);
			} catch {
				send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
				continue;
			}
			if (m.id === undefined) continue; // notifications
			const ok = (result) => send({ jsonrpc: '2.0', id: m.id, result });
			try {
				if (m.method === 'initialize')
					ok({
						protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'review-room', version: VERSION },
						instructions: 'Review Room holds video cuts and timecoded feedback. Open comments are fix tasks. Loop: list_comments, get_frame for each (read every pin note and the replies), fix in the source, render, add_video with the same asset (becomes the next version), check it, reply saying what changed, resolve only what you fixed and checked, then set_status needs-review. Coordinates are 0-1 fractions of the frame (0,0 top left). Full guide: AGENTS.md in the app folder.'
					});
				else if (m.method === 'ping') ok({});
				else if (m.method === 'tools/list') ok({ tools: TOOLS });
				else if (m.method === 'tools/call') {
					try {
						ok(callTool(m.params?.name, m.params?.arguments || {}));
					} catch (e) {
						ok({ content: [{ type: 'text', text: `error: ${e.message}` }], isError: true });
					}
				} else send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: `method not found: ${m.method}` } });
			} catch (e) {
				send({ jsonrpc: '2.0', id: m.id, error: { code: -32603, message: e.message } });
			}
		}
	});
}

// ---------------------------------------------------------------- setup (first run after install)
function setup() {
	const ok = (m) => console.log('  ✔ ' + m), warn = (m) => console.log('  ! ' + m);
	console.log(`Review Room ${VERSION} setup\n`);
	const major = Number(process.versions.node.split('.')[0]);
	(major >= 20 ? ok : warn)(`Node ${process.versions.node}${major >= 20 ? '' : ' (needs 20 or newer)'}`);
	for (const t of ['ffmpeg', 'ffprobe']) {
		const r = spawnSync(t, ['-version'], { encoding: 'utf8' });
		if (r.status === 0) ok(t);
		else warn(`${t} not found. Install it (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Linux: apt install ffmpeg)`);
	}
	fs.mkdirSync(path.join(root, 'projects'), { recursive: true });
	ok(`data folder: ${root}`);
	if (!fs.existsSync(path.join(APP, 'build', 'index.js'))) warn('web app not built yet; it builds on the first "reviewroom serve"');
	else ok('web app built');

	// register the MCP server for Claude Code (user level, every project)
	const bin = path.join(APP, 'bin', 'reviewroom.js');
	const args = [bin, 'mcp', ...(opt.data ? ['--data', root] : [])];
	if (opt['no-mcp']) warn('skipped MCP registration (--no-mcp)');
	else {
		const quote = (s) => (/\s/.test(s) ? `"${s}"` : s);
		spawnSync('claude', ['mcp', 'remove', '-s', 'user', 'review-room'], { shell: true, stdio: 'ignore' });
		const r = spawnSync('claude', ['mcp', 'add', '-s', 'user', 'review-room', '--', quote(process.execPath), ...args.map(quote)], { shell: true, encoding: 'utf8' });
		if (r.status === 0) ok('MCP server registered with Claude Code (claude mcp add)');
		else {
			// no claude CLI on PATH (e.g. only the desktop app): write the same entry the CLI would
			const cfg = path.join(os.homedir(), '.claude.json');
			try {
				const j = fs.existsSync(cfg) ? JSON.parse(fs.readFileSync(cfg, 'utf8')) : {};
				if (fs.existsSync(cfg)) fs.copyFileSync(cfg, cfg + '.bak-reviewroom');
				j.mcpServers ??= {};
				j.mcpServers['review-room'] = { type: 'stdio', command: process.execPath, args, env: {} };
				fs.writeFileSync(cfg, JSON.stringify(j, null, 2));
				ok(`MCP server registered for Claude Code in ${cfg}`);
			} catch (e) {
				warn(`could not register the MCP server (${e.message}). Add it by hand: claude mcp add -s user review-room -- node "${bin}" mcp`);
			}
		}
		console.log('    Other MCP clients: command "node", args ' + JSON.stringify(args));
	}
	console.log(`
Next:
  reviewroom serve --open          open the review app (this computer only)
  reviewroom serve --share         also share it on your network (prints a link with a key)
  Ask your AI: "add <video file> to Review Room" or "fix the open Review Room notes".
  Start a new Claude session so it picks up the MCP tools. AI guide: ${path.join(APP, 'AGENTS.md')}`);
}

// ---------------------------------------------------------------- dispatch
try {
	switch (cmd) {
		case 'serve':
			await serve();
			break;
		case 'setup':
			setup();
			break;
		case 'mcp':
			mcp();
			break;
		case 'add':
			if (!opt.project || !pos.length) die('usage: add VIDEO... --project NAME [--asset ID] [--title T]');
			console.log(addVideos(opt.project, pos, opt.asset, opt.title).join('\n'));
			break;
		case 'list':
			console.log(projectList());
			break;
		case 'comments': {
			const list = commentList({ project: opt.project, asset: opt.asset, open: opt.open });
			console.log(opt.json ? JSON.stringify(list, null, 1) : commentText(list));
			break;
		}
		case 'reply':
			if (pos.length < 2) die('usage: reply ID "text" [--by NAME] [--resolve]');
			console.log(reply(pos[0], pos[1], opt.by || 'Claude', !!opt.resolve));
			break;
		case 'resolve':
			console.log(setResolved(pos[0], !!opt.reopen, opt.by || 'Claude'));
			break;
		case 'status':
			if (pos.length < 3) die(`usage: status PROJECT ASSET ${STATUSES.join('|')}|none [--version N]`);
			console.log(setStatus(pos[0], pos[1], pos[2], opt.version));
			break;
		case 'frame': {
			const r = S.frame(pos[0], path.resolve(opt.o || `frame_${pos[0]}.jpg`));
			console.log(`${r.file}  (${r.comment.author}: ${r.comment.text})`);
			break;
		}
		case 'key':
			console.log(S.key(!!opt.new));
			break;
		default:
			console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 10).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
	}
} catch (e) {
	if (e instanceof HttpError) die(e.message);
	throw e;
}
