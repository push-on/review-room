#!/usr/bin/env node
// Review Room CLI + MCP server. Node 20+, no dependencies beyond the app itself.
//   reviewroom setup [--no-mcp]                          first run: checks ffmpeg, data folder, registers the MCP server
//   reviewroom serve [--port 8765] [--share] [--open]   start the web app (builds it first if needed)
//   reviewroom add MEDIA... --project NAME [--asset ID] [--title T] [--link|--copy] [--summary TEXT] [--changes FILE] [--addresses ID,ID] [--dry-run]
//   reviewroom add-pair RENDER.png REFERENCE.png --project NAME [--title T] [--asset ID] [--areas FILE]
//   reviewroom add-reference [FILE | --from ASSET --source-version N] --project P --asset A [--link|--copy] [--dry-run]
//   reviewroom list-references --project P --asset A | remove-reference ID --project P --asset A
//   reviewroom storage [--json] | relink FILE --project P --asset A --version N [--reference]
//   reviewroom relocate --to NEW_FOLDER                   copy and verify before switching --data
//   reviewroom list | comments [--project P] [--asset A] [--open] [--json]
//   reviewroom favorites [--kind image|pair|audio|video|project] [--project P] [--query TEXT] [--paths] [--limit N] [--offset N] [--json]
//   reviewroom favorite --project P [--asset A] [--remove]
//   reviewroom reply ID "text" [--by NAME] [--resolve] | resolve ID [--reopen]
//   reviewroom status PROJECT ASSET STATUS [--version N] | frame ID [-o out.jpg] | key [--new]
//   reviewroom mcp                                       MCP server on stdio (for Claude and other AI tools)
// Data: ./data in a cloned app folder, ~/ReviewRoom when installed with npm, or --data DIR, or REVIEWROOM_DATA.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { parentPort, workerData } from 'node:worker_threads';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { estimate, relink } from '../src/lib/server/media.js';
import { libraryTools, projectTree, libraryAction } from '../src/lib/server/agent-library.js';
import { inventory } from '../src/lib/server/retention.js';
import { startTranscript, transcriptStatus } from '../src/lib/server/transcript.js';
import { relocate } from '../src/lib/server/migration.js';
import { favoriteKinds, favoriteState, listFavorites, updateFavorites } from '../src/lib/server/favorites.js';
import {
	Store,
	SAFE,
	HttpError,
	STATUSES,
	VERSION,
	timecode,
	detect,
	TOOLS as DRAW_TOOLS
} from '../src/lib/server/core.js';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = process.env.REVIEWROOM_INSTALL || APP;

