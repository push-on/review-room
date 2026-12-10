# Review Room for AI agents

Review Room holds video cuts and the feedback on them. Open comments are fix tasks. The loop is:

1. `python reviewroom.py comments --open` (add `--json` for machine-readable output, `--project P`, `--asset A`).
2. For each note: `python reviewroom.py frame <id> -o note.jpg` and look at the image. The pin is boxed; check the
   comment's `draw` shapes in the JSON for the marked area. Read the replies too: they may change the request.
3. Fix it in the source project, render the next cut, then
   `python reviewroom.py add new_cut.mp4 --project <project> --asset <asset>` (a new version, so notes stay tied to v1, v2...).
4. `python reviewroom.py reply <id> "What changed, in plain words" --resolve`.
   Reply on every comment you act on. Only resolve what you actually fixed and checked in the new render.
5. Optionally `python reviewroom.py status <project> <asset> needs-review --version <n>`.

Changes from the CLI appear in open browsers within about 3 seconds. The server does not need to be running for the CLI.
Use `--data DIR` (or `REVIEWROOM_DATA`) if the data folder is not `./data`.

## Data format (`data/projects/<project>/project.json`)

```json
{
 "id": "odd-pieces-ep04", "title": "Odd Pieces Ep04", "rev": 12, "created": "...", "updated": "...",
 "assets": [{"id": "ep04-the-envelope", "title": "Ep04 The Envelope", "fps": 30,
   "versions": [{"n": 1, "file": "v1.mp4", "name": "ep04_final.mp4", "status": "needs-review",
                 "w": 1080, "h": 1920, "dur": 58.8, "size": 12345678, "poster": "v1.jpg", "created": "..."}]}],
 "comments": [{"id": "e425821ffb", "asset": "ep04-the-envelope", "v": 1, "t": 5.0,
   "x": 0.54, "y": 0.82,
   "draw": [{"tool": "arrow", "c": "#ff3b30", "pts": [[0.3, 0.2], [0.5, 0.4]]}],
   "text": "Envelope too small", "author": "Terry", "status": "open", "created": "...", "edited": "...",
   "replies": [{"id": "...", "author": "Claude", "text": "Scaled up 2x", "created": "..."}]}]
}
```

- `t` is seconds; `x`, `y` and all `pts` are 0–1 fractions of the frame (0,0 = top left). `x`/`y` are null without a pin.
- `draw` tools: `pen` (many points), `arrow` (from → to), `rect` and `ellipse` (two corners).
- Version `status`: `needs-review`, `in-progress`, `changes`, `approved`, or `""`.
- Media files: `data/projects/<project>/media/<asset>/v<n>.<ext>`.
- Prefer the CLI or API for writes: they take a lock so the server and the CLI never overwrite each other. If you
  edit the JSON directly, stop the server first.

## HTTP API (server on http://127.0.0.1:8765)

Writes need `Content-Type: application/json` (uploads: `video/*` or `application/octet-stream`).

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/info` | version, your role (`owner` / `guest`) |
| GET | `/api/projects` | summaries |
| POST | `/api/projects` | `{title}` |
| GET | `/api/projects/<p>[?rev=N]` | full project; `{"same": true}` if `rev` is unchanged |
| PATCH | `/api/projects/<p>` | `{title}` |
| POST | `/api/projects/<p>/upload?name=f.mp4[&asset=a][&title=T]` | raw file body; returns `{asset, v}` |
| PATCH | `/api/projects/<p>/assets/<a>` | `{title}` or `{status, v}` |
| DELETE | `/api/projects/<p>/assets/<a>[?v=N]` | moves to `data/trash` |
| POST | `/api/projects/<p>/comments` | `{asset, v, t, x, y, draw, text, author}` |
| PATCH | `/api/projects/<p>/comments/<id>` | `{status: open|resolved}`, `{text, author}`, `{reply, author}` |
| DELETE | `/api/projects/<p>/comments/<id>` | owner only |
| GET | `/media/<p>/<a>/v<n>.<ext>` | the video (Range supported) |

Owner = a request from this machine to a loopback address. With `serve --share`, other machines need the key
(`?key=` once, then a cookie) and are guests: they can comment, reply, resolve and set status, not upload or delete.
