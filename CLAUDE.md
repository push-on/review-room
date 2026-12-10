# Review Room

Read AGENTS.md for the review loop, the data format and the API.

Working on the app itself:
- `reviewroom.py` must stay a single file using only the Python standard library (3.8+). ffmpeg stays optional.
- `web/` is plain HTML/CSS/JS, no build step and no libraries. Keep it fast.
- Keep the security model: owner = loopback client and loopback Host; guests only with the share key; writes need a
  JSON (or video) content type and a same-origin Origin. Never write outside `data/`.
- Removing things moves them to `data/trash`, never deletes.
- Test in a browser (comment, pin, draw, reply, resolve, version switch, compare) and run the CLI commands after changes.
