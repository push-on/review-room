import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { favoriteState, updateFavorites } from '../src/lib/server/favorites.js';
import { Store } from '../src/lib/server/core.js';
import {
	inventory,
	moveToTrash,
	trashVersion,
	trashVersions,
	removeSelection,
	protect,
	restore,
	purge,
	cleanup,
	saveSettings,
	recoverLibrary
} from '../src/lib/server/retention.js';
import { reserve, release, scan } from '../src/lib/server/space.js';

const day = 86400000;
function fixture(t, number = 3) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-storage-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
	const store = new Store(dir);
	const pid = store.create('Test').id;
	const aid = 'first';
	const media = path.join(store.pdir(pid), 'media', aid);
	fs.mkdirSync(media, { recursive: true });
	const versions = Array.from({ length: number }, (_, i) => {
		const n = i + 1,
			file = `v${n}.mp4`;
		fs.writeFileSync(path.join(media, file), Buffer.alloc(1000 * n, n));
		return { n, file, name: file, created: '2026-01-01 00:00:00', size: 1000 * n, status: 'needs-review' };
	});
	store.edit(pid, (p) => p.assets.push({ id: aid, title: 'Test videos', created: p.created, versions }));
	return { store, pid, aid, media, dir, target: { pid, aid, v: 1 } };
}

test('individual Trash fails closed and restores only the rejected version and its thread', t => {
	const {store,pid,aid,media} = fixture(t);
	const current = () => ({pid,aid,v:2,rev:store.require(pid).rev});
	const stale = current();
	assert.throws(()=>trashVersion(store,stale), /rejected/);
	store.edit(pid,p=>{
		const a = p.assets[0];
		a.versions[0].keep = true;
		a.versions[1].status = 'rejected';
		a.versions[2].status = 'approved';
		a.references = [{asset:aid,version:2}];
	});
	assert.throws(()=>trashVersion(store,stale), /changed/);
	assert.throws(()=>trashVersion(store,current()), /reference/);
	store.edit(pid,p=>{p.assets[0].references=[]});
	assert.throws(()=>trashVersion(store,{...current(),v:undefined}));
	assert.throws(()=>trashVersion(store,{...current(),v:3}), /rejected/);
	assert.throws(()=>trashVersion(store,{...current(),v:9}), /no longer exists/);
	protect(store,{pid,aid,v:2},true);
	assert.throws(()=>trashVersion(store,current()),/protection/);
	protect(store,{pid,aid,v:2},false);
	const note = store.addComment(pid,{asset:aid,v:2,t:0,text:'move'});
	store.patchComment(pid,note.id,{reply:'reply'});
	const keep = store.addComment(pid,{asset:aid,v:3,t:0,text:'stay'});
	const before = store.require(pid);
	const id = trashVersion(store,current());
	const after = store.require(pid);
	assert.deepEqual(after.assets[0].versions,before.assets[0].versions.filter(v=>v.n!==2));
	assert.deepEqual(after.comments.map(c=>c.id),[keep.id]);
	assert.equal(fs.existsSync(path.join(media,'v2.mp4')),false);
	assert.throws(()=>purge(store,id),/whole projects/);
	restore(store,id);
	assert.deepEqual(store.require(pid).comments.find(c=>c.id===note.id),before.comments.find(c=>c.id===note.id));
	assert.deepEqual(fs.readFileSync(path.join(media,'v2.mp4')),Buffer.alloc(2000,2));
	const lone = fixture(t,1);
	lone.store.edit(lone.pid,p=>{p.assets[0].versions[0].status='rejected'});
	assert.throws(()=>trashVersion(lone.store,{...lone.target,rev:lone.store.require(lone.pid).rev}),/last version/);
});

