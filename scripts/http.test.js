// Run after npm run build. Exercises the production adapter from a different cwd.
import { test } from 'node:test';
import { lessons, lessonSeconds } from '../src/lib/help.js';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import http from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import os from 'node:os';
import { Store } from '../src/lib/server/core.js';
import { updateFavorites } from '../src/lib/server/favorites.js';
import { ff } from '../src/lib/server/media.js';
import { TOOLS } from '../src/lib/marks.js';

test('MCP announces and exposes the preview tools for all review media', (t) => {
	const data = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-tools-'));
	t.after(() => fs.rmSync(data, { recursive: true, force: true }));
	const input =
		['initialize', 'tools/list']
			.map((method, id) => JSON.stringify({ jsonrpc: '2.0', id, method, params: {} }))
			.join('\n') + '\n';
	const out = execFileSync(process.execPath, ['bin/reviewroom.js', 'mcp', '--data', data], {
		encoding: 'utf8',
		windowsHide: true,
		input
	});
	const [init, list] = out
		.trim()
		.split('\n')
		.map((line) => JSON.parse(line).result);
	const names = list.tools.map((tool) => tool.name);
	const draw = list.tools.find((tool) => tool.name === 'add_comment').inputSchema.properties.draw.items
		.properties;
	assert.deepEqual(draw.tool.enum, TOOLS);
	for (const field of ['pts', 'c', 'w', 'opacity', 'fill', 'head', 'angle', 'pressure', 'smooth', 'font', 'text'])
		assert.ok(draw[field], field);
	assert.equal(names.length, new Set(names).size);
	for (const name of [
		'list_projects',
		'list_comments',
		'get_frame',
		'add_comment',
		'reply',
		'resolve',
		'set_status',
		'storage_usage',
		'relink_media'
	])
		assert.ok(names.includes(name), name);
	assert.ok(!names.some(name => name.endsWith('_transcript')));
	for (const name of [
		'add_video',
		'list_favorites',
		'set_favorite',
		'add_image',
		'add_image_pair',
		'add_audio',
		'add_reference',
		'list_references',
		'remove_reference'
	]) {
		assert.ok(
			list.tools.some((tool) => tool.name === name),
			name
		);
		assert.ok(init.instructions.includes(name), name);
	}
});

async function serveFixture(t, fixture, guestMode = false) {
	const bin = path.resolve('bin/reviewroom.js');
	const data = path.join(fixture, 'data');
	const find = net.createServer();
	find.listen(0, '127.0.0.1');
	await once(find, 'listening');
	const port = find.address().port;
	await new Promise((resolve) => find.close(resolve));
	const base = 'http://127.0.0.1:' + port;
	// Exercise guest permissions on loopback without opening the fixture to the LAN.
	const args = guestMode ? [path.resolve('build/index.js')] : [bin, 'serve', '--port', String(port), '--data', data];
	const app = spawn(process.execPath, args, {
		env: guestMode ? {
			...process.env, HOST: '127.0.0.1', PORT: String(port), REVIEWROOM_DATA: data,
			REVIEWROOM_APP: path.resolve('.'), REVIEWROOM_SHARE: '1'
		} : process.env,
		windowsHide: true,
		cwd: fixture
	});
	let log = '';
	app.stdout.on('data', (d) => (log += d));
	app.stderr.on('data', (d) => (log += d));
	t.after(async () => {
		if (app.exitCode === null) {
			const done = once(app, 'exit');
			app.kill();
			await done;
		}
		fs.rmSync(fixture, { force: true, recursive: true, maxRetries: 5 });
	});
	let online = false;
	for (let i = 0; i < 60 && app.exitCode === null; i++) {
		try {
			const info = await fetch(base + '/api/info');
			online = info.ok;
			if (online) break;
		} catch {}
		await wait(100);
	}
	assert.ok(online, log);
	const get = (route, init = {}) => fetch(base + route, init);
	const post = (route, payload) =>
		get(route, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(payload)
		});
	const parse = async (response) => {
		const text = await response.text();
		assert.ok(response.ok, [response.status, text, log].join('\n'));
		return JSON.parse(text);
	};
	return { base, get, post, parse, logs: () => log };
}

test('owner storage moves a single rejected version and restores it by Trash ID', {
	skip: !fs.existsSync('build/index.js'), timeout: 20000
}, async t => {
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-version-trash-'));
	const { get, post, parse } = await serveFixture(t, fixture);
	const store = new Store(path.join(fixture, 'data'));
	const url = '/api/storage';
	assert.equal((await parse(await get(url))).root, store.root);
	const pid = store.create('Mix').id;
	const aid = 'photo';
	store.edit(pid, p => p.assets.push({id:aid, title:'Photo', versions:
		['approved','rejected'].map((status,i)=>({n:i+1,kind:'image',status,name:'still.png',created:p.created}))}));
	const rows = (await parse(await get(url))).rows;
	assert.deepEqual(rows.map(r=>r.canTrashVersion), [false,true]);
	const target = {pid,aid,v:2,rev:rows[1].rev};
	const request = {action:'trash-version',target};
	const {trash_id} = await parse(await post(url,request));
	assert.equal((await post(url,request)).status,409);
	const report = await parse(await get(url));
	assert.deepEqual(report.rows.map(r=>r.status),['approved']);
	assert.equal(report.trash[0].manualPurge,false);
	assert.equal((await parse(await post(url,{action:'restore',items:[trash_id]}))).done,1);
	assert.deepEqual((await parse(await get(url))).rows.map(r=>r.status),['approved','rejected']);
});

test('one-click delete and undo preserve exact threads on each cut and media type', {
	skip: !fs.existsSync('build/index.js'), timeout: 20000
}, async (t) => {
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-note-undo-'));
	const store = new Store(path.join(fixture, 'data'));
	const { id } = store.create('Test');
	const { get, post, parse } = await serveFixture(t, fixture);
	assert.equal((await parse(await get('/api/storage'))).root, store.root);
	for (const kind of ['video', 'image', 'audio']) {
		store.edit(id, p => p.assets.push({id:kind, title:kind,
			versions:[1,2].map(n => ({n,kind,dur:8,fps:24}))}));
		for (const v of [1,2]) {
			const note = store.addComment(id, {asset:kind, v, t:1, text:'Check',
				...(kind === 'audio' ? {end:3} : {pins:[{x:0.5,y:0.25}]})});
			store.patchComment(id, note.id, {reply:'Here', status:v === 1 ? 'open' : 'resolved'});
		}
		const before = store.require(id).comments;
		for (const note of before.filter(c => c.asset === kind)) {
			const url = '/api/projects/' + id + '/comments/' + note.id;
			assert.ok([403,415].includes((await get(url,{method:'DELETE'})).status));
			const { undo } = await parse(await get(url, {method:'DELETE',
				headers:{'content-type':'application/json'},body:'{}'}));
			assert.deepEqual(store.require(id).comments, before.filter(c => c.id !== note.id));
			assert.equal((await post(url+'x', {undo})).status,410);
			const view = await parse(await post(url,{undo}));
			assert.deepEqual(view.comments.find(c => c.id === note.id), note);
			assert.deepEqual(store.require(id).comments, before);
			assert.equal((await post(url,{undo})).status,410);
		}
	}
});

