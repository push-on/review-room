import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { copiedPaths, localPaths, readDrop } from '../src/lib/local-paths.js';
import { Store, sharedProject } from '../src/lib/server/core.js';
import { resolveDrop, selectedFilesScript } from '../src/lib/server/drop-resolver.js';

const still = 'D:\\Studio\\Ref 01\\ফ্রেম.jpg';
const voice = 'E:\\Audio\\o\'neil.wav';
const movie = 'D:\\Shots\\colour.mp4';
const desc = { name: 'ফ্রেম.jpg', size: 1924, lastModified: 123456 };
const original = [still, voice, movie];

test('drop data includes only metadata or absolute paths, never File bytes, handles or directories', () => {
	const file = { ...desc, arrayBuffer() { throw Error('must not read'); },
		stream() { throw Error('must not stream'); }, type: 'image/jpeg', webkitRelativePath: 'photos/ফ্রেম.jpg' };
	const transfer = (files, text = '') => ({ files, getData: () => text });
	assert.deepEqual(readDrop(transfer([file])), { paths: [], files: [desc] });
	assert.deepEqual(readDrop(transfer([{...file, path: still}])), { paths: [still], files: [] });
	assert.deepEqual(readDrop(transfer([file], 'file:///D:/Studio/Ref%2001/ফ্রেম.jpg')), { paths: [still], files: [] });
	assert.deepEqual(readDrop(transfer([file], movie)), { paths: [], files: [desc] });
	assert.deepEqual(copiedPaths(original.map(f => '"' + f + '"').join('\r\n')), original);
	assert.deepEqual(localPaths([movie, movie.toUpperCase(), '/home/alex/1.psd']), [movie, '/home/alex/1.psd']);
	for (const bad of ['missing.jpg','D:relative.mp4','D:\\..\\ref','C:\\fakepath\\a.jpg',
		'C:\\folder\\','data:test','https://review.test/demo','file:///bad%','C:\\a\nb.jpg','\\\\.\\pipe\\file']) {
		assert.equal(localPaths([bad]), null, bad);
	}
	assert.equal(localPaths(Array(21).fill(still)), null);
});

test('Explorer match requires one unique name, size and time and probes only matching selections', async () => {
	const report = async () => ({isFile: () => true, size: desc.size, mtimeMs: desc.lastModified + .91});
	const requests = [];
	const pick = async n => { assert.deepEqual(n, [desc.name]); return [voice, movie, still, still]; };
	assert.deepEqual(await resolveDrop([desc], pick, async f => { requests.push(f); return report(); }), [still]);
	assert.deepEqual(requests,[still]);
	const more = still.replace('01','02');
	assert.deepEqual(await resolveDrop([desc],async () => [still,more],report),[null]);
	assert.deepEqual(await resolveDrop([desc, {...desc}],pick,report),[null,null]);
	for (const d of [{size:0},{lastModified:123460}])
		assert.deepEqual(await resolveDrop([{...desc,...d}],pick,report),[null]);
	assert.deepEqual(await resolveDrop([desc],async () => {throw Error('no shell');},report),[null]);
	assert.deepEqual(await resolveDrop([desc],pick,async () => {throw Error('gone');}),[null]);
	for (const d of [[],[{...desc,name:'../fake'}],[{...desc,path:still}],[{...desc,size:-1}],Array(21).fill(desc)]) {
		await assert.rejects(resolveDrop(d, pick, report), /Drop up to/);
	}
});

test('Windows selection script handles Unicode, JSON and a selection with unrelated files', {
	skip: process.platform !== 'win32'
}, () => {
	// Exercise the exact PowerShell loop with a fake collection. Do not read real windows.
	const source = selectedFilesScript.replace('$shell = New-Object -ComObject Shell.Application',
		'$document = [pscustomobject]@{}\n' +
		'$document | Add-Member ScriptMethod SelectedItems { @([pscustomobject]@{ Path=$env:RR_TEST_PATH },[pscustomobject]@{ Path="C:\\unrelated.wav" }) }\n' +
		'$shell = [pscustomobject]@{}\n' +
		'$shell | Add-Member ScriptMethod Windows { @([pscustomobject]@{FullName="C:\\Windows\\explorer.exe"; Document=$document}) }');
	assert.ok(!source.includes('ComObject'));
	const result = execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-STA','-Command',source], {
		env:{...process.env,RR_TEST_PATH:still,RR_DROP_NAMES:JSON.stringify([desc.name])},
		windowsHide:true, encoding:'utf8', timeout:10000
	});
	assert.deepEqual(JSON.parse(result),[still]);
});

test('local comments, edits, replies and MCP keep references without importing or deleting sources', t => {
	const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rr-paths-'));
	t.after(()=>fs.rmSync(temp,{force:true,recursive:true,maxRetries:3}));
	const root=path.join(temp,'data'), store=new Store(root);
	const {id}=store.create('Local');
	store.edit(id,p=>p.assets.push({id:'cut', title:'Cut',versions:[{n:1,kind:'video',dur:60,fps:24}]}));
	const note = store.addComment(id,{asset:'cut',v:1,t:3,localPaths:[still]});
	assert.equal(note.text,'');
	store.patchComment(id,note.id,{text:'Try this.',localPaths:[movie]});
	store.patchComment(id,note.id,{reply:'',replyPaths:[voice]});
	const p=store.require(id);
	const c=p.comments[0];
	assert.deepEqual(c.localPaths,[movie]);assert.deepEqual(c.history[0].localPaths,[still]);
	assert.deepEqual(c.replies[0].localPaths,[voice]);
	for (const view of [sharedProject(p),store.view(p),store.view(p,'cut')])
		assert.doesNotMatch(JSON.stringify(view),/localPaths|ফ্রেম|Studio|neil|colour\.mp4/);
	assert.deepEqual(store.view(p,'cut',true).comments[0],c);
	assert.throws(()=>store.patchComment(id,c.id,{replyPaths:[movie]},false),/local to the owner/);
	assert.throws(()=>store.addComment(id,{asset:'cut',v:1,t:1,localPaths:['relative.jpg']}),/absolute/);
	const mcp = (name,args) => {
		const input = JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})+'\n';
		const raw=execFileSync(process.execPath,['bin/reviewroom.js','mcp','--data',root],{windowsHide:true,encoding:'utf8',input});
		const output=JSON.parse(raw).result;
		assert.ok(!output.isError,output.content[0].text);
		return output.content[0].text;
	};
	const text=mcp('list_comments',{project:id});
	assert.ok(text.includes(movie) && text.includes(voice));
	assert.deepEqual(JSON.parse(mcp('list_comments',{project:id,structured:true}))[0].replies[0].localPaths,[voice]);
	const file=path.join(temp,'source.txt');
	fs.writeFileSync(file,'only the original');
	const before=fs.statSync(file);
	mcp('reply',{comment_id:c.id,text:'Match this',local_paths:[file]});
	mcp('add_comment',{project:id,asset:'cut',version:1,t:8,text:'Reference',local_paths:[file]});
	const after=new Store(root).require(id);
	assert.equal(after.comments[0].replies.at(-1).localPaths[0],file);
	assert.equal(after.comments[1].localPaths[0],file);
	assert.equal(after.assets.length,1);
	assert.equal(after.assets[0].versions.length,1);
	assert.ok(!fs.existsSync(path.join(root,'projects',id,'media','cut')));
	for(const comment of after.comments)store.deleteComment(id,comment.id);
	assert.equal(fs.statSync(file).mtimeMs,before.mtimeMs);
	assert.equal(fs.readFileSync(file,'utf8'),'only the original');
});
