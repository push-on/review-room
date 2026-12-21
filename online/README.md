# Review Room Online

Private Sites companion on the online branch. Keep the deployment owner-only. Sites manages sign-in. Video previews live in R2 and timecoded notes, approval decisions and cut lists live in D1. The local desktop library and its file paths are never exposed.

Select 1080p or 720p before uploading a video. The browser uses MediaBunny to repackage compatible MP4 streams or convert to H.264/AAC before transfer. Browser codec availability and memory limit large conversions. Pre-encode longer videos locally if needed.

Open the file menu to switch videos. Copy the private link to reopen a specific clip. In Edit, position the range handles and use Cut. Preview cuts skips the removed intervals. Restore sections individually or use Undo for the last save. The download button saves a JSON edit list and notes in source seconds. No final render or desktop sync is performed.

## Local checks

Install with npm ci. Build with npm run build. For a fresh local database run

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_low_the_initiative.sql

Run npm start -- --port 8798, then node scripts/review-test.mjs. The test uses simulated identity on loopback and writes only to local test storage. Never expose the test server.

The guide combines three existing Review Room help clips. Keep private uploads outside the source repository.
