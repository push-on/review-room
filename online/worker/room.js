import {track,forget,videoName,sweep,checkVideo} from "./transfers.js";
import shell from "./shell.json";
import { Store, newId, now, HttpError, appVersion } from "./model.js";
import { projectPreview } from "./project-preview.js";
const json = (data, status = 200) =>
  Response.json(data ?? { ok: true }, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function requireValue(value, message = "Invalid request", code = 400) {
  if (!value) throw new HttpError(code, message);
}
function summary(p) {
  const info=new Store(p).summary(p);
  for(const entry of p.reviewTrash||[]) for(const v of entry.asset.versions) info.bytes+=v.size||0;
  return JSON.stringify({
    ...info,
    preview: projectPreview(p),
  });
}
const make = (title, id = newId()) => ({
  title,
  id,
  created: now(),
  updated: now(),
  assets: [],
  comments: [],
  rev: 1,
});
async function insert(db, p) {
  await db
    .prepare(
      "INSERT OR IGNORE INTO boards (id,rev,data,summary) VALUES (?,?,?,?)",
    )
    .bind(p.id, p.rev, JSON.stringify(p), summary(p))
    .run();
}
async function load(db, id, trash = 0) {
  const row = await db
    .prepare("SELECT data FROM boards WHERE id=? AND trashed=?")
    .bind(id, trash)
    .first();
  requireValue(row, "Project unavailable", 404);
  return JSON.parse(row.data);
}
async function write(db, p, checkParent = false) {
  const before = p.rev++;
  p.updated = now();
  const data = JSON.stringify(p);
  requireValue(
    new TextEncoder().encode(data).length < 1900000,
    "This project is full. Create another project.",
    413,
  );
  // Recheck ancestry in the same SQL statement. Two simultaneous moves
  // may have passed the client's cycle check against different snapshots.
  const guard = checkParent ?
    " AND EXISTS (SELECT 1 FROM boards WHERE id=? AND trashed=0)" +
    " AND NOT EXISTS (WITH RECURSIVE ancestors(id) AS (SELECT ? UNION SELECT json_extract(data,'$.parent')" +
    " FROM boards JOIN ancestors ON boards.id=ancestors.id) SELECT 1 FROM ancestors WHERE id=?)" : "";
  const result = await db
    .prepare("UPDATE boards SET data=?,summary=?,rev=? WHERE id=? AND rev=? AND trashed=0" + guard)
    .bind(data, summary(p), p.rev, p.id, before, ...(checkParent ? [p.parent, p.parent, p.id] : []))
    .run();
  requireValue(
    result.meta.changes,
    "Another device made a change. Refresh and retry.",
    409,
  );
}
async function initialize(db) {
  if (
    await db
      .prepare("SELECT id FROM preferences WHERE id='initialized'")
      .first()
  )
    return;
  const p = make("Review Room", "library");
  const old = await db
    .prepare("SELECT * FROM clips ORDER BY created DESC")
    .all();
  for (const row of old.results.length
    ? old.results
    : [{ id: "guide", name: "Quick tour", edits: "{}", size: 0 }]) {
    const e = JSON.parse(row.edits),
      guide = row.id === "guide";
    const v = {
      n: 1,
      kind: "video",
      name: row.name + ".mp4",
      size: row.size,
      created: now(),
      file: row.id + (guide ? ".webm" : ".mp4"),
      poster: guide ? "cover.jpg" : undefined,
      w: guide ? 1080 : undefined,
      h: guide ? 608 : undefined,
      dur: guide ? 18 : undefined,
      fps: 30,
      status:
        e.status === "Approved"
          ? "approved"
          : e.status === "Changes requested"
            ? "changes"
            : "needs-review",
      cuts: e.cuts || [],
    };
    p.assets.push({
      id: row.id,
      title: row.name,
      created: now(),
      versions: [v],
    });
    for (const note of e.notes || [])
      p.comments.push({
        id: note.id,
        t: note.t,
        asset: row.id,
        v: 1,
        author: "Reviewer",
        created: now(),
        draw: [],
        pins: [],
        x: null,
        y: null,
        text: note.text,
        replies: [],
        status: note.done ? "resolved" : "open",
      });
  }
  await insert(db, p);
  await db
    .prepare("INSERT OR IGNORE INTO preferences VALUES ('initialized','{}',1)")
    .run();
}
const filePattern =
  /^v?[0-9a-f-]{16,36}\.(mp4|mp3|m4a|wav|ogg|flac|aac|webm|png|jpg|webp|json)$/;
const objectKey = (name) =>
  name.endsWith(".mp4") ? "cuts/" + name : "files/" + name;
const mime = {
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  aac: "audio/aac",
  ogg: "audio/ogg",
  webm: "audio/webm",
  flac: "audio/flac",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  json: "application/json",
};
async function stream(req, bucket, name) {
  if (name === "guide.webm" || name === "guide.mp4" || name === "cover.jpg")
    return new Response(null, {
      status: 302,
      headers: { Location: "/" + (name === "guide.mp4" ? "guide.webm" : name) },
    });
  name = name.replace(/\.0\.0\.png$/, ".png");
  requireValue(filePattern.test(name), "Missing file", 404);
  const key = objectKey(name);
  const obj = await bucket.head(key);
  requireValue(obj, "Preview unavailable", 404);
  const size = obj.size,
    range = req.headers.get("range");
  let start = 0,
    end = size - 1;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m && (m[1] || m[2])) {
      start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
      if (m[1] && m[2]) end = Math.min(end, Number(m[2]));
    } else start = size;
    if (start > end || start >= size)
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": "bytes */" + size },
      });
  }
  const headers = new Headers({
    "Content-Type": videoName.test(name) ? "video/webm" : mime[name.split(".").pop()],
    "Content-Length": String(end - start + 1),
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    ETag: obj.httpEtag,
  });
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const file =
    req.method === "HEAD"
      ? null
      : await bucket.get(key, {
          range: { offset: start, length: end - start + 1 },
        });
  return new Response(file?.body ?? null, {
    status: range ? 206 : 200,
    headers,
  });
}
async function upload(req, db, bucket, q, b) {
  const name = q.get("file") || b.file;
  if (b.action === "begin") {
    requireValue(b.ext !== "mp4" && (!b.video || b.ext === "webm"), "Use WebM for video previews.",415);
    await sweep(db,bucket,objectKey).catch(()=>{});
    if (b.size !== undefined) {
      requireValue(Number.isSafeInteger(b.size) && b.size>0);
      await checkSpace(db,b.size);
    }
    const file = (b.video ? "v" : "") + newId() + "." + b.ext;
    requireValue(filePattern.test(file));
    const up = await bucket.createMultipartUpload(objectKey(file));
    await track(db,file,up.uploadId);
    return json({ file, token: up.uploadId });
  }
  requireValue(filePattern.test(name));
  const session = bucket.resumeMultipartUpload(
    objectKey(name),
    q.get("token") || b.token,
  );
  if (req.method === "PUT") {
    const part = Number(q.get("part"));
    requireValue(
      Number.isInteger(part) &&
        part > 0 &&
        part <= 512 &&
        Number(req.headers.get("content-length")) <= 8388608,
    );
    const data = await req.arrayBuffer();
    requireValue(data.byteLength && data.byteLength <= 8388608);
    return json(await session.uploadPart(part, data));
  }
  if (b.action === "abort") {
    await session.abort();
    await forget(db,[name]);
    return json({ ok: true });
  }
  requireValue(b.action === "finish" && Array.isArray(b.parts));
  await db.prepare("UPDATE preferences SET rev=? WHERE id=?").bind(Date.now(),"transfer:"+name).run();
  const obj = await session.complete(b.parts);
  try {
    if(videoName.test(name)) await checkVideo(bucket,objectKey(name),requireValue);
    await checkSpace(db,obj.size);
  } catch(e) {
    await bucket.delete(objectKey(name));
    await forget(db,[name]);
    throw e;
  }
  return json({ file: name, size: obj.size });
}
function files(v) {
  return [v.file, v.poster, v.peaks, v.pair?.reference].filter(
    (f) => f && filePattern.test(f),
  );
}
async function policy(db) {
  const row = await db
    .prepare("SELECT value FROM preferences WHERE id='policy'")
    .first();
  return row ? JSON.parse(row.value) : { limitGB: 5, cleanup: false, days: 30 };
}
async function checkSpace(db, extra) {
  const cfg = await policy(db);
  if (!cfg.limitGB) return;
  const rows = await db.prepare("SELECT summary FROM boards").all();
  const used = rows.results.reduce(
    (n, row) => n + JSON.parse(row.summary).bytes,
    0,
  );
  requireValue(
    used + extra <= cfg.limitGB * 1024 ** 3,
    "Cloud limit reached. Review Storage or empty Trash.",
    413,
  );
}
// Both the private MCP and the owner's UI use the same revision-checked Trash.
// Never accept an asset snapshot from a client. Only restore server-owned entries.
function takeReview(p, aid, version) {
  requireValue(typeof aid === "string" && aid, "Choose a review");
  requireValue(version === undefined || (Number.isInteger(version) && version > 0));
  const a = Store.asset(p, aid);
  const versions = version === undefined ? a.versions : [Store.version(a, version)];
  requireValue(!p.keep && !a.keep && !versions.some(v => v.keep), "Protected review", 403);
  const affected = n => versions.some(v => v.n === n);
  requireValue(!p.assets.some(other => other.references?.some(ref => ref.asset === a.id && affected(ref.version))),
    "Detach this reference before moving it to Trash", 409);
  const selected = c => c.asset === a.id && affected(c.v);
  a.high = Math.max(a.high || 0, ...a.versions.map(v => v.n));
  const entry = {id: newId(), asset: {...a, versions}, notes: p.comments.filter(selected), deleted: now()};
  p.comments = p.comments.filter(c => !selected(c));
  a.versions = a.versions.filter(v => !affected(v.n));
  if (!a.versions.length) p.assets = p.assets.filter(other => other !== a);
  return entry;
}