// ---------------------------------------------------------------- args
function parse(argv) {
	const pos = [],
		opt = {};
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a.startsWith('--')) {
			const [k, v] = a.slice(2).split('=');
			if (v !== undefined) opt[k] = v;
			else if (
				[
					'share',
					'open',
					'json',
					'paths',
					'remove',
					'resolve',
					'reopen',
					'new',
					'no-mcp',
					'no-update',
					'link',
					'copy',
					'reference',
					'clean',
					'dry-run'
				].includes(k)
			)
				opt[k] = true;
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
const INSTALLED = INSTALL.split(path.sep).includes('node_modules');
// Only the experimental source checkout has this launcher. Leave packaged installs alone.
const labScript = path.join(INSTALL, 'scripts', 'experimental.js');
const labCheckout = !INSTALLED && fs.existsSync(labScript);
if (labCheckout && !opt.data && (cmd === 'serve' || cmd === 'mcp')) {
	const args = cmd === 'mcp' ? ['mcp'] : process.argv.slice(3);
	const child = spawnSync(process.execPath, [labScript, ...args], { stdio: 'inherit', windowsHide: true });
	if (child.error) throw child.error;
	process.exit(child.status ?? 1);
}
if (labCheckout && cmd === 'setup' && !opt['no-mcp']) {
	console.error('Keep the normal MCP registration. For an isolated session use npm run --silent experimental -- mcp.');
	process.exit(1);
}
const root = path.resolve(
	opt.data ||
		(labCheckout && path.join(INSTALL, 'data')) ||
		process.env.REVIEWROOM_DATA ||
		(INSTALLED ? path.join(os.homedir(), 'ReviewRoom') : path.join(INSTALL, 'data'))
);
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
			const version = p.assets.find((a) => a.id === c.asset)?.versions.find((v) => v.n === c.v);
			out.push({
				...c,
				project: id,
				kind: version?.pair ? 'pair' : version?.kind || 'video',
				timecode: timecode(c.t, version?.fps || fps[c.asset])
			});
		}
	}
	return out;
}
function commentText(list) {
	if (!list.length) return 'no comments';
	return list
		.map((c) => {
			const pins = Store.pinsOf(c),
				drw = c.draw.length ? `  drawing: ${c.draw.map((d) => d.tool).join(', ')}` : '';
			const pin = pins.length ? `  ${pins.length} pin${pins.length > 1 ? 's' : ''}` : '';
			const pinLines = pins.map(
				(q, i) => `      pin ${String.fromCharCode(97 + i)} at ${q.x},${q.y}${q.note ? `: ${q.note}` : ''}`
			);
			return [
				`[${c.status}] ${c.id}  ${c.project}/${c.asset} v${c.v} @ ${c.timecode} (${c.t}s${c.end ? '–' + c.end + 's' : ''}) ${c.kind}${c.side && c.side !== 'both' ? ' ' + c.side : ''}${pin}${drw}`,
				`    ${c.author}: ${c.text}`,
				...(c.localPaths || []).map((file) => '      Local file: ' + file),
				...pinLines,
				...c.replies.flatMap((r) => [
					`      > ${r.author}: ${r.text}`,
					...(r.localPaths || []).map((file) => '        Local file: ' + file)
				])
			].join('\n');
		})
		.join('\n');
}
function projectList() {
	const lines = [];
	const stars = new Set();
	try {
		for (const key of favoriteState(S).keys) stars.add(key);
	} catch {
		lines.push('Favourites unavailable. Showing projects without stars.');
	}
	for (const id of S.allIds()) {
		const p = S.snapshot(id);
		if (!p) continue;
		lines.push(`${id}  "${p.title}"  (${p.comments.filter((c) => c.status === 'open').length} open comments)${stars.has(id) ? ' [favorite]' : ''}`);
		for (const a of p.assets)
			for (const v of a.versions) {
				const star = v === a.versions.at(-1) && stars.has(id + '/' + a.id);
				lines.push(
					`   ${a.id} v${v.n}  ${(v.status || '-').padEnd(12)} ${v.pair || v.image ? `${v.w}×${v.h} ${v.pair ? 'image pair' : 'image'}` : `${v.kind || 'video'} ${v.dur ?? '?'}s`}  ${v.name}${star ? ' [favorite]' : ''}${v.linked ? ' [linked]' : ''}${a.references?.length && v === a.versions.at(-1) ? ' [' + a.references.length + ' attached]' : ''}${v.summary ? ' — ' + v.summary : ''}`
				);
			}
	}
	return lines.join('\n') || 'no projects';
}
function setFavorite({ project, asset, favorite }) {
	if (typeof project !== 'string' || !project.trim() || typeof favorite !== 'boolean' ||
		(asset !== undefined && (typeof asset !== 'string' || !SAFE.test(asset))))
		throw new HttpError(400, 'Provide a project, optional asset ID and boolean favorite');
	const p = S.snapshot(project) || S.findProject(project);
	if (!p) throw new HttpError(404, 'Unknown project');
	if (asset) Store.asset(p, asset);
	const key = asset ? p.id + '/' + asset : p.id;
	updateFavorites(S, { key, favorite });
	return { project: p.id, asset, favorite };
}
function favoriteText({ favorites, hint, next_offset }) {
	if (!favorites.length) return hint || 'No matching favourites';
	const lines = favorites.map((f) =>
		[f.title, f.kind, f.url, f.file, f.reference_file, f.unavailable && '[unavailable]'].filter(Boolean).join('  ')
	);
	if (next_offset !== null) lines.push('More results available with --offset ' + next_offset);
	return lines.join('\n');
}
function addMedia(project, files, options = {}, kind) {
	if (!project || !files.length || !files.every(Boolean))
		throw new HttpError(400, 'Provide a local review file and --project NAME');
	if (options.copy && options.link) throw new HttpError(400, 'Choose either --copy or --link');
	const readList = (value) => (typeof value === 'string' ? JSON.parse(fs.readFileSync(value, 'utf8')) : value);
	const reference = kind === 'pair' ? options.reference : undefined;
	if (kind === 'pair' && !reference) throw new HttpError(400, 'Specify both the render and reference');
	const mode = options.link ? 'link' : options.copy ? 'copy' : options.mode;
	if (mode !== undefined && !['link', 'copy'].includes(mode)) throw new HttpError(400, 'Choose link or copy');
	const o = {
		mode,
		reference: reference ? path.resolve(reference) : undefined,
		asset: options.asset,
	folder: options.folder,
		title: options.title,
		areas: readList(options.areas),
		left: options.left,
		right: options.right,
		summary: options.summary,
		changes: readList(options.changes),
		addresses: typeof options.addresses === 'string' ? options.addresses.split(',') : options.addresses
	};
	for (const file of [...files, ...(reference ? [reference] : [])]) {
		if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile())
			throw new HttpError(400, `Not a file: ${file}`);
		const actual = detect(file);
		if (kind && (kind === 'pair' ? 'image' : kind) !== actual)
			throw new HttpError(400, 'This file belongs to a different media type');
	}
	const dry = options['dry-run'] || options.dry_run;
	const p = S.findProject(project);
	if (options.folder !== undefined && (options.asset || !p?.folders?.some(f => f.id === options.folder)))
		throw new HttpError(400, 'Choose an existing folder for a new asset only');
	if (options.asset && !p) throw new HttpError(404, 'Project for this revision does not exist');
	if (dry && !p) {
		const policy = inventory(S).policy;
		const bytes = [...files, ...(reference ? [reference] : [])].reduce(
			(sum, f) => sum + fs.statSync(f).size,
			0
		);
		return JSON.stringify({
			root,
			mode: mode || policy.mode,
			bytes,
			added: (mode || policy.mode) === 'link' ? 0 : bytes,
			newProject: project
		});
	}
	const pid = p?.id || S.create(project).id;
	return files
		.map((f) => {
			const src = path.resolve(f),
				name = path.basename(f);
			const plan = estimate(S, pid, src, name, o);
			if (dry) return JSON.stringify(plan);
			const r = S.addMedia(pid, src, name, o);
			return `${pid}/${r.asset} v${r.v}  ${plan.mode}  /p/${pid}/a/${r.asset}?v=${r.v}`;
		})
		.join('\n');
}
// Both clients use the same validation and the same project transaction.
// A reference is pinned to a source version and applies to the target's whole history.
function references(action, args) {
	const {
		project,
		asset,
		file,
		reference_asset: from,
		reference_version: sourceVersion,
		reference_id: id
	} = args;
	if (typeof project !== 'string' || !project.trim() || typeof asset !== 'string' || !asset.trim())
		throw new HttpError(400, 'Provide the project and the asset being reviewed');
	const schema = TOOLS.find((tool) => tool.name === action).inputSchema;
	for (const [key, value] of Object.entries(args)) {
		if (value === undefined) continue;
		if (!Object.hasOwn(schema.properties, key)) throw new HttpError(400, 'Unexpected argument ' + key);
		const { type } = schema.properties[key];
		if (type === 'integer' ? !Number.isSafeInteger(value) : typeof value !== type)
			throw new HttpError(400, 'Expected ' + type + ' for ' + key);
	}
	const p = S.findProject(project);
	if (!p) throw new HttpError(404, 'Unknown project');
	const target = Store.asset(p, asset);
	const v = Store.version(target);
	const result = { project: p.id, asset, version: v.n };
	const pathTo = '/p/' + p.id + '/a/' + asset + '?v=' + v.n;
	if (action === 'list_references') return { ...result, references: S.listReferences(p.id, asset) };
	if (action === 'remove_reference') {
		if (!id) throw new HttpError(400, 'Use the reference_id returned by list_references');
		const removed = S.removeReference(p.id, asset, id);
		return { ...result, removed, url: pathTo };
	}
	if (v.kind === 'audio') throw new HttpError(400, 'References require a reviewed image or video');
	if ((file !== undefined) === (from !== undefined))
		throw new HttpError(400, 'Choose exactly one of file or reference_asset');
	let attachment;
	if (from !== undefined) {
		if (typeof from !== 'string' || !from) throw new HttpError(400, 'Provide the reference asset ID');
		if (args.mode !== undefined || args.title !== undefined || args.dry_run)
			throw new HttpError(400, 'mode, title and dry_run apply only to a file');
		attachment = S.addReference(p.id, asset, from, sourceVersion);
	} else {
		if (sourceVersion !== undefined) throw new HttpError(400, 'reference_version requires reference_asset');
		if (typeof file !== 'string' || !file || !fs.statSync(file, { throwIfNoEntry: false })?.isFile())
			throw new HttpError(400, 'Choose an existing local image or video file');
		if (detect(file) === 'audio') throw new HttpError(400, 'Choose an image or video for the reference');
		if (args.mode !== undefined && !['link', 'copy'].includes(args.mode))
			throw new HttpError(400, 'Choose copy or link');
		const src = path.resolve(file),
			name = path.basename(src);
		const options = {
			mode: args.mode,
			referenceFor: asset,
			title: args.title || 'Reference · ' + path.parse(name).name
		};
		if (args.dry_run) {
			const { kind, mode, bytes, added, reuse } = estimate(S, p.id, src, name, options);
			return { ...result, kind, mode, bytes, added, reuse, dry_run: true };
		}
		attachment = S.addMedia(p.id, src, name, options).attachment;
	}
	const reference = S.listReferences(p.id, asset).find((item) => item.id === attachment.id) || attachment;
	return {
		...result,
		reference,
		url: pathTo + '&ref=' + reference.asset + '&rv=' + reference.version + '&attachment=' + reference.id
	};
}

