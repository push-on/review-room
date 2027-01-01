# Review Room: guide for AI agents

Review Room supports finished video cuts, images, paired PNGs and audio mixes. Reviewers mark frames and
stills with pins and drawings. Video and audio notes can span a time range. Read the feedback, fix the
source, add the next version and answer each note. Connected browsers receive the changes.

**Open comments are your to-do list.** Resolved comments are done.

Use Review Room for every image, video and audio preview shown to the user. Add each intended review
output with the matching MCP tool or CLI command and give the verified link to its exact version.
Keep revisions on the same asset. Never include raw source files unless explicitly requested.

For **fav images**, **favourites** or **starred images**, call `list_favorites` with `{"kind":"image"}`
first. Pass `include_paths: true` when the task needs local files. Skip the full project listing and
thumbnail search. If the current MCP client predates this tool, run
`node bin/reviewroom.js favorites --kind image --json` against the same library.

---

## Card transitions in Lab

Use **Settings → Lab → Tune motion** on 8767 for the experimental card transition. Keep DialKit
out of production and disabled until opened. Reuse posters, never a second media player. Check rapid
Back, keyboard focus, filters and reduced motion with a disposable library before promotion.

## Keep active reviews online during development

**Development is the default for everyday app changes.** Use `codex/review-room-dev` on 8766 for normal
features, fixes and testing, even when this chat last used the experimental checkout. Use
`codex/review-room-experimental` on 8767 only for exploratory work. See [Experiments](docs/experiments.md).
In the experimental worktree, use `Start Experimental.cmd` or `npm run experimental`. For its isolated
MCP use `Start Experimental.cmd mcp`. Verify the lab root before writing. Leave the normal MCP registration
and the other libraries alone.

Keep each experiment in a separate commit with its goal and a way to turn it off. After the reviewer
chooses to keep an idea, bring only that change to development, remove lab controls and test there.
Keep the lab branch for future ideas. Never merge the whole lab into development, main or release.
An approval to keep an experiment is separate from an instruction to update the working app.

The smooth zoom and flick panning trial runs only in experimental mode. Keep separate switches
in Settings → Lab. Honour app and OS reduced motion. Only a quick middle-button release may
start momentum, and a new press must stop it before hit testing. Keep 0 and 1 exact and immediate.

The [canvas trials](docs/krita-review.md) live on the experimental branch. Preserve the
independent motion, brush and review aid switches under **Settings → Lab**. Shift-drag sizes
Pen, Highlighter and Stroke eraser only when Shift is held at press. Keep resizing and Alt
inspection outside the annotation and playback history. Keep guides and grayscale off
captions, annotations, Difference, audio, exports and frame captures. Preserve ordinary
Select, middle pan, right-click and the existing drawing shortcuts. Test the interactive
workspace and the four canvas lessons on /lab before promoting individual trials.

- Port 8765 serves the working library. Keep the running process, its checkout, build, dependencies,
  data and production MCP configuration untouched during development. Never refresh an active review
  tab to test a change. Schedule deployment separately with the reviewer.
- Make normal changes in a separate Git worktree on the development branch. Use its own npm install, build,
  test data and loopback port 8766. On Windows run `Start Development.cmd` in the linked checkout.
  Keep the strict port check. If the port is occupied, inspect the listener before proceeding.
- Point development CLI, workers and MCP at this worktree and its own ignored `data` folder.
  For MCP tests run `node bin/reviewroom.js mcp --data ./data` from the development worktree
  or launch `Start Development.cmd mcp` on Windows. Development tabs have a `[DEV]` title.
  Use fixtures and verify the root returned by `/api/storage` before any test write. The normal
  Review Room MCP connection is for actual user reviews only.
- Run checks and builds in the development checkout. Publishing a package and replacing a running
  installation are separate operations. Keep 8765 running until the user requests a live upgrade.
- For interface experiments, use the separate `codex/review-room-experimental` worktree on 8767.
  Bring approved features into development without the experimental launcher, switches or sample
  library. Keep development and experiments available after a promotion to main.

## Opening and returning to reviews

