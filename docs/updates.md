# Review Room updates

## Using the app

Install 3.0.8 or later once. Start the production server with `reviewroom serve`, `npm start` or the
Windows launcher. The owner can see the running version and update status under **Settings → Help**.
The app does not interrupt the review with an update prompt or refresh the browser.

1. The server checks the latest stable GitHub release 15 seconds after startup and every four hours.
   The browser and MCP never check for updates. The public request carries no library data.
2. The installed launcher verifies the release signature and version, downloads a matching bundle,
   checks its size and SHA-256 digest, then extracts it in a private staging directory. It checks the
   expanded files against the signed tree digest. Arbitrary archive paths and symlinks are rejected.
3. A candidate starts on an OS-assigned loopback port with a disposable library. The launcher checks
   its identity, homepage and storage worker. A failed download or check leaves the current app running.
4. Once all review and library tabs have disconnected, outstanding requests and media work have finished,
   and the server has been idle for a minute, it starts the verified build on the same port. A normal
   restart can pick up a ready version sooner. The original data directory, sharing option and command
   arguments are retained. A background switch never opens a browser tab.
5. New CLI and MCP sessions use the last successfully started release. An already connected MCP session
   keeps its code until the client reconnects. The 3.2.2 launcher never rolls back. It verifies
   cached releases on launch and repairs a missing or damaged newer release from the signed feed.
   If repair or startup fails, it reports the error and stops. Restart when connectivity returns.

## Storage and recovery

The launcher keeps releases under `~/.review-room/updates/<installation-id>`, outside the review
library. After startup, older verified cached releases are removed. Unknown files,
modified slots and review data are left alone. Locked slots are retried at the next startup.
Older automatic launchers receive cleanup through the updated server. To enforce the new
startup policy on an older launcher, reinstall once with
`npm install -g github:push-on/review-room#release` or fast-forward a main checkout. The installed app supplies the native
canvas dependency. The updater runs no package scripts and requires no GitHub login or Git checkout.

When GitHub is unreachable, continue working. The server will retry automatically. For an isolated
launch of the originally installed files use `reviewroom serve --no-update`. Setting
`REVIEWROOM_NO_UPDATE=1` also disables update selection for CLI and MCP. Vite, linked worktrees,
non-main source branches and automated tests use local builds. Use the same data directory when
switching installations. Keep normal library backups.

## Publishing

A push to main alone does not reach installed clients. The publisher needs an authenticated GitHub CLI,
permission to push the release branch and create a GitHub Release, and the Ed25519 private key matching
the public key in `bin/update.mjs`. Store it outside the repository at `~/.review-room/release-signing.pem`
or set `REVIEWROOM_SIGNING_KEY` to the private PEM file path. Keep a secure offline backup. Changing
this trust anchor or the native dependency contract requires an explicit installer upgrade.

1. Increment the stable three-part version in the npm manifests and `src/lib/server/core.js`.
   Add plain-text bullet points at `docs/release-<version>.md`. The build displays the first bullet in the library and all bullets in the expandable notice and Help. Keep the text free of Markdown formatting. Update the [Help clips](help-videos.md) as needed.
2. Run `npm run check` and `npm run release -- --dry-run`. The dry run uses a disposable signing key.
3. Push the tested commit to main. Run `npm run release` from a clean main or development checkout
   at the exact GitHub main commit. This builds, runs the test suite and checks the installed app,
   storage worker, Help files, MCP tools and signed update with temporary libraries.
4. The script uploads a draft release, fast-forwards the prebuilt `release` branch and publishes the
   draft as the latest stable release. Verify the two public assets and a clean install. A draft alone
   is invisible to automatic updates. Never reuse an existing tag or mutate a published build.

The feed asset is `review-room-update.json`. It signs the version, compressed byte count, archive
digest and expanded file tree digest. The updater derives a fixed GitHub release URL for
`review-room-<version>.rr.gz`. Each bundle contains the same prebuilt files as the npm installation.
