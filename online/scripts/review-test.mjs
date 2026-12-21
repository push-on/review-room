import assert from 'node:assert/strict';
import fs from 'node:fs';
const url='http://127.0.0.1:8798/api';
const headers={'oai-authenticated-user-id':'test','oai-authenticated-user-email':'test@example.test','x-review-room':'1','content-type':'application/json'};
const get=async (path='',opt={})=>fetch(url+path,{...opt,headers:{...headers,...opt.headers}});
const post=b=>get('',{method:'POST',body:JSON.stringify(b)});
const read=async r=>{const text=await r.text();assert.ok(r.ok,text);return JSON.parse(text)};
assert.equal((await fetch(url)).status,401);
assert.equal((await fetch('http://127.0.0.1:8798/')).status,200);
const video=fs.readFileSync('public/guide.mp4');
const s=await read(await post({action:'begin'}));
const part=await read(await get('?'+new URLSearchParams({...s,part:'1'}),{method:'PUT',body:video,headers:{'content-type':'application/octet-stream'}}));
await read(await post({...s,action:'finish',parts:[part],name:'Test clip'}));
for(const [range,a,b] of [['bytes=0-1',0,2],['bytes=500-',500,video.length],['bytes=-50',video.length-50,video.length]]){
 const response=await get('?video='+s.id,{headers:{range}});
 assert.equal(response.status,206);
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),video.subarray(a,b));
}
const edits={status:'Approved',notes:[{id:crypto.randomUUID(),t:1.5,text:'Test',done:false}],cuts:[{start:3,end:4}]};
const message={action:'save',id:s.id,revision:0,edits};
await read(await post(message));
assert.equal((await post(message)).status,409);
assert.deepEqual((await read(await get())).find(c=>c.id===s.id).edits,edits);
console.log('Local access checks, MP4 upload, range seeking, edit persistence and stale edit rejection passed.');
