# Review Room 3.0

This describes the app behaviour and the decisions made after the [requirements](review-room-requirements.md) and [product plan](review-room-product-plan.md). Start with the [user guide](../README.md) for setup and shortcuts.

## Reviewing a revision

Each piece has one asset ID, a media kind and numbered versions. A new cut, mix or still revision stays on the same asset. A paired PNG reference and an older version serve different purposes. Choose the comparison target before leaving a mark. Feedback stays attached to its original version.

Pass a short change summary, any comment IDs addressed and an optional list of edits. For example, the editor can enter this command after rendering a second cut.

```sh
reviewroom add new-cut.mp4 --project launch --asset film --summary "Trim the intro and retime the title" --addresses 9382327ca6 --changes changes.json
```

```json
[
  {"kind":"cut","from":8,"removed":4,"text":"Shortened the hold"},
  {"kind":"graphics","from":9,"to":11,"text":"Retimed the title"}
]
```

Times use seconds on the **new** timeline. A cut at 8 removes four seconds from the preceding version. Time 8 on the new cut corresponds to 12 on the old one. The removed interval has no matching frame. Comparison also supports same-time alignment and a manual offset. A missing revision in the chain disables automatic cut mapping. The tool does not infer retimes, insertions or rearrangements.

The **Changes** panel lists timed edits for captions, graphics, voice, music, cuts and other revisions. Select an entry to jump to its time. These edits never add rows to the player. MCP takes `summary`, `addresses` and `changes` directly. A proposed fix keeps its linked note open until somebody checks and resolves it.

## Player and controls

Owner-only [transcripts](scribe.md) use an exclusive reservation per version and a two-job limit. FFmpeg prepares anonymised mono audio in a private job directory. Offline Scribe, Scribe cloud services and the existing direct ElevenLabs API all produce the same timed lines. Scribe setup requires its own explicit approval. Jobs check the source before committing, keep a previous transcript on failure and release staging on completion. Transcripts stay out of project JSON, media routes and cache eviction.

- **Video.** An overlay holds playback, expandable volume, elapsed and total time, a solid progress bar with comment markers, captions, playback preferences, theater mode and fullscreen. The played section and dot share one colour. The remaining rail stays neutral when buffering or hovering. At compact widths secondary controls move into the settings menu. Hover creates a second muted, paused decoder only while needed. Drag upward on the track to enter precision seeking without jumping. Reviewers can enable a waveform or compare two versions with separate seek bars.
- **Stills.** Pan, zoom and place marks in source coordinates. Compare reference and revision views, inspect saved regions, and use split, wipe or blink. Images of different sizes have independent cameras. Difference mode is limited to matched dimensions.
- **Audio.** Inspect waveform peaks, select a point or passage, switch version or listening channel and loop the selection. The waveform level display is a review aid. It does not certify programme loudness.
- **Feedback.** The toolbar supports colour and width presets, opacity, text stamps, smoothing, pressure, shapes, pins, two erasers, multi-selection and object transforms. Drafts are local. Posted comments and replies are shared. Use the project’s open count to work through notes across assets.
- **UI.** Shared shadcn-svelte controls cover menus, selects, sliders, tabs, toggles, dialogs, resizable panes, tooltips, form fields and progress. Lucide supplies icons. Vanilla Colorful adds two-dimensional colour picking and Media Captions renders local SRT and WebVTT. Canvas, native media and pointer handling supply the specialised review surfaces.
- **Preferences.** Dark mode, Cyan and a charcoal image backdrop are the defaults. Light and system themes and Ocean blue, Lagoon, Violet, Raspberry and Amber accents remain available. Video progress follows the accent or uses a separate red. Media, status, marker and change colours have separate roles. Workspaces store panel layout per screen-size range. The app and system reduced-motion settings disable nonessential animation. The image inspection backdrop is independent of the theme.
- **Speed.** Both video and audio have direct speed controls beside the clock. Plus and minus step through 0.25× to 4× and clicking the rate resets playback. On compact screens a single tap advances the rate and cycles back to 1× after 4×. The keyboard shortcuts are `<`, `>` and `Shift+R`. Right-click the bottom toolbar for an exact speed.
- **Selection and navigation.** Left-click in Select picks a mark on release without starting an edit. Left-drag has no effect. Middle-drag pans in screen coordinates and wheel zoom stays under the pointer. The temporary hand or directional magnifier replaces the icon in the same slot, leaving the tool, draft and layout intact. A wheel cue expires 180 ms after the last tick. Pointer cancellation, lost capture, blur and changing media clear temporary gestures.
- **Steady framing.** Header and playback rows fade in place across video, audio and comparisons. The layout sets their space independently of playback. Pause captures the media time between screen refreshes, and resume reads the running clock on the first frame. Deliberate seeks, loops and frame stepping take priority. Single-picture tool options float over the picture. Comparisons reuse the comparison row. Focus, theater and fullscreen can still expand the viewing area.
- **Direct editing.** The cursor shows a small icon for the selected tool. Right-click the picture for actions at that point or right-click the timeline for time-based actions. The text tool places a transparent editing field on the media and stores its normalised position, line breaks and font with the drawing. Click text with the text tool or choose **Edit text** from its context menu. Press Enter to finish or Escape to cancel.
- **Drawing groups.** The toolbar groups Pen and Highlighter, Arrow and Line, shapes, and erasers. Browser preferences remember each group’s last choice and the default styles. Contextual styling of a selected draft uses the undo stack. The shared canvas renderer and comment validator preserve compatible styles in the browser and exported frames.
- **Local files.** The local owner can reveal a version or copy its path. The server requires a same-origin JSON request, resolves the registered file and comparison side, and checks linked sources before invoking the platform helper. A browser-only reference has no registered file.
- **Help.** The library, review menu, Settings and `?` open the [local video guide](help-videos.md) in place. The owner’s `/whats-new` link uses the same player. Opening it from a review pauses playback without navigating. The guide has no access to project actions.
- **Updates.** The production launcher checks [signed releases](updates.md), tests candidates in a temporary library and lets active clients finish before switching.
- **Version history.** Video, audio, image and pair icons accompany individual version rows. The version and comparison pickers and the Changes panel use the same metadata search and open-comments filter. Nearby shortcuts use surviving version numbers, so removing one version leaves the others reachable.