Use a folder icon and up to four recent assets for project covers. Never start a player for a cover.
Keep project and asset transitions in **Settings → Review → Open from card**. Animate only the existing
thumbnail or symbolic waveform and release the player on exit. Preserve keyboard focus and filters
with or without motion. Keep the DialKit editor, experimental launcher and demo workspace in Lab.

## 1. Connect

Use local by default. Follow [the MCP quick reference](docs/mcp.md) for folder workflows, comparison links, Online and stale-client recovery. Never switch services or mirror media without an explicit request.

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

Use `node bin/reviewroom.js list --json [--project ID]` for the folder tree. For MCP-only actions, follow [the stdio examples](docs/mcp.md).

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
| asset | one video, still, image pair or mix with its own revision history |
| version | each upload of an asset: v1, v2, v3... Comments belong to the version they were made on |
| comment | a note at a time `t` (seconds) on one version, optionally with pins and drawings, plus replies |
| pin | a marked spot on the frame with its own optional note. A comment can have up to 20. The UI labels them 2a, 2b... (comment #2, pins a and b) |
| status | per version: `needs-review`, `in-progress`, `changes`, `approved`, `rejected` or `none` |

IDs are lowercase slugs (projects, assets) or 10-character hex (comments). Tools that take a project accept the id
or the title.

---

## 3. MCP tools

| Tool | Arguments | Use |
|---|---|---|
| `list_projects` | `project?`, `structured?` | Use structured output for project IDs, parent relationships, folders, revisions, assets and version links |
| `manage_library` | `action` and action-specific IDs | [Create or move subprojects and folders, move assets, use Trash](docs/mcp.md). Read the current project revision before any deletion. |
| `compare_versions` | `project`, `asset`, `left`, `right` | Side-by-side path with two distinct version numbers. Prefix the verified server origin. |
| `list_favorites` | `kind?`, `project?`, `query?`, `include_paths?`, `limit?`, `offset?` | find the owner's starred assets or projects across the library with exact version links |
| `set_favorite` | `project`, `asset?`, `favorite` | only when explicitly asked, star or unstar a single asset or project |
| `list_comments` | `project?`, `asset?`, `open_only` (default true), `structured?` | notes with timecodes, pins, drawings and replies. Structured output includes geometry, range boundaries and local file references in `localPaths` |
| `get_frame` | `comment_id`, `clean?` | visual note with coloured marks and numbered pins, or a clean image. For audio use `t` and `end` from `list_comments` |
| `add_image` / `add_audio` | `project`, `file`, `asset?`, `title?` | add or revise a still or finished mix |
| `get_transcript` | `project`, `asset`, `version` | read saved timed lines locally for the specified video or audio version |
| `generate_transcript` | `project`, `asset`, `version`, `consent`, `provider?`, `model?`, `language?`, `speakers?`, `replace?` | For requested offline jobs select `provider: "local"` explicitly. Check installed models with `get_transcript` first. Cloud providers require explicit permission to upload audio and incur charges. Omitted provider keeps the previous ElevenLabs API. Never pass credentials or install software through MCP. |
| `add_image_pair` | `project`, `render`, `reference`, `asset?`, `title?`, `left?`, `right?`, `areas?` | compare equal-size PNGs with optional named crops |
| `add_reference` | `project`, `asset`, either `reference_asset` with optional `reference_version` or `file` with optional `mode`, `title` and `dry_run` | attach an image or video to all cuts of the reviewed asset and open it in connected reviews |
| `list_references` | `project`, `asset` | list attachment IDs, pinned versions and availability in selection order |
| `remove_reference` | `project`, `asset`, `reference_id` | detach by ID, keeping the source, history and comments |
| `storage_usage` | none | read-only usage, limits and eligible cleanup entries |
| `relink_media` | `project`, `asset`, `version`, `file`, `reference?` | reconnect a moved linked file with identical contents |
| `add_video` | `project`, `file` (absolute path), `asset?`, `title?` | register a render. With `asset` it becomes that video's next version; without, a new video. Creates the project if missing |
| `reply` | `comment_id`, `text`, `resolve?`, `author?`, `local_paths?` | answer a note and describe what changed |
| `resolve` | `comment_id`, `reopen?` | mark done (or reopen) |
| `add_comment` | `project`, `asset`, `t`, `end?`, `side?`, `text?`, `version?`, `pins?`, `draw?`, `author?`, `local_paths?` | use seconds or `t: 0` for stills. Pair sides are `render`, `reference` or `both` |
| `set_status` | `project`, `asset`, `status`, `version?` | set a version's review status (default: latest version) |

For a new asset, use `folder` with a folder ID in this project. For revisions, omit folder and pass the existing asset ID. Media imports accept `mode` (`link` or `copy`), `dry_run`, `summary`, `addresses` (comment IDs) and `changes`.
Use read-only links for stable exports. Link in place is the default for video, audio, images, pairs and references. Keep revisions under separate filenames on the same asset. Preserve explicit file, project or library choices. Never silently replace a failed link with a copy. Use `mode: "copy"` or `--copy` only for an intentional snapshot. Relink only identical content.
See [the version and import notes](docs/implementation.md). Errors return `isError: true` with a message.

---

### Finding favourites

Use `list_favorites({"kind":"image","query":"heel light"})` to match words in the project title, asset
title, IDs or filenames across projects. Add `project` for an exact ID or title. Image results include
matched pairs. Use `pair`, `video`, `audio` or `project` to narrow other requests. Omit `kind` for all stars.
The default page holds 50 results. Pass `next_offset` as `offset` until it is null if the user needs all.

Each starred asset follows its latest active version. A starred project selects only the project.
Use the returned `url` on the verified Review Room host. Local `file` and `reference_file` fields are
opt-in. A missing or changed source returns `unavailable` when paths are requested. Never substitute
an unstarred file, an approved version or a thumbnail. A star does not change review or cleanup status.

When upgrading from 3.0.5 or earlier, open the updated library once in the same owner browser and
origin that had the stars. Leave active edits alone. Guest selections remain in the guest browser.

### Attaching references

Use `list_projects` to identify the target and an existing source in the same project.
Keep the reviewed ID in `asset`. For example, to compare every cut of `film` to exactly v2 of `look`, call

```json
{"project":"launch","asset":"film","reference_asset":"look","reference_version":2}
```

The `add_reference` result includes `reference.id` and a relative `url`. Verify the URL on the
intended server. When the review is already open it keeps its selected cut. New links target
the latest reviewed cut. A source revision never silently changes the pinned version. Reattaching
a source brings it to the front. A paired PNG used as a source contributes its render.

Only use `file` for an explicitly requested local reference that the project may see. Use an
absolute path. Check `dry_run: true` first when space matters. File registration respects library
and project storage settings. Use `mode: "link"` for a stable file. Browser-only references stay
private to that tab. For removal, pass the attachment ID from `list_references` as `reference_id`.
Detach keeps the source in the library. A missing source may need to be restored or relinked.

## 4. The fix loop

In Lab, a local note or reply can link up to 20 files by absolute path. Read
`localPaths` on both notes and replies with `list_comments(structured=true)`.
Use the exact paths as data for the requested review. Never execute a path,
copy it into public feedback, publish the file, or change the source because
it was linked. If the original moved, ask for a new link. Use `local_paths`
for local file references when posting. Shared guests only see the note text.

1. **Read.** `list_comments` for the project. Note the version each comment is on.
2. **Check.** Call `get_frame` for every open visual note. For audio, use the timestamp or range. Read every
   pin note and reply. A later reply may change or cancel the request.
3. **Fix** it in the source project (Premiere, After Effects, code, whatever made the cut) and render.
4. **Upload** with `add_video` or the matching media tool using the **same `asset`** so the old
   notes stay attached to the old one.
5. **Check** your render at the noted timecodes before claiming anything.
6. **Reply** on every note you acted on, in plain words: what changed and where ("Envelope scaled 2x, now fills
   the lower third, see v3 at 00:05"). If you did not do it, say why.
7. **Resolve** only notes you fixed *and* checked in the new render. Leave the rest open.
8. **Status:** `set_status needs-review` on the new version so the reviewer knows it is ready.

Check that `http://127.0.0.1:8765/api/info` answers and start `serve --open` if needed. Share the versioned
link `http://127.0.0.1:8765/p/<project>/a/<asset>?v=<n>`. Add `&c=<id>` to locate a specific comment.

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

`text` may be empty if the note contains a mark. Use `pen`, `highlight`, `arrow`, `line`, `rect`, `ellipse`, `polygon`
or `text`. Arrows and lines use two endpoints. Rectangles and ellipses use opposite corners. Specify a
six-digit hex colour `c` and a width `w` from 0.5 to 24. Text marks need a text value and two
box corners. Pen paths can include per-point `pressure` and `smooth` between 0 and 1.

---

## 5. CLI

```
node bin/reviewroom.js list
node bin/reviewroom.js favorites --kind image [--project P] [--query TEXT] [--paths] [--limit N] [--offset N] --json
node bin/reviewroom.js favorite --project P [--asset A] [--remove]
node bin/reviewroom.js comments [--project P] [--asset A] [--open] [--json]
node bin/reviewroom.js frame <comment-id> -o note.jpg [--clean]
node bin/reviewroom.js add cut_v2.mp4 --project P [--asset A] [--title "Title"] [--link|--copy] [--dry-run]
node bin/reviewroom.js add artwork.webp final-mix.wav --project P
node bin/reviewroom.js add-pair render.png reference.png --project P [--areas areas.json]
node bin/reviewroom.js add-reference --project P --asset A --from SOURCE [--source-version N]
node bin/reviewroom.js add-reference guide.mp4 --project P --asset A [--link|--copy] [--dry-run]
node bin/reviewroom.js list-references --project P --asset A
node bin/reviewroom.js remove-reference ID --project P --asset A
node bin/reviewroom.js comment "Check transition" --project P --asset A --time 8 --end 10
node bin/reviewroom.js storage [--json]
node bin/reviewroom.js relink moved.mp4 --project P --asset A --version N [--reference]
node bin/reviewroom.js reply <comment-id> "What changed" [--resolve] [--by Claude]
node bin/reviewroom.js resolve <comment-id> [--reopen]
node bin/reviewroom.js status <project> <asset> needs-review|in-progress|changes|approved|rejected|none [--version N]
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

Each `data/projects/<project>/project.json` has a sibling `media/<asset>` folder for managed files and previews.
Linked sources live outside the library. Keep local link records private. This example shows the core video fields.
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

`x`/`y` on a comment repeat its first pin (older single-pin form). Browser comments default to `Reviewer`.
Yours default to `Claude`.

---

## 7. HTTP API (when the server is running, http://127.0.0.1:8765)

Writes need `Content-Type: application/json` (uploads: `video/*` or `application/octet-stream`) and, from a
browser, a same-origin `Origin`. Requests from this machine are the owner; others need the share key.

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/info` | version, your role (`owner` / `guest`) |
| GET | `/api/favorites?kind=image` | owner-only results with optional project, query, limit and offset. File paths stay private |
| POST | `/api/favorites` | owner-only `{key:"project/asset",favorite:true}` or use just the project ID as the key |
| GET / POST | `/api/projects` | list / `{title}` |
| GET / PATCH | `/api/projects/<p>` | full project (`?rev=N` → `{same:true}` if unchanged) / `{title}` |
| POST | `/api/projects/<p>/upload?mode=copy&name=f.mp4[&asset=a][&title=T]` | explicit snapshot body → `{asset, v}` |
| PATCH | `/api/projects/<p>/assets/<a>` | `{title}` or `{status, v}`. Direct DELETE requests are disabled. Use the revision-checked selection API for an entire asset. |
| POST | `/api/local-media` | Owner, same origin. Choose a local file and use its one-time selection ticket for open or relink. |
| POST | `/api/originals` | Owner, same origin. Match snapshots within one chosen folder, link verified originals, restore snapshots or confirm releasing verified recovery copies for the whole project. |
| GET / POST / DELETE | `/api/projects/<p>/assets/<a>/references` | List attachments. Owners can pin `{reference_asset, reference_version}` or detach `{reference_id}`. Use CLI or MCP for local file registration. |
| POST | `/api/projects/<p>/comments` | `{asset, v, t, pins, draw, text, author}` |
| PATCH / DELETE | `/api/projects/<p>/comments/<id>` | `{status}`, `{text, author}`, `{reply, author}` / owner only |
| GET | `/api/events[?project=<p>]` | full project changes. Add `&asset=<a>` to receive revisioned patches |
| GET | `/api/storage` | owner-only library inventory and policy |
| POST | `/api/storage` | Owner library selection uses `action: "remove"`, scope `project` or `asset`, exact items with `pid` and `rev` plus `aid` for assets, and a `permanent` boolean. Permanent removal requires explicit confirmation. |
| GET | `/media/<p>/<a>/v<n>.<ext>` | media with Range support |

---

## 8. Rules

- Upload only requested review exports. Keep raw footage and voice recordings private unless explicitly requested.
- Move only explicitly requested records to Trash. Use trash_version for one rejected version or preview trash_versions with explicit items and dry_run before moving several. Version entries are restore-only. Never delete an original. Permanent deletion also removes their notes and replies. Keep cleanup settings and Trash unchanged during a review.
- Keep replies short and specific. One reply per note you touched.
- If a note is unclear, reply with a question instead of guessing, and leave it open.

## 9. Product choices for future app changes

Keep these choices when working on Review Room. The [implementation guide](docs/implementation.md)
covers the data model, storage rules and checks. The [user guide](README.md) lists shortcuts.

### Design and interaction

- Use one workspace for video, audio, still images and paired images. Keep the same project, asset,
  version and feedback model across them. A revision of an existing piece stays on its asset.
- Start in **dark mode with neutral gray controls**. The initial image backdrop is charcoal. Offer light and system modes
  and let the user choose a gray accent, independent image backdrop or silver video track.
  Pin tools by default. Hide undo and redo buttons until enabled in the tools menu.
  Save personal choices in the browser. Keep library policy in the owner’s persistent settings.
- Give media types distinct Lucide icons and colours. Use film for video, audio lines for audio, a picture
  for a still and stacked pictures for a pair. Show the type in the library, viewer, filmstrip, **each
  version row**, comparison picker, change history and storage list. Include the file extension when known.
  Status, feedback and destructive actions must remain distinguishable without colour.
- Prefer compact icon buttons to long toolbars of labels. Keep accessible names, hover and focus hints,
  keyboard shortcuts, readable labels in menus and explicit wording on destructive actions. Use restrained
  motion, visible focus and comfortable touch targets. Honour reduced motion.
- Give icon controls an action label and keep hints current as state changes. The shared shadcn
  controls use the title or accessible name for a single hover and focus hint. Use ToolButton
  for extra instructions, placement and shortcut keys. Preserve the underlying control's focus order.
- Send transient feedback through `#lib/client/notices.js`. Use a single icon in the top bar
  with details on demand and one-click Undo. Never place a banner over media, move controls,
  reveal hidden panels, change focus or interrupt playback to announce a result.
- Avoid repeated controls within the same view. Keep actions reachable when a panel collapses.
  Audio uses the clock beside Play. Use waveform clocks when the transport is hidden or compared
  tracks have different time mappings or lengths. Keep waveform zoom distinct from playback speed.
- Keep [Scribe](docs/scribe.md) optional. Never download on startup, fall back to cloud or read keys into Review Room.
  Keep transcripts private to the owner and scoped to an explicit version. Test cloud providers with an
  injected response. Never send review content to a provider during automated tests.
  Show measured progress where available and a labelled activity bar for work of unknown duration.
- Use **shadcn-svelte first**. Compose the installed components under `src/lib/components/ui` with the
  existing wrappers in `components/app`. Theme selects, sliders, context menus and dialogs with shared
  tokens. For a missing capability, try a maintained accessible library before a custom implementation.
  Keep canvas rendering, specialised seeking and media decoding separate from general UI controls.
- Keep Library and project filters in the header, with one Settings button at the top right.
  Preserve filter counts in hints and owner access to Storage and Trash.
- Let people pin, auto-hide and hide panels. Remember separate layouts for desktop, tablet and phone.
  Keep playback controls accessible in theater and fullscreen. Preserve a way to recover hidden panels.
- Keep the filmstrip button in the review toolbar. Open thumbnails beside the left toolbar on desktop
  and above the compact toolbar on phones. Use **On click**, Pinned and Hidden. Pointer entry and exit
  must never toggle the filmstrip or put a floating filmstrip button over the picture.

### Player and annotation behaviour

- Keep a YouTube-style bottom overlay with hover thumbnails, pull-up precision seeking, time entry,
  volume, speed, captions, theater and fullscreen. Keep speed **on the player** for video and
  audio. Plus and minus step through 0.25×–4×. Click the rate to reset. In compact mode tap the rate
  to speed up and return to 1× after 4×. The shortcuts are `<`, `>` and `Shift+R` for reset.
- Keep one progress bar with comment markers above the playback controls for a single video.
  Play the original file in review and comparison views. Never generate a playback copy.
  Keep hover previews in memory, scoped to the current source. Never seek the main player on hover.
  Reuse its decoded frames during drags. Give the whole tool button one click target, with no corner trigger.
  Use one solid colour for the played portion and dot, with a neutral unplayed rail. Keep the picture
  and controls stationary on play, pause and auto-hide. Pause at the actual media time.
  Put timed revision entries in the searchable **Changes** panel. Keep the player free of stacked
  edit rows, including when an upload contains changes. Preserve A/B seeking in comparison mode.
- Keep the left drawing palette, pinning, colour, width, opacity, smoothing and presets. Show the active
  tool glyph at the cursor without covering the point being marked. Right-click actions should relate to
  the item, picture, timeline or bottom toolbar. Also provide a keyboard or touch route to each core action.
- Keep Select, Pin and Text directly accessible. Group brushes, lines, shapes and erasers. Remember the
  selected tool in each group. Show shortcut badges only when the reviewer enables them.
- In Lab, group Pen, Highlighter, Arrow and Line together. Ctrl-drag draws a straight pen stroke.
  Keep one Add note (C) action on the drawing toolbar for all media, with a fallback when hidden.
  Keep Safe zones and Rulers separate. One click toggles either.
  Default to Social - Vertical posts and keep Social ads separate. Keep ruler bars, coordinates
  and measurement readouts outside the picture. Drag down from the top for a horizontal guide
  or right from the left for a vertical guide. Save guide positions locally per asset across versions.
  Click or hover to open a compact icon strip. Keep long press, right-click and keyboard access.
  Q toggles smart snapping. Alt during a drag bypasses it. Keep Shift guide steps and angle
  constraints, ordinary freehand drawing, nudges and sampling precise. Never export snap cues.
  Use GSAP for short, interruptible motion in Lab. Respect reduced motion and avoid layout shifts.
  Keep overlays out of Difference, saved marks and exports. Preserve local presets and a clean
  first view. See the [Lab workspace plan](docs/lab-workspace.md) and [walkthroughs](docs/help-videos.md).
- Keep the Lab toolbar movable and dockable on the left or top. Keep the brush and its size
  readout steady during adjustments. Use explicit handles for moving, scaling and rotating text.
  Preserve undo, Escape, per-library settings and the chosen auto-hide behaviour.
- Keep toolbar and panel transitions local. Leaving a review must dispose of the player and its
  listeners immediately. Give the project grid an opaque background in both themes.
- Keep the canvas context menu focused on file actions, notes and applicable mark styles. Resolve the
  exact version and comparison side on the server. Only a local owner can reveal a file or copy its path.
- Demonstrate new interactions in **Settings → Help** and on `/whats-new`. Use short, silent,
  optimized WebM clips with a single progress bar. Keep the demos video-only and preserve reduced
  motion, chapter selection, the current draft and playhead. See [video sources](docs/help-videos.md).
- Publish stable, signed GitHub Releases for automatic updates. Keep the private key outside Git.
  Never switch a running board during a review or a media job. Development and Lab stay independent.
  See [updates and recovery](docs/updates.md).
- Start visual reviews with **Select** active. Clicking the active drawing tool again returns to Select.
  In Select, left-click selects a mark or clears the draft selection. A left drag starting on a
  selected draft mark moves the selection as one unit. Keep empty space, unselected marks and
  saved notes stationary. Keep the playhead, picture and zoom fixed. Esc cancels and one Undo
  restores the gesture. Hoverable tool groups show their flyout without a parent tooltip. Keep
  hints on the subtools and on keyboard focus.
  Nudge selected draft marks with arrow keys. Use Play or Space for playback.
- Hold the middle button to pan. Show the hand in the cursor and Select slot until release or cancellation.
  Wheel zoom shows its direction briefly, then restores the current tool. Keep the tool and selection
  intact. Right-click opens the picture menu. Apply the same navigation rules to the reference pane.
  Keep Hand and Zoom out of the toolbar, More, favourites and compact layouts as separate tools.
  Preserve H, Z, touch gestures, audio time markers and waveform zoom in playback controls.
- Keep the previous and next file arrows and position counter together in the review header across
  images, pairs, video and audio. Follow project order. Keep version and note navigation separate.
- Type directly on a paused frame or image with `T`. `Enter` commits, `Shift+Enter` inserts a line and
  `Escape` cancels. Allow existing text to be edited in place. Keep local drafts, undo and redo intact.
- Discard an unsent note immediately with a single Undo action and Ctrl or Cmd + Z. Restore its
  text, marks, pins, links and time range together. Keep history local to the current review target
  and clear it on post. Keep permanent deletion confirmations separate.
- Keep search in the version picker, comparison picker and Changes panel. Match version number, date,
  status, filename, summary and individual changes. Preserve the open-comments filter and nearby/latest
  navigation. Brackets change versions, or navigate notes in a review queue. Shift+brackets navigate notes.
- Keep previous and next arrows around the version picker. Preserve playback position and play or
  pause state, and keep feedback separate by version. Use S for quick switching in single view.
  In image pairs, S switches sides and Shift+S switches versions.
- Keep one-click Approve and Reject on asset cards and in the review header. Change only the targeted version, with undo to the
  previous status. Leave media, notes, reference selection and other versions unchanged.
- Keep Reference separate from version history. A project reference pins a specific asset and version.
  A local reference remains in the open review only. Keep it out of the library and shared links.
  Persist owner and MCP attachments across target versions. Delay switching while a draft is being
  edited. Keep projects with attached sources out of automatic cleanup.
  Reference comparisons leave annotations on the reviewed asset and keep the reference when switching cuts.
- Use the same media icons in the filter button and its menu. Only video and audio show durations,
  including in the project grid, filmstrip and file details.

### Storage and verification

- Keep owner selection in grid and list layouts for both project and asset cards. Drag or Ctrl/Cmd+A selects visible
  unprotected cards. Keep text editing shortcuts local to inputs. Delete moves the selection to Trash
  with Undo. Shift+Delete always asks before permanently deleting the exact selection. Skip changed
  projects, keep linked originals intact and preserve unrelated Trash entries.

- Open original links stable local files by default. Linked originals are read-only.
  Keep file paths on the host. Reject ambiguous drops and let the owner choose files again.
  Compare existing snapshots by size and SHA-256. Keep a project rollback until the owner separately
  confirms freeing verified recovery copies. Never run this operation on a working library during testing.
  Keep import limits, cache budget, free-space reserve, manual Trash, restore, protection and cleanup
  previews available to the owner. Never enable deletion as part of installing or testing an update.
- The suggested inactivity period is 30 days. Protect open, approved, pinned for retention and active work.
  Whole inactive projects and permanent deletion after a Trash grace period are separate opt-ins.
  Moving projects to Trash alone does not free SSD space. Older asset and version entries are restore-only.
- Bound media jobs, thumbnails and caches. Avoid copying or decoding a full source on routine navigation.
  Keep review links and existing notes valid across upgrades.
- Use a disposable `REVIEWROOM_DATA` library for automated and browser tests. Test approved real landscape
  and portrait exports and stills using `--link`, plus fixtures for audio, paired images and cleanup.
  Keep local paths, source media, notes and generated libraries out of Git. Check phone, short landscape
  and desktop layouts, both themes, keyboard interaction, speed, inline text, version search and recovery.
  Run `npm run check`, `npm run build` and `npm test` before publishing. Check installability with
  `npm run release -- --dry-run`.
