// Only abandoned transfers are eligible. Keep every attached version, including Trash.
const prefix = "transfer:";
const day = 86400000;
export const videoName = /^v[0-9a-f]{16}\.webm$/;
export async function track(db,file,token) {
  await db.prepare("INSERT INTO preferences (id,value,rev) VALUES (?,?,?)")
    .bind(prefix+file,token,Date.now()).run();
}
export async function forget(db,names) {
  if (names.length) await db.batch(names.map(name =>
    db.prepare("DELETE FROM preferences WHERE id=?").bind(prefix+name)));
}
export async function sweep(db,bucket,key) {
  const stale = await db.prepare("SELECT * FROM preferences WHERE id LIKE 'transfer:%' AND rev < ? LIMIT 6")
    .bind(Date.now()-day).all();
  for(const row of stale.results) {
    const name=row.id.slice(prefix.length);
    if(!await referenced(db,name)) {
      const obj=await bucket.head(key(name));
      if(obj) await bucket.delete(key(name));
      else if(row.value!=="retired") {
        try { await bucket.resumeMultipartUpload(key(name),row.value).abort(); }
        catch(e){ if (!/NoSuchUpload|does not exist|10024/i.test(String(e))) continue; }
      }
    }
    await forget(db,[name]);
  }
}
export async function referenced(db,name) {
  return !!await db.prepare("SELECT 1 FROM boards WHERE instr(data,?)>0 LIMIT 1").bind(name).first();
}
export async function checkVideo(bucket,key,requireValue) {
  const obj=await bucket.get(key,{range:{offset:0,length:65536}});
  requireValue(obj,"Upload incomplete");
  const bytes=new Uint8Array(await obj.arrayBuffer());
  const header=new TextDecoder("latin1").decode(bytes);
  requireValue(bytes[0]===26 && bytes[1]===69 && bytes[2]===223 && bytes[3]===163 &&
    header.slice(0,100).includes("webm") && /V_VP[89]/.test(header),
    "Upload a VP9 or VP8 WebM preview.",415);
}