function bulkFixture(t) {
	const f = fixture(t, 8);
	const {store,pid,aid,dir} = f;
	const items = [1,2,3,5,6,8].map(version=>({asset:aid,version}));
	store.edit(pid,p=>{
		const a = p.assets[0];
		for (const { version } of items) a.versions[version-1].status = 'rejected';
		a.versions[6].status = 'approved';
		p.assets.push({id:'second',title:'Other',versions:[{n:1,status:'rejected',file:'v1.mp4'},
			{n:2,status:'needs-review',file:'v2.mp4'}]});
	});
	const note = store.addComment(pid,{asset:aid,v:8,t:0,text:'Eight',pins:[{x:.3,y:.7}],
		draw:[{tool:'pen',pts:[[0,0],[1,1]]}]});
	store.patchComment(pid,note.id,{reply:'Keep the thread'});
	store.addComment(pid,{asset:aid,v:7,t:0,text:'Seven'});
	const request = {project:pid,rev:store.require(pid).rev,items};
	const snapshot = () => fs.readdirSync(dir,{recursive:true}).sort().map(name=>{
		const file=path.join(dir,name);
		return [name,fs.statSync(file).isFile()?fs.readFileSync(file).toString('base64'):null];
	});
	return {...f,request,snapshot};
}

test('bulk preview and invalid sets leave all project files and Trash unchanged',t=>{
	const {store,pid,aid,request,snapshot}=bulkFixture(t);
	const before=snapshot();
	const plan=trashVersions(store,{...request,dry_run:true});
	assert.ok(plan.ok);
	assert.equal(plan.targets.at(-1).comments[0].replies,1);
	assert.equal(plan.rev,request.rev);
	assert.deepEqual(snapshot(),before);
	for(const extra of [{asset:'second',version:2},{asset:'absent',version:1},{asset:aid,version:30},
		request.items[0],{asset:aid,version:7}]) {
		const result=trashVersions(store,{...request,items:[...request.items,extra]});
		assert.ok(!result.ok && result.blockers.length && !result.removed.length);
		assert.deepEqual(snapshot(),before);
	}
	for(const items of [[],[{asset:aid}],[{asset:aid,version:1,other:true}],[{asset:aid,version:'1'}]])
		assert.throws(()=>trashVersions(store,{...request,items}));
	assert.deepEqual(snapshot(),before);
	const peer=new Store(store.root);
	peer.edit(pid,p=>{p.assets[0].versions[7].recoveryCopy=true});
	const changed=snapshot();
	const stale=trashVersions(store,request);
	assert.equal(stale.rev,request.rev+1);
	assert.match(stale.blockers.join(' '),/changed.*Recovery copy/);
	assert.deepEqual(snapshot(),changed);
	store.edit(pid,p=>{for(const v of p.assets[0].versions){v.status='rejected';delete v.recoveryCopy}});
	const all=snapshot();
	assert.match(trashVersions(store,{...request,rev:store.require(pid).rev,
		items:Array.from({length:8},(_,i)=>({asset:aid,version:i+1}))}).blockers.join(' '),/last version/);
	assert.deepEqual(snapshot(),all);
});

test('cover changes preserve feedback and status, reject stale edits and fall back on removal',t=>{
	const {store,pid,aid,request}=bulkFixture(t);
	const before=store.require(pid);
	const star=updateFavorites(store,{key:pid+'/'+aid,favorite:true});
	assert.throws(()=>store.setCover(pid,aid,99));
	assert.throws(()=>store.setCover(pid,aid,0));
	store.setCover(pid,aid,8,request.rev);
	assert.throws(()=>store.setCover(pid,aid,null,request.rev),/changed/);
	const covered=store.require(pid);
	assert.deepEqual(covered.assets[0].versions,before.assets[0].versions);
	assert.deepEqual(covered.comments,before.comments);
	store.edit(pid,p=>{p.assets[1].references=[{asset:aid,version:7}]});
	const moved=trashVersions(store,{...request,rev:store.require(pid).rev});
	const p=store.require(pid);
	assert.ok(moved.ok);
	assert.equal(p.assets[0].cover,undefined);
	assert.equal(p.assets[0].versions.at(-1).n,7);
	assert.deepEqual(p.assets[1].references,[{asset:aid,version:7}]);
	assert.deepEqual(favoriteState(store),star);
});

