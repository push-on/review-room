import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createCanvas } from '@napi-rs/canvas';
import { VERSION } from '../src/lib/server/core.js';

const available = ['ffmpeg','ffprobe'].every(bin => spawnSync(bin, ['-version'], {windowsHide:true}).status === 0);
test('all local MCP tools round-trip on a disposable review', {skip:!available,timeout:120000}, t => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(),'rr-mcp-check-'));
	t.after(() => fs.rmSync(dir,{recursive:true,force:true,maxRetries:5}));
	const data = path.join(dir,'library');
	const bin = process.env.RR_TEST_MCP_ENTRY || path.resolve('bin/reviewroom.js');
	const called = new Set();
	function rpc(method,params={}) {
		const output = execFileSync(process.execPath,[bin,'mcp','--data',data],{
			input: JSON.stringify({jsonrpc:'2.0',id:1,method,params})+'\n',encoding:'utf8',
			maxBuffer:8*1024*1024,windowsHide:true,timeout:30000
		});
		const response = JSON.parse(output);
		assert.equal(response.error,undefined);
		return response.result;
	}
	function call(name,args={},error=false) {
		called.add(name);
		const reply = rpc('tools/call',{name,arguments:args});
		const message = reply.content.find(x=>x.type==='text')?.text;
		assert.equal(Boolean(reply.isError),error,name+' '+message?.slice(0,140));
		return reply.structuredContent ?? (reply.content[0].type === 'image' ? reply.content[0] : message);
	}
	assert.equal(rpc('initialize').serverInfo.version,VERSION);
	assert.deepEqual(rpc('ping'),{});
	const catalog = rpc('tools/list').tools.map(tool=>tool.name);
	const manage = (action,args={},error=false) => call('manage_library',{action,...args},error);
	const { project } = manage('create_project',{title:'MCP fixture'});
	const sub = manage('create_project',{title:'Shots',parent:project});
	manage('move_project',{project:sub.project,parent:''});
	manage('rename_project',{project:sub.project,title:'New shots'});
	const { folder } = manage('create_folder',{project,title:'A'});
	manage('rename_folder',{project,folder,title:'Cuts'});
	const png = path.join(dir,'still.png'), reference = path.join(dir,'guide.png');
	const canvas = createCanvas(320,180);
	for (const file of [png,reference]) {
		const ctx = canvas.getContext('2d');
		ctx.fillStyle = file === png ? 'gray' : 'black';
		ctx.fillRect(0,0,320,180);
		fs.writeFileSync(file,canvas.toBuffer('image/png'));
	}
	const video = path.join(dir,'video.mp4'), audio = path.join(dir,'mix.wav');
	for (const [source,out] of [['color=c=gray:s=320x180:d=1',video],['anullsrc=r=16000:cl=mono:d=1',audio]])
		execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i',source,out],{windowsHide:true});
	if (process.env.RR_TEST_SPEECH) fs.copyFileSync(process.env.RR_TEST_SPEECH,audio);
	const add = {project,mode:'link',folder};
	assert.match(call('add_image',{...add,file:png}),/still v1/);
	const target = {project,asset:'still'};
	call('add_image',{...target,file:reference,mode:'link'});
	call('add_image_pair',{...add,render:png,reference,title:'Pair'});
	call('add_video',{...add,file:video});
	call('add_audio',{...add,file:audio});
	const tree = () => call('list_projects',{project,structured:true}).projects[0];
	assert.equal(tree().assets.filter(a=>a.folder===folder).length,4);
	assert.match(call('compare_versions',{...target,left:1,right:2}).url,/compare\?l=1&r=2/);
	call('compare_versions',{...target,left:1,right:1},true);
	const ref = call('add_reference',{...target,reference_asset:'pair'});
	assert.equal(call('list_references',target).references[0].id,ref.reference.id);
	call('remove_reference',{...target,reference_id:ref.reference.id});
	call('set_favorite',{...target,favorite:true});
	assert.equal(call('list_favorites',{kind:'image',project}).total,1);
	call('set_favorite',{...target,favorite:false});
	call('set_status',{...target,status:'approved',version:1});
	const note = call('add_comment',{...target,version:1,t:0,text:'Check detail',x:.4,y:.6});
	const comment_id = note.split(' ')[1];
	assert.ok(call('list_comments',{project,structured:true}).includes(comment_id));
	assert.equal(call('get_frame',{comment_id}).mimeType,'image/jpeg');
	call('reply',{comment_id,text:'Verified'});
	call('resolve',{comment_id});
	call('resolve',{comment_id,reopen:true});
	const speech = {project,asset:'mix',version:1};
	call('get_transcript',speech);
	call('generate_transcript',{...speech,provider:'local',consent:false},true);
	if (process.env.RR_TEST_SPEECH) {
		const result = call('generate_transcript',{...speech,provider:'local',model:'fast',consent:true});
		assert.ok(result.transcript);
		assert.deepEqual(call('get_transcript',speech).transcript,result.transcript);
	}
	call('storage_usage');
	const dest = path.join(dir,'moved.wav');
	fs.renameSync(audio,dest);
	call('relink_media',{...speech,file:dest});
	manage('move_asset',{...target,parent:''});
	manage('trash_asset',{...target,rev:tree().rev-1},true);
	const {trash_id} = manage('trash_asset',{...target,rev:tree().rev});
	assert.ok(manage('list_trash').trash.some(item=>item.trash_id===trash_id));
	manage('restore',{trash_id});
	assert.equal(tree().assets.find(a=>a.id==='still').versions.length,2);
	assert.ok(call('list_comments',{project,structured:true}).includes(comment_id));
	// Two mixed stacks, seven rejections, approved V7 and two pending siblings.
	const face = { project, asset: 'face' };
	call('add_image',{project,title:'Face',file:png,mode:'link'});
	call('add_image',{...face,file:reference,mode:'link'});
	for (let n=3;n<=8;n++) call('add_image',{...target,file:png,mode:'link'});
	call('set_status',{...target,status:'approved',version:7});
	call('set_status',{...target,status:'needs-review',version:4});
	const ids = [];
	const versions = asset => tree().assets.find(a=>a.id===asset).versions;
	call('set_status',{...face,status:'rejected',version:2});
	ids.push(manage('trash_version',{...face,version:2,rev:tree().rev}).trash_id);
	const items = [1,2,3,5,6,8].map(version=>({asset:target.asset,version}));
	for (const item of items) call('set_status',{project,...item,status:'rejected'});
	const batch = {project,rev:tree().rev,items};
	const kept = versions('still').filter(v=>[4,7].includes(v.n));
	assert.equal(manage('trash_versions',{...batch,dry_run:true}).targets.length,6);
	assert.equal(tree().rev,batch.rev);
	manage('trash_versions',{...batch,items:[...items,{asset:face.asset,version:1}]},true);
	const moved = manage('trash_versions',batch);
	assert.equal(moved.rev,batch.rev+1);
	assert.deepEqual(versions('still'),kept);
	ids.push(...moved.removed.map(item=>item.trash_id));
	assert.deepEqual(versions('face').map(v=>[v.n,v.status]),[[1,'needs-review']]);
	assert.deepEqual(versions('still').map(v=>[v.n,v.status]),[[4,'needs-review'],[7,'approved']]);
	assert.ok(!call('list_comments',{project,structured:true}).includes(comment_id));
	assert.equal(manage('list_trash').trash.filter(t=>ids.includes(t.trash_id) && t.version).length,7);
	assert.match(call('add_image',{...target,file:png,mode:'link'}),/still v9/);
	for (const trash_id of ids.reverse()) manage('restore',{trash_id});
	assert.deepEqual(versions('still').map(v=>v.n),[1,2,3,4,5,6,7,8,9]);
	assert.ok(call('list_comments',{project,structured:true}).includes(comment_id));
	const removed = manage('trash_project',{project,rev:tree().rev});
	manage('purge',{trash_id:removed.trash_id,confirm:'no'},true);
	manage('purge',{trash_id:removed.trash_id,confirm:'permanently-delete'});
	for (const file of [png,reference,video,dest]) assert.ok(fs.existsSync(file));
	assert.deepEqual([...called].sort(),catalog.sort());
});
