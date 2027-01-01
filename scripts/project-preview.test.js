import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectPreview, folderPreviews } from '../src/lib/project-preview.js';

test('covers use up to four distinct latest versions in recent activity order without local paths', () => {
	const assets = Array.from({ length: 6 }, (_, i) => ({
		id: 'file-' + i,
		versions: [{ created: '2019', poster: 'old.jpg' },
			{ created: '202' + i, kind: 'video', poster: 'new.jpg', source: 'private' }]
	}));
	assets[0].versions[1].activity = '2026';
	assets[4].versions[1].pair = {};
	assets[3].versions[1].unavailable = true;
	const result = projectPreview({ id: 'show', assets });
	assert.deepEqual(result.map(t => t.id), ['file-0', 'file-5', 'file-4', 'file-3']);
	assert.deepEqual(result[0], { id: 'file-0', kind: 'video', poster: '/media/show/file-0/new.jpg' });
	assert.equal(result[2].kind, 'pair');
	assert.equal(result[3].poster, null);
	assert.equal(assets[0].id, 'file-0');
});

test('cover selects a thumbnail without changing order or requiring a legacy migration',()=>{
	const asset={id:'art',versions:[{n:1,created:'2024',poster:'first.jpg'},{n:3,created:'2026',poster:'latest.jpg'}]};
	const preview=()=>projectPreview({id:'show',assets:[asset]})[0].poster;
	assert.equal(preview(),'/media/show/art/latest.jpg');
	asset.cover=1;
	assert.equal(preview(),'/media/show/art/first.jpg');
	assert.deepEqual(asset.versions.map(v=>v.n),[1,3]);
	asset.cover=2;
	assert.equal(preview(),'/media/show/art/latest.jpg');
});

test('empty projects, audio and missing posters need no substitute media', () => {
	assert.deepEqual(projectPreview({ assets: [] }), []);
	const assets = [{ id: 'empty', versions: [] },
		{ id: 'music', versions: [{ kind: 'audio', created: '2026' }] }];
	assert.deepEqual(projectPreview({ assets }), [{ id: 'music', kind: 'audio', poster: null }]);
});

test('folder covers respect ancestry, sibling boundaries and the four tile limit', () => {
	const folders = [{id:'a'}, {id:'b'}, {id:'nested',parent:'a'}, {id:'empty'}];
	const assets = ['a','nested','a','a','nested','b',''].map((folder,i) =>
		({id:String(i), folder, versions:[{created:String(i),poster:'thumb.jpg'}]}));
	const result = folderPreviews({id:'show', folders, assets});
	assert.deepEqual(result.get('a').map(t=>t.id), ['4','3','2','1']);
	assert.deepEqual(result.get('nested').map(t=>t.id), ['4','1']);
	assert.deepEqual(result.get('b').map(t=>t.id), ['5']);
	assert.equal(result.has('empty'), false);
});