test('bulk Trash has one commit and independent restore IDs including pins, drawings and replies',t=>{
	const {store,pid,request}=bulkFixture(t);
	const before=store.require(pid);
	const result=trashVersions(store,{...request,items:[...request.items,{asset:'second',version:1}]});
	assert.ok(result.ok);
	assert.equal(result.rev,request.rev+1);
	assert.equal(new Set(result.removed.map(x=>x.trash_id)).size,7);
	const after=store.require(pid);
	assert.deepEqual(after.assets[0].versions,before.assets[0].versions.filter(v=>[4,7].includes(v.n)));
	assert.equal(after.assets[0].highest,8);
	assert.deepEqual(after.comments,before.comments.filter(c=>c.v===7));
	const id=result.removed.find(x=>x.version===8).trash_id;
	assert.throws(()=>purge(store,id),/whole projects/);
	restore(store,id);
	const restored=store.require(pid);
	assert.deepEqual(restored.assets[0].versions.map(v=>v.n),[4,7,8]);
	const thread=restored.comments.find(c=>c.v===8);
	assert.ok(thread.pins.length && thread.draw.length && thread.replies.length);
	assert.deepEqual(thread,before.comments.find(c=>c.v===8));
});

test('interrupted batch rolls back all moves or identifies journals requiring recovery',t=>{
	for(const locked of [false,true]) {
		const {store,pid,media,request}=bulkFixture(t);
		const before=store.require(pid);
		const rename=fs.renameSync;
		try {
			fs.renameSync=(src,dst)=>{
				if(src===path.join(media,'v3.mp4') || (locked && dst===path.join(media,'v1.mp4')))
					throw Error('Injected move failure');
				return rename(src,dst);
			};
			assert.throws(()=>trashVersions(store,request),locked?/not committed.*recovery required/:/Injected move failure/);
		} finally { fs.renameSync=rename; }
		assert.deepEqual(store.require(pid),before);
		assert.equal(inventory(store).trash.length,locked?1:0);
		if (locked) assert.match(trashVersions(store,request).blockers.join(' '),/recovery required/);
		recoverLibrary(store);
		assert.equal(inventory(store).trash.length,0);
		for(const {version} of request.items)
			assert.deepEqual(fs.readFileSync(path.join(media,'v'+version+'.mp4')),Buffer.alloc(1000*version,version));
	}
});

test('a failure after the project commit finishes all journals without reporting a rollback',t=>{
	const {store,pid,request}=bulkFixture(t);
	const save=store._save.bind(store);
	store._save=p=>{save(p);throw Error('lost commit acknowledgement')};
	const result=trashVersions(store,request);
	assert.ok(result.ok);
	assert.equal(store.require(pid).rev,request.rev+1);
	assert.equal(inventory(store).trash.filter(row=>row.phase==='stored').length,6);
});

// Build a historical partial Trash entry.
// The current product must still restore older notes, versions and reserved IDs.
function previousTrash(store, { pid, aid, v }) {
	const id = randomBytes(10).toString('hex');
	const dir = path.join(store.root, 'trash', id);
	const folder = path.join(dir, 'files', aid);
	fs.mkdirSync(folder, { recursive: true });
	store.edit(pid, (project) => {
		const a = project.assets.find((row) => row.id === aid);
		const versions = a.versions.filter((row) => !v || row.n === v);
		const comments = project.comments.filter((row) => row.asset === aid && (!v || row.v === v));
		a.highest = Math.max(...a.versions.map((item) => item.n));
		project.versionNumbers = { [aid]: a.highest };
		project.reserved = [aid];
		const files = versions.map(({file}) => ({aid, name:file}));
		for (const {name} of files) fs.renameSync(path.join(store.pdir(pid),'media',aid,name), path.join(folder,name));
		fs.writeFileSync(path.join(dir, 'removed.json'), JSON.stringify({
			format: 3, whole: false, phase: 'stored', id, pid, files, comments,
			removed: Date.now(), assets: [{...a, versions}], title: a.title
		}));
		project.comments = project.comments.filter((c) => !comments.includes(c));
		a.versions = a.versions.filter((row) => !versions.includes(row));
		project.assets = project.assets.filter((row) => row.versions.length);
	});
	return id;
}

