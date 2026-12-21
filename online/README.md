# Review Room Online

Owner-only site at https://review-room.pushon.chatgpt.site. Sign in with the same ChatGPT account. The desktop board remains isolated. Only explicitly uploaded previews travel to R2. D1 holds projects, review state and account favourites. Device layout and unsent drafts stay local.

## Phone use

- Choose Upload media in Projects or inside a project. Pick 1080p or 720p for video. Select two equal-sized images to create a comparison.
- Use the version menu for earlier cuts and the reference button for a separate comparison. Open Notes to draw, pin, reply, filter, resolve or undo deletion. Tap the tool overflow on small screens.
- In Notes → Details, mark In and Out, tap Cut, then enable Preview cuts. Download notes and edits as JSON. Cuts skip source intervals during playback. They do not render a new master.
- Storage limits are optional. Cleanup checks project modification dates when Projects opens. It can move inactive projects to Trash, excluding protected projects, approvals and open notes. Permanent removal is manual.
- Browser-readable media only. The conversion target is capped at about 420 MB per browser conversion. Long files may exceed available phone memory. A compatible H.264/AAC preview is recommended. Scribe uses the optional ElevenLabs API with the entered key and sends extracted audio only on request. Local installer, Explorer actions, linked drives, local MCP and desktop updater require the desktop app.

## Build and check

This directory is the Sites host. The online branch in push-on/review-room holds the editable Svelte sources and scripts/build-online.mjs. Run npm ci at repository root, then node scripts/build-online.mjs online. The script builds the mobile and desktop client from the shared components and extracts portable Store methods. Generated assets in public/_app, public/help, worker/shell.json and the generated Worker model are packaged in the private Sites checkout. Never include a desktop library, upload or credential.

In the hosting folder run npm ci and npm run build. Apply each pending drizzle SQL file once in order to a disposable local DB using

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_low_the_initiative.sql

Run npm start -- --port 8798 and node scripts/review-test.mjs. The test uses simulated identity on loopback only. Never expose the test server. Keep the hosted audience private.