Playback and timing depend on browser decoding. Stepping uses the reported frame rate. Variable-frame-rate sources may require checking the exact sample in the editor. All video decoders use the original media, including hover previews. Local caption files last for the current player session.

## Attached references

A reference points to another image, paired render or video in the same project. Each reviewed asset keeps an ordered `references` list with `id`, source `asset`, pinned `version` and `created`. Old projects work with an empty list. No migration is required. A second attachment of the same source version reuses its ID. A new `referenceEvent` lets open reviews recognize an explicit reselection. Unrelated edits leave the current comparison alone. The playback position, review version and annotation target stay on the reviewed asset.

- **Open a comparison.** Plain review links select the first available attachment. An exact link uses `ref` and `rv`, plus `attachment` for a saved attachment. A stale attachment link cannot reopen a detached comparison. `ref=off` remembers a closed panel for that link. Version comparison and paired-image feedback remain separate.
- **Register a file.** The local CLI and MCP can register a separate project asset in the same transaction as its attachment. Link and copy follow the project or library default. A stable link can be reused by resolved path. Managed imports check for matching content before reserving a new copy. A dedicated reference starts without a pending review status. A temporary browser reference uses an object URL. The host picker can also register a persistent reference.
- **Keep work safe.** Automatic cleanup skips an attached source version. Only a whole project can move to Trash. Detaching alone leaves all media, comments and versions intact. The browser permits only owners to change the attachment list and accepts only same-project IDs.

## Owner favourites

The owner's library stores project IDs and project/asset IDs in `favorites.json`. The first visit
from each owner browser merges its earlier local selections. Explicit removals take precedence
over old imports. Changes use the library lock and atomic replacement, leaving project revision,
review history and activity dates untouched. Browser tabs use the existing event stream and a
local revision notice. Guests and drawing tool preferences stay local.

`list_favorites` reads the index, then opens only relevant starred projects. Each active asset
appears once at its latest version. Trash hides stars until restore. The image filter includes
pairs. The CLI and MCP can opt in to path checks for just the returned page. HTTP never includes
source paths. The index is included in storage accounting and library relocation.

## Storage decisions

Only projects can be removed. Storage checks the batch, then rechecks project revisions under the writer lock. Undo restores the entries created by that request. Permanent removal only purges those entries. A failed purge leaves a retryable Trash entry. Asset and version entries created by older releases are restore-only. A previous version-only schedule cannot silently turn into a project rule.

The host picker and the Explorer drop resolver issue single-use, five-minute tickets. The server retains the paths and checks file identity before import. Only same-origin owner requests can use these endpoints. Link failures leave the source untouched. Each linked version has a private sidecar containing its paths and fingerprints. Playback verifies file identity without hashing the full source on each seek.

The owner can search a chosen folder for exact matches to a project's snapshots. The scan skips the library, symlinks, shared snapshots, protected items and non-unique matches. Versions and both sides of pairs must match by size and SHA-256. Active reviews or imports prevent a switch. Linking preserves the original project, media IDs, comments and backups. Recovery can revert even when the external drive is offline. A separate project-level confirmation verifies all copies again before removing redundant managed bytes. Only known snapshot locations inside the library qualify.