test('shared guests cannot use owner favourites or desktop file actions', {
	skip: !fs.existsSync('build/index.js'), timeout: 15000
}, async (t) => {
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-guest-stars-'));
	const store = new Store(path.join(fixture, 'data'));
	const { id } = store.create('Example');
	store.edit(id, p => p.assets.push({id:'cut', title:'Cut', versions:[{
		n:1, kind:'video', dur:60, fps:24, name:'cut.mp4', file:'v1.mp4', status:'needs-review', created:new Date().toISOString()
	}]}));
	const { base, parse, post, get } = await serveFixture(t, fixture, true);
	await parse(await post('/api/favorites', { key: id, favorite: true }));
	const headers = { host: 'review-room.test', cookie: 'rr_key=' + store.key(), 'content-type': 'application/json' };
	const guest = (route, data, method = data ? 'POST' : 'GET') => new Promise((resolve, reject) => {
		const req = http.request(base + route, {
			headers, method, signal: AbortSignal.timeout(4000)
		}, (res) => {
			let body = '';
			res.setEncoding('utf8');
			res.on('data', (chunk) => { body += chunk; });
			res.on('end', () => resolve({ status: res.statusCode, body: res.headers['content-type']?.includes('application/json') ? JSON.parse(body) : body }));
		});
		req.on('error', reject);
		req.end(data && JSON.stringify(data));
	});
	assert.equal((await guest('/api/info')).body.role, 'guest');
	assert.equal((await guest('/api/projects/example/assets/cut',{cover:1,rev:store.require(id).rev},'PATCH')).status,403);
	assert.equal((await guest('/api/storage',{action:'trash-versions',project:id,rev:store.require(id).rev,
		items:[{asset:'cut',version:1}]})).status,403);
	const library = await guest('/');
	assert.equal(library.status, 200);
	assert.doesNotMatch(library.body, /aria-label="(Selection|Move to Trash|Delete permanently)"/);
	assert.equal((await guest('/api/info')).body.updates, undefined);
	assert.equal((await guest('/api/favorites')).status, 403);
	assert.equal((await guest('/api/favorites?state=1')).status, 403);
	const transcript = '/api/projects/example/assets/absent/transcript';
	assert.equal((await guest(transcript + '?v=1')).status, 404);
	assert.equal((await guest('/api/favorites', { key: id, favorite: false })).status, 403);
	assert.equal((await guest('/api/storage', {
		action: 'remove', scope: 'project', items: [{ pid: id, rev: store.require(id).rev }],
		permanent: true, confirm: 'permanently-delete'
	})).status, 403);
	assert.ok(store.load(id));
	for (const action of ['reveal', 'copy-path']) {
		const result = await guest('/api/projects/example/assets/absent/local-file', {
			action, side: 'render', version: 1
		});
		assert.equal(result.status, 403);
		assert.match(result.body.error, /only the owner/);
	}
	assert.deepEqual((await parse(await get('/api/favorites?state=1'))).keys, [id]);

	for (const url of ['/api/local-media', '/api/originals']) {
		const forged = { action: 'pick', pid: 'example', path: 'not-a-real-source' };
		assert.equal((await guest(url, forged)).status, 403);
		assert.equal((await post(url, forged)).status, 403);
		const attempt = (origin, site, body) => get(url, {
			method: 'POST', headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': site },
			body: JSON.stringify(body)
		});
		assert.equal((await attempt('http://different.invalid', 'same-origin', forged)).status, 403);
		assert.equal((await attempt(base, 'cross-site', forged)).status, 403);
		assert.equal((await attempt(base, 'same-origin', forged)).status, 400);
		const action = url.endsWith('local-media') ? 'open' : 'link';
		const expired = { action, pid: 'example', rev: store.require('example').rev, ticket: 'unknown' };
		if (action === 'open') { delete expired.rev; expired.mode = 'link'; }
		assert.equal((await attempt(base, 'same-origin', expired)).status, 409);
	}
	const drop = '/api/local-paths';
	assert.equal((await guest(drop, {files:[]})).status, 403);
	assert.equal((await post(drop, {files:[]})).status, 403);
	assert.equal((await get(drop, { method: 'POST', headers: {'content-type':'application/json', origin:base},
		body: JSON.stringify({files:[]}) })).status, 400);
	const route = '/api/projects/example/comments';
	const input = {asset:'cut', v:1, t:5, author:'You', text:'Check colour', localPaths:['D:\\PrivateFolder\\a.mov']};
	assert.equal((await guest(route, input)).status, 403);
	const note = await parse(await post(route, input));
	assert.deepEqual(note.localPaths, input.localPaths);
	const edit = route + '/' + note.id;
	assert.equal((await guest(edit, null, 'DELETE')).status, 403);
	assert.equal((await guest(edit, {undo:'fake'})).status, 403);
	const patch = async data => parse(await get(edit, {method:'PATCH',
		headers:{'content-type':'application/json'}, body:JSON.stringify(data)}));
	await patch({text:'Updated colour', localPaths:['D:\\PrivateFolder\\b.png']});
	const updated = await patch({reply:'Here',replyPaths:['D:\\PrivateFolder\\c.wav']});
	assert.deepEqual(updated.history[0].localPaths, input.localPaths);
	assert.equal(updated.replies[0].localPaths.length, 1);
	assert.equal((await guest(edit, {reply:'bad',replyPaths:input.localPaths}, 'PATCH')).status, 403);
	assert.deepEqual((await parse(await get('/api/projects/example?asset=cut'))).comments[0].localPaths, updated.localPaths);
	for (const resp of [await guest('/api/projects/example'), await guest('/api/projects/example?asset=cut'),
		await guest('/p/example/a/cut'), await guest(edit, {reply:'Feedback'}, 'PATCH')]) {
		assert.equal(resp.status, 200);
		assert.match(JSON.stringify(resp.body), /Updated colour/);
		assert.doesNotMatch(JSON.stringify(resp.body), /localPaths|PrivateFolder/);
	}
	const welcome = await new Promise((resolve, reject) => {
		const req = http.get(base + '/api/events?project=example', {
			headers:{...headers,'last-event-id':'0'}, signal:AbortSignal.timeout(3500)
		}, res => {
			let text = '';
			res.setEncoding('utf8');
			res.on('data', chunk => {
				text += chunk;
				if (/event: change\ndata: .*\n\n/.test(text)) { resolve(text); res.destroy(); }
			});
		});
		req.on('error',reject);
	});
	assert.match(welcome, /Updated colour/);
	assert.doesNotMatch(welcome, /localPaths|PrivateFolder/);
});