test('permanent removal uses only fresh Trash IDs and leaves linked originals and old Trash alone', (t) => {
	const { store, pid, aid, target, dir, media } = fixture(t);
	const old = previousTrash(store, target);
	const original = path.join(path.dirname(dir), path.basename(dir) + '.mp4');
	fs.writeFileSync(original, 'original');
	t.after(() => fs.unlinkSync(original));
	const linked = path.join(store.pdir(pid), 'media', 'linked');
	fs.mkdirSync(linked);
	fs.writeFileSync(path.join(linked, 'v1.link.json'), JSON.stringify({ path: original }));
	store.edit(pid, (p) => {
		p.assets.push(
			{ id: 'linked', title: 'Linked', versions: [{ n: 1, linked: true, file: 'v1.mp4', name: 'External' }] },
			{ id: 'missing', title: 'Missing', versions: [{ n: 1, linked: true, file: 'v1.mp4', name: 'Gone' }] }
		);
	});
	const note = store.addComment(pid, { asset: aid, v: 2, t: 0, text: 'note' });
	store.patchComment(pid, note.id, { reply: 'reply' });
	const rev = store.require(pid).rev;
	const request = { scope: 'project', items: [{pid, rev}], permanent: true };
	assert.throws(() => removeSelection(store, request), /Confirm permanent deletion/);
	assert.equal(store.require(pid).rev, rev);
	const result = removeSelection(store, { ...request, confirm: 'permanently-delete' });
	assert.deepEqual(result.failures, []);
	assert.deepEqual(result.removed, [pid]);
	assert.equal(result.trash.length, 0);
	assert.ok(result.freed >= 5000);
	assert.equal(fs.existsSync(path.join(media, 'v2.mp4')), false);
	assert.equal(fs.existsSync(path.join(linked, 'v1.link.json')), false);
	assert.equal(fs.readFileSync(original, 'utf8'), 'original');
	assert.equal(store.load(pid), null);
	assert.deepEqual(inventory(store).trash.map((entry) => entry.id), [old]);
	restore(store, old);
	assert.deepEqual(store.require(pid).assets[0].versions.map((v) => v.n), [1]);
});

test('invalid selection scope, duplicate keys and stale confirmation cannot remove a newer review', (t) => {
	const { store, pid, aid } = fixture(t);
	const rev = store.require(pid).rev;
	const item = { pid, rev };
	const remove = (items) => removeSelection(store, { scope: 'project', items, permanent: false });
	const asset = { pid, aid, rev };
	for (const invalid of [null, {}, { pid }, { pid, aid }, { ...asset, v: 2 }, item,
		{ ...asset, aid: '../other' }, { ...asset, pid: 'other' }, { ...asset, aid: 'next', rev: rev + 1 }])
		assert.throws(() => remove([item, invalid]), /whole projects|each project|valid project/);
	for (const invalid of [null, {}, {pid, rev}, {...asset,aid:''}, {...asset,v:1}, asset,
		{...asset, aid:'../x'}, {...asset,pid:'other'}, {...asset,aid:'next',rev:rev+1}])
		assert.throws(() => removeSelection(store, {scope:'asset',items:[asset,invalid],permanent:false}));
	assert.equal(store.require(pid).rev, rev);
	store.addComment(pid, { asset: aid, v: 1, text: 'arrived during confirmation', t: 0 });
	const result = removeSelection(store, {
		scope: 'project', items: [item], permanent: true, confirm: 'permanently-delete'
	});
	assert.deepEqual(result.removed, []);
	assert.match(result.failures[0].message, /project changed/);
	assert.equal(store.require(pid).comments.length, 1);
	assert.equal(inventory(store).trash.length, 0);
});

test('multi-project Trash skips inherited protection and its undo restores only completed moves', (t) => {
	const { store, pid, target } = fixture(t);
	const other = store.create('Second project');
	protect(store, target, true);
	const summary = store.summary(store.require(pid));
	assert.equal(summary.protectedMedia, true);
	assert.equal(summary.versions, 3);
	const items = [pid, other.id].map((pid) => ({ pid, rev: store.require(pid).rev }));
	const result = removeSelection(store, { scope: 'project', items, permanent: false });
	assert.deepEqual(result.removed, [other.id]);
	assert.equal(result.failures[0].key, pid);
	assert.match(result.failures[0].message, /protection/);
	assert.equal(result.trash.length, 1);
	assert.equal(store.load(other.id), null);
	assert.equal(store.require(pid).assets.length, 1);
	restore(store, result.trash[0]);
	assert.equal(store.require(other.id).title, other.title);
});

