# Review Room: guide for AI agents

Review Room is a frame.io-style review app for video cuts. People watch a cut in the browser, pause on a frame
and leave notes (with pins and drawings). **You** read those notes, fix the edit, upload the next version, and
answer each note. Everything you write shows up in reviewers' browsers instantly.

**Open comments are your to-do list.** Resolved comments are done.

The web app has no upload, rename or project buttons on purpose: adding videos is your job (MCP or CLI).

---

## 1. Connect

### Installing for a user

If the user asks you to install Review Room:

```
npm install -g github:push-on/review-room#release
reviewroom setup
```

`setup` registers the MCP server for Claude Code (user level). Tell the user to start a new session so the tools
load, and to run `reviewroom serve --open` to see the app. When installed this way, data lives in `~/ReviewRoom`
and the CLI command is `reviewroom` (instead of `node bin/reviewroom.js`).

### MCP (preferred)

Register once (Claude Code), if `setup` was not run:

```
claude mcp add review-room -- node <app folder>/bin/reviewroom.js mcp
```

Add `--data <dir>` after `mcp` if the data is not in `<app folder>/data`. The web server does **not** need to be
running for MCP or the CLI: they read and write the same files, under the same lock.

### CLI (no setup)

Every MCP tool has a CLI twin: `node bin/reviewroom.js <command>`. Use it from any shell or script.

### Start the web app for the human

```
node bin/reviewroom.js serve --open        # http://127.0.0.1:8765, this machine only
node bin/reviewroom.js serve --share       # also on the LAN; prints a link with the share key
```

---

## 2. Words