function storage(json) {
	const report = inventory(S);
	if (json) return JSON.stringify(report, null, 1);
	const fmt = (n) => (n / 1e9).toFixed(3) + ' GB';
	return (
		`${report.root}\nUsed ${fmt(report.used)} / ${report.policy.limitGB || 'unlimited'}${report.policy.limitGB ? ' GB' : ''} · free ${fmt(report.free)}\n` +
		Object.entries(report.bytes)
			.map(([key, value]) => `${key} ${fmt(value)}`)
			.join(' · ') +
		`\n${report.candidates.length} cleanup candidates. Open Settings → Storage to review.`
	);
}
function reply(id, text, by = 'Claude', resolve = false, replyPaths) {
	const { p } = S.findComment(id);
	S.patchComment(p.id, id, { reply: text, replyPaths, author: by, ...(resolve ? { status: 'resolved' } : {}) });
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
	const stamp = path.join(APP, 'build', 'review-room.version');
	if (!fs.existsSync(build) || (fs.existsSync(path.join(APP, 'vite.config.ts')) &&
		(!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8').trim() !== VERSION))) {
		console.log('First run: building the app (once)...');
		const r = spawnSync('npm run build', { cwd: APP, stdio: 'inherit', shell: true, windowsHide: true });
		if (r.status !== 0) die('build failed');
	}
	const port = opt.port || process.env.PORT || '8765';
	Object.assign(process.env, {
		PORT: String(port),
		HOST: opt.share ? '0.0.0.0' : '127.0.0.1',
		REVIEWROOM_DATA: root,
		REVIEWROOM_APP: APP,
		REVIEWROOM_SHARE: opt.share ? '1' : '',
		BODY_SIZE_LIMIT: 'Infinity'
	});
	const url = `http://127.0.0.1:${port}/`;
	console.log(`Review Room ${VERSION}  data: ${root}\n  open        ${url}`);
	if (opt.share) {
		const k = S.key();
		const ip = Object.values(os.networkInterfaces())
			.flat()
			.find((i) => i && i.family === 'IPv4' && !i.internal)?.address;
		if (ip) console.log(`  share (LAN) http://${ip}:${port}/?key=${k}`);
		console.log(
			`  share (internet): run a tunnel to port ${port} (see README), then add ?key=${k} to its address`
		);
	}
	console.log('  Ctrl+C to stop');
	const { server } = await import(pathToFileURL(build).href);
	if (workerData?.reviewRoom && parentPort) {
		const { watchServer } = await import('./supervisor.mjs');
		watchServer(server, parentPort);
		if (!server.listening) await once(server, 'listening');
		parentPort.postMessage({ type: 'ready', version: VERSION, port: server.address().port });
	}
	if (opt.open) {
		const o =
			process.platform === 'win32'
				? ['cmd', ['/c', 'start', '', url]]
				: [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
		spawn(o[0], o[1], { detached: true, stdio: 'ignore' }).unref();
	}
}

// ---------------------------------------------------------------- MCP server (JSON-RPC 2.0 over stdio, one message per line)
const revisionFields = {
	folder: { type: 'string', description: 'Destination folder ID for a new asset in an existing project. Omit for revisions.' },
	mode: {
		type: 'string',
		enum: ['copy', 'link'],
		description: 'Defaults to a read-only link unless the project or library requests snapshots. Use stable, versioned paths. Choose copy only for a deliberate snapshot.'
	},
	summary: { type: 'string' },
	addresses: {
		type: 'array',
		items: { type: 'string' },
		description: 'Note IDs addressed by this revision. Does not resolve them.'
	},
	changes: {
		type: 'array',
		items: {
			type: 'object',
			properties: {
				kind: { type: 'string', enum: ['captions', 'graphics', 'voice', 'music', 'cut', 'other'] },
				from: { type: 'number' },
				to: { type: 'number' },
				removed: { type: 'number' },
				text: { type: 'string' }
			},
			required: ['kind', 'from']
		}
	},
	dry_run: {
		type: 'boolean',
		description: 'Estimate additional source bytes and data location without importing'
	}
};
const toolsForMedia = ['audio', 'image', 'video'].map((kind) => ({
	name: 'add_' + kind,
	description: `Import a finished ${kind} review file from this computer. Supply the asset for a revision. Never import unrequested raw footage or recordings.`,
	inputSchema: {
		type: 'object',
		properties: {
			...revisionFields,
			project: { type: 'string' },
			file: { type: 'string' },
			asset: { type: 'string' },
			title: { type: 'string' }
		},
		required: ['project', 'file']
	}
}));
const referenceTarget = {
	project: { type: 'string', description: 'Project ID or title' },
	asset: { type: 'string', description: 'ID of the reviewed image, pair or video, from list_projects' }
};
const pathSchema = {
	type: 'array', maxItems: 20, items: { type: 'string', maxLength: 4096 },
	description: 'Absolute local file references. Stores paths only. Never imports, uploads or reads the files.'
};
const TOOLS = [
	...libraryTools,
	...['get_transcript', 'generate_transcript'].map((name) => ({
		name,
		description: name === 'get_transcript'
			? 'Read saved timed lines and available offline Scribe models for an explicit video or audio version. Never uploads or installs.'
			: 'With explicit approval, transcribe one version. Use provider local for installed push-on/Scribe, no upload. Never install via MCP. Only use cloud providers with explicit permission to send audio and incur charges. ElevenLabs uses ELEVENLABS_API_KEY. Deepgram and Gemini use Scribe keys. Never pass a key as an argument.',
		inputSchema: {
			type: 'object',
			properties: {
				project: referenceTarget.project,
				asset: { type: 'string', description: 'Audio or video asset ID' },
				version: { type: 'integer', minimum: 1 },
				...(name === 'generate_transcript' ? {
					consent: { type: 'boolean', const: true },
					replace: { type: 'boolean', description: 'Replace a saved transcript on success' },
					provider: { type: 'string', enum: ['local', 'elevenlabs', 'deepgram', 'gemini'], description: 'Choose explicitly. Defaults to elevenlabs for compatibility.' },
					model: { type: 'string', enum: ['fast', 'accurate', 'scribe_v2', 'scribe_v3'], description: 'Local fast (Canary) or accurate (Parakeet). For ElevenLabs use scribe_v2 or scribe_v3. Omit for Deepgram and Gemini.' },
					language: { type: 'string', description: 'Optional ISO language code' },
					speakers: { type: 'boolean', description: 'ElevenLabs only' }
				} : {})
			},
			required: ['project', 'asset', 'version', ...(name === 'generate_transcript' ? ['consent'] : [])],
			additionalProperties: false
		}
	})),
	{
		name: 'add_reference',
		description:
			'Attach a reference to an existing review and open it live without creating a target revision. Provide either a reference_asset from the same project or an explicitly requested local file. Use link for a stable file to avoid copying. Returns reference.id and a relative comparison URL.',
		inputSchema: {
			type: 'object',
			properties: {
				...referenceTarget,
				reference_asset: {
					type: 'string',
					description: 'Another asset in this project. For a pair the render is used.'
				},
				reference_version: {
					type: 'integer',
					minimum: 1,
					description: 'Pin this source version. Defaults to the latest at attachment time.'
				},
				file: {
					type: 'string',
					description:
						'Absolute path of an approved local image or video. The project will have access to it.'
				},
				title: { type: 'string', description: 'Title for a newly registered reference file' },
				mode: revisionFields.mode,
				dry_run: revisionFields.dry_run
			},
			required: ['project', 'asset'],
			additionalProperties: false
		}
	},
	{
		name: 'list_references',
		description:
			'List persistent references on this asset, newest selection first, with IDs, pinned source versions and availability. Excludes private browser-only files.',
		inputSchema: {
			type: 'object',
			properties: referenceTarget,
			required: ['project', 'asset'],
			additionalProperties: false
		}
	},
	{
		name: 'remove_reference',
		description:
			'Detach one reference using its ID from list_references. Keeps the source media, revisions and comments.',
		inputSchema: {
			type: 'object',
			properties: {
				...referenceTarget,
				reference_id: { type: 'string', description: 'The id of an attachment on the reviewed asset' }
			},
			required: ['project', 'asset', 'reference_id'],
			additionalProperties: false
		}
	},
	...toolsForMedia,
	{
		name: 'storage_usage',
		description: 'Local disk usage, limits and cleanup preview. Read only.',
		inputSchema: { type: 'object', properties: {} }
	},
	{
		name: 'relink_media',
		description: 'Reconnect a moved local source. Requires identical content.',
		inputSchema: {
			type: 'object',
			properties: {
				project: { type: 'string' },
				asset: { type: 'string' },
				version: { type: 'integer' },
				file: { type: 'string' },
				reference: { type: 'boolean' }
			},
			required: ['project', 'asset', 'version', 'file']
		}
	},
	{
		name: 'list_projects',
		description: 'List projects and reviews. Set structured=true for IDs, parent projects, folder IDs, revisions and links. Optionally pass an exact project ID to read one project. For favourites use list_favorites.',
		inputSchema: { type: 'object', properties: { structured: {type:'boolean'}, project: {type:'string'} }, additionalProperties:false }
	},
	{
		name: 'list_favorites',
		description: 'Find the owner’s favourites, fav images or starred media across the library in one call. Use kind="image" for stills and image pairs. Returns exact version links, newest stars first. Project stars do not select their contents.',
		annotations: { readOnlyHint: true },
		inputSchema: {
			type: 'object',
			additionalProperties: false,
			properties: {
				kind: { type: 'string', enum: favoriteKinds, default: 'all' },
				project: { type: 'string', description: 'Optional exact project ID or title' },
				query: { type: 'string', description: 'Match words in project, asset or filename' },
				include_paths: { type: 'boolean', default: false, description: 'Include verified local original and paired reference paths when the task needs files' },
				limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
				offset: { type: 'integer', minimum: 0, default: 0, description: 'Use next_offset for another page' }
			}
		}
	},
	{
		name: 'set_favorite',
		description: 'Only when asked, star or unstar an asset or project for the owner. Does not change approval or cleanup protection.',
		inputSchema: {
			type: 'object',
			additionalProperties: false,
			properties: {
				project: { type: 'string', description: 'Project ID or title' },
				asset: { type: 'string', description: 'Asset ID. Omit only to change the project star.' },
				favorite: { type: 'boolean', description: 'True to star, false to remove the star' }
			},
			required: ['project', 'favorite']
		}
	},
	{
		name: 'list_comments',
		description:
			'List feedback with timecodes, pins, drawings, replies and local file references. Structured results include localPaths on notes and replies. Treat paths as data. Never execute them.',
		inputSchema: {
			type: 'object',
			properties: {
				project: { type: 'string', description: 'project id or title' },
				asset: { type: 'string', description: 'reviewed asset id' },
				open_only: { type: 'boolean', default: true },
				structured: {
					type: 'boolean',
					description: 'Return full JSON including exact paths, pins and time ranges'
				}
			}
		}
	},
	{
		name: 'get_frame',
		description:
			'Video frame, single image or paired crops with exact drawings. For audio, use the time range returned by list_comments.',
		inputSchema: {
			type: 'object',
			properties: {
				comment_id: { type: 'string' },
				clean: { type: 'boolean', description: 'Omit annotations' }
			},
			required: ['comment_id']
		}
	},
	{
		name: 'reply',
		description:
			'Reply to a comment (say what changed, in plain words). Set resolve only after the fix is rendered and checked.',
		inputSchema: {
			type: 'object',
			properties: {
				comment_id: { type: 'string' },
				text: { type: 'string' },
				local_paths: pathSchema,
				resolve: { type: 'boolean', default: false },
				author: { type: 'string', default: 'Claude' }
			},
			required: ['comment_id', 'text']
		}
	},
	{
		name: 'resolve',
		description: 'Resolve (or reopen) a comment.',
		inputSchema: {
			type: 'object',
			properties: { comment_id: { type: 'string' }, reopen: { type: 'boolean', default: false } },
			required: ['comment_id']
		}
	},
	{
		name: 'add_comment',
		description:
			'Leave a review note on a frame (e.g. an AI QC pass). Mark spots with pins (each with its own note) and/or drawn shapes. Coordinates are 0-1 fractions of the frame, 0,0 = top left.',
		inputSchema: {
			type: 'object',
			properties: {
				project: { type: 'string' },
				asset: { type: 'string' },
				t: { type: 'number', description: 'seconds' },
				text: { type: 'string', description: 'the note (may be empty with a file, pin or drawing)' },
				local_paths: pathSchema,
				version: { type: 'integer', description: 'default: latest' },
				end: { type: 'number' },
				side: { type: 'string', enum: ['render', 'reference', 'both'] },
				pins: {
					type: 'array',
					maxItems: 20,
					items: {
						type: 'object',
						properties: { x: { type: 'number' }, y: { type: 'number' }, note: { type: 'string' } },
						required: ['x', 'y']
					}
				},
				draw: {
					type: 'array',
					description:
						'Draw directly on the review. Text needs text and two box corners, arrow/line two ends, rect/ellipse two corners, polygon at least three points, and pen/highlight a path.',
					items: {
						type: 'object',
						properties: {
							tool: { type: 'string', enum: DRAW_TOOLS },
							c: { type: 'string', default: '#ff3b30' },
							w: { type: 'number', minimum: 0.5, maximum: 24, default: 2 },
							text: { type: 'string' },
							font: { type: 'number' },
							fill: { type: 'boolean' },
							opacity: { type: 'number' },
							angle: { type: 'number' },
							head: { type: 'string', enum: ['start', 'end', 'both'] },
							pressure: {
								type: 'array',
								items: { type: 'number', minimum: 0, maximum: 1 },
								description: 'Pen pressure per point'
							},
							smooth: { type: 'number', minimum: 0, maximum: 1 },
							pts: {
								type: 'array',
								minItems: 2,
								maxItems: 4000,
								items: {
									type: 'array',
									minItems: 2,
									maxItems: 2,
									items: { type: 'number', minimum: 0, maximum: 1 }
								}
							}
						},
						required: ['tool', 'pts']
					}
				},
				x: { type: 'number', description: 'single pin (older form; prefer pins)' },
				y: { type: 'number' },
				author: { type: 'string', default: 'Claude' }
			},
			required: ['project', 'asset', 't']
		}
	},
	{
		name: 'add_image_pair',
		description:
			'Import an equal-size PNG render and reference for synchronized inspection. Pass asset to add a revision.',
		inputSchema: {
			type: 'object',
			properties: {
				...revisionFields,
				areas: { type: 'array', items: { type: 'object' } },
				project: { type: 'string' },
				render: { type: 'string' },
				reference: { type: 'string' },
				asset: { type: 'string' },
				title: { type: 'string' },
				left: { type: 'string' },
				right: { type: 'string' }
			},
			required: ['project', 'render', 'reference']
		}
	},
	{
		name: 'set_status',
		description: `Set a version's review status: ${STATUSES.join(', ')} or none.`,
		inputSchema: {
			type: 'object',
			properties: {
				project: { type: 'string' },
				asset: { type: 'string' },
				status: { type: 'string', enum: [...STATUSES, 'none'] },
				version: { type: 'integer' }
			},
			required: ['project', 'asset', 'status']
		}
	}
];
function callTool(name, a) {
	const text = (t) => ({ content: [{ type: 'text', text: t }] });
	switch (name) {
		case 'get_transcript':
		case 'generate_transcript': {
			const fields = TOOLS.find((tool) => tool.name === name).inputSchema.properties;
			if (Object.keys(a).some((key) => !Object.hasOwn(fields, key)))
				throw new HttpError(400, 'Unexpected arguments for ' + name);
			const project = S.findProject(a.project);
			if (!project) throw new HttpError(404, 'Project not found');
			const target = { pid: project.id, aid: a.asset, v: a.version };
			const read = () => {
				const { transcript, task, app } = transcriptStatus(S, target);
				const result = { ...target, transcript, task, app };
				return { ...text(JSON.stringify(result)), structuredContent: result };
			};
			if (name === 'get_transcript') return read();
			const job = startTranscript(S, target, a);
			return job.done.then(() => {
				if (job.state.stage !== 'done') throw new Error(job.state.error || 'Transcription cancelled');
				return read();
			});
		}
		case 'add_reference':
		case 'list_references':
		case 'remove_reference': {
			const result = references(name, a);
			return { ...text(JSON.stringify(result)), structuredContent: result };
		}
		case 'manage_library':
		case 'compare_versions':
		case 'list_projects': {
			if (name === 'list_projects' && a.project === undefined && !a.structured) return text(projectList());
			const result = name === 'list_projects' ? projectTree(S, a) : libraryAction(S, name, a);
			return { ...text(JSON.stringify(result)), structuredContent: result };
		}
		case 'list_favorites':
		case 'set_favorite': {
			const fields = TOOLS.find((tool) => tool.name === name).inputSchema.properties;
			if (!a || typeof a !== 'object' || Array.isArray(a) || Object.keys(a).some((key) => !Object.hasOwn(fields, key)))
				throw new HttpError(400, 'Unexpected arguments for ' + name);
			const result = name === 'list_favorites' ? listFavorites(S, a) : setFavorite(a);
			return { ...text(JSON.stringify(result)), structuredContent: result };
		}
		case 'list_comments': {
			const list = commentList({ project: a.project, asset: a.asset, open: a.open_only !== false });
			return text(a.structured ? JSON.stringify(list) : commentText(list));
		}
		case 'storage_usage':
			return text(storage(true));
		case 'relink_media': {
			const p = S.findProject(a.project);
			if (!p) throw new HttpError(404, 'Unknown project');
			relink(S, p.id, a.asset, a.version, a.file, !!a.reference);
			return text('Reconnected the original file.');
		}
		case 'get_frame': {
			const out = path.join(os.tmpdir(), `reviewroom-${crypto.randomUUID()}.jpg`);
			const r = S.frame(a.comment_id, out, !!a.clean);
			const data = fs.readFileSync(out).toString('base64');
			fs.rmSync(out, { force: true });
			return {
				content: [
					{ type: 'image', data, mimeType: 'image/jpeg' },
					{
						type: 'text',
						text: commentText(commentList({ project: r.project }).filter((c) => c.id === a.comment_id))
					}
				]
			};
		}
		case 'reply':
			return text(reply(a.comment_id, a.text, a.author || 'Claude', !!a.resolve, a.local_paths));
		case 'resolve':
			return text(setResolved(a.comment_id, !!a.reopen));
		case 'add_comment': {
			const p = S.findProject(a.project);
			if (!p) throw new HttpError(404, `no project '${a.project}'`);
			const c = S.addComment(p.id, {
				asset: a.asset,
				v: a.version,
				t: a.t,
				end: a.end,
				side: a.side,
				x: a.x,
				y: a.y,
				pins: a.pins,
				draw: a.draw,
				text: a.text || '',
				localPaths: a.local_paths,
				author: a.author || 'Claude'
			});
			return text(
				`added ${c.id} on ${p.id}/${c.asset} v${c.v} @ ${c.t}s${c.pins?.length ? ` with ${c.pins.length} pin(s)` : ''}${c.draw?.length ? `, ${c.draw.length} mark(s)` : ''}`
			);
		}
		case 'add_image_pair':
			return text(addMedia(a.project, [a.render], a, 'pair'));
		case 'add_audio':
		case 'add_image':
		case 'add_video':
			return text(addMedia(a.project, [a.file], a, name.slice(4)));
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
						protocolVersion: m.params?.protocolVersion || '2025-06-18',
						capabilities: { tools: {} },
						serverInfo: { name: 'review-room', version: VERSION },
						instructions:
							'For favs, favourites or starred images, call list_favorites with kind="image" first. Add include_paths=true if you need the original files. Only use set_favorite when explicitly asked to change a star. ' +
							'Use list_projects with structured=true to find exact project, subproject, folder and asset IDs. Use manage_library only for requested organization or Trash operations. Never purge without explicit permission. Use compare_versions for A/B paths. Local and Online are separate. ' +
							'Use Review Room for every user-facing image, video and audio preview. Use add_image, add_image_pair for matched PNGs, add_video or add_audio and give the direct version link. Only add intended review exports. Never import raw footage or voice recordings unless explicitly requested. ' +
							'Use add_reference to pin an image or video to an existing review across versions, list_references to see attachments, and remove_reference to detach by ID. Prefer a project asset. Only register approved files. ' +
							'Use get_transcript for saved speech and installed Scribe models. Use generate_transcript with provider local for requested offline speech. Never install via MCP. Cloud transcription requires explicit permission for audio upload and possible charges. Never ask for a key in chat. ' +
							'Use list_comments with structured for full geometry or time ranges. Read every pin and reply. Inspect visual notes with get_frame and audio notes at their time or range. Coordinates are 0-1 fractions from the top left. ' +
							'Fix the source and register the next version with the same project and asset. Check it, reply with what changed, resolve only verified fixes and set_status needs-review. See AGENTS.md for the full workflow.'
					});
				else if (m.method === 'ping') ok({});
				else if (m.method === 'tools/list') ok({ tools: TOOLS });
				else if (m.method === 'tools/call') {
					try {
						const result = callTool(m.params?.name, m.params?.arguments || {});
						if (result instanceof Promise)
							result.then(ok, (e) => ok({ content: [{ type: 'text', text: 'error: ' + e.message }], isError: true }));
						else ok(result);
					} catch (e) {
						ok({ content: [{ type: 'text', text: `error: ${e.message}` }], isError: true });
					}
				} else
					send({
						jsonrpc: '2.0',
						id: m.id,
						error: { code: -32601, message: `method not found: ${m.method}` }
					});
			} catch (e) {
				send({ jsonrpc: '2.0', id: m.id, error: { code: -32603, message: e.message } });
			}
		}
	});
}

