import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Store } from '../src/lib/server/core.js';

function fixture(t) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-tree-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
	return new Store(path.join(dir,'library'));
}

test('subprojects retain independent IDs and can move without cycles', t => {
	const store = fixture(t);
	const a = store.create('Studio');
	const b = store.create('Campaign', a.id);
	const c = store.create('Campaign', b.id);
	assert.notEqual(b.id, c.id);
	assert.equal(store.summary(store.require(c.id)).parent, b.id);
	assert.throws(() => store.create('Child','missing'));
	assert.throws(() => store.organize(a.id,{action:'move-project',parent:c.id}), /itself/);
	assert.equal(store.require(a.id).rev,a.rev);
	store.organize(c.id,{action:'move-project',parent:''});
	assert.equal(new Store(store.root).require(c.id).parent,undefined);
});

test('nested folder edits leave versions, feedback and references intact', t => {
	const store = fixture(t);
	const {id} = store.create('Studio');
	const change = (action,fields) => store.organize(id,{ action,...fields });
	const a = change('create-folder',{title:'Shots',parent:''});
	const b = change('create-folder',{title:'Winter',parent:a.id});
	assert.throws(() => change('create-folder',{title:' shots ',parent:''}), /already/);
	assert.throws(() => change('move-folder',{id:a.id,parent:b.id}), /itself/);
	assert.throws(() => change('remove-folder',{id:a.id}), /contents/);
	const asset = {id:'hero',versions:[{n:1,file:'original.png'},{n:2,file:'final.png'}],references:[{asset:'other'}]};
	const note = {asset:'hero',v:2,text:'Retain me'};
	store.edit(id,p => {p.assets.push(asset);p.comments.push(note);});
	change('move-asset',{id:'hero',parent:b.id});
	change('rename-folder',{id:b.id,title:'Spring'});
	change('move-folder',{id:b.id,parent:''});
	assert.throws(() => change('move-asset',{id:'hero',parent:'missing'}));
	assert.throws(() => change('remove-folder',{id:b.id}),/contents/);
	const p = new Store(store.root).require(id);
	assert.deepEqual(p.assets[0],{...asset,folder:b.id});
	assert.deepEqual(p.comments,[note]);
	assert.equal(p.folders[1].title,'Spring');
	change('move-asset',{id:'hero',parent:''});
	change('remove-folder',{id:b.id});
	assert.deepEqual(store.require(id).assets[0],asset);
});

test('linked imports land in the selected folder and revisions stay there', async t => {
	const store = fixture(t);
	const {id} = store.create('Winter');
	const folder = store.organize(id,{action:'create-folder',title:'Frames',parent:''});
	const {createCanvas} = await import('@napi-rs/canvas');
	const original = path.join(path.dirname(store.root),'test.png');
	const bytes = createCanvas(128,128).toBuffer('image/png');
	fs.writeFileSync(original,bytes);
	store.addMedia(id,original,'test.png',{folder:folder.id,mode:'link'});
	const asset = store.require(id).assets[0];
	assert.equal(asset.folder,folder.id);
	store.addMedia(id,original,'revision.png',{asset:asset.id,mode:'link'});
	const updated = store.require(id).assets[0];
	assert.equal(updated.folder,folder.id);
	assert.equal(updated.versions.length,2);
	assert.ok(updated.versions.every(v => v.linked));
	assert.deepEqual(fs.readFileSync(original),bytes);
});