| Word | Meaning |
|---|---|
| project | a client job or episode, e.g. `odd-pieces-ep04` |
| asset (video) | one piece being reviewed inside a project, e.g. `ep04-the-envelope` |
| version | each upload of an asset: v1, v2, v3... Comments belong to the version they were made on |
| comment | a note at a time `t` (seconds) on one version, optionally with pins and drawings, plus replies |
| pin | a marked spot on the frame with its own optional note. A comment can have up to 20. The UI labels them 2a, 2b... (comment #2, pins a and b) |
| status | per version: `needs-review`, `in-progress`, `changes`, `approved` or `none` |

IDs are lowercase slugs (projects, assets) or 10-character hex (comments). Tools that take a project accept the id
or the title.

---

## 3. MCP tools

| Tool | Arguments | Use |
|---|---|---|
| `list_projects` | none | projects, their videos, versions and status |
| `list_comments` | `project?`, `asset?`, `open_only` (default true) | the notes, with timecode, pins and their notes, drawings and replies |
| `get_frame` | `comment_id` | **image** of the exact frame of a comment, with every pin and mark boxed in red |
| `add_video` | `project`, `file` (absolute path), `asset?`, `title?` | upload a render. With `asset` it becomes that video's next version; without, a new video. Creates the project if missing |
| `reply` | `comment_id`, `text`, `resolve?`, `author?` | answer a note: say what you changed |
| `resolve` | `comment_id`, `reopen?` | mark done (or reopen) |
| `add_comment` | `project`, `asset`, `t`, `text?`, `version?`, `pins?`, `draw?`, `author?` | leave your own note, e.g. a QC pass |
| `set_status` | `project`, `asset`, `status`, `version?` | set a version's review status (default: latest version) |

Errors come back as `isError: true` with a plain message (unknown id, missing file...).

---

## 4. The fix loop

1. **Read.** `list_comments` for the project. Note the version each comment is on.
2. **Look.** For every open comment call `get_frame`. Read the pin notes (each pin can be a separate request)
   and the replies: a later reply may change or cancel the request.
3. **Fix** it in the source project (Premiere, After Effects, code, whatever made the cut) and render.
4. **Upload** with `add_video` using the **same `asset`**, so the new render becomes the next version and the old
   notes stay attached to the old one.
5. **Check** your render at the noted timecodes before claiming anything.
6. **Reply** on every note you acted on, in plain words: what changed and where ("Envelope scaled 2x, now fills
   the lower third, see v3 at 00:05"). If you did not do it, say why.
7. **Resolve** only notes you fixed *and* checked in the new render. Leave the rest open.
8. **Status:** `set_status needs-review` on the new version so the reviewer knows it is ready.

Do not resolve a note just because you replied. Do not delete or rewrite other people's comments.

### Example (MCP calls)

```json
{"tool": "list_comments", "arguments": {"project": "odd-pieces-ep04"}}
{"tool": "get_frame", "arguments": {"comment_id": "9382327ca6"}}
{"tool": "add_video", "arguments": {"project": "odd-pieces-ep04", "asset": "ep04-the-envelope", "file": "E:/renders/ep04_v3.mp4"}}
{"tool": "reply", "arguments": {"comment_id": "9382327ca6", "text": "Plant moved fully into frame; mic stand brightened. Both in v3 at 00:08.", "resolve": true}}
{"tool": "set_status", "arguments": {"project": "odd-pieces-ep04", "asset": "ep04-the-envelope", "status": "needs-review"}}
```

### Leaving your own notes (QC pass)

Coordinates are fractions of the frame: `x` 0 = left, 1 = right; `y` 0 = top, 1 = bottom.

```json
{"tool": "add_comment", "arguments": {
  "project": "odd-pieces-ep04", "asset": "ep04-the-envelope", "t": 12.4,
  "text": "Two issues in this shot",
  "pins": [{"x": 0.35, "y": 0.18, "note": "Logo cut off at the top"},
           {"x": 0.78, "y": 0.71, "note": "Subtitle overlaps the mic"}],
  "draw": [{"tool": "arrow", "c": "#ffcc00", "w": 3, "pts": [[0.2, 0.9], [0.4, 0.75]]}]
}}
```

`text` may be empty when every pin has a note. Draw tools: `pen` (many points), `arrow` (from, to), `rect` and
`ellipse` (two opposite corners). Colour `c` is any hex; the UI offers `#ff3b30 #ffcc00 #34c759 #0a84ff #ffffff`.
Brush `w` is 1–4.

---

## 5. CLI

```
node bin/reviewroom.js list
node bin/reviewroom.js comments [--project P] [--asset A] [--open] [--json]
node bin/reviewroom.js frame <comment-id> -o note.jpg
node bin/reviewroom.js add cut_v2.mp4 --project <project> [--asset <asset>] [--title "Title"]
node bin/reviewroom.js reply <comment-id> "What changed" [--resolve] [--by Claude]
node bin/reviewroom.js resolve <comment-id> [--reopen]
node bin/reviewroom.js status <project> <asset> needs-review|in-progress|changes|approved|none [--version N]
node bin/reviewroom.js key [--new]              # show (or rotate) the guest share key
```

`comments` prints one block per note, pins included:

```
[open] 9382327ca6  odd-pieces-ep04/ep04-the-envelope v2 @ 00:00:08:00 (8s)  2 pins  drawing: pen
    Reviewer: Two fixes in this shot
      pin a at 0.3525,0.175: Plant clips the edge
      pin b at 0.7773,0.7123: Mic stand too dark
```

Use `--json` when you need exact data.

---

## 6. Data format

One file per project: `data/projects/<project>/project.json`, videos in `data/projects/<project>/media/<asset>/v<n>.<ext>`.
Read it if useful, but **write only through MCP, the CLI or the API** (they lock, validate, and notify browsers).

```json
{
 "id": "odd-pieces-ep04", "title": "Odd Pieces Ep04", "rev": 12, "created": "...", "updated": "...",
 "assets": [{"id": "ep04-the-envelope", "title": "Ep04 The Envelope", "fps": 30,
   "versions": [{"n": 1, "file": "v1.mp4", "name": "ep04_final.mp4", "status": "needs-review",
                 "w": 1080, "h": 1920, "dur": 58.8, "size": 12345678, "poster": "v1.jpg", "created": "..."}]}],
 "comments": [{"id": "e425821ffb", "asset": "ep04-the-envelope", "v": 1, "t": 5.0, "x": 0.54, "y": 0.82,
   "pins": [{"x": 0.54, "y": 0.82, "note": "Plant clips the edge"}, {"x": 0.77, "y": 0.71, "note": ""}],
   "draw": [{"tool": "arrow", "c": "#ff3b30", "w": 2, "pts": [[0.3, 0.2], [0.5, 0.4]]}],
   "text": "Envelope too small", "author": "Reviewer", "status": "open", "created": "...",
   "replies": [{"id": "...", "author": "Claude", "text": "Scaled up 2x", "created": "..."}]}]
}
```

`x`/`y` on a comment repeat its first pin (older single-pin form). Browser comments are signed `Reviewer`;
yours default to `Claude`.

---

## 7. HTTP API (when the server is running, http://127.0.0.1:8765)

Writes need `Content-Type: application/json` (uploads: `video/*` or `application/octet-stream`) and, from a
browser, a same-origin `Origin`. Requests from this machine are the owner; others need the share key.

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/info` | version, your role (`owner` / `guest`) |
| GET / POST | `/api/projects` | list / `{title}` |
| GET / PATCH | `/api/projects/<p>` | full project (`?rev=N` → `{same:true}` if unchanged) / `{title}` |
| POST | `/api/projects/<p>/upload?name=f.mp4[&asset=a][&title=T]` | raw file body → `{asset, v}` |
| PATCH / DELETE | `/api/projects/<p>/assets/<a>` | `{title}` or `{status, v}` / to `data/trash` (`?v=N` one version) |
| POST | `/api/projects/<p>/comments` | `{asset, v, t, pins, draw, text, author}` |
| PATCH / DELETE | `/api/projects/<p>/comments/<id>` | `{status}`, `{text, author}`, `{reply, author}` / owner only |
| GET | `/api/events[?project=<p>]` | server-sent events: `change` with the whole project |
| GET | `/media/<p>/<a>/v<n>.<ext>` | the video (Range supported) |

---

## 8. Rules

- Never upload raw footage, voice recordings or anything the user did not ask to share; upload review renders.
- Removing things moves them to `data/trash`; nothing is hard-deleted.
- Keep replies short and specific. One reply per note you touched.
- If a note is unclear, reply with a question instead of guessing, and leave it open.