test('owner can select assets, stale endpoints and cross-site requests cannot delete reviews', {
	skip: !fs.existsSync('build/index.js'), timeout: 20000
}, async (t) => {
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-select-'));
	const { parse, post, get } = await serveFixture(t, fixture);
	const data = path.join(fixture, 'data');
	assert.equal((await parse(await get('/api/storage'))).root, data);
	const store = new Store(data);
	const pid = store.create('Batch').id;
	store.edit(pid, (p) => {
		for (const id of ['first', 'second', 'protected', 'hidden']) {
			p.assets.push({ id, title: id, created: p.created, versions: [
				{ n: 1, status: 'needs-review', name: id, file: 'v1.mp4', size: 12, created: p.created, keep: id === 'protected' }
			] });
		}
	});
	const note = store.addComment(pid, { asset: 'first', text: 'keep the thread', t: 0 });
	store.patchComment(pid, note.id, { reply: 'still here' });
	const page = await (await get('/p/' + pid)).text();
	assert.match(page, /aria-label="Project options"/);
	assert.equal(page.match(/aria-label="Filters"/g)?.length, 1);
	assert.doesNotMatch(page, /aria-label="(?:Release notes|Media type|Filter by status|Select all visible assets|Delete permanently)"/);
	assert.match(page,/data-select-key="batch\/first"/);
	assert.doesNotMatch(page, /aria-label="Open original"/);
	assert.match(page, /aria-label="Approve first v1"/);
	assert.match(page, /aria-label="Reject first v1"/);
	assert.doesNotMatch(page, /status-dot/);
	const home = await (await get('/')).text();
	assert.doesNotMatch(home, /aria-label="Approve Batch/);
	assert.match(home, /aria-label="Select all visible projects"/);
	assert.match(home, /aria-label="Move to Trash"/);
	assert.match(home, /aria-label="Delete permanently"/);
	for (const view of [home, page]) {
		const header = view.match(/<header[^>]*>[\s\S]*?<\/header>/)?.[0];
		assert.ok(header);
		assert.doesNotMatch(view, /Library navigation|library sidebar|sidebar-shell/i);
		assert.equal(view.match(/aria-label="Settings"/g)?.length, 1);
		assert.doesNotMatch(header, /library-filter|Library controls|aria-label="(?:Storage|Trash|Favourites|Open notes|Needs review)"/);
		for (const label of ['Search', 'Help', 'Settings'])
			assert.ok(header.includes('aria-label="' + label + '"'));
	}
	const remove = () => ({
		action: 'remove', scope: 'asset', permanent: false,
		items: ['first', 'second'].map((aid) => ({ pid, aid, rev: store.require(pid).rev }))
	});
	const url = '/api/storage';
	const crossSite = await get(url, { method: 'POST', body: JSON.stringify(remove()),
		headers: { 'content-type': 'application/json', origin: 'https://example.org' } });
	assert.equal(crossSite.status, 403);
	assert.equal((await post(url, { ...remove(), permanent: true })).status, 400);
	const selected = await parse(await post(url, remove()));
	assert.equal(selected.trash.length,2);
	assert.deepEqual(store.require(pid).assets.map(a=>a.id),['protected','hidden']);
	assert.equal((await parse(await post(url,{action:'restore',items:selected.trash}))).done,2);
	assert.equal(store.require(pid).comments[0].replies[0].text,'still here');
	for (const suffix of ['', '?v=1']) {
		assert.equal((await get('/api/projects/' + pid + '/assets/first' + suffix,
			{ method: 'DELETE', headers: { 'content-type': 'application/json' } })).status, 403);
	}
	assert.equal((await post(url, { action: 'trash', items: [{pid,rev:store.require(pid).rev}, {pid,aid:'first'}] })).status, 403);
	assert.equal(store.require(pid).assets.length, 4);
	assert.equal((await parse(await get(url))).trash.length, 0);
	const other = store.create('Second').id;
	const makeBatch = () => ({ action: 'remove', scope: 'project', permanent: false,
		items: [pid, other].map((id) => ({pid:id, rev:store.require(id).rev})) });
	assert.equal((await post(url, { ...makeBatch(), permanent: true })).status, 400);
	store.edit(pid, (p) => { p.assets.find(a=>a.id==='protected').versions[0].keep = false; });
	const result = await parse(await post(url, makeBatch()));
	assert.equal(result.trash.length, 2);
	assert.equal(result.freed, 0);
	assert.deepEqual(result.failures, []);
	assert.equal(store.load(pid), null);
	assert.equal(store.load(other), null);
	assert.equal((await parse(await post(url, { action: 'restore', items: result.trash }))).done, 2);
	assert.equal(store.require(pid).comments[0].replies[0].text, 'still here');
	const batch = { ...makeBatch(), permanent: true, confirm: 'permanently-delete' };
	const final = await parse(await post(url, batch));
	assert.equal(final.removed.length, 2);
	assert.ok(final.freed > 0);
	assert.equal((await parse(await get(url))).trash.length, 0);
	assert.equal(store.load(pid), null);
	assert.equal(store.load(other), null);
	assert.equal((await parse(await post(url, batch))).removed.length, 0);
});

test('owner walkthrough links stay local and file actions reject invalid requests before launch', {
	skip: !fs.existsSync('build/index.js'), timeout: 20000
}, async (t) => {
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-tour-'));
	const { base, get } = await serveFixture(t, fixture);
	const back = '/p/studio/a/art/compare?l=1&r=2';
	const response = await get('/whats-new?from=' + encodeURIComponent(back));
	assert.equal(response.status, 200);
	const page = await response.text();
	for (const name of ['Files', 'More tools', 'Brush', 'Text', 'Lines']) assert.ok(page.includes(name), name);
	assert.ok(page.includes('Back to review'));
	assert.equal((page.match(/<video\b/g) || []).length, 1);
	assert.match(page, /\/help\/find-file\.webm/);
	assert.match(page, /Video progress/);
	assert.doesNotMatch(page, /Try in Lab|Open Lab|\[LAB\]|Try the sample menu|<canvas\b/);
	let total = 0;
	for (const { id } of lessons) {
		const file = '/help/' + id + '.webm';
		const movie = await get(file);
		assert.equal(movie.status, 200);
		assert.match(movie.headers.get('content-type'), /^video\/webm/);
		const bytes = Buffer.from(await movie.arrayBuffer());
		assert.deepEqual(bytes, fs.readFileSync('static' + file));
		const part = await get(file, { headers: { range: 'bytes=32-63' } });
		assert.equal(part.status, 206);
		assert.deepEqual(Buffer.from(await part.arrayBuffer()), bytes.subarray(32, 64));
		total += bytes.byteLength;
		const probe = ff().ffprobe;
		if (probe) {
			const { streams, format } = JSON.parse(execFileSync(probe, ['-v', 'error', '-of', 'json',
				'-show_entries', 'format=duration:stream=codec_name,width,height,r_frame_rate', 'static' + file],
				{ windowsHide: true, encoding: 'utf8' }));
			assert.equal(streams.length, 1);
			assert.equal(streams[0].codec_name, 'vp9');
			assert.equal(streams[0].width, 1024);
			assert.equal(streams[0].height, 576);
			assert.equal(streams[0].r_frame_rate, '24/1');
			assert.equal(Number(format.duration), lessonSeconds);
		}
	}
	assert.ok(total < lessons.length * 300 * 1024, 'Keep the guide below 300 KiB per lesson on average');
	const untrusted = await (await get('/whats-new?from=' + encodeURIComponent('//not-local.invalid/'))).text();
	assert.ok(untrusted.includes('Open library'));
	assert.doesNotMatch(untrusted, /href="\/\/not-local/);
	// There is no desktop file or project at this path. These requests must never touch the shell.
	const url = '/api/projects/absent/assets/absent/local-file';
	const attempt = (origin, patch = {}, site = 'same-origin') => get(url, {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'sec-fetch-site': site, ...(origin ? { origin } : {}) },
		body: JSON.stringify({ action: 'reveal', version: 1, side: 'render', ...patch })
	});
	assert.equal((await attempt()).status, 403);
	assert.equal((await attempt('http://not-local.invalid')).status, 403);
	assert.equal((await attempt(base, {}, 'cross-site')).status, 403);
	assert.equal((await attempt('file://' + new URL(base).host)).status, 403);
	assert.equal((await attempt(base, { path: 'invalid' })).status, 400);
	assert.equal((await attempt(base, { version: 0 })).status, 400);
	assert.equal((await attempt(base, { action: 'other' })).status, 400);
});

test('six open tabs leave connections for edits and catch up across retries', {
	skip: !fs.existsSync('build/index.js'),
	timeout: 20000
}, async (t) => {
	// Start the watcher after seeding the project. Other tests deliberately queue uploads.
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-events-'));
	const data = path.join(fixture, 'data');
	const store = new Store(data);
	const { id: pid } = store.create('Studio');
	store.edit(pid, (p) => {
		p.assets.push({
			id: 'clip', title: 'Clip', created: p.created,
			versions: [{ n: 1, name: 'clip.mp4', file: 'v1.mp4', size: 0, created: p.created, status: 'needs-review' }]
		});
	});
	const { base, parse, post } = await serveFixture(t, fixture);
	const pathTo = '/api/projects/studio';
	const pool = new http.Agent({ keepAlive: true, maxSockets: 6 });
	t.after(() => pool.destroy());
	const live = '/api/events';
	const watch = live + '?project=studio&asset=clip';
	// Read the greeting but leave every persistent response open as a browser would.
	const open = (url, last = '') =>
		new Promise((resolve, reject) => {
			const req = http.get(base + url, {
				agent: pool,
				signal: AbortSignal.timeout(6000),
				headers: last ? { 'Last-Event-ID': last } : {}
			}, (res) => {
				let body = '';
				res.setEncoding('utf8');
				res.on('data', (chunk) => {
					body += chunk;
					if (!body.startsWith('retry:') && body.includes('\n\n')) resolve(body);
				});
				res.on('end', () => resolve(body));
				res.on('error', reject);
			});
			req.on('error', reject);
		});
	for (let i = 0; i < 3; i++) assert.match(await open(live), /^id: .+\nevent: hello/);
	const [library, project, review] = await Promise.all([open(live), open(live + '?project=studio'), open(watch)]);
	for (const message of [library, project, review]) assert.match(message, /^retry: \d+\nid: .+\nevent: hello/);
	const id = (message) => message.match(/^id: (.+)$/m)[1];
	assert.doesNotMatch(await open(live, id(library)), /event: change/);
	const before = JSON.parse(await open(pathTo + '?asset=clip'));
	assert.equal(id(review), String(before.rev));
	// A recheck uses the existing lease. Cleanup in other processes must still see it.
	const leases = () => fs.readdirSync(path.join(data, '.reviews')).filter((x) => x.endsWith('-studio'));
	const first = leases();
	assert.ok(first.length);
	await open(watch, id(review));
	assert.deepEqual(leases(), first);
	const usage = execFileSync(process.execPath, ['bin/reviewroom.js', 'storage', '--json', '--data', data], {
		encoding: 'utf8',
		windowsHide: true
	});
	assert.ok(JSON.parse(usage).rows.some((row) => row.skip === 'Active review or import'));
	const edit = await parse(await post(pathTo + '/comments', { asset: 'clip', text: 'Across tabs', t: 0 }));
	const revision = await open(watch, id(review));
	assert.notEqual(id(revision), id(review));
	const after = JSON.parse(await open(pathTo + '?asset=clip&rev=' + before.rev));
	assert.ok(after.comments.some((c) => c.id === edit.id));
	assert.equal(id(revision), String(after.rev));
	assert.match(await open(live + '?project=studio', id(project)), /event: change/);
	let updated;
	for (let i = 0; i < 40; i++) {
		updated = await open(live, id(library));
		if (updated.includes('event: change')) break;
		await wait(40);
	}
	assert.match(updated, /event: change\ndata: {"id":"studio"}/);
	assert.doesNotMatch(await open(live, id(updated)), /event: change/);
	// An external writer should also reach overflow library tabs. It must
	// leave their project cursors and review leases unchanged.
	const latest = store.require(pid).rev;
	updateFavorites(store, { key: 'studio/clip', favorite: true });
	let caught = '';
	for (let i = 0; i < 60; i++) {
		caught = await open(live + '?project=studio&asset=', String(latest));
		if (caught.includes('event: favorites')) break;
		await wait(40);
	}
	assert.match(caught, /event: favorites\ndata: 1/);
	assert.equal(id(caught), String(latest));
	assert.doesNotMatch(caught, /event: change|event: patch/);
	assert.deepEqual(leases(), first);
});

test(
	'CLI, MCP, worker queue, partial events, ranges, limits, preview and restore share one library',
	{ skip: !ff().ffmpeg || !fs.existsSync('build/index.js'), timeout: 90000 },
	async (t) => {
		const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-http-'));
		const data = path.join(fixture, 'data');
		const bin = path.resolve('bin/reviewroom.js');
		const cli = (...args) =>
			execFileSync(process.execPath, [bin, ...args, '--data', data], {
				encoding: 'utf8',
				windowsHide: true,
				cwd: fixture
			});
		const file = path.join(fixture, 'tone.wav');
		const clip = path.join(fixture, 'clip.mp4');
		const poster = path.join(fixture, 'poster.png');
		const make = (target, ...args) =>
			execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', ...args, target], { windowsHide: true });
		make(file, 'sine=frequency=500:duration=3');
		make(clip, 'testsrc2=size=320x180:duration=1', '-c:v', 'libx264');
		make(poster, 'color=white:size=320x280', '-frames:v', '1');
		assert.equal(
			JSON.parse(cli('add', file, '--project', 'Studio', '--dry-run')).bytes,
			fs.statSync(file).size
		);
		assert.match(cli('add', file, '--link', '--project', 'Studio'), /studio\/tone v1/);
		const mcp = (messages) => {
			const input =
				messages
					.map(([name, args], i) =>
						JSON.stringify({
							jsonrpc: '2.0',
							id: i + 1,
							method: 'tools/call',
							params: { name, arguments: args }
						})
					)
					.join('\n') + '\n';
			const output = execFileSync(process.execPath, [bin, 'mcp', '--data', data], {
				input,
				encoding: 'utf8',
				windowsHide: true,
				cwd: fixture
			});
			return output
				.trim()
				.split('\n')
				.map((line) => JSON.parse(line).result);
		};
		const changes = [
			{ kind: 'graphics', from: 0.1, to: 0.4, text: 'Move title' },
			{ kind: 'music', from: 0.2, to: 0.8, text: 'Adjust music' }
		];
		const [image, video, audio, note, list] = mcp([
				['add_image', { file: poster, project: 'Studio', mode: 'copy' }],
			['add_video', { file: clip, project: 'Studio', changes }],
			['add_audio', { file, project: 'Studio', asset: 'tone', summary: 'Second pass' }],
			['add_comment', { asset: 'tone', project: 'Studio', t: 0.5, end: 1.1, text: 'test' }],
			['list_comments', { structured: true }]
		]);
		for (const r of [image, video, audio, note, list]) assert.ok(!r.isError, r.content[0].text);
		assert.equal(JSON.parse(list.content[0].text)[0].end, 1.1);

		const { base, get, post, parse, logs } = await serveFixture(t, fixture);
		const pathTo = '/api/projects/studio';
		await t.test('project navigation stays in the header across media and visual reviews start on Select', async () => {
			const { assets } = await parse(await get(pathTo));
			for (const [index, asset] of assets.entries()) {
				const response = await get('/p/studio/a/' + asset.id + '?v=1');
				assert.ok(response.ok);
				const page = await response.text();
				const header = page.match(/<header\b[\s\S]*?<\/header>/)?.[0];
				assert.ok(header);
				for (const label of ['Previous asset', 'Next asset']) {
					assert.ok(header.includes('aria-label="' + label + '"'));
					assert.equal(page.split('aria-label="' + label + '"').length, 2);
				}
				assert.ok(header.includes((index + 1) + ' / ' + assets.length));
				if (asset.id === 'tone') {
					assert.match(page, /aria-label="Time marker"[^>]*aria-pressed="true"/);
				} else {
					assert.match(page, /<button(?=[^>]*data-tool="select")(?=[^>]*aria-pressed="true")/);
					assert.match(page, /data-cursor="select"/);
				}
			}
		});
		await t.test('the review toolbar owns the only filmstrip trigger and omits navigation tools', async () => {
			for (const asset of ['clip', 'poster', 'tone']) {
				const response = await get('/p/studio/a/' + asset + '?v=1');
				assert.ok(response.ok);
				const page = await response.text();
				const rail = page.match(/<aside[^>]*aria-label="Review tools"[^>]*>[\s\S]*?<\/aside>/)?.[0];
				assert.ok(rail, asset);
				assert.match(rail, /<button(?=[^>]*aria-label="Show filmstrip")(?=[^>]*aria-expanded="false")/);
				assert.equal(page.match(/aria-label="Show filmstrip"/g)?.length, 1);
				assert.doesNotMatch(page, /film-handle|aria-label="Project filmstrip"/);
				assert.doesNotMatch(rail, /data-tool="(?:hand|zoom)"|aria-label="(?:Hand|Zoom)\b/);
				assert.match(rail, asset === 'tone' ? /aria-label="Time marker"/ : /data-tool="pen"/);
				if (asset === 'tone') {
					assert.doesNotMatch(rail, /data-tool=|aria-label="(?:Safe zones|Rulers)"/);
				} else {
					assert.equal(rail.match(/data-tool="/g)?.length, 6);
					assert.equal(rail.match(/class="tool-anchor\b/g)?.length, 5);
					for (const name of ['Pen tools', 'Shape tools', 'Erasers', 'Safe zones', 'Rulers'])
						assert.ok(rail.includes('aria-label="' + name + '"'), name);
				}
				assert.equal(rail.match(/aria-label="Add note"/g)?.length, 1);
			}
		});
		await t.test('players have a single note action, shared clock and actual-size control', async () => {
			const read = async (path) => {
				const response = await get('/p/studio/a/' + path);
				assert.ok(response.ok);
				const html = await response.text();
				assert.equal(html.match(/aria-label="Add note"/g)?.length, 1);
				const controls = html.match(/<button\b[^>]*>/g) || [];
				assert.ok(controls.some((tag) => tag.includes('data-tooltip-trigger')));
				for (const tag of controls) {
					assert.ok(!/\stitle="/.test(tag), 'A button should not show a second native tooltip');
					if (/aria-label="(Go to time|Undo|Redo|Close panel|Play|More tools|Add note)"/.test(tag))
						assert.match(tag, /data-tooltip-trigger/);
				}
				return html;
			};
			const sound = await read('tone?v=2');
			assert.equal(sound.match(/aria-label="Go to time"/g)?.length, 1);
			assert.equal(sound.match(/aria-label="(?:Range mode|Select time range)"/g)?.length, 1);
			assert.doesNotMatch(sound, /class="mono time\b|class="wave-zoom\b/);
			const aligned = await read('tone/compare?l=1&r=2&offset=0');
			assert.doesNotMatch(aligned, /class="mono time\b|aria-label="Monitor audio"/);
			assert.equal(aligned.match(/aria-label="Listen to v\d+"/g)?.length, 2);
			const shifted = await read('tone/compare?l=1&r=2&offset=0.25');
			assert.equal(shifted.match(/class="mono time\b/g)?.length, 1);
			assert.equal(shifted.match(/aria-label="v\d+ timeline"/g)?.length, 1);
			assert.equal(shifted.match(/<audio\b/g)?.length, 2);
			assert.doesNotMatch(shifted, /dBFS RMS|Shift-drag for a range/);
			const still = await read('poster?v=1');
			assert.equal(still.match(/aria-keyshortcuts="1"/g)?.length, 1);
			assert.doesNotMatch(still, /aria-label="100%"/);
			const video = await read('clip?v=1');
			assert.equal(video.match(/aria-label="Go to time"/g)?.length, 1);
			assert.doesNotMatch(video, /family-corner|class="fold\b/);
			const groups = (video.match(/<button\b[^>]*data-tool="[^"]+"[^>]*>/g) || [])
				.filter(tag => tag.includes('aria-haspopup="dialog"'));
			assert.equal(groups.length, 3);
			for (const tag of groups) assert.match(tag, /aria-expanded="false"/);
		});
		await t.test('revision metadata stays in history and leaves a single video progress bar', async () => {
			const view = await parse(await get(pathTo + '?asset=clip'));
			assert.deepEqual(view.assets.find((a) => a.id === 'clip').versions[0].changes, changes);
			const response = await get('/p/studio/a/clip?v=1');
			assert.ok(response.ok);
			const player = await response.text();
			assert.equal(player.match(/aria-label="Seek v1"/g)?.length, 1);
			assert.match(player, /watch-overlay/);
			assert.doesNotMatch(player, /aria-label="Playback options"|Transcript · Scribe/);
			assert.match(player, /media-facts/);
			assert.match(player, /MP4/);
			assert.doesNotMatch(player, /data-lane=|aria-label="Review (music|graphics) ·/);
		});
		const project = await parse(await get(pathTo + '?asset=tone'));
		assert.equal(project.comments.length, 1);
		assert.equal(project.assets.length, 3);
		assert.ok(!JSON.stringify(project).includes('rr-http-'));
		const wav = await get('/media/studio/tone/v1.wav', { headers: { range: 'bytes=0-3' } });
		assert.equal(wav.status, 206);
		assert.equal(await wav.text(), 'RIFF');
		assert.equal(
			(await get('/media/studio/tone/v1.wav', { headers: { range: 'bytes=99999999-' } })).status,
			416
		);
		const peaks = await parse(await get('/media/studio/tone/v1.peaks.json'));
		assert.ok(peaks.bands[0].length > 100);
		const speech = '/api/projects/studio/assets/tone/transcript';
		assert.equal((await get(speech + '?v=1')).status, 404);
		assert.equal((await post(speech, {action:'generate', v:1})).status, 404);
		assert.equal((await get('/media/studio/tone/v1.transcript.json')).status, 404);
		const proxy = await get('/media/studio/clip/v1.proxy.mp4', { headers: { range: 'bytes=0-20' } });
		assert.equal(proxy.status, 404);
		assert.equal(fs.existsSync(path.join(fixture, 'data', 'projects', 'studio', 'media', 'clip', 'v1.proxy.mp4')), false);
		const original = await get('/media/studio/clip/v1.mp4', { headers: { range: 'bytes=0-20' } });
		assert.equal(original.status, 206);
		assert.deepEqual(Buffer.from(await original.arrayBuffer()), fs.readFileSync(clip).subarray(0, 21));

		const controller = new AbortController();
		const events = await get('/api/events?project=studio&asset=tone', { signal: controller.signal });
		const reader = events.body.getReader(),
			decoder = new TextDecoder();
		const first = decoder.decode((await reader.read()).value);
		assert.match(first, /hello/);
		const next = await parse(await post(pathTo + '/comments', { asset: 'tone', text: 'listen', t: 1, end: 2 }));
		const update = decoder.decode((await reader.read()).value);
		assert.match(update, /event: patch/);
		assert.ok(update.includes(next.id));
		assert.ok(!update.includes('poster.png'));
		controller.abort();

		await t.test(
			'AI, CLI and browser share live references, reject bad inputs and keep source media',
			async () => {
				const refsPath = pathTo + '/assets/clip/references';
				const targetRef = { project: 'studio', asset: 'clip' };
				const usingPoster = { ...targetRef, reference_asset: 'poster', reference_version: 1 };
				const listRefs = async () => (await parse(await get(refsPath))).references;
				assert.deepEqual(await listRefs(), []);
				assert.equal((await post(refsPath, { file: poster })).status, 400);
				assert.equal((await post(refsPath, { reference_asset: 'tone', reference_version: 1 })).status, 400);
				assert.equal(
					(await post(refsPath, { reference_asset: 'poster', reference_version: 0 })).status,
					400
				);
				const invalid = mcp([
					['add_reference', targetRef],
					['add_reference', { ...usingPoster, file: poster }],
					['add_reference', { ...usingPoster, reference_version: 1.5 }],
					['add_reference', { ...usingPoster, version: 1 }],
					['add_reference', { ...usingPoster, dry_run: true }],
					['add_reference', { ...targetRef, file: poster, mode: 'other' }],
					['add_reference', { ...targetRef, file }],
					['add_reference', { ...targetRef, file: clip + '.missing' }],
					['add_reference', { ...usingPoster, project: 'unknown' }],
					['add_reference', { ...usingPoster, asset: 'tone' }],
					['remove_reference', { ...targetRef, reference_id: 'wrong' }]
				]);
				for (const r of invalid) assert.equal(r.isError, true, JSON.stringify(r));
				assert.deepEqual(await listRefs(), []);
				const refEvents = new AbortController();
				const stream = await get('/api/events?project=studio&asset=clip', {
					signal: AbortSignal.any([refEvents.signal, AbortSignal.timeout(8000)])
				});
				const refReader = stream.body.getReader();
				assert.match(decoder.decode((await refReader.read()).value), /hello/);
				const [attached, listed] = mcp([
					['add_reference', usingPoster],
					['list_references', targetRef]
				]);
				const ref = attached.structuredContent.reference;
				assert.deepEqual(attached.structuredContent, JSON.parse(attached.content[0].text));
				assert.equal(ref.asset, 'poster');
				assert.equal(ref.version, 1);
				assert.equal(ref.available, true);
				assert.equal(
					attached.structuredContent.url,
					'/p/studio/a/clip?v=1&ref=poster&rv=1&attachment=' + ref.id
				);
				assert.deepEqual(listed.structuredContent.references, [ref]);
				const event = decoder.decode((await refReader.read()).value);
				refEvents.abort();
				assert.match(event, /event: patch/);
				assert.ok(event.includes(ref.id));
				assert.ok(event.includes('referenceEvent'));
				assert.deepEqual(await listRefs(), [ref]);
				const page = await get(attached.structuredContent.url);
				assert.ok(page.ok);
				assert.match(await page.text(), /Reference · poster/i);
				assert.equal(
					(await parse(await post(refsPath, { reference_asset: 'poster', reference_version: 1 }))).id,
					ref.id
				);
				const flags = ['--project', 'Studio', '--asset', 'clip'];
				const readCli = (cmd, ...args) => JSON.parse(cli(cmd, ...args, ...flags));
				assert.equal(
					readCli('add-reference', '--from', 'poster', '--source-version', '1').reference.id,
					ref.id
				);
				assert.deepEqual(readCli('list-references').references, [ref]);
				assert.ok(
					(
						await get(refsPath, {
							method: 'DELETE',
							headers: { 'content-type': 'application/json' },
							body: JSON.stringify({ reference_id: ref.id })
						})
					).ok
				);
				assert.deepEqual(await listRefs(), []);
				assert.ok(
					!(await (await get(attached.structuredContent.url)).text()).includes('Reference · poster')
				);
				const again = readCli('add-reference', poster, '--copy');
				assert.equal(again.reference.asset, 'poster');
				assert.notEqual(again.reference.id, ref.id);
				assert.equal(readCli('remove-reference', again.reference.id).removed.id, again.reference.id);
				const [dry] = mcp([['add_reference', { ...targetRef, file: poster, mode: 'link', dry_run: true }]]);
				assert.equal(dry.structuredContent.added, 0);
				assert.deepEqual(await listRefs(), []);
				const [imported, duplicate] = mcp(
					[1, 2].map(() => [
						'add_reference',
						{ ...targetRef, file: poster, mode: 'link', title: 'Linked reference' }
					])
				);
				const linked = imported.structuredContent.reference;
				assert.ok(linked.linked);
				assert.equal(duplicate.structuredContent.reference.id, linked.id);
				assert.deepEqual(await listRefs(), [linked]);
				const [detached] = mcp([['remove_reference', { ...targetRef, reference_id: linked.id }]]);
				assert.equal(detached.structuredContent.removed.id, linked.id);
				assert.deepEqual(await listRefs(), []);
				const after = await parse(await get(pathTo + '?asset=clip'));
				assert.equal(after.assets.find((a) => a.id === 'clip').versions.length, 1);
				assert.ok(after.assets.some((a) => a.id === linked.asset));
				assert.equal(after.assets.length, 4);
				assert.ok(!JSON.stringify(after).includes('rr-http-'));
			}
		);
		await t.test(
			'MCP covers all drawing tools, linked pairs, review status, frames and the feedback cycle',
			() => {
				const project = 'Studio',
					asset = 'paired';
				const query = { project, asset, structured: true, open_only: false };
				const points = [
					[0.1, 0.12],
					[0.6, 0.55],
					[0.8, 0.32]
				];
				const draw = TOOLS.map((tool) => ({
					tool,
					c: '#00ddee',
					w: 3,
					pts: points,
					text: 'Test label',
					head: 'both',
					smooth: 0.6,
					pressure: [0.5, 0.6, 0.7]
				}));
				const [pair, addNote, readNotes, projects, usage] = mcp([
					[
						'add_image_pair',
						{ project, render: poster, reference: poster, title: 'Paired', mode: 'link' }
					],
					[
						'add_comment',
						{
							project,
							asset,
							t: 0,
							version: 1,
							side: 'render',
							text: 'Visual review',
							draw,
							pins: [{ x: 0.5, y: 0.2, note: 'Check edge' }]
						}
					],
					['list_comments', query],
					['list_projects', {}],
					['storage_usage', {}]
				]);
				for (const r of [pair, addNote, readNotes, projects, usage])
					assert.ok(!r.isError, r.content[0].text);
				assert.match(projects.content[0].text, /paired v1/);
				assert.equal(JSON.parse(usage.content[0].text).root, data);
				const [visual] = JSON.parse(readNotes.content[0].text);
				assert.deepEqual(
					visual.draw.map((s) => s.tool),
					TOOLS
				);
				assert.deepEqual(visual.draw.find((s) => s.tool === 'pen').pressure, [0.5, 0.6, 0.7]);
				assert.equal(visual.draw.find((s) => s.tool === 'text').text, 'Test label');
				assert.equal(visual.pins[0].note, 'Check edge');
				const comment_id = visual.id;
				const copy = path.join(fixture, 'poster-copy.png');
				fs.copyFileSync(poster, copy);
				const [frame, relocated, status, reply, resolved, closed, reopened, open] = mcp([
					['get_frame', { comment_id }],
					['relink_media', { project, asset, version: 1, file: copy, reference: true }],
					['set_status', { project, asset, version: 1, status: 'rejected' }],
					['reply', { comment_id, text: 'Checked in fixture', author: 'Test' }],
					['resolve', { comment_id }],
					['list_comments', query],
					['resolve', { comment_id, reopen: true }],
					['list_comments', { ...query, open_only: true }]
				]);
				for (const r of [frame, relocated, status, reply, resolved, closed, reopened, open])
					assert.ok(!r.isError, r.content[0].text);
				assert.equal(frame.content[0].mimeType, 'image/jpeg');
				assert.equal(Buffer.from(frame.content[0].data, 'base64').readUInt16BE(), 0xffd8);
				assert.match(frame.content[1].text, /Check edge/);
				assert.match(status.content[0].text, /rejected/);
				assert.equal(JSON.parse(closed.content[0].text)[0].status, 'resolved');
				const [again] = JSON.parse(open.content[0].text);
				assert.equal(again.status, 'open');
				assert.equal(again.replies[0].text, 'Checked in fixture');
			}
		);

		await t.test('owner stars are searchable from MCP and CLI without exposing paths in HTTP', async () => {
			const url = '/api/favorites';
			assert.equal((await parse(await get(url))).total, 0);
			assert.equal((await post(url, { key: 'studio/poster', favorite: 'yes' })).status, 400);
			assert.equal((await get(url + '?kind=unsupported')).status, 400);
			assert.equal((await post(url, { key: 'studio/missing', favorite: true })).status, 404);
			const imported = await parse(await post(url, { import: ['studio', 'studio/poster'] }));
			assert.deepEqual(imported.keys, ['studio', 'studio/poster']);
			const list = await get(url + '?kind=image&include_paths=true');
			assert.match(list.headers.get('cache-control'), /no-store/);
			const media = await parse(list);
			assert.equal(media.total, 1);
			assert.equal(media.favorites[0].url, '/p/studio/a/poster?v=1');
			assert.ok(!('file' in media.favorites[0]));
			const [read, set, paths, listing, invalid, wrongKey] = mcp([
				['list_favorites', { kind: 'image', query: 'poster' }],
				['set_favorite', { project: 'Studio', asset: 'paired', favorite: true }],
				['list_favorites', { kind: 'image', include_paths: true }],
				['list_projects', {}],
				['set_favorite', { project: 'Studio', asset: '', favorite: true }],
				['set_favorite', { project: 'Studio', asset_id: 'clip', favorite: false }]
			]);
			assert.deepEqual(read.structuredContent, media);
			assert.deepEqual(JSON.parse(read.content[0].text), media);
			assert.equal(set.structuredContent.favorite, true);
			assert.equal(invalid.isError, true);
			assert.equal(wrongKey.isError, true);
			assert.match(listing.content[0].text, /poster v1.*\[favorite\]/);
			assert.equal(paths.structuredContent.total, 2);
			const [pair, single] = paths.structuredContent.favorites;
			assert.equal(pair.reference_file, path.join(fixture, 'poster-copy.png'));
			assert.equal(pair.file, poster);
			assert.deepEqual(fs.readFileSync(single.file), fs.readFileSync(poster));
			assert.ok((await get(pair.url)).ok);
			assert.deepEqual(
				JSON.parse(cli('favourites', '--kind', 'image', '--paths', '--json', '--project', 'studio')),
				paths.structuredContent
			);
			cli('favorite', '--project', 'Studio', '--asset', 'poster', '--remove');
			assert.deepEqual((await parse(await get(url + '?state=1'))).keys, ['studio', 'studio/paired']);
			await parse(await post(url, { key: 'studio/paired', favorite: false }));
			assert.equal(JSON.parse(cli('favorites', '--kind', 'image', '--json')).total, 0);
		});

		const store = (d) => post('/api/storage', d);
		const save = (options) => store({ action: 'save', options });
		assert.equal((await save({ cleanup: true })).status, 409);
		const preview = await parse(await store({ action: 'preview', options: { cleanup: true } }));
		assert.equal(preview.report.policy.cleanup, true);
		assert.equal(
			(await parse(await store({ action: 'save', options: { cleanup: true }, token: preview.token })))
				.cleanup,
			true
		);
		await parse(await save({ cleanup: false, limitGB: 0.00001 }));
		const upload = () =>
			get(pathTo + '/upload?mode=copy&name=alternate.wav', {
				method: 'POST',
				body: fs.readFileSync(file),
				headers: { 'content-type': 'audio/wav' }
			});
		const implicit = await get(pathTo + '/upload?name=alternate.wav', {
			method: 'POST', body: fs.readFileSync(file), headers: { 'content-type': 'audio/wav' }
		});
		assert.equal(implicit.status, 400);
		assert.equal((await upload()).status, 507);
		await parse(await save({ limitGB: 0, mode: 'link' }));
		const incoming = await parse(await upload());
		assert.equal(incoming.asset, 'alternate');
		const report = await parse(await get('/api/storage'));
		assert.equal(report.rows.find((r) => r.aid === 'alternate').linked, false);
		assert.equal(report.bytes.temporary, 0);
		const target = { pid: 'studio', aid: 'tone', v: 2 };
		assert.equal((await store({ action: 'trash', items: [target] })).status, 403);
		const currentProject = report.projects.find((p) => p.pid === target.pid);
		assert.equal((await parse(await store({ action: 'trash', items: [{pid:target.pid, rev:currentProject.rev}] }))).done, 1);
		const { trash } = await parse(await get('/api/storage'));
		assert.equal(trash.length, 1);
		assert.equal((await store({ action: 'purge', items: [trash[0].id] })).status, 400);
		assert.equal((await parse(await store({ action: 'restore', items: [trash[0].id] }))).done, 1);
		assert.ok((await parse(await get(pathTo))).comments.find((c) => c.id === next.id));
		// Racing browser uploads share a single library-wide allowance, including staging.
		const totals = await parse(await get('/api/storage'));
		const bytes = fs.statSync(file).size;
		const cap = totals.used + Math.floor(bytes * 1.5);
		await parse(await save({ limitGB: cap / 1e9 }));
		const race = await Promise.all([upload(), upload()]);
		assert.deepEqual(race.map((r) => r.status).sort(), [201, 507]);
		const final = await parse(await get('/api/storage'));
		assert.ok(final.used <= cap);
		assert.equal(final.bytes.temporary, 0);
		assert.equal(final.reserved, 0);
		await parse(await save({ limitGB: 0 }));
		const r = await get('/p/studio/a/poster');
		assert.ok(r.ok, logs());
		assert.equal((await get('/api/storage?meter=1')).status, 200);
	}
);

// Optional headless regression check after build. Set RR_PLAYWRIGHT to a local
// Playwright module and optionally CHROME to a Chromium executable.
if (process.env.RR_PLAYWRIGHT) test('library first paint matches hydrated geometry at desktop and touch scales', async (t) => {
	const { createRequire } = await import('node:module');
	const { chromium } = createRequire(import.meta.url)(process.env.RR_PLAYWRIGHT);
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-scale-'));
	const store = new Store(path.join(fixture, 'data'));
	store.create('Studio');
	const { base } = await serveFixture(t, fixture);
	const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME });
	t.after(() => browser.close());
	for (const [width, deviceScaleFactor, hasTouch] of [[559, 2, false], [894, 1.25, false], [1118, 1, false], [390, 3, true]]) {
		const page = await browser.newPage({ viewport: { width, height: 650 }, deviceScaleFactor, hasTouch });
		page.setDefaultTimeout(5000);
		// Hold hydration so even a single incorrect server-rendered frame is observable.
		let resume;
		const hold = new Promise(resolve => { resume = resolve; });
		await page.route('**/*.js*', async route => { await hold; await route.continue(); });
		const geometry = () => page.locator('.library .toolbar, .library .collection').evaluateAll(nodes =>
			nodes.map(node => {
				const { x, y, width, height } = node.getBoundingClientRect();
				return [x, y, width, height];
			}));
		await page.goto(base, { waitUntil: 'commit' });
		await page.locator('.library .collection').waitFor();
		await page.evaluate(() => document.fonts.ready);
		const first = await geometry();
		resume();
		await page.waitForFunction(() => document.documentElement.dataset.accent);
		assert.equal(first.length, 2);
		assert.deepEqual(await geometry(), first, 'layout moved at width ' + width);
		assert.equal(await page.evaluate(() => Number(getComputedStyle(document.body).zoom)), hasTouch ? 1 : 1 / deviceScaleFactor);
		await page.close();
	}
});

if (process.env.RR_PLAYWRIGHT) test('review panel keeps the same tab and filter positions', async (t) => {
	const { createRequire } = await import('node:module');
	const { chromium } = createRequire(import.meta.url)(process.env.RR_PLAYWRIGHT);
	const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-panel-'));
	const data = path.join(fixture, 'data');
	const store = new Store(data);
	const { id } = store.create('Studio');
	store.edit(id, (p) => {
		p.assets.push({
			id: 'clip', title: 'Clip', created: p.created,
			versions: [{ n: 1, kind: 'video', name: 'clip.mp4', file: 'v1.mp4', size: 0, created: p.created, status: 'needs-review' }]
		});
	});
	const note = store.addComment(id, { asset: 'clip', v: 1, t: 0, text: 'Check this' });
	store.patchComment(id, note.id, { reply: 'Done', author: 'Guest' });
	const { base } = await serveFixture(t, fixture);
	assert.equal((await (await fetch(base + '/api/storage')).json()).root, data);
	const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME });
	t.after(() => browser.close());
	for (const [width, height, hasTouch] of [[556, 1254, true], [320, 640, true], [1440, 900, false]]) {
		const page = await browser.newPage({ viewport: { width, height }, hasTouch });
		page.setDefaultTimeout(5000);
		await page.goto(base + '/p/studio/a/clip?v=1');
		await page.locator('header .comments').click();
		const tabs = page.locator('.notes-panel .tab');
		const filters = page.locator('.notes-panel .filters .switcher button');
		await filters.first().waitFor();
		// Compare positions within the drawer, independent of its opening animation.
		const positions = (selector) => page.locator(selector).evaluateAll((buttons) =>
			buttons.map((button) => {
				const { x, y, width, height } = button.getBoundingClientRect();
				const panel = button.closest('aside.notes').getBoundingClientRect();
				return [x - panel.x, y - panel.y, width, height].map(value => Math.round(value * 10) / 10);
			})
		);
		const top = '.notes-panel .tabs button', row = '.notes-panel .filters button';
		const icons = page.locator('.notes-panel img.avatar');
		assert.equal(await icons.count(), 2);
		await icons.evaluateAll(images => Promise.all(images.map(image => image.decode())));
		const header = await positions(top), original = await positions(row);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const highlight = page.locator('.tabs [role=tablist]');
		assert.equal(await highlight.evaluate(node => getComputedStyle(node, '::before').transitionDuration), '0s');
		for (const i of [1, 2, 0]) {
			await tabs.nth(i).click();
			assert.equal(await tabs.nth(i).getAttribute('data-state'), 'active');
			assert.deepEqual((await tabs.allTextContents()).map(s => s.trim()), ['notes', 'changes', 'details']);
			assert.deepEqual(await positions(top), header);
			const offset = await highlight.evaluate(node => new DOMMatrix(getComputedStyle(node, '::before').transform).m41);
			assert.ok(Math.abs(offset - (header[i][0] - header[0][0])) < 1);
		}
		for (const i of [1, 2, 0]) {
			await filters.nth(i).click();
			assert.deepEqual(await positions(row), original);
		}
		await page.close();
	}
});