test('restoring a previously removed version keeps its marks and thread while later uploads continue', (t) => {
	const { store, pid, aid, media, target } = fixture(t);
	const c = store.addComment(pid, {
		asset: aid,
		v: 1,
		t: 1,
		text: 'note',
		pins: [{ x: 0.2, y: 0.4, note: 'here' }],
		draw: [
			{
				tool: 'arrow',
				pts: [
					[0.2, 0.4],
					[0.5, 0.6]
				]
			}
		]
	});
	store.patchComment(pid, c.id, { reply: 'yes', status: 'resolved' });
	const id = previousTrash(store, target);
	assert.equal(inventory(store).trash[0].whole, false);
	assert.throws(() => purge(store, id), /whole projects/);
	assert.equal(store.load(pid).comments.length, 0);
	assert.equal(fs.existsSync(path.join(media, 'v1.mp4')), false);
	assert.equal(inventory(store).trash[0].comments, 1);
	store.edit(pid, (p) => p.assets[0].versions.push({ n: 4, file: 'v4.mp4', created: p.updated }));
	restore(store, id);
	const p = store.load(pid);
	assert.deepEqual(
		p.assets[0].versions.map((v) => v.n),
		[1, 2, 3, 4]
	);
	assert.equal(p.comments[0].replies[0].text, 'yes');
	assert.equal(p.comments[0].draw[0].tool, 'arrow');
	assert.equal(p.comments[0].pins[0].note, 'here');
	assert.equal(fs.statSync(path.join(media, 'v1.mp4')).size, 1000);
	assert.equal(inventory(store).trash.length, 0);
});

test('restore will not replace an existing file or an active version', (t) => {
	const { store, pid, media, target } = fixture(t);
	const id = previousTrash(store, target);
	fs.writeFileSync(path.join(media, 'v1.mp4'), 'survivor');
	assert.throws(() => restore(store, id), /conflict/);
	assert.equal(fs.readFileSync(path.join(media, 'v1.mp4'), 'utf8'), 'survivor');
	assert.equal(store.require(pid).assets[0].versions.length, 2);
	assert.equal(inventory(store).trash.length, 1);
});

test('whole assets and projects are reversible, their URLs stay reserved after purge', (t) => {
	const { store, pid, aid, dir } = fixture(t);
	assert.throws(() => store.trash(pid, aid), /whole projects/);
	const id = previousTrash(store, { pid, aid });
	assert.equal(store.assetId(store.require(pid), aid), 'first-2');
	restore(store, id);
	const project = moveToTrash(store, { pid });
	assert.deepEqual(store.ids(), []);
	assert.equal(store.create('Test').id, 'test-2');
	restore(store, project);
	assert.equal(store.require(pid).assets[0].versions.length, 3);
	const item = moveToTrash(store, { pid });
	const freed = purge(store, item);
	assert.ok(freed >= 6000);
	assert.equal(fs.existsSync(path.join(dir, 'trash', item)), false);
	assert.notEqual(store.create('Test').id, pid);
	assert.throws(() => purge(store, '..'), /Invalid/);
});

test('protection, approval, open notes, unknown dates, active viewers and imports exclude work', (t) => {
	const { store, pid, aid, dir, target } = fixture(t, 5);
	const later = Date.now() + 60 * day;
	for (const depth of [{ pid }, { pid, aid }, target]) {
		protect(store, depth, true);
		assert.throws(() => moveToTrash(store, { pid }), /protection/);
		protect(store, depth, false);
	}
	store.addComment(pid, { asset: aid, v: 1, text: 'new' });
	store.setStatus(pid, aid, 'approved', 2);
	store.edit(pid, (p) => (p.assets[0].versions[2].created = 'unknown'));
	const report = inventory(store, [], { inactive: true }, later);
	assert.deepEqual(report.candidates, []);
	assert.deepEqual(report.rows.slice(0,3).map((r) => r.skip), ['Open notes', 'Approved', 'Unknown activity']);
	assert.equal(inventory(store, [pid], { inactive: true }, later).candidates.length, 0);
	const stage = reserve(dir, pid, 512);
	assert.equal(inventory(store, [], {}, later).candidates.length, 0);
	assert.throws(() => moveToTrash(store, { pid }), /import/);
	release(dir, stage);
	assert.equal(store.require(pid).assets[0].versions.length, 5);
});