| Question | Version 3 behaviour |
| --- | --- |
| Where do preferences live? | Viewing preferences and unsent feedback use browser storage. Owner policy lives in the selected data folder and applies to CLI, MCP and HTTP imports. |
| How do I avoid copying a video? | Open original links in place by default. File choices override project and library defaults. Raw uploads require `?mode=copy`. |
| What happens when a link changes? | The review and comments remain. A moved file can be reconnected by matching content. Changed content needs a new revision. Review Room never removes external originals. |
| What counts toward usage? | Managed sources, previews, metadata, temporary jobs and Trash. Reused files count once. Selected bulk removals include shared bytes only if the last reference will disappear. A dry run estimates raw media before reuse and previews. |
| What happens at the limit? | The optional library quota starts disabled. The [drive cache](playback-cache.md) defaults to 10 decimal GB and keeps at least 2 GB free. The default warning threshold is 80%. Imports reserve space and can evict regenerable cache first. An over-budget import fails without adding a version. Notes and replies remain available. |
| Which work can expire? | Whole inactive projects only, after 30 days by default if enabled. Count from the latest review activity. Viewing protects active work without resetting the clock. |
| What is excluded? | Protected items, pending recovery copies, approved versions, attached references, open notes, active reviews and imports, and unknown dates. A project with an excluded item cannot expire as a whole. Favourites have no effect on retention. |
| When is space reclaimed? | Manual permanent deletion or a second opt-in for future Trash entries. A seven-day grace period after a 30-day rule means at least 37 days. The server checks at startup and daily. Missed runs catch up on startup. |
| What persists after removal? | Trash holds review metadata, drawings, replies and managed files for restore. A permanent purge removes this feedback too. Reserved IDs prevent old links pointing to an unrelated upload. Partial Trash entries from earlier releases stay available for recovery. |

Preview before enabling scheduled cleanup. The owner can preview and run once without scheduling. The server rechecks eligibility at execution. Recovery uses a saved manifest for interrupted moves and restores. An interrupted permanent deletion can be retried. The relocation command verifies the new copy before any manual switch and leaves the prior library intact.

## Performance and verification

The sidebar meter coalesces requests and caches the readout for 15 seconds. Storage changes invalidate it. Quotas, cleanup and confirmations use fresh data. Settings, Help and detailed Storage load on demand. A queue runs up to two worker threads for expensive web jobs. It coalesces matching preview requests. The browser requests visible tiles and retains a decoded image budget of 48 MiB per pane plus any extra tiles needed to draw the visible area. Waveforms are generated on demand. Older cached playback files remain eligible for manual cache cleanup and Trash. An active review loads the active notes and a compact project queue. Routine edits send revisioned patches. Missing revisions and reconnects fetch a fresh snapshot.

The server keeps up to three live event streams per client address so that navigation, saves and playback can still use the browser’s HTTP connections. Additional tabs reconnect about every two seconds. Library tabs use the last event ID to catch missed changes. Review tabs check their project revision. The server keeps an overflow review protected from automatic cleanup for 75 seconds after its last check, including the gaps between retries.

One local Windows run of `npm run benchmark` used Node 26.14.0, 20 assets and 100 starting notes. The active review response was 14,166 bytes versus 33,278 bytes for the full project. These are loopback HTTP measurements on one machine.

| Request | Samples | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| Project HTML | 20 | 8.9 ms | 11.1 ms |
| Review HTML | 20 | 8.5 ms | 11.5 ms |
| Active asset data | 20 | 3.8 ms | 4.4 ms |
| Initial video byte range | 20 | 1.4 ms | 3.0 ms |
| Post a note during two 4K image imports | 40 | 2.8 ms | 3.9 ms |

These results exclude browser paint, decoded frames, pointer latency and LAN conditions. Repeat the benchmark on the target machine before drawing conclusions about a particular workload.

To verify changes, use an isolated data folder with `npm run check`, `npm run build` and `npm test`. The suite exercises CLI, MCP, HTTP, annotations, fractional-frame seeking, alignment, recovery, storage accounting and cleanup races. FFmpeg and FFprobe must be installed for media coverage. The release dry run additionally builds and installs a temporary package and opens a fresh library with its own worker. It also checks the installed MCP version, tool list and library selection.

For a manual pass, check a landscape and portrait export, a native-size still, a paired 4K image and a stereo mix. Exercise drag and keyboard seeking, switching versions, range looping, a marked note, undo, reply, resolution, restored drafts and panel resizing. Use disposable media for removal and restore tests. Keep real test exports and private paths out of the repository.
