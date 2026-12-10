# Review Room

A small, self-hosted video review app in the style of Frame.io. You upload a cut, people leave comments on exact
frames (with a pin or a drawing), you upload the next version, and everyone can see which notes are fixed.

- **One file + one folder.** `reviewroom.py` (Python standard library only) and `web/` (plain HTML/JS/CSS, no build).
  Runs on Windows, macOS and Linux. Nothing to install apart from Python 3.8+.
- **Fast and light.** Videos stream straight from disk with seeking; the page is ~60 KB.
- **AI-friendly.** Every action is a CLI command and a JSON API, and the data is plain JSON files (see [AGENTS.md](AGENTS.md)).
- **Shareable.** `--share` gives you a link with a key for clients on your network or through a tunnel.

## Start

| | |
|---|---|
| Windows | double-click **`Start Review Room.cmd`** |
| macOS / Linux | `./start.sh` |
| Any | `python reviewroom.py serve --open` |

Then open http://127.0.0.1:8765. Optional: install **ffmpeg** (adds poster thumbnails, frame rate and size info).
In Chrome or Edge, the install icon in the address bar turns it into a desktop app window.

## Using it

1. **New project**, then drop videos onto the page (mp4, mov, webm, m4v).
2. **Drop a file onto an existing video** (or press **+ Version** in the player) to stack it as the next version.
3. In the player, pause on a frame, optionally pick **Pin** or a drawing tool (pen, arrow, box, circle, 5 colours),
   write the note and press **Comment** (Ctrl+Enter).
4. Reply, edit, resolve or reopen each note. Filter **All / Open / Resolved**; tick **All versions** to see notes from
   earlier cuts (tagged `v1`, `v2`...). Clicking an old note jumps to that version.
5. Set the version's status: Needs review, In progress, Changes requested, Approved.
6. **Compare** plays two versions side by side in sync.

Keys: `Space`/`K` play, `←` `→` one frame, `Shift`+arrows one second, `J` `L` back/forward one second, `C` comment,
`F` full screen, `M` mute, `Esc` clear the drawing, `Ctrl+Z` undo the last mark.

## Sharing with clients

```
python reviewroom.py serve --share
```

prints a link such as `http://192.168.1.20:8765/?key=...`. Anyone with the link can watch, comment, reply, resolve and
set status. Only you (the browser on this machine) can upload, rename or remove.

- **Same network:** send the LAN link. Windows may ask once to allow Python through the firewall.
- **Over the internet:** run a tunnel to the port and add `?key=...` to the address it gives you. For example
  [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/)
  (`cloudflared tunnel --url http://localhost:8765`) or [Tailscale Funnel](https://tailscale.com/kb/1223/funnel).
- `python reviewroom.py key --new` makes a new key; old links stop working.

## Data

Everything lives in `data/` (or `--data DIR`, or the `REVIEWROOM_DATA` environment variable):

```
data/projects/<project>/project.json          assets, versions, comments, status
data/projects/<project>/media/<asset>/v1.mp4  the uploaded files (+ v1.jpg posters)
data/trash/                                    removed videos and their comments (nothing is ever deleted)
data/config.json                               the share key
```

Back up or move a project by copying its folder. `data/` is ignored by git.

## CLI

```
python reviewroom.py add cut.mp4 --project "Client X"            new video (project created if needed)
python reviewroom.py add cut_v2.mp4 --project client-x --asset cut  next version of an existing video
python reviewroom.py list
python reviewroom.py comments --open
python reviewroom.py reply <id> "Fixed: logo moved up" --resolve
python reviewroom.py status client-x cut approved
python reviewroom.py frame <id> -o note.jpg                         the commented frame, pin marked (needs ffmpeg)
```
