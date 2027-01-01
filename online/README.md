# Review Room Online

Owner-only site at https://review-room.pushon.chatgpt.site. Sign in with the same ChatGPT account. The desktop board remains isolated. Only explicitly uploaded previews travel to R2. D1 holds projects, review state and account favourites. Device layout and unsent drafts stay local.

## What changed in 3.4.1

In Settings > Storage, open Rejected versions beside a project. Move one rejected version to Trash and restore it with its notes under Settings > Trash. The last version, protected items and attached references stay in place.

## What changed in 3.4.0

The library has a dismissible update notice. Reopen it in Settings → Help. Create nested projects or folders from the project header. Move reviews without changing their links. Use the split comparison controls to change either version. Drop a file onto an open viewer for a temporary reference that stays in the tab. Desktop comments can float, resize or dock. Phone comments use a keyboard-aware sheet.

Select cards and choose Move to Trash or Delete permanently. Delete moves selected items to Trash after confirmation. Shift+Delete asks before permanent removal. Undo the move or open Settings → Trash to restore a project, review or version. Protection and stale revision checks apply to all selected reviews. Permanent removal releases library capacity immediately. The storage sweep retires unreferenced review objects after 24 hours.

## Phone use

- Choose Upload media in Projects or inside a project. Pick 1080p or 720p for video. Select two equal-sized images to create a comparison.
- Use the version menu for earlier cuts and the reference button for a separate comparison. Open Notes to draw, pin, reply, filter, resolve or undo deletion. Tap the tool overflow on small screens.
- In Notes → Details, mark In and Out, tap Cut, then enable Preview cuts. Download notes and edits as JSON. Cuts skip source intervals during playback. They do not render a new master.
- The default 5 GB limit includes Trash. Set it to zero to disable. Opening Projects or uploading checks for abandoned transfers and superseded files after 24 hours. Only unreferenced objects are reclaimed. Cleanup checks project modification dates when Projects opens. It can move inactive projects to Trash, excluding protected projects, approvals and open notes. Permanent removal is manual.
- Browser-readable media only. The conversion target is capped at about 420 MB per browser conversion. Long files may exceed available phone memory. Video uploads produce one WebM preview using VP9 or VP8 and Opus. A browser without the encoders can remux a compatible lightweight WebM or use the Windows MCP. Existing MP4 links remain playable. Scribe uses the optional ElevenLabs API with the entered key and sends extracted audio only on request. Local installer, Explorer actions, linked drives, local MCP and desktop updater require the desktop app.

## Private Windows MCP

See [the Online agent guide](mcp/AGENTS.md) for stdio, folder and comparison examples. Run python mcp/mcp_upload.py via stdio with FFmpeg and FFprobe on PATH. Windows Credential Manager stores separate site, upload and control credentials. Only the owner-authorized management client uses the control key. Never put secrets in source or arguments.

- list_online accepts a project ID and returns assets, folder IDs and versions.
- upload_review creates an asset with an optional folder ID or appends a version to an existing asset.
- replace_review requires project, asset, expected_version, expected_file (the current stored file key) and file (absolute path). It verifies the new cut, checks the current file twice and commits with the board revision. The link and discussion persist. Review status resets, timed notes get a recheck flag and stale cuts and captions are archived under previousTiming.
- manage_review exposes actions via tools/list. Read get_review before edits. Project and review deletion go to Trash with a revision check. Restore a review by trash_id. Purging needs explicit permanent-delete permission.
- Run python test_online.py in mcp against the disposable local Wrangler test server on 8798 with RR_UPLOAD_KEY and RR_CONTROL_KEY both set to localQA. Never use fixture credentials in production.

## Build and check

This directory is the Sites host. The online branch in push-on/review-room holds the editable Svelte sources and scripts/build-online.mjs. Run npm ci at repository root, then node scripts/build-online.mjs online. The script builds the mobile and desktop client from the shared components and extracts portable Store methods. Generated assets in public/_app, public/help, worker/shell.json and the generated Worker model are packaged in the private Sites checkout. Never include a desktop library, upload or credential.

In the hosting folder run npm ci and npm run build. Apply each pending drizzle SQL file once in order to a disposable local DB using

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_low_the_initiative.sql

Run npm start -- --port 8798 and node scripts/review-test.mjs. The test uses simulated identity on loopback only. Never expose the test server. Keep the hosted audience private.