function extractTrash(p, id) {
  const i = p.reviewTrash?.findIndex(x => x.id === id) ?? -1;
  requireValue(i >= 0, "Review unavailable", 404);
  return p.reviewTrash.splice(i, 1)[0];
}

function restoreReview(p, entry) {
  const existing = p.assets.find(a => a.id === entry.asset.id);
  if (existing) {
    requireValue(!existing.versions.some(v => entry.asset.versions.some(old => old.n === v.n)), "Version already in use", 409);
    existing.versions.push(...entry.asset.versions);
    existing.versions.sort((a,b) => a.n - b.n);
  } else {
    if (entry.asset.folder && !p.folders?.some(f => f.id === entry.asset.folder)) delete entry.asset.folder;
    p.assets.push(entry.asset);
  }
  p.comments.push(...entry.notes);
}

// Schedule deletion before the conditional board write. If it loses a race, the
// sweeper sees the original record and retains its objects. Shared media is safe.
async function retireReviews(db, entries) {
  const names = new Set(entries.flatMap(e => e.asset.versions.flatMap(files)));
  const rows = [...names].map(name => db.prepare("INSERT OR IGNORE INTO preferences VALUES (?,?,?)")
    .bind("transfer:" + name, "retired", Date.now()));
  for (let i = 0; i < rows.length; i += 60) await db.batch(rows.slice(i, i + 60));
}

