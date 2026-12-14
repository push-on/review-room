import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Store } from '../src/lib/server/core.js';
import { favoriteState, listFavorites, updateFavorites } from '../src/lib/server/favorites.js';
import { relocate } from '../src/lib/server/migration.js';
import { moveToTrash, restore } from '../src/lib/server/retention.js';

function fixture(t) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-stars-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
	const store = new Store(path.join(dir, 'library'));
	const { id } = store.create('First Project');
	store.create('Elsewhere');
	const add = (aid, kind, n = 1) => {
		const pair = kind === 'pair';
		const image = pair || kind === 'image';
		const sub = image ? 'v' + n + '.' + kind : '';
		const folder = path.join(store.pdir(id), 'media', aid, sub);
		fs.mkdirSync(folder, { recursive: true });
		const file = image ? 'render.png' : 'v' + n + (kind === 'audio' ? '.wav' : '.mp4');
		fs.writeFileSync(path.join(folder, file), 'test');
		if (pair) fs.writeFileSync(path.join(folder, 'ref.png'), 'ref');
		store.edit(id, (p) => {
			let asset = p.assets.find((a) => a.id === aid);
			if (!asset) {
				asset = { id: aid, title: aid.toUpperCase(), created: p.created, versions: [] };
				p.assets.push(asset);
			}
			asset.versions.push({
				n, kind, file, size: pair ? 7 : 4, name: aid + '-' + n + '.original', created: p.created,
				status: 'needs-review', ...(pair ? { pair: { reference: 'ref.png', name: 'guide.png' } } : {})
			});
		});
		return path.join(folder, file);
	};
	const file = add('cover', 'image');
	add('draft', 'image');
	add('split', 'pair');
	add('cut', 'video');
	add('mix', 'audio');
	return { store, dir, file, add, id };
}

test('legacy stars merge once, survive relocation and respect explicit removals across browsers', (t) => {
	const { store, dir, id } = fixture(t);
	const before = store.load(id);
	assert.match(listFavorites(store).hint, /browser/);
	const key = id + '/cover';
	const legacy = { import: ['elsewhere', key, key] };
	const saved = updateFavorites(store, legacy);
	assert.deepEqual(saved, { revision: 1, keys: ['elsewhere', key] });
	assert.deepEqual(updateFavorites(store, legacy), saved);
	const other = new Store(store.root);
	updateFavorites(other, { key: id + '/split', favorite: true });
	updateFavorites(store, { key, favorite: false });
	assert.deepEqual(updateFavorites(other, legacy), { revision: 3, keys: ['elsewhere', id + '/split'] });
	const restored = updateFavorites(store, { key, favorite: true });
	assert.deepEqual(updateFavorites(other, { key, favorite: true }), restored);
	assert.deepEqual(store.load(id), before);
	const target = path.join(dir, 'moved');
	assert.throws(() => relocate(store.root, path.join(store.root, 'inside')), /outside the library/);
	relocate(store.root, target);
	assert.deepEqual(favoriteState(new Store(target)), restored);
});

test('one lookup reads only starred projects and the current revision, with optional verified sources', (t) => {
	const { store, file, id, add } = fixture(t);
	updateFavorites(store, { import: [id, 'elsewhere', id + '/cover', id + '/cut', id + '/mix', id + '/split'] });
	const reads = [];
	const snapshot = store.snapshot.bind(store);
	store.snapshot = (pid) => { reads.push(pid); return snapshot(pid); };
	store.ids = store.allIds = () => assert.fail('full library scan');
	const images = listFavorites(store, { kind: 'image' });
	assert.deepEqual(reads, [id]);
	assert.deepEqual(images.favorites.map((f) => f.asset), ['split', 'cover']);
	assert.equal(images.total, 2);
	assert.ok(images.favorites.every((f) => !('file' in f) && !('reference_file' in f)));
	assert.equal(listFavorites(store, { kind: 'project' }).total, 2);
	assert.equal(listFavorites(store, { kind: 'video' }).total, 1);
	assert.equal(listFavorites(store, { kind: 'audio' }).total, 1);
	assert.equal(listFavorites(store, { project: 'elsewhere', kind: 'image' }).total, 0);
	const options = { kind: 'image', project: 'FIRST PROJECT', include_paths: true, limit: 1 };
	const page = listFavorites(store, options);
	assert.equal(page.total, 2);
	assert.equal(page.next_offset, 1);
	assert.equal(path.basename(page.favorites[0].reference_file), 'ref.png');
	assert.equal(listFavorites(store, { kind: 'pair', query: 'guide.png' }).total, 1);
	const second = listFavorites(store, { ...options, offset: page.next_offset });
	assert.equal(second.favorites[0].file, file);
	assert.equal(second.next_offset, null);
	const latest = add('cover', 'image', 2);
	const query = { ...options, query: 'Cover 2.ORIGINAL' };
	const hit = listFavorites(new Store(store.root), query).favorites[0];
	assert.equal(hit.version, 2);
	assert.equal(hit.file, latest);
	assert.equal(hit.url, '/p/first-project/a/cover?v=2');
	fs.unlinkSync(latest);
	assert.equal(listFavorites(store, query).favorites[0].unavailable, true);
	assert.equal(listFavorites(store, query).favorites[0].file, undefined);
});

test('trash hides favourite assets and projects until they return', (t) => {
	const { store, id } = fixture(t);
	updateFavorites(store, { import: [id, id + '/cut'] });
	const trash = moveToTrash(store, { pid: id, aid: 'cut' });
	assert.equal(listFavorites(store).total, 1);
	restore(store, trash);
	assert.equal(listFavorites(store).total, 2);
	const project = moveToTrash(store, { pid: id });
	assert.equal(listFavorites(store).total, 0);
	restore(store, project);
	assert.equal(listFavorites(store).total, 2);
});

test('invalid changes, filters and corrupt indexes never silently replace saved stars', (t) => {
	const { store, id } = fixture(t);
	for (const change of [
		{ key: id, favorite: 1 }, { key: '../cover', favorite: false }, { import: [id, 7] },
		{ import: ['a/b/c'] }, { key: id + '/missing', favorite: true }, { key: 'unknown', favorite: true }
	]) assert.throws(() => updateFavorites(store, change));
	for (const filter of [{ limit: 0 }, { limit: 201 }, { offset: -1 }, { kind: 'other' }, { include_paths: 1 }])
		assert.throws(() => listFavorites(store, filter));
	assert.deepEqual(favoriteState(store), { revision: 0, keys: [] });
	const index = path.join(store.root, 'favorites.json');
	fs.writeFileSync(index, '{}');
	assert.throws(() => updateFavorites(store, { key: id, favorite: true }));
	assert.equal(fs.readFileSync(index, 'utf8'), '{}');
});
