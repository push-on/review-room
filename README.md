# Review Room

A self-hosted video review app in the style of Frame.io. Upload a cut, reviewers comment on exact frames (with a pin
or a drawing), upload the next version, and everyone sees which notes are fixed. AI agents work the same notes
through a CLI or an MCP server, and every change shows up in open browsers instantly.

**Stack:** SvelteKit (Svelte 5) + [shadcn-svelte](https://shadcn-svelte.com) components (Tailwind, bits-ui, Lucide icons),
Node server (adapter-node). No database: data is plain JSON files. No Python. ffmpeg is optional.

## Install (one command)

Needs [Node.js](https://nodejs.org) 20+ and [Git](https://git-scm.com). The repo is private, so your GitHub account
needs access to it (ask the owner to add you).

```
npm install -g github:push-on/review-room#release
reviewroom setup
```

`setup` checks ffmpeg, makes the data folder (`~/ReviewRoom`) and registers the MCP server with Claude Code, so
your AI can use it in every project. Then:

```
reviewroom serve --open
```

Update later with the same `npm install -g github:push-on/review-room#release` (your data is kept). Remove with
`npm uninstall -g review-room`.

**Or let your AI do it:** tell Claude Code *"Install Review Room from github.com/push-on/review-room and set it up"*.
It runs the two commands above.

**Other MCP clients** (Claude Desktop, Cursor...): `setup` prints the command and arguments to paste into their MCP
config.

## Start from a cloned folder (developers)

| | |
|---|---|
| Windows | double-click **`Start Review Room.cmd`** |
| macOS / Linux | `./start.sh` |
| Any | `npm install` once, then `npm start` |

Data stays in `./data` next to the app. It opens http://127.0.0.1:8765. Optional: install **ffmpeg** for
poster thumbnails, frame rate and size info, and frame images for AI. In Chrome or Edge, the install icon in the
address bar turns it into a desktop app window.

Publishing an update for installers: commit on main, then `npm run release` (builds and pushes the ready-made
`release` branch).

Developing: `npm run dev` (hot reload on http://localhost:5173), `npm run check` (types).

## Using it

1. Videos and new versions are added by the AI (MCP `add_video`) or the CLI (`add`). The web app is for reviewing.
2. Pause on a frame. Optionally drop one or more **pins** (each can have its own note) or draw (pen, arrow, box,
   circle; 5 colours, 4 brush sizes), write the note and press **Comment** (Ctrl+Enter).
3. Hover any button for a tooltip.
4. Reply, edit, resolve or reopen each note. Filter **All / Open / Resolved**; tick **All versions** to see notes from
   earlier cuts (tagged `v1`, `v2`...). Clicking an old note jumps to that version.
5. Pick the version and set its status with the colour-coded buttons at the top. With many versions you get
   ‹ › arrows (or `[` `]`), the five nearest versions, **Latest**, and **All N**: a searchable list (number, status,
   date) that can show only versions with open comments.
6. **Compare** plays two versions side by side in sync, with the comments panel: click a side to comment on it.

Keys: `Space`/`K` play, `1`–`6` speed (0.25x to 4x), `↑` `↓` or scroll wheel for volume, `←` `→` one frame, `Shift`+arrows one second, `J` `L` back/forward one second, `C` comment,
`F` full screen, `M` mute, `Esc` clear the drawing, `Ctrl+Z` undo the last mark.

## Sharing with clients

```
npm run share
```

prints a link such as `http://192.168.1.20:8765/?key=...`. Anyone with the link can watch, comment, reply, resolve and
set status. Only you (the browser on this machine) can delete comments.

- **Same network:** send the LAN link. Windows may ask once to allow Node through the firewall.
- **Over the internet:** run a tunnel to the port and add `?key=...` to the address it gives you, for example
  [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/)
  (`cloudflared tunnel --url http://localhost:8765`) or [Tailscale Funnel](https://tailscale.com/kb/1223/funnel).
- `npm run rr -- key --new` makes a new key; old links stop working.

## AI

See [AGENTS.md](AGENTS.md). In short, add the MCP server to Claude Code (or any MCP client):

```
claude mcp add review-room -- node /path/to/review-room/bin/reviewroom.js mcp
```

Then ask: *"Go through the open Review Room comments on Ep04 and fix them."* The tools list comments, show the exact
frame with the marks, upload the next version and reply/resolve. The same is available as a CLI (`npm run rr -- comments --open`).

## Data

Everything lives in `data/` (or `--data DIR`, or `REVIEWROOM_DATA`):

```
data/projects/<project>/project.json          assets, versions, comments, status
data/projects/<project>/media/<asset>/v1.mp4  the uploaded files (+ v1.jpg posters)
data/trash/                                    removed videos and their comments (nothing is deleted)
data/config.json                               the share key
```

Back up or move a project by copying its folder. `data/` is ignored by git.

## Layout

```
bin/reviewroom.js             CLI + MCP server
src/lib/server/core.js        data store (shared by the web server, CLI and MCP)
src/lib/server/app.ts         store + live-change watcher for the web server
src/hooks.server.ts           owner / share-key guest access
src/routes/api/...            JSON API, /api/events (server-sent events)
src/routes/media/...          video streaming with Range
src/routes/...                pages: projects, project, player, compare
src/lib/components/ui/        shadcn-svelte components (add more: npx shadcn-svelte@latest add <name>)
src/lib/components/review/    Transport (timeline + controls), CommentCard
```