test('defaults retain everything, a stale preview skips new activity and Trash gets its own opt-in window', (t) => {
	const { store, pid, aid, dir } = fixture(t);
	const start = Date.now() + 60 * day;
	assert.equal(inventory(store, [], {}, start).candidates.length, 0);
	assert.equal(cleanup(store, []).moved.length, 0);
	const other = store.create('Older').id;
	const old = moveToTrash(store, { pid: other }, Date.now() - 90 * day);
	saveSettings(store, { cleanup: true, inactive: true, purge: true });
	const preview = inventory(store, [], {}, start);
	assert.equal(preview.candidates.length, 1);
	store.addComment(pid, { asset: aid, v: 1, text: 'fresh' });
	const run = cleanup(store, [], { candidates: preview.candidates, purge: [] }, start);
	assert.equal(run.moved.length, 0);
	assert.equal(run.skipped.length, 1);
	const id = moveToTrash(store, { pid }, start);
	assert.equal(cleanup(store, [], null, start + 6 * day).purged.length, 0);
	assert.deepEqual(cleanup(store, [], null, start + 7 * day).purged, [id]);
	assert.ok(fs.existsSync(path.join(dir, 'trash', old)));
});

test('automatic schedule uses the later of supersession and review activity, never purges legacy items', (t) => {
	const { store, pid, aid, dir } = fixture(t, 2);
	const legacy = '2026-01-01-00-00-00-test-first';
	fs.mkdirSync(path.join(dir, 'trash', legacy), { recursive: true });
	fs.writeFileSync(
		path.join(dir, 'trash', legacy, 'removed.json'),
		JSON.stringify({ asset: { title: 'Old' }, comments: [] })
	);
	saveSettings(store, { cleanup: true, purge: true });
	// A saved version-cleanup preference is not consent to remove projects.
	assert.deepEqual(cleanup(store, [], null, Date.now() + 90 * day).moved, []);
	saveSettings(store, { inactive: true, cleanup: true });
	store.setStatus(pid, aid, 'changes', 1);
	const start = Date.parse(store.require(pid).assets[0].versions[0].activity.replace(' ', 'T'));
	assert.equal(cleanup(store, [], null, start + 30 * day - 1).moved.length, 0);
	assert.deepEqual(cleanup(store, [], null, start + 30 * day).moved, [pid]);
	assert.equal(cleanup(store, [], null, start + 37 * day).purged.length, 1);
	assert.equal(inventory(store).trash[0].legacy, true);
	assert.throws(() => restore(store, legacy), /legacy/);
	assert.throws(() => purge(store, legacy), /whole projects/);
});

test('reserve checks all imports, free space, generated files and Trash, but does not block replies', (t) => {
	const { store, pid, aid, dir } = fixture(t, 1);
	saveSettings(store, { limitGB: 0.0001 });
	const first = reserve(dir, pid, 66000);
	assert.throws(() => reserve(dir, pid, 64000), /space/);
	fs.writeFileSync(path.join(first, 'upload.mp4'), Buffer.alloc(66000));
	assert.ok(scan(dir).reserved < 1100);
	assert.throws(() => reserve(dir, pid, 64000), /space/);
	release(dir, first);
	saveSettings(store, { limitGB: 0.000001 });
	const c = store.addComment(pid, { asset: aid, v: 1, text: 'over cap' });
	assert.equal(store.patchComment(pid, c.id, { reply: 'works' }).replies.length, 1);
	assert.throws(() => reserve(dir, pid, 64), /space/);
	assert.throws(() => saveSettings(store, { days: -2 }), /Invalid/);
});

test('restart completes or rolls back an interrupted move from the journal', (t) => {
	const { store, pid, media, dir, target } = fixture(t);
	const id = moveToTrash(store, { pid });
	const record = path.join(dir, 'trash', id, 'removed.json');
	const m = JSON.parse(fs.readFileSync(record, 'utf8'));
	fs.writeFileSync(record, JSON.stringify({ ...m, phase: 'moving' }));
	recoverLibrary(store);
	assert.equal(inventory(store).trash[0].phase, 'stored');
	fs.writeFileSync(record, JSON.stringify({ ...m, phase: 'restoring', token: 'future' }));
	fs.renameSync(path.join(dir, 'trash', id, 'files', 'first', 'v1.mp4'), path.join(media, 'v1.mp4'));
	recoverLibrary(store);
	assert.ok(!fs.existsSync(path.join(media, 'v1.mp4')));
	restore(store, id);
	assert.ok(fs.existsSync(path.join(media, 'v1.mp4')));
	assert.equal(store.require(pid).assets[0].versions.length, 3);
});