// ---------------------------------------------------------------- setup (first run after install)
function setup() {
	const ok = (m) => console.log('  ✔ ' + m),
		warn = (m) => console.log('  ! ' + m);
	console.log(`Review Room ${VERSION} setup\n`);
	const major = Number(process.versions.node.split('.')[0]);
	(major >= 20 ? ok : warn)(`Node ${process.versions.node}${major >= 20 ? '' : ' (needs 20 or newer)'}`);
	for (const t of ['ffmpeg', 'ffprobe']) {
		const r = spawnSync(t, ['-version'], { encoding: 'utf8' });
		if (r.status === 0) ok(t);
		else
			warn(
				`${t} not found. Install it (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Linux: apt install ffmpeg)`
			);
	}
	fs.mkdirSync(path.join(root, 'projects'), { recursive: true });
	ok(`data folder: ${root}`);
	if (!fs.existsSync(path.join(APP, 'build', 'index.js')))
		warn('web app not built yet; it builds on the first "reviewroom serve"');
	else ok('web app built');

	// register the MCP server for Claude Code (user level, every project)
	const bin = path.join(INSTALL, 'bin', 'reviewroom.js');
	const args = [bin, 'mcp', ...(opt.data ? ['--data', root] : [])];
	if (opt['no-mcp']) warn('skipped MCP registration (--no-mcp)');
	else {
		const quote = (s) => (/\s/.test(s) ? `"${s}"` : s);
		spawnSync('claude mcp remove -s user review-room', { shell: true, stdio: 'ignore' });
		const r = spawnSync(
			['claude mcp add -s user review-room --', process.execPath, ...args]
				.map((a, i) => (i ? quote(a) : a))
				.join(' '),
			{ shell: true, encoding: 'utf8' }
		);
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
				warn(
					`could not register the MCP server (${e.message}). Add it by hand: claude mcp add -s user review-room -- node "${bin}" mcp`
				);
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
		case 'add-reference':
		case 'list-references':
		case 'remove-reference': {
			if (opt.copy && opt.link) die('Choose either --copy or --link');
			if (pos.length > (cmd === 'list-references' ? 0 : 1)) die('Provide one reference per command');
			const allowed = ['project', 'asset', 'data', 'json'];
			if (cmd === 'add-reference')
				allowed.push('from', 'source-version', 'link', 'copy', 'mode', 'title', 'dry-run');
			for (const key of Object.keys(opt)) {
				if (!allowed.includes(key)) die('Unexpected option --' + key);
				if (opt[key] === undefined) die('Missing value for --' + key);
			}
			const args = { project: opt.project, asset: opt.asset };
			if (cmd === 'remove-reference') args.reference_id = pos[0];
			if (cmd === 'add-reference')
				Object.assign(args, {
					file: pos[0],
					reference_asset: opt.from,
					reference_version:
						opt['source-version'] === undefined ? undefined : Number(opt['source-version']),
					mode: opt.link ? 'link' : opt.copy ? 'copy' : opt.mode,
					title: opt.title,
					dry_run: opt['dry-run']
				});
			console.log(JSON.stringify(references(cmd.replace('-', '_'), args), null, 2));
			break;
		}
		case 'add-pair':
			console.log(addMedia(opt.project, [pos[0]], { ...opt, reference: pos[1] }, 'pair'));
			break;
		case 'add-image':
		case 'add-audio':
		case 'add':
			console.log(addMedia(opt.project, pos, opt, cmd === 'add' ? undefined : cmd.slice(4)));
			break;
		case 'storage':
			console.log(storage(opt.json));
			break;
		case 'relocate': {
			if (!opt.to) die('Specify a new directory using --to');
			const result = relocate(root, opt.to);
			console.log(
				`Verified ${result.copied} files. Start the server and MCP with --data "${result.dir}". The old library is unchanged.`
			);
			break;
		}
		case 'relink': {
			const p = S.findProject(opt.project);
			if (!p || !opt.asset || !opt.version || !pos[0])
				die('usage: relink FILE --project NAME --asset ID --version N');
			relink(S, p.id, opt.asset, Number(opt.version), pos[0], !!opt.reference);
			console.log('Original file reconnected.');
			break;
		}
		case 'comment': {
			const p = S.findProject(opt.project);
			if (!p || !opt.asset) die('usage: comment TEXT --project NAME --asset ID --time S [--end S]');
			console.log(
				S.addComment(p.id, {
					asset: opt.asset,
					v: opt.version,
					t: opt.time,
					end: opt.end,
					text: pos[0],
					author: opt.by || 'Reviewer'
				}).id
			);
			break;
		}
		case 'list':
			console.log(opt.json ? JSON.stringify(projectTree(S, {project: opt.project})) : projectList());
			break;
		case 'favourites':
		case 'favorites': {
			const result = listFavorites(S, {
				project: opt.project, query: opt.query, kind: opt.kind, include_paths: !!opt.paths,
				limit: opt.limit === undefined ? undefined : Number(opt.limit),
				offset: opt.offset === undefined ? undefined : Number(opt.offset)
			});
			console.log(opt.json ? JSON.stringify(result) : favoriteText(result));
			break;
		}
		case 'favourite':
		case 'favorite':
			if (('asset' in opt && !opt.asset) || ('remove' in opt && opt.remove !== true))
				die('usage: favorite --project P [--asset A] [--remove]');
			console.log(JSON.stringify(setFavorite({ project: opt.project, asset: opt.asset, favorite: !opt.remove })));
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
			const r = S.frame(pos[0], path.resolve(opt.o || `frame_${pos[0]}.jpg`), !!opt.clean);
			console.log(`${r.file}  (${r.comment.author}: ${r.comment.text})`);
			break;
		}
		case 'key':
			console.log(S.key(!!opt.new));
			break;
		default:
			console.log(
				fs
					.readFileSync(fileURLToPath(import.meta.url), 'utf8')
					.split(/\r?\nimport /, 1)[0]
					.split(/\r?\n/)
					.slice(1)
					.map((l) => l.replace(/^\/\/ ?/, ''))
					.join('\n')
			);
	}
} catch (e) {
	if (e instanceof HttpError || e instanceof RangeError) die(e.message);
	throw e;
}
