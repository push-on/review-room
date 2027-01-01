import assert from "node:assert/strict";
import fs from "node:fs";
const base = "http://127.0.0.1:8798";
const headers = {
  "oai-authenticated-user-id": "test",
  "x-review-room": "1",
  "content-type": "application/json",
};
async function call(path, body, method = body ? "POST" : "GET", status = 200) {
  const r = await fetch(base + "/api/" + path, {
    method,
    headers,
    body: body instanceof Buffer ? body : JSON.stringify(body),
  });
  const t = await r.text();
  assert.equal(r.status, status, path + " " + t.slice(0, 200));
  return JSON.parse(t);
}
assert.equal((await fetch(base + "/api/projects")).status, 401);
await call("upload",{action:"begin",ext:"mp4"},"POST",415);
const list = await call("projects");
const { id } = await call("projects", { title: "Phone QA" });
const path = "projects/" + id;
async function upload(ext, buf) {
  const s = await call("upload", { action: "begin", ext, video: ext==="webm",size:buf.length });
  const part = await call(
    "upload?" + new URLSearchParams({ ...s, part: "1" }),
    buf,
    "PUT",
  );
  return (await call("upload", { ...s, action: "finish", parts: [part] })).file;
}
const source = fs.readFileSync("public/guide.webm");
const v = {
  kind: "video",
  name: "Guide.webm",
  size: source.length,
  w: 1080,
  h: 608,
  dur: 18,
  file: await upload("webm", source),
};
const { asset } = await call(path + "/upload", { version: v });
const second = await call(path + "/upload", {
  asset,
  version: { ...v, file: await upload("webm", source) },
});
assert.equal(second.v, 2);
const { asset: ref } = await call(path + "/upload", {
  version: { ...v, file: await upload("webm", source) },
  referenceFor: asset,
});
const route = path + "/assets/" + asset;
await call(route, { v: 2, status: "approved" }, "PATCH");
const perVersion = (v,rev,status=200) => call(path+"/bin", {action:"trash_rejected",asset,v,rev},"POST",status);
await perVersion(2,(await call(path)).rev,409);
await call(route, {v:1,status:"rejected"}, "PATCH");
const prevRev=(await call(path)).rev;
await perVersion(1,prevRev-1,409);
const savedVersion=await perVersion(1,prevRev);
assert.deepEqual((await call(path)).assets.find(a=>a.id===asset).versions.map(v=>[v.n,v.status]),[[2,"approved"]]);
await call(path+"/bin",{action:"restore_review",rev:savedVersion.rev,trash_id:savedVersion.trash_id});
assert.deepEqual((await call(path)).assets.find(a=>a.id===asset).versions.map(v=>v.n),[1,2]);
await call(route + "/cuts", { v: 2, cuts: [{ start: 1, end: 2 }] });
const note = await call(path + "/comments", {
  asset,
  v: 1,
  text: "Frame",
  draw: [
    {
      tool: "pen",
      pts: [
        [0, 0],
        [1, 1],
      ],
      c: "#ff0000",
    },
  ],
  t: 4,
  end: 6,
  pins: [{ x: 0.4, y: 0.2, note: "Here" }],
});
const thread = path + "/comments/" + note.id;
await call(thread, { reply: "Check", author: "Reviewer" }, "PATCH");
await call(thread, { text: "Edited", status: "resolved" }, "PATCH");
const { undo } = await call(thread, {}, "DELETE");
const restored = await call(thread, { undo });
assert.equal(restored.comments[0].draw.length, 1);
assert.equal(restored.comments[0].pins.length, 1);
assert.equal(restored.comments[0].replies.length, 1);
assert.equal(restored.comments[0].history[0].text, "Frame");
assert.equal(restored.comments[0].v, 1);
assert.equal(restored.assets[0].references[0].asset, ref);
assert.equal(restored.assets[0].versions[1].status, "approved");
assert.equal(restored.assets[0].versions[1].cuts[0].start, 1);
assert.equal(
  (await call("favorites", { favorite: true, key: id })).keys.includes(id),
  true,
);
for (const [range, a, b] of [
  ["bytes=0-1", 0, 2],
  ["bytes=500-", 500, source.length],
  ["bytes=-50", source.length - 50, source.length],
]) {
  const response = await fetch(
    base + "/media/" + id + "/" + asset + "/" + v.file,
    { headers: { ...headers, range } },
  );
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-type"),"video/webm");
  assert.deepEqual(
    Buffer.from(await response.arrayBuffer()),
    source.subarray(a, b),
  );
}
for (const link of [
  "/",
  "/p/" + id,
  "/p/" + id + "/a/" + asset,
  "/p/" + id + "/a/" + asset + "/compare",
  "/whats-new",
]) {
  const doc = await (await fetch(base + link)).text();
  assert.match(doc, /sveltekit/);
  for (const match of doc.matchAll(/import\("([^"]+)"\)/g))
    assert.equal((await fetch(base + match[1])).status, 200);
}
const project = await call(path + "?asset=" + asset);
const result = await call("storage", {
  action: "remove",
  items: [{ pid: id, rev: project.rev }],
});
assert.equal(result.trash[0], id);
assert.equal(
  (await call("storage", { action: "restore", items: [id] })).done,
  1,
);
console.log(
  "Passed routes, privacy, upload, ranges, versions, status, cuts, references, pins, drawings, replies, edit history, delete/undo, favourites and trash/restore.",
);
const pixel=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=","base64");
const image={name:"Frame.png",kind:"image",w:1,h:1,file:await upload("png",pixel),image:{areas:[],tile:1,levels:0}};
const still=await call(path+"/upload",{version:image});
const pair={...image,file:await upload("png",pixel),image:undefined,pair:{...image.image,reference:await upload("png",pixel),name:"Reference.png",left:"Render",right:"Reference"}};
await call(path+"/upload",{version:pair});
const piece=await fetch(base+"/media/"+id+"/"+still.asset+"/"+image.file.replace(".png",".0.0.png"),{headers});
assert.equal(piece.status,200);
assert.deepEqual(Buffer.from(await piece.arrayBuffer()),pixel);
const wav=Buffer.alloc(1644);wav.write("RIFF");wav.writeUInt32LE(1636,4);wav.write("WAVEfmt ",8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(1600,40);
const audio=await call(path+"/upload",{version:{kind:"audio",dur:0.1,name:"Sound.wav",file:await upload("wav",wav),peaks:await upload("json",Buffer.from('{"duration":0.1,"bands":[[0]],"rms":-90}'))}});
const audioNote=await call(path+"/comments",{asset:audio.asset,v:1,t:0.01,end:0.09,text:"Audio range"});
assert.equal(audioNote.end,0.09);
await call("storage",{action:"policy",limitGB:1,cleanup:false,days:30});
await call("storage",{action:"capacity",size:2**31},"POST",413);
assert.equal((await call("storage")).policy.limitGB,1);
await call("storage",{action:"policy",limitGB:0,cleanup:false,days:30});
console.log("Passed image, image pair, tile, audio, range note and cloud limit tests.");

// Selection is frozen at the revision shown on the cards. Test a real batch
// (including notes), cancellation guards, Trash, restoration and permanent removal.
const pick = async () => (await call(path)).rev;
const moveAssets = (ids,rev,extra={},status=200) => call("storage",{
  action:"remove", scope:"asset", permanent:false,
  items:ids.map(aid=>({pid:id,aid,rev})), ...extra
},"POST",status);
const selected = [still.asset,audio.asset];
const initialRev = await pick();
await moveAssets(selected,initialRev-1,{},409);
await moveAssets(selected,initialRev,{permanent:true},403);
await moveAssets([still.asset,still.asset],initialRev,{},400);
await call("storage",{action:"protect",target:{pid:id,aid:audio.asset},enabled:true});
await moveAssets(selected,await pick(),{},403);
assert.ok((await call(path)).assets.some(a=>a.id===still.asset));
await call("storage",{action:"protect",target:{pid:id,aid:audio.asset},enabled:false});
const removed=await moveAssets(selected,await pick());
assert.equal(removed.trash.length,2);
assert.deepEqual(removed.removed,selected.map(aid=>id+"/"+aid));
assert.equal((await call("storage")).assetTrash.filter(x=>x.pid===id).length,2);
assert.equal((await call(path)).assets.some(a=>selected.includes(a.id)),false);
const restoredBatch=await call("storage",{action:"restore",items:removed.trash});
assert.equal(restoredBatch.done,2);
assert.ok((await call(path+"?asset="+audio.asset)).comments.some(c=>c.id===audioNote.id));
await call("storage",{action:"restore",items:removed.trash},"POST",404);
const purge=await moveAssets([still.asset],await pick(),{permanent:true,confirm:"permanently-delete"});
assert.equal(purge.trash.length,0);
assert.equal(purge.removed.length,1);
assert.equal((await call(path)).assets.some(a=>a.id===still.asset),false);
assert.equal((await call("storage")).assetTrash.filter(x=>x.pid===id).length,0);
console.log("Passed bulk selection, revision, protection, confirmation, Trash, Undo, note restoration and permanent removal.");