async function removeReviews(db, b, result) {
  const pid = b.items[0]?.pid;
  requireValue(typeof pid === "string" && !!pid && b.items.length &&
    b.items.every(item => item.pid === pid && item.aid && item.v === undefined && !item.trash) &&
    new Set(b.items.map(item => item.aid)).size === b.items.length, "Choose reviews in one project");
  requireValue(typeof b.permanent === "boolean" && (!b.permanent || b.confirm === "permanently-delete"),
    "Explicit confirmation required", 403);
  const p = await load(db, pid);
  requireValue(b.items.every(item => item.rev === p.rev), "Project changed. Refresh before continuing.", 409);
  const entries = b.items.map(item => takeReview(p, item.aid));
  if (b.permanent) {
    await retireReviews(db, entries);
    result.freed = entries.reduce((sum, e) => sum + e.asset.versions.reduce((n,v) => n + (v.size || 0), 0), 0);
  } else {
    (p.reviewTrash ||= []).push(...entries);
    result.trash = entries.map(e => pid + ":" + e.id);
  }
  await write(db, p);
  result.removed = entries.map(e => pid + "/" + e.asset.id);
  result.done = entries.length;
  return json(result);
}

async function trashRows(db) {
  const {results} = await db.prepare(`SELECT b.id AS pid,b.rev,json_extract(b.summary,'$.title') AS project,
    json_extract(e.value,'$.asset.title') AS title, json_extract(e.value,'$.id') AS id,
    json_extract(e.value,'$.deleted') AS deleted,
    (SELECT SUM(json_extract(v.value,'$.size')) FROM json_each(e.value,'$.asset.versions') v) AS bytes,
    (SELECT group_concat(json_extract(v.value,'$.n')) FROM json_each(e.value,'$.asset.versions') v) AS versions
    FROM boards b,json_each(b.data,'$.reviewTrash') e WHERE b.trashed=0 ORDER BY deleted DESC`).all();
  return results;
}