test('a purge interrupted after removing one file is retryable and ignores no unexpected file', (t) => {
	const { store, dir, pid } = fixture(t);
	const id = moveToTrash(store, { pid }),
		base = path.join(dir, 'trash', id);
	fs.writeFileSync(path.join(base, 'external.txt'), 'unrelated');
	assert.throws(() => purge(store, id), /Unexpected/);
	assert.equal(fs.readFileSync(path.join(base, 'external.txt'), 'utf8'), 'unrelated');
	fs.unlinkSync(path.join(base, 'external.txt'));
	const manifest = path.join(base, 'removed.json');
	const m = JSON.parse(fs.readFileSync(manifest, 'utf8'));
	fs.writeFileSync(manifest, JSON.stringify({ ...m, phase: 'purging' }));
	fs.unlinkSync(path.join(base, 'files', 'first', 'v1.mp4'));
	assert.ok(purge(store, id) > 0);
	assert.equal(inventory(store).trash.length, 0);
});

test('restoring old versions out of order keeps a tombstone for later URLs', (t) => {
	const { store, pid, aid, target } = fixture(t, 2);
	const oldest = previousTrash(store, target);
	store.edit(pid, (p) => {
		const a = p.assets[0];
		a.versions.push({ ...a.versions.at(-1), n: 3, file: 'v3.mp4' });
		fs.writeFileSync(path.join(store.pdir(pid), 'media', aid, 'v3.mp4'), 'newest');
	});
	const rest = previousTrash(store, { pid, aid });
	restore(store, oldest);
	assert.equal(store.require(pid).assets[0].highest, 3);
	restore(store, rest);
	assert.deepEqual(
		store.require(pid).assets[0].versions.map((v) => v.n),
		[1, 2, 3]
	);
});

test('a review started after preview blocks automatic removal in a second process', async (t) => {
	const { store, pid, dir, target } = fixture(t);
	const { holdReview } = await import('../src/lib/server/reviews.js');
	saveSettings(store, { cleanup: true, inactive: true });
	const future = Date.now() + 60 * day;
	const preview = inventory(store, [], {}, future);
	const leave = holdReview(dir, pid);
	const peer = new Store(dir);
	assert.equal(inventory(peer, [], {}, future).candidates.length, 0);
	assert.throws(
		() => moveToTrash(peer, { pid }, future, { daily: true, busy: new Set() }),
		/review just opened/
	);
	assert.equal(cleanup(peer, [], { candidates: preview.candidates, purge: [] }, future).moved.length, 0);
	leave();
	assert.ok(inventory(peer, [], {}, future).candidates.length > 0);
});

test('earlier versions can be recovered after the parent Trash entry was permanently removed', (t) => {
	const { store, pid, target } = fixture(t, 2);
	const older = previousTrash(store, target);
	const parent = moveToTrash(store, { pid });
	purge(store, parent);
	restore(store, older);
	assert.deepEqual(
		store.require(pid).assets[0].versions.map((v) => v.n),
		[1]
	);
});

test('eviction ignores unrelated folders, even with a cache-shaped filename', async (t) => {
	const { store, dir, media } = fixture(t, 1);
	const { clearCache } = await import('../src/lib/server/retention.js');
	const fake = path.join(dir, 'projects', 'other', 'media', 'asset');
	fs.mkdirSync(fake, { recursive: true });
	const orphan = path.join(fake, 'v1.proxy.mp4'),
		unused = path.join(media, 'v2.proxy.mp4'),
		cache = path.join(media, 'v1.proxy.mp4');
	for (const file of [orphan, unused, cache]) fs.writeFileSync(file, 'some bytes');
	const outside = path.join(dir, 'other');
	fs.mkdirSync(outside);
	const before = scan(dir).used;
	fs.writeFileSync(path.join(outside, 'unrelated'), Buffer.alloc(1000));
	assert.equal(scan(dir).used, before);
	assert.equal(clearCache(store), fs.statfsSync(dir).bsize);
	assert.ok(fs.existsSync(orphan) && fs.existsSync(unused) && !fs.existsSync(cache));
});

