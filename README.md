# Review Room

Review finished video cuts, stills and audio mixes in one local library. Put a note on a frame, a part of an image or a time range. Compare revisions, see what changed and check each fix before resolving the original note.

## Get started

Install [Node.js](https://nodejs.org) 20 or later, [Git](https://git-scm.com) and [FFmpeg and FFprobe](https://ffmpeg.org) on the host. Make both media tools available on the command line.

```sh
npm install -g github:push-on/review-room#release
reviewroom setup --no-mcp
reviewroom serve --open
```

Open [Review Room](http://127.0.0.1:8765). Use `reviewroom setup` without `--no-mcp` to register the MCP tools with Claude Code. Other MCP clients can start `reviewroom mcp` over stdio. See the [agent guide](AGENTS.md).

An npm install uses `~/ReviewRoom`. A source checkout uses `data` in the repo. To keep an existing library, pass the same `--data <folder>` or set `REVIEWROOM_DATA` for the web server, CLI and MCP. Back up the complete folder before upgrading. The first start leaves automatic deletion off.

## What’s new

The library shows a compact release notice after an update. Expand it to see the changes. Dismiss it once per browser and library. Reopen the notes under **Settings → Help**. Reviewing media stays uninterrupted.

Use **New subproject** for a separate set of reviews, or **New folder** for a group of assets. Use **Move to…** on a card to reorganize without changing links. The split button compares adjacent revisions and each side can step independently. Drop a file on the canvas for a temporary reference. Drag the comments grip to move the window, resize from its left edge, or pin it to the right.

See the [MCP quick reference](docs/mcp.md) for agent operations.

## Automatic updates

Starting with 3.0.8, the production server checks [GitHub Releases](https://github.com/push-on/review-room/releases)
after startup and every four hours. It verifies a signed stable build, tests it with an empty library,
then switches when the board is idle or at the next launch. There is no install prompt.
Open reviews stay on their current build. The owner can see update status in **Settings → Help**.

For an older npm installation, repeat the install command above once and start the server with the same
library. Source users can fast-forward main and run `npm ci` and `npm run build` when the board is closed.
Development and Lab stay separate. See [how updates work](docs/updates.md) for offline use and recovery.

## Add finished work

Use the CLI or MCP on the host. This example adds three pieces to one project and then revises the first one. Substitute the asset ID printed by the first command.

```sh
reviewroom add film.mp4 --project "Launch" --title "Film" --link
reviewroom add artwork.webp mix.wav --project "Launch" --link
reviewroom add film-v2.mp4 --project "Launch" --asset film --link --summary "Trimmed the intro"
```

- **Video** accepts MP4, MOV, M4V and WebM. Playback depends on the browser and codec. Playback, comparisons and hover previews read the original file. Stable local exports link in place by default.
- **Images** accept PNG, JPEG and WebP. Click the zoom percentage or press **1** for actual pixels. Zoom around the pointer or pan in sync. Compare revisions side by side, wipe between them or switch A/B. Difference view requires matching dimensions.
- **Audio** accepts WAV, MP3 and M4A with compatible audio streams. Click the clock beside Play to jump to a time. For A/B, use the headphone buttons to switch mixes. Tracks with different timings show individual clocks. Stereo tracks can be checked one channel at a time.

For an aligned image reference, use two PNGs with matching dimensions. The reference stays distinct from revision history.

```sh
reviewroom add-pair render.png reference.png --project "Launch" --title "Front" --areas areas.json
reviewroom add-pair revised.png reference.png --project "Launch" --asset front
```

`--left` and `--right` customise panel names. The optional `areas.json` lists crops in original pixels from the top left. The first crop opens initially. **Full frame** restores the whole image.

```json
[{"label":"Label detail","x":320,"y":420,"width":960,"height":600}]
```

## Find favourite images

Star a card in a project and ask your agent to find your favourite images. The
`list_favorites` MCP tool accepts `{"kind":"image"}` and returns the latest version of each
starred still or image pair across projects. Starring a project selects only that project.
Stars are independent of approval and cleanup protection.

On the first visit after upgrading, use the same browser profile and address where you starred
the images. Review Room imports existing owner stars automatically. Guests keep private browser
stars. Reconnect an older MCP session to discover the new tools, or use the CLI immediately.

```
reviewroom favorites --kind image --json
reviewroom favorites --kind image --project "Studio" --query "cover" --paths
```

## Review

**Transcript** · Open an audio or video version and choose the document icon on the player or in the review panel. On compact players, use **Playback options → Transcript**. All services need FFmpeg.

- **Scribe · Offline** uses [push-on/Scribe 2](https://github.com/push-on/scribe) on Windows. Parakeet detects the language. Canary accepts English, German, Spanish or French. If no local model is available, **Install Scribe…** offers an optional Windows x64 setup. Confirm once to download about 165 MB, verify the files and transcribe this version on the PC. Opening the panel never installs software.
- **Scribe · Deepgram** and **Scribe · Gemini** use the app's **Manage keys** window. Try **bn** with Deepgram for Bangla mixed with English. Each cloud job sends the extracted audio to the named provider and may use paid credits.
- **ElevenLabs API** keeps the existing [ElevenLabs Scribe](https://elevenlabs.io/docs/api-reference/speech-to-text/convert) integration, speaker labels and optional language code. Use a tab-only key or set `ELEVENLABS_API_KEY` on the server.

See [Scribe setup](docs/scribe.md) for storage, detection, privacy and troubleshooting.

You can close the panel and return while Scribe works. Cancel stops local processing, though a submitted request may still cost credits. Search the saved text, click a line to seek, or use **Now** to find the current passage. Download TXT, SRT or WebVTT, copy the text or show it as captions on video. Each transcript stays with its version, including in Trash. Guests cannot open transcripts.

The video player shows one progress bar with comment markers above the playback controls. Open **Changes** to search the edit history and jump to a specific revision or time.

Hover the timeline for a thumbnail. Recent frames stay briefly in memory for quick repeat previews. Drag up while scrubbing for eight times finer control, or click the time display to enter a precise position. **CC** reads a local WebVTT or SRT file for the current player. Captions stay in the browser.

**Speed** sits beside the clock on video and audio. Use **−** or **+** to step from 0.25× to 4×. Click the rate to return to 1×. On compact players tap the rate to speed up, cycling back to 1× after 4×. Right-click the controls to choose a specific rate.

Each project has a folder icon and a cover showing up to four recent assets. Click the cover to expand its tiles into the project. Click an asset to open its review. Going back restores search, filters, scroll position and keyboard focus. Turn off **Settings → Review → Open from card** for an immediate switch. System reduced motion also skips both transitions.

Press **?** or open **Settings → Help** to search the [video guide](docs/help-videos.md). Each of the 56 lessons takes six seconds. Shared reviewers see the lessons available to them. Choose a chapter or drag the progress bar. Your playhead and draft stay in place.

**Tools** · Hover or click the whole button for a group. Pen includes Highlighter, Arrow and Line. Hold **Ctrl** and draw with Pen for a straight stroke. Use a long press on touch or **Down Arrow** with a tool focused. Drag the toolbar grip to the left or top to dock, or release it over the canvas to float.

**Framing** · Click **Safe zones** for Social - Vertical posts. Hover to choose Social ads or another preset. Click **Rulers** to reveal the bars outside the picture. Drag a guide from the top or left. **Q** toggles smart snapping. Hold **Alt** during a drag for free placement. See [review tools](docs/review-tools.md).

**Navigation** · Scroll over a detail to zoom. Middle-drag to pan. A quick release glides, and a click stops the movement. Adjust the glide, brush shortcut and paused controls in **Settings → Review**.

**Styles** · Tap once for a dot. Brush width, opacity, smoothing and pressure live in the sliders menu. Recent custom colours are inside the colour picker. With a drawing tool active, right-click the picture to choose a brush tip, line pattern or text style. Right-click an existing draft mark to change just the selection. Use Undo to reverse a change.

**Files** · Right-click a project file, filmstrip thumbnail, picture or waveform to find the reviewed version in File Explorer or Finder. Linked files open at the original location. Managed files open at the review copy. Only the local owner can reveal a file or copy its path. Browser-only references have no stored path.

**Text** · Press **T** and click the picture to type. Use **Enter** to finish, **Shift + Enter** for a new line or **Esc** to cancel. In Select, click a draft label and use its handles to move, resize or turn it. Double-click or press **Enter** to edit it.

**Notes** · Press **C** to write a note. On the host, drop a local file into a note or reply to link its path. If the browser cannot identify it, paste **Copy as path** into the draft. Local agents can read these paths. Shared guests cannot. Moving a linked file can break the link.

**Notifications** appear as a small icon in the top bar. On smaller screens the icon briefly takes the place of the file type. A check confirms success. Hover, focus or tap the check or alert for details. A curved arrow runs **Undo** with one click. Hidden controls stay hidden during playback.

**Discard draft** clears the unsent note immediately. Click the **Undo** arrow or press **Ctrl + Z** (**⌘ + Z** on Mac) outside a text field to restore its text, marks, pins, file links and time range. Keyboard Undo stays available after the arrow disappears. Posting, reloading or switching the review target clears that history.

Click **↔ v2** beside the version picker to show the indicated version. Click again to go back. The button starts with the two newest available versions when you open the latest. Pick another version to change the pair. Video and audio keep their playback position and pause state, up to the end of a shorter cut. Notes and drafts stay with their own versions.

Use the check to **Approve** or the X to **Reject**. Asset cards target the latest version. The review header targets the selected version. Click the active decision again to restore the previous status. Use the status icons in Details for other states and the project toolbar to show all, approved or rejected assets. Storage and Trash are available in Settings.

**Reference** in the top bar opens a separate image or video comparison. Search another asset in this project by name or version, or choose **Open image or video** for a local file. Project references appear in recent selections and in copied view links. Temporary references stay in this review until you leave or reload. The owner can also choose **Pin original** to register a stable export across versions.

To share a reference across all cuts, use the pin beside a project image or video. **Attached references** lists the exact versions. New attachments appear in open reviews after the current edit. Closing the comparison hides it for you. Detaching it removes it from the review and keeps the source. Only the owner can attach or detach sources.

The CLI and the `add_reference`, `list_references` and `remove_reference` MCP tools have the same behaviour. These examples pin a project image, estimate the space for a linked file and list the saved references.

```sh
reviewroom add-reference --project launch --asset film --from look --source-version 2
reviewroom add-reference guide.mp4 --project launch --asset film --link --dry-run
reviewroom list-references --project launch --asset film
```

Remove `--dry-run` to register the file as a project asset. Anyone with access to this project can then see it. Use `reviewroom remove-reference ID --project launch --asset film` to detach it. The ID comes from the list command.

Use side-by-side, wipe, **S** to flip A/B, or Difference for equal-size stills. **Shift + S** changes the reviewed version while keeping the reference. Two videos play together with sound from the review. Adjust the reference offset under **Synced**. A video beside a still has its own playback controls. The reference is read-only and the review keeps its notes.

Each version has a file type icon. Search the version picker, comparison picker or **Changes** by version number, status, date, filename or change text. Filter to open comments or jump straight to the latest version. Each note and its replies stay with the reviewed version.

| Keys | Action |
| --- | --- |
| Space, J / K / L | Toggle playback, play backwards, pause, play forwards |
| `<` / `>`, Shift + R | Slow down, speed up, reset to 1× |
| Left / Right, Shift + arrow | Step one frame or ten frames on video. Arrows move between stills |
| I then O, or Shift + drag on the timeline | Set a review range |
| Shift + T, F, Backslash | Theater mode, fullscreen, focus mode |
| Shift + M, M | Mute playback, show or hide marks |
| Q, Alt while dragging | Toggle smart snapping, temporarily bypass snapping |
| Shift + G, Shift + D | Cycle grids, toggle grayscale |
| Alt + click or Alt + drag in Select | Sample colour or measure distance and angle |
| Shift + drag with a brush, Alt + [ or ] | Resize the brush or step its size |
| C, P, B, A, V | Write a note, pin, pen, arrow, select |
| Ctrl/⌘ + plus or minus | Zoom the media or audio waveform. Ctrl/⌘ + 0 resets browser zoom. |
| H, Z, − / + | Pan, zoom tool, zoom out / in |
| Ctrl or Cmd + Z, Shift + Ctrl or Cmd + Z | Undo, redo |
| 0 / 1, comma / period | Fit, native resolution, previous or next saved image detail |
| [ / ], Shift + [ / ] | Step between versions, step between open notes. In a review queue both navigate notes |
| S | Quick switch versions in single view, switch A/B in comparisons and image pairs |
| Shift + S | Quick switch versions of an image pair |

Review Room starts in **dark mode with neutral gray controls**. In **Settings → Appearance** choose the theme, accent and panel behaviour. The video progress bar follows the accent or can stay silver. Pin, hide or auto-hide the header, tools, notes and controls. Tools start pinned. Show Undo and Redo from the three-dot tools menu. Use the arrows around the version number to step through available revisions. Click the number to search. On mouse-based desktops the interface uses display pixels to compensate for browser zoom and reset. This also neutralizes OS display scaling. Touch layouts keep native scaling. Manual media zoom keeps its pixel scale across browser zoom changes. Fit follows the window. Appearance, playback, image and drawing preferences stay in this browser.

**Filmstrip** opens when you click its icon near the bottom of the left toolbar. Thumbnails appear beside the tools on desktop and above the compact toolbar on phones. Click the icon again or use the close button to dismiss it. **Esc** closes an unpinned filmstrip. In **View and settings → Panels**, choose **On click**, **Pinned** or **Hidden**. Moving the pointer does not open or close the filmstrip.

**File navigation** in the top bar shows your position in the project. The arrows beside the counter move between images, pairs, videos and audio in filmstrip order, wrapping at either end. Use the version picker to switch revisions of the same file.

**Select (V)** starts active on images and videos. Click the active drawing tool again to return to Select. The picture stays in place when you left-click or drag in Select.

| Mouse input in Select | Result |
| --- | --- |
| Left-click | Select a draft mark or an existing note. Click empty space to clear the draft selection. |
| Left-drag a selected mark | Move the selection. Hold Alt during the drag to bypass snapping. Esc cancels. To adjust a posted drawing, edit its note first. |
| Shift + left-click | Add or remove a draft mark from the selection. |
| Hold the middle button and drag | Pan the picture. The arrow becomes a hand until you release. |
| Scroll the wheel | Zoom around the pointer. The magnifier shows the direction and returns to the arrow when you stop. |
| Right-click | Show actions for the file, current tool, draft mark or timeline position. A separate reference has file and view actions. |

Use **Play** or **Space** to play and pause. Use **F** for fullscreen and **0** to fit. Arrow keys nudge selected draft marks by one pixel, or ten with **Shift**. **H**, **Z** and two-finger gestures are available without a middle button. Audio starts with the time marker. For waveform zoom, open **Playback options → Range and zoom**.

**Library controls** are in the top bar. Hover or focus a filter to see its name and count. Open Settings with the gear in the top-right corner. Owners can access Storage and Trash there on any screen.

## Remove projects and reviews

Drag a box around visible projects or assets in grid or list view. On touch screens, tap the checkboxes.
Only the local owner sees these controls. Protected items stay in place.

| Shortcut | Action |
| --- | --- |
| Ctrl+A or ⌘A | Select all visible, unprotected cards. Search and filters limit the selection. |
| Ctrl-click or ⌘-click | Toggle a card. Once a selection exists, a plain click also toggles. |
| Shift-click | Select a range in the current sort order. |
| Esc | Cancel a drag or clear the selection. |
| Delete | Move to Trash. Choose **Undo** right away or restore later from **Settings → Trash**. |
| Shift+Delete | Review the selection and confirm **Delete permanently**. |

The bin and shredder buttons above the grid perform the same actions. An asset includes all its versions, notes and replies. Removing a parent project leaves its subprojects in the library. Linked originals stay on disk.
Deleting permanently cannot be undone and leaves earlier Trash entries alone.

## Link original media

Use one stable filename per cut, such as `Reef_v01.mp4` and `Reef_v02.mp4`. In the asset menu choose **Add version** to keep notes and history together. If you move a file, choose **Details → Relink original**. Review Room checks the contents. An edited export belongs in a new version. If you overwrite the only copy outside Review Room, the old picture cannot be recovered from its notes.

The host file picker works on Windows and macOS. Linux desktops need Zenity. Use the CLI with `--link` on a headless host. The browser receives a temporary handle to your selection. It cannot send an arbitrary path. Raw HTTP uploads require an explicit snapshot request.

## Control SSD usage

**Settings → Storage** shows where the library lives, what occupies the drive and how much space is free. These policies apply to all imports into that library. Only the owner can change them.

1. **Open original** links local media in place by default. Pick files with the folder icon or drop them on the project. An ambiguous drop offers the file picker. Shift-click the icon to choose **Save a snapshot** when an export will be overwritten or you need to work with a drive disconnected. The app shows the copy size before saving. File choices override project and library settings.
2. **Set limits.** Choose a library cap, cache budget, drive free-space reserve and warning percentage. Zero disables a size limit. Trash and temporary imports count toward usage. Review Room can evict generated cache first, then decline a new copy if it still cannot fit. You can continue writing notes.
3. **Recover existing space.** Close reviews of the project. In **Project storage → Find originals** choose an export folder. Review Room compares file contents and skips ambiguous matches. Choose **Link matches** to try the originals while keeping the snapshots. Check playback, then return to project storage to **Restore snapshots** or free the verified copies. This last step is permanent and requires confirmation. The original files, review links and feedback stay intact.
4. **Automatic cleanup applies to whole projects.** Use the shield to protect work. In **Settings → Cleanup**, preview your rule before enabling it. The suggested 30 days count from the last review activity. Cleanup skips projects with attached references, approvals, protected items, open notes or active work. Automatic cleanup is off by default. Old single-item Trash entries remain available for restore.
5. **Reclaim space.** Moving to Trash alone frees no space. Automatic permanent deletion is a separate opt-in for future Trash entries. With a 30-day inactivity rule and seven days in Trash, the earliest automatic reclamation is day 37. Existing Trash stays excluded when you enable the rule.

```sh
reviewroom storage --json
reviewroom add film.mp4 --project "Launch" --link --dry-run
reviewroom relink moved-film.mp4 --project launch --asset film --version 1
```

A dry run estimates source bytes before any image reuse or preview generation. If a linked file moves, relink the identical contents. A changed export belongs in a new version. To move the managed library, stop writers and use `reviewroom relocate --to <new-folder>` with a new destination outside the existing library. The command copies and verifies the files. Point all clients at the new folder with `--data`. The old folder remains untouched.

## Share a review

**Phone on the same Wi-Fi** · In a source checkout, run **Start Phone Review.cmd** on Windows or `npm run phone` after installing dependencies and building. The guest listener uses one private network address alongside the usual desktop server. If prompted, select an address with `npm run phone -- <IP>`. Use a trusted network. This is local HTTP and anyone with the private link on the network can browse and comment on the whole library.

Scan the terminal QR code or copy the full link including `?key=…` into Safari or Chrome. Each browser needs the full link once. A scanner or chat app may have a separate sign-in. The browser remembers access for 30 days. Keep the PC awake. Press Ctrl+C in the phone window to stop sharing without closing the desktop server.

`reviewroom serve --share` prints a guest link for your network. Anyone with the link can browse and comment on this library. Keep it private. Use `reviewroom key --new` to rotate the key. Normal startup listens only on this machine.

## Develop

Use a current Node 22 or 24 release with npm. Run these commands in a source checkout.

```sh
git clone https://github.com/push-on/review-room
cd review-room
npm ci
npm run dev
```

When someone is reviewing, work in a separate Git worktree with its own dependencies and data. On Windows, `Start Development.cmd` in that worktree serves `http://127.0.0.1:8766` with `[DEV]` in the tab title. `Start Development.cmd mcp` starts its stdio tools against the same test data. Keep the live server on 8765 and its library running independently. Check `/api/storage` for the expected root before any test writes.

For the production app, run `npm run build` and `npm start`. Use `npm run check`, `npm run build` and `npm test` to verify changes. `npm run benchmark` measures local HTTP performance using disposable fixtures. `npm run release -- --dry-run` tests a clean install and a signed update. Maintainers can [publish the tested build](docs/updates.md#publishing) from a clean checkout matching GitHub main.

Read the [implementation notes](docs/implementation.md), [requirements](docs/review-room-requirements.md) and [product plan](docs/review-room-product-plan.md) for design decisions, limits and test coverage.
