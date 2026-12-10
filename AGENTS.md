# Review Room for AI agents

Review Room holds video cuts and the feedback on them. **Open comments are fix tasks.** Every change you make
(through MCP, the CLI or the API) appears in reviewers' browsers instantly.

## MCP (preferred)

Register once: `claude mcp add review-room -- node <app folder>/bin/reviewroom.js mcp`
(add `--data <dir>` after `mcp` if the data is not in `<app folder>/data`). Tools:

| Tool | Use |
|---|---|
| `list_projects` | projects, videos, versions, status |
| `list_comments` | open comments (`open_only: false` for all), with timecode, pin, drawings, replies |
| `get_frame` | the exact frame a comment was made on, pin and marks boxed in red |
| `add_video` | upload a render; with `asset` it becomes the next version |
| `reply` | say what changed; `resolve: true` only after the fix is rendered and checked |
| `resolve` | resolve or reopen |
| `add_comment` | leave your own note on a frame (e.g. a QC pass) |
| `set_status` | `needs-review`, `in-progress`, `changes`, `approved`, `none` |

## The loop

1. `list_comments` (or `node bin/reviewroom.js comments --open`).
2. For each note: `get_frame` and look at it. Read the replies too: they may change the request.
3. Fix it in the source project and render the next cut.
4. `add_video` with the same `asset`, so notes stay tied to v1, v2...
5. `reply` on every note you acted on; resolve only what you fixed and checked in the new render.
6. Optionally `set_status` `needs-review` on the new version.

## CLI

```
node bin/reviewroom.js comments [--project P] [--asset A] [--open] [--json]
node bin/reviewroom.js frame <id> -o note.jpg
node bin/reviewroom.js add cut_v2.mp4 --project <project> --asset <asset>
node bin/reviewroom.js reply <id> "What changed" [--resolve] [--by Claude]
node bin/reviewroom.js resolve <id> [--reopen]
node bin/reviewroom.js status <project> <asset> needs-review [--version N]
node bin/reviewroom.js list
```

The server does not need to be running for the CLI or MCP; they take the same lock as the server.

## Data format (`data/projects/<project>/project.json`)

```json
{
 "id": "odd-pieces-ep04", "title": "Odd Pieces Ep04", "rev": 12, "created": "...", "updated": "...",
 "assets": [{"id": "ep04-the-envelope", "title": "Ep04 The Envelope", "fps": 30,
   "versions": [{"n": 1, "file": "v1.mp4", "name": "ep04_final.mp4", "status": "needs-review",
                 "w": 1080, "h": 1920, "dur": 58.8, "size": 12345678, "poster": "v1.jpg", "created": "..."}]}],
 "comments": [{"id": "e425821ffb", "asset": "ep04-the-envelope", "v": 1, "t": 5.0, "x": 0.54, "y": 0.82,
   "pins": [{"x": 0.54, "y": 0.82, "note": "Plant clips the edge"}, {"x": 0.77, "y": 0.71, "note": ""}],
   "draw": [{"tool": "arrow", "c": "#ff3b30", "w": 2, "pts": [[0.3, 0.2], [0.5, 0.4]]}],
   "text": "Envelope too small", "author": "Terry", "status": "open", "created": "...",
   "replies": [{"id": "...", "author": "Claude", "text": "Scaled up 2x", "created": "..."}]}]
}
```

`t` is seconds; `x`, `y`, `pins` and `pts` are 0–1 fractions of the frame (0,0 = top left). A comment can have up
to 20 `pins`, each with its own `note` (pin labels in the UI: 2a, 2b...); `x`/`y` repeat the first pin. `w` is brush size 1–4. Draw tools: `pen` (many points),
`arrow` (from → to), `rect` and `ellipse` (two corners). Write through MCP/CLI/API, not by editing the JSON.

## HTTP API (http://127.0.0.1:8765)

Writes need `Content-Type: application/json` (uploads: `video/*` or `application/octet-stream`).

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