test('purge stops before touching an unexpected file or folder, then can be retried', (t) => {
	const { store, dir, pid, aid } = fixture(t);
	const id = moveToTrash(store, { pid }),
		folder = path.join(dir, 'trash', id);
	const extra = path.join(folder, 'unexpected');
	fs.mkdirSync(extra);
	assert.throws(() => purge(store, id), /Unexpected directory/);
	assert.ok(fs.existsSync(path.join(folder, 'files', aid, 'v1.mp4')));
	fs.rmdirSync(extra);
	fs.writeFileSync(extra, 'keep');
	assert.throws(() => purge(store, id), /Unexpected file/);
	assert.equal(fs.readFileSync(extra, 'utf8'), 'keep');
	fs.unlinkSync(extra);
	assert.ok(purge(store, id) > 0);
});

test('a stale edit cannot replace a change made immediately before it', (t) => {
	const { store, pid, aid } = fixture(t);
	const note = store.addComment(pid, { asset: aid, v: 1, text: 'Initial feedback' });
	const one = store.patchComment(pid, note.id, { text: 'First edit', revision: note.created });
	const two = store.patchComment(pid, note.id, { text: 'Second edit', revision: one.edited });
	assert.ok(Date.parse(two.edited) > Date.parse(one.edited));
	assert.throws(
		() => store.patchComment(pid, note.id, { text: 'Stale', revision: one.edited }),
		(e) => e.code === 409
	);
	const current = store.require(pid).comments[0];
	assert.equal(current.text, 'Second edit');
	assert.deepEqual(
		current.history.map((item) => item.text),
		['Initial feedback', 'First edit']
	);
});

test('a bulk cleanup preview counts shared files once and only after selecting every owner', async (t) => {
	const { reclaimable } = await import('../src/lib/reclaim.js');
	const { store, media, pid, aid } = fixture(t);
	fs.unlinkSync(path.join(media, 'v2.mp4'));
	fs.linkSync(path.join(media, 'v1.mp4'), path.join(media, 'v2.mp4'));
	let report = inventory(store);
	assert.equal(reclaimable(report, report.rows.slice(0, 1)), 0);
	assert.equal(reclaimable(report, report.rows.slice(0, 2)), 1000);
	const id1 = previousTrash(store, { pid, aid, v: 1 });
	report = inventory(store);
	assert.equal(reclaimable(report, [], report.trash), report.trash[0].reclaim);
	assert.equal(reclaimable(report, [report.rows[0]], report.trash), 1000 + report.trash[0].reclaim);
	const id2 = previousTrash(store, { pid, aid, v: 2 });
	report = inventory(store);
	const estimate = reclaimable(report, [], report.trash);
	assert.equal(
		estimate,
		report.trash.reduce((sum, r) => sum + r.reclaim, 1000)
	);
	for (const id of [id1,id2]) {
		assert.throws(() => purge(store, id), /whole projects/);
		restore(store, id);
	}
	const whole = moveToTrash(store, { pid });
	const bin = inventory(store);
	assert.equal(purge(store, whole), reclaimable(bin, [], bin.trash));
});

test('approve, reject and undo affect only the targeted version and preserve its open feedback', (t) => {
	const { store, pid, aid, media } = fixture(t);
	const note = store.addComment(pid, { asset: aid, v: 1, t: 0, text: 'Keep this note' });
	store.setStatus(pid, aid, 'in-progress', 1);
	const rejected = store.setStatus(pid, aid, 'rejected', 1, 'in-progress');
	assert.equal(rejected.beforeRejection, 'in-progress');
	const p = store.require(pid);
	assert.deepEqual(
		p.assets[0].versions.map((v) => v.status),
		['rejected', 'needs-review', 'needs-review']
	);
	assert.equal(p.comments.find((c) => c.id === note.id).status, 'open');
	assert.ok(fs.existsSync(path.join(media, 'v1.mp4')));
	const restored = store.setStatus(pid, aid, rejected.beforeRejection, 1, 'rejected');
	assert.equal(restored.status, 'in-progress');
	assert.equal(restored.beforeRejection, undefined);
	store.setStatus(pid, aid, 'approved', 1);
	assert.throws(() => store.setStatus(pid, aid, 'in-progress', 1, 'rejected'), /status changed/);
	const approved = store.require(pid).assets[0].versions[0];
	assert.equal(approved.status, 'approved');
	assert.equal(approved.beforeApproval, 'in-progress');
	const undone = store.setStatus(pid, aid, approved.beforeApproval, 1, 'approved');
	assert.equal(undone.status, 'in-progress');
	assert.equal(undone.beforeApproval, undefined);
});