async function storage(db, bucket, b) {
  if (b.action === "policy") {
    const cfg = {
      limitGB: Number(b.limitGB),
      cleanup: b.cleanup === true,
      days: Number(b.days),
    };
    requireValue(
      Number.isInteger(cfg.limitGB) &&
        cfg.limitGB >= 0 &&
        cfg.limitGB <= 1000 &&
        Number.isInteger(cfg.days) &&
        cfg.days >= 7 &&
        cfg.days <= 365,
    );
    await db
      .prepare(
        "INSERT INTO preferences VALUES ('policy',?,1) ON CONFLICT(id) DO UPDATE SET value=excluded.value,rev=rev+1",
      )
      .bind(JSON.stringify(cfg))
      .run();
    return json(cfg);
  }
  if (b.action === "capacity") {
    requireValue(Number.isSafeInteger(b.size) && b.size > 0);
    await checkSpace(db, b.size);
    return json({ ok: true });
  }
  const cfg = await policy(db);
  const rows = (
    await db.prepare("SELECT summary,trashed FROM boards").all()
  ).results.map((r) => ({ ...JSON.parse(r.summary), trash: !!r.trashed }));
  const used = rows.reduce((sum, x) => sum + x.bytes, 0);
  if (!b.action) {
    const assetTrash = await trashRows(db);
    return json({
      rows, assetTrash,
      policy: cfg,
      limit: cfg.limitGB * 1024 ** 3,
      warning: 90,
      used,
      trash: rows.filter((x) => x.trash).reduce((s, x) => s + x.bytes, 0) + assetTrash.reduce((n,x) => n + (x.bytes || 0), 0),
    });
  }
  if (b.action === "protect") {
    const { pid, aid, v } = b.target,
      p = await load(db, pid);
    const a = aid ? Store.asset(p, aid) : p;
    const item = v ? Store.version(a, v) : a;
    item.keep = !!b.enabled;
    await write(db, p);
    return json({ ok: true });
  }
  const result = {
    trash: [],
    removed: [],
    failures: [],
    pending: 0,
    freed: 0,
    done: 0,
  };
  requireValue(Array.isArray(b.items));
  if (b.action === "remove" && b.scope === "asset") return removeReviews(db, b, result);
  if (b.action === "restore" && b.items.some(id => typeof id === "string" && id.includes(":"))) {
    const [pid] = b.items[0].split(":");
    requireValue(b.items.every(id => typeof id === "string" && id.startsWith(pid + ":")));
    const p = await load(db, pid);
    for (const id of b.items) restoreReview(p, extractTrash(p, id.slice(pid.length + 1)));
    await write(db, p);
    return json({...result, done: b.items.length});
  }
  requireValue(!b.scope || b.scope === "project");
  for (const item of b.items) {
    const restore = b.action === "restore",
      id = restore ? item : item.pid;
    try {
      if (restore) {
        const restored = await load(db, id, 1);
        restored.updated = now();
        restored.rev++;
        const changed = await db
          .prepare(
            "UPDATE boards SET trashed=0,rev=?,data=?,summary=? WHERE id=? AND trashed=1",
          )
          .bind(restored.rev, JSON.stringify(restored), summary(restored), id)
          .run();
        result.done += changed.meta.changes;
        continue;
      }
      requireValue(b.action === "remove" && !item.aid && !item.v);
      const trash = Number(!!item.trash),
        p = await load(db, id, trash);
      requireValue(
        p.rev === item.rev &&
          !p.keep &&
          !p.assets.some((a) => a.keep || a.versions.some((v) => v.keep)),
        "Protected or changed project",
      );
      if (b.permanent) {
        requireValue(b.confirm === "permanently-delete");
        const deleted = await db
          .prepare("DELETE FROM boards WHERE id=? AND rev=? AND trashed=?")
          .bind(id, p.rev, trash)
          .run();
        requireValue(deleted.meta.changes, "Project changed");
        const keys = [...p.assets,...(p.reviewTrash||[]).map(x=>x.asset)]
          .flatMap((a) => a.versions.flatMap(files))
          .map(objectKey);
        for (let i = 0; i < keys.length; i += 500)
          await bucket.delete(keys.slice(i, i + 500));
        if (id === "library") await db.prepare("DELETE FROM clips").run();
        result.freed += JSON.parse(summary(p)).bytes;
      } else {
        const change = await db
          .prepare(
            "UPDATE boards SET trashed=1 WHERE id=? AND rev=? AND trashed=0",
          )
          .bind(id, p.rev)
          .run();
        requireValue(change.meta.changes, "Project changed");
        result.trash.push(id);
      }
      result.removed.push(id);
    } catch (e) {
      result.failures.push(restore ? e.message : { key: id, message: e.message });
    }
  }
  return json(result);
}
async function route(req, env) {
  const db = env.DB,
    bucket = env.BUCKET,
    url = new URL(req.url),
    q = url.searchParams,
    method = req.method;
  const [, base, route, pid, area, target, sub] = url.pathname.split("/");
  if (base !== "api" && base !== "media")
    return new Response(shell, {
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        "Cache-Control": "private,no-store",
      },
    });
  // The upload credential alone cannot use review management. These routes
  // also require a separate private control key and Sites service access.
  const service = !req.headers.get("oai-authenticated-user-id");
  const control=service && !!env.RR_CONTROL_KEY && req.headers.get("x-rr-control")===env.RR_CONTROL_KEY;
  if (service) {
    const key = req.headers.get("x-rr-upload");
    requireValue(env.RR_UPLOAD_KEY && key && key === env.RR_UPLOAD_KEY,
      "Sign in to Review Room", 401);
    requireValue(
      control || (url.pathname === "/api/upload" && ["POST", "PUT"].includes(method)) ||
      (url.pathname === "/api/projects" && ["GET", "POST"].includes(method)) ||
      (method === "POST" && /^\/api\/projects\/[a-zA-Z0-9_-]+\/upload$/.test(url.pathname)) ||
      (method === "GET" && /^\/api\/projects\/[a-zA-Z0-9_-]+$/.test(url.pathname)),
      "Upload access only", 403);
  }
  if (base === "media") return stream(req, bucket, area);
  const read = method === "GET";
  if (!read)
    requireValue(
      req.headers.get("x-review-room") === "1" &&
        req.headers.get("sec-fetch-site") !== "cross-site",
      "Use the private app",
      403,
    );
  const b = read || method === "PUT" ? {} : await req.json();
  if (route === "upload") return upload(req, db, bucket, q, b);
  if (route === "info")
    return json({
      role: "owner",
      version: appVersion,
      share: false,
      updates: "Managed by Sites",
    });
  if (route === "favorites") {
    const row = await db
      .prepare("SELECT * FROM preferences WHERE id='stars'")
      .first();
    const keys = new Set(JSON.parse(row?.value || "[]"));
    let revision = row?.rev || 0;
    if (!read) {
      for (const key of b.import || []) keys.add(key);
      if (b.key) b.favorite ? keys.add(b.key) : keys.delete(b.key);
      const r = await db
        .prepare(
          "INSERT INTO preferences VALUES ('stars',?,1) ON CONFLICT(id) DO UPDATE SET value=excluded.value,rev=rev+1 WHERE rev=?",
        )
        .bind(JSON.stringify([...keys]), revision)
        .run();
      requireValue(r.meta.changes, "Refresh favourites", 409);
      revision++;
    }
    return json({ revision, keys: [...keys] });
  }
  if (route === "storage") return storage(db, bucket, b);
  requireValue(route === "projects", "Unknown route", 404);
  await initialize(db);
  if (!pid) {
    if (read) {
      await sweep(db,bucket,objectKey).catch(()=>{});
      const cfg = await policy(db);
      const list = (
        await db.prepare("SELECT summary FROM boards WHERE trashed=0").all()
      ).results.map((r) => JSON.parse(r.summary));
      if (service || q.has("directory")) return json(list.map(({ id, title, parent }) => ({ id, title, parent })));
      if (!cfg.cleanup) return json(list);
      const kept = [];
      for (const entry of list) {
        if (
          !entry.open &&
          !entry.keep &&
          !entry.protectedMedia &&
          Date.parse(entry.updated) < Date.now() - cfg.days * 86400000
        ) {
          const p = await load(db, entry.id);
          if (
            !p.assets.some((a) =>
              a.versions.some((v) => v.status === "approved"),
            )
          ) {
            const moved = await db
              .prepare(
                "UPDATE boards SET trashed=1 WHERE id=? AND rev=? AND trashed=0",
              )
              .bind(p.id, entry.rev)
              .run();
            if (moved.meta.changes) continue;
          }
        }
        kept.push(entry);
      }
      return json(kept);
    }
    requireValue(method === "POST" && typeof b.title === "string" && b.title.trim());
    const project = make(b.title.trim().slice(0, 120));
    if (b.parent) {
      requireValue(typeof b.parent === "string");
      await load(db, b.parent);
      project.parent = b.parent;
    }
    await insert(db, project);
    return json({ id: project.id });
  }
  const p = await load(db, pid),
    store = new Store(p);
  if (service && read && !area && !(control && q.has("details"))) {
    return json(p.assets.map(a => ({id:a.id, title:a.title, folder:a.folder,
      versions:a.versions.map(v => ({n:v.n, kind:v.kind, pair:!!v.pair, file:v.file}))})));
  }
  if (read && !area && !control) delete p.reviewTrash;
  if (read && !area)
    return json(
      Number(q.get("rev")) === p.rev
        ? { same: true }
        : store.view(p, q.get("asset"), true),
    );
  if (!area && method === "PATCH" && (!service || control)) {
    if (b.action === "move-project" && b.parent) {
      const rows = await db.prepare("SELECT summary FROM boards WHERE trashed=0").all();
      store.directory = rows.results.map(r => JSON.parse(r.summary));
    }
    const created = store.organize(pid, b);
    await write(db, p, b.action === "move-project" && !!b.parent);
    return json({ok: true, rev: p.rev, ...(created && {folder: created.id})});
  }
  if ((!service || control) && area === "bin" && method === "POST") {
    requireValue(b.rev === p.rev, "Project changed. Refresh before continuing.", 409);
    if (b.action === "restore_review" || b.action === "purge_review") {
      const entry = extractTrash(p, b.trash_id);
      if (b.action === "purge_review") {
        requireValue(!p.keep && !entry.asset.keep && !entry.asset.versions.some(v => v.keep) &&
          b.confirm === "permanently-delete", "Protected review or missing confirmation", 403);
        await retireReviews(db, [entry]);
      } else restoreReview(p, entry);
      await write(db, p);
      return json({ok:true, rev:p.rev});
    }
    if (b.action === "trash_rejected") {
      requireValue(Number.isSafeInteger(b.v) && b.v > 0, "Select a version");
      const asset = Store.asset(p, b.asset);
      requireValue(asset.versions.length > 1 && Store.version(asset, b.v).status === "rejected",
        "Choose a rejected version with another version remaining", 409);
    } else requireValue(b.action === "delete_review");
    const entry = takeReview(p, b.asset, b.v);
    (p.reviewTrash ||= []).push(entry);
    await write(db, p);
    return json({trash_id:entry.id, rev:p.rev});
  }
  if (area === "replace" && method === "POST") {
    requireValue(control && b.action==="replace_review", "Explicit replacement required",403);
    const a=Store.asset(p,b.asset), last=a.versions.at(-1), v=b.version;
    requireValue(last && last.n===b.expected_version && last.file===b.expected_file,
      "Stale replacement. Read the latest version and file first.",409);
    requireValue(!p.keep && !a.keep && !last.keep && last.kind==="video" && last.file!=="guide.mp4" && last.file!=="guide.webm",
      "Protected review",403);
    requireValue(v?.kind==="video" && videoName.test(v.file) && v.file!==last.file &&
      /^[0-9a-f]{16}\.jpg$/.test(v.poster) && (!v.peaks || /^[0-9a-f]{16}\.json$/.test(v.peaks)) &&
      typeof v.name==="string" && v.name.trim() && Number.isFinite(v.dur) && v.dur>0 &&
      Number.isInteger(v.w) && v.w>0 && Number.isInteger(v.h) && v.h>0 && (!v.channels || v.peaks),
      "Incomplete replacement");
    const names=[v.file,v.poster,v.peaks].filter(Boolean);
    let size=0;
    for (const name of names) {
      const obj=await bucket.head(objectKey(name));
      requireValue(obj?.size && obj.uploaded.getTime()>Date.now()-23*3600000 &&
        await db.prepare("SELECT 1 FROM preferences WHERE id=?").bind("transfer:"+name).first(),
        "Missing or expired upload",422);
      size+=obj.size;
    }
    await checkVideo(bucket,objectKey(v.file),requireValue);
    await checkSpace(db,size-(last.size||0));
    const before=files(last), stamp=now();
    const timed=p.comments.filter(c=>c.asset===a.id && c.v===last.n && Number.isFinite(c.t));
    for(const c of timed) c.recheck=c.t>=v.dur || c.end>v.dur ? "Outside new cut" : "Recheck timing";
    if (last.cuts?.length || last.transcript) {
      last.previousTiming={cuts:last.cuts, transcript:last.transcript, replaced:stamp};
    }
    if(a.title===last.name.replace(/\.[^.]+$/,"")) a.title=v.name.replace(/\.[^.]+$/,"");
    Object.assign(last,{name:v.name,file:v.file,poster:v.poster,peaks:v.peaks,channels:v.channels,
      size,w:v.w,h:v.h,dur:v.dur,fps:v.fps,codec:v.codec,activity:stamp,replacedAt:stamp,
      cuts:[],transcript:undefined,status:"needs-review",beforeRejection:undefined});
    // Retire the prior generation only after a successful compare-and-swap.
    // A failed write keeps it referenced and the sweeper skips it.
    for(const name of before) await db.prepare("INSERT OR IGNORE INTO preferences VALUES (?,?,?)")
      .bind("transfer:"+name,"retired",Date.now()).run();
    await write(db,p);
    await forget(db,names).catch(()=>{});
    return json({asset:a.id,v:last.n,file:last.file,versions:a.versions.length,
      recheck:timed.map(c=>c.id),replaced:true});
  }
  let value = { ok: true };
  if (control && area==="rename" && method==="PATCH") {
    requireValue(b.title?.trim());
    (b.asset ? Store.asset(p,b.asset) : p).title=b.title.trim().slice(0,120);
  } else if (area === "comments") {
    if (!target && method === "POST") value = store.addComment(pid, b);
    else if (method === "PATCH") {
      value = store.patchComment(pid, target, b);
      const c=p.comments.find(c=>c.id===target);
      if (b.rechecked || b.status==="resolved") delete c.recheck;
      if (b.reply_id) {
        const i=c.replies.findIndex(r=>r.id===b.reply_id);
        requireValue(i>=0,"Reply unavailable",404);
        if (b.delete_reply===true) c.replies.splice(i,1);
        else {requireValue(b.reply_text?.trim()); c.replies[i].text=b.reply_text.trim().slice(0,5000);}
      }
    }
    else if (method === "DELETE") {
      const index = p.comments.findIndex((c) => c.id === target);
      requireValue(index >= 0, "Note already removed", 404);
      const [note] = p.comments.splice(index, 1);
      const undo = newId() + newId();
      await db.batch([
        db.prepare("DELETE FROM removed WHERE expires<?").bind(Date.now()),
        db
          .prepare("INSERT INTO removed VALUES (?,?,?)")
          .bind(undo, Date.now() + 60000, JSON.stringify({ pid, note, index })),
      ]);
      value = { ok: true, undo };
    } else if (method === "POST") {
      const row = await db
        .prepare("SELECT data FROM removed WHERE id=? AND expires>?")
        .bind(b.undo, Date.now())
        .first();
      requireValue(row, "Undo expired", 410);
      const entry = JSON.parse(row.data);
      requireValue(
        entry.pid === pid &&
          entry.note.id === target &&
          !p.comments.some((c) => c.id === target),
      );
      p.comments.splice(entry.index, 0, entry.note);
      await write(db, p);
      await db.prepare("DELETE FROM removed WHERE id=?").bind(b.undo).run();
      return json(store.view(p, entry.note.asset, true));
    } else throw new HttpError(405, "Invalid action");
  } else if (area === "assets" && target) {
    if (sub === "references")
      value =
        method === "DELETE"
          ? store.removeReference(pid, target, b.reference_id)
          : store.addReference(
              pid,
              target,
              b.reference_asset,
              b.reference_version,
            );
    else if (sub === "transcript") {
      const v = Store.version(Store.asset(p, target), b.v || q.get("v"));
      if (!read) {
        requireValue(Array.isArray(b.transcript?.lines));
        v.transcript = b.transcript;
        await write(db, p);
      }
      return json({
        configured: false,
        task: null,
        transcript: v.transcript || null,
      });
    } else if (sub === "cuts") {
      const v = Store.version(Store.asset(p, target), b.v);
      requireValue(
        Array.isArray(b.cuts) &&
          b.cuts.length <= 200 &&
          b.cuts.every(
            (c) => c.start >= 0 && c.end > c.start && Number.isFinite(c.end),
          ),
      );
      v.cuts = b.cuts;
    } else if (method === "PATCH")
      value = store.setStatus(pid, target, b.status, b.v, b.expected);
    else throw new HttpError(404, "No such action");
  } else if (area === "upload" && method === "POST") {
    const v = b.version;
    requireValue(
      v &&
        filePattern.test(v.file) &&
        ["audio", "video", "image"].includes(v.kind),
    );
    requireValue(v.kind==="video" ? videoName.test(v.file) : !videoName.test(v.file) && !v.file.endsWith(".mp4"),
      "Video reviews require a WebM preview.",415);
    let size = 0;
    for (const name of [v.file, v.poster, v.peaks, v.pair?.reference].filter(
      Boolean,
    )) {
      requireValue(filePattern.test(name));
      const file = await bucket.head(objectKey(name));
      requireValue(file && Date.now()-file.uploaded.getTime()<23*3600000, "Upload expired. Please retry.");
      size += file.size;
    }
    await checkSpace(db, size);
    v.size = size;
    const a = b.asset
      ? Store.asset(p, b.asset)
      : {
          id: newId(),
          title: v.name.replace(/\.[^.]+$/, "") || v.name,
          created: now(),
          versions: [],
        };
    if (b.folder) {
      requireValue(!b.asset && p.folders?.some(f => f.id === b.folder), "Choose an existing folder for a new review");
      a.folder = b.folder;
    }
    if (!b.asset) p.assets.push(a);
    const last = a.versions.at(-1);
    if (last)
      requireValue(
        last.kind === v.kind && !!last.pair === !!v.pair,
        "Choose the same media type for this version.",
      );
    v.n = Math.max(last?.n||0,a.high||0,...(p.reviewTrash||[]).filter(x=>x.asset.id===a.id).map(x=>x.asset.high||0))+1;
    v.created = now();
    v.status = "needs-review";
    v.linked = false;
    a.versions.push(v);
    if (b.referenceFor) store.attachReference(p, b.referenceFor, a.id, v.n);
    value = { asset: a.id, v: v.n };
  } else throw new HttpError(404, "Unknown operation");
  await write(db, p);
  if(area==="upload" && method==="POST") await forget(db,files(b.version)).catch(()=>{});
  return json(value);
}
export async function handle(req, env) {
  try {
    return await route(req, env);
  } catch (e) {
    return json(
      {
        error:
          e.code >= 400 && e.code < 600
            ? e.message
            : "Could not save or load this review. Try again.",
      },
      e.code >= 400 && e.code < 600 ? e.code : 500,
    );
  }
}
