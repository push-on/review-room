import { env } from "cloudflare:workers";
import { z } from "zod";
import { getChatGPTUser } from "../chatgpt-auth";

export const dynamic = "force-dynamic";
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const bad = (error: string, status = 400) => json({ error }, status);
const key = (id: string) => "cuts/" + id + ".mp4";
const idType = z.string().uuid();
const time = z.number().finite().min(0).max(86400);
const edits = z.object({
  status: z.enum(["In review", "Approved", "Changes requested"]),
  notes: z
    .array(
      z.object({
        id: idType,
        t: time,
        text: z.string().trim().min(1).max(3000),
        done: z.boolean(),
      }),
    )
    .max(500),
  cuts: z
    .array(z.object({ start: time, end: time }).refine((c) => c.end > c.start))
    .max(200),
});
async function authorized(req: Request) {
  if (!(await getChatGPTUser())) return false;
  if (req.method === "GET" || req.method === "HEAD") return true;
  return (
    req.headers.get("x-review-room") === "1" &&
    req.headers.get("sec-fetch-site") !== "cross-site"
  );
}
export async function GET(req: Request) {
  if (!(await authorized(req)))
    return bad("Sign in with ChatGPT to open your library.", 401);
  const db = env.DB!,
    bucket = env.BUCKET!;
  const id = new URL(req.url).searchParams.get("video");
  if (!id) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO clips(id,name,size,created) VALUES ('guide','Review Room · Quick tour',0,0)",
      )
      .run();
    const list = await db
      .prepare("SELECT * FROM clips ORDER BY created DESC")
      .all();
    return json(
      list.results.map((row) => ({
        ...row,
        edits: JSON.parse(String(row.edits)),
      })),
    );
  }
  if (!idType.safeParse(id).success) return bad("Invalid video");
  const object = await bucket.head(key(id));
  if (!object) return bad("Video unavailable", 404);
  const size = object.size;
  const range = req.headers.get("range");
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
    "Content-Type": "video/mp4",
    "Content-Length": String(end - start + 1),
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    ETag: object.httpEtag,
  });
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const file =
    req.method === "HEAD"
      ? null
      : await bucket.get(key(id), {
          range: { offset: start, length: end - start + 1 },
        });
  return new Response(file?.body ?? null, {
    status: range ? 206 : 200,
    headers,
  });
}
export const HEAD = GET;
export async function PUT(req: Request) {
  if (!(await authorized(req))) return bad("Sign in first", 403);
  const q = new URL(req.url).searchParams;
  const id = q.get("id")!,
    upload = q.get("upload")!,
    part = Number(q.get("part"));
  if (
    !idType.safeParse(id).success ||
    !upload ||
    !Number.isInteger(part) ||
    part < 1 ||
    part > 512
  )
    return bad("Invalid upload");
  const data = await req.arrayBuffer();
  if (!data.byteLength || data.byteLength > 8 * 1024 ** 2)
    return bad("Chunk too large");
  if (
    part === 1 &&
    String.fromCharCode(...new Uint8Array(data, 4, 4)) !== "ftyp"
  )
    return bad("Choose an MP4 video");
  return json(
    await env
      .BUCKET!.resumeMultipartUpload(key(id), upload)
      .uploadPart(part, data),
  );
}
export async function POST(req: Request) {
  if (!(await authorized(req))) return bad("Sign in first", 403);
  const db = env.DB!,
    bucket = env.BUCKET!;
  const b = (await req.json()) as Record<string, unknown>;
  if (b.action === "begin") {
    const id = crypto.randomUUID();
    const upload = await bucket.createMultipartUpload(key(id), {
      httpMetadata: { contentType: "video/mp4" },
    });
    return json({ id, upload: upload.uploadId });
  }
  if (b.action === "save") {
    const parsed = z
      .object({
        id: z.union([idType, z.literal("guide")]),
        revision: z.number().int(),
        edits,
      })
      .safeParse(b);
    if (!parsed.success) return bad("Check your note or cut range");
    const { id, revision, edits: value } = parsed.data;
    const saved = await db
      .prepare(
        "UPDATE clips SET edits=?, revision=revision+1 WHERE id=? AND revision=?",
      )
      .bind(JSON.stringify(value), id, revision)
      .run();
    return saved.meta.changes
      ? json({ revision: revision + 1 })
      : bad("Updated on another device. Reload before editing.", 409);
  }
  const upload = z
    .object({ id: idType, upload: z.string().min(1) })
    .safeParse(b);
  if (!upload.success) return bad("Invalid upload");
  const { id, upload: token } = upload.data;
  const pending = bucket.resumeMultipartUpload(key(id), token);
  if (b.action === "abort") {
    await pending.abort();
    return json({ ok: true });
  }
  const finish = z
    .object({
      action: z.literal("finish"),
      name: z.string().trim().min(1).max(160),
      parts: z
        .array(
          z.object({
            partNumber: z.number().int().positive(),
            etag: z.string(),
          }),
        )
        .min(1)
        .max(512),
    })
    .safeParse(b);
  if (!finish.success) return bad("Invalid file details");
  const file = await pending.complete(finish.data.parts);
  await db
    .prepare("INSERT INTO clips(id,name,size,created) VALUES (?,?,?,?)")
    .bind(id, finish.data.name, file.size, Date.now())
    .run();
  return json({ id });
}
