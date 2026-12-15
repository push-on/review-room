# Review Room product plan

> This is the original proposal. See the [version 3 implementation notes](implementation.md) for current behaviour and release decisions.

14 December 2026 · Proposed roadmap · Companion to the [requirements](review-room-requirements.md)

**One place to review a cut, its artwork and its soundtrack.** Open a project, jump through unanswered notes across all three media types, mark a detail and check the revision without leaving the workspace. The first release should also stop unnecessary SSD growth.

## 1. What gets in the way today

I reviewed the local build at 1280 × 720, including the unpublished image-pair feature. The same project library and comment system already serve images and video. Keep them and bring the viewers together around a common layout.

| Step | What I observed | Design response |
| --- | --- | --- |
| 1 · Library | Clear thumbnails and open counts. No disk usage, storage warning or project-wide review queue. | Add an owner storage meter, sort by size, and make open counts actionable. |
| 2 · Inspect images | Side by side, wipe, named details and the filmstrip work well. Only Pin is prominent before opening Comments. | Keep those inspection features. Make all markup tools reachable directly. |
| 3 · Start a mark | Choosing Pin opened a 400 px panel. Fit zoom fell from 20.5% to 14.1% and labels collapsed to icons. | Selecting a tool must preserve magnification and the point under inspection. Open the note editor on demand. |
| 4 · Review video | Frame controls are useful. The status row wraps and the version and status controls differ from images. | Use one header, one status menu and a collapsible comments panel across viewers. |
| 5 · Check a revision | Jumping to a v2 note moved the comment target to v2 while sound remained on v3. The 3 s revision shares a 20 s comparison clock. | Keep the independent controls, label both targets and show where each cut ends. |

**Accessibility checks.** Icon-only modes, small colour swatches and the pointer-based timeline need explicit focus states, names and keyboard equivalents. Add a keyboard-operable time slider, readable active-tool text, a selected checkmark on swatches, and a list alternative for canvas pins. Test keyboard-only review, screen readers, touch, 200% browser zoom and reduced motion before release. This walkthrough covered desktop layout and navigation. It did not test those modes, post feedback or measure playback quality.

## 2. One workspace across media

**Library → Project → Review.** Keep existing project and version links. The library offers Recent, Needs review, Open notes and Storage. Within a project, a single list or grid mixes video, images, pairs and audio. Filter by type, review status or open notes. A list view shows size, version, last activity and whether the media is linked or copied.

| Area | Always available | Changes with the medium |
| --- | --- | --- |
| Header | Project, previous and next file arrows, file counter, asset switcher, version, review status, Compare, copy link, Settings | Use the same file controls across media. Duration or pixel dimensions live in Details. Show the selected side when comparing. |
| Left | A 48 px tool strip with visible selection, keyboard hints and a filmstrip button | Start on Select for video and images and the time marker for audio. Keep Hand and Zoom accessible through shortcuts and the picture context menu. |
| Centre | The largest possible view of the work | Video frame, image canvas, A/B pair or waveform. |
| Right | Resizable and collapsible Notes, Changes and Details tabs | Jump to a frame, image region or audio passage. Remember panel width locally. |
| Bottom | Focus mode | Video transport and timeline, audio waveform ruler, zoom and loop, or image zoom and saved details. |

**Focus mode** temporarily hides unpinned controls. Keep pinned panels and a small exit control visible. Leave with Escape after any active gesture or dialog is dismissed. Restore the exact layout, selection, draft and playback position on exit.

**Review queue.** Click a project's open count to start with its first unanswered note. Next open note takes you across assets, restores the relevant version, time or crop and highlights the exact mark. Show progress and a way back. Drafts remain local and keyed to asset, version and side. Never silently post a draft to a different target.

**Example review.** Pin a shoe seam in a still, advance to the same project's video and circle a title at 00:08, then loop 00:12–00:15 in the voice track. The reviewer sees three notes in one queue. Each opens its own source and can be verified independently.

### Panel visibility and pinning

**Example.** Pin the drawing tools on the left, leave Notes on Auto-hide and start the cut. The playback controls fade out after two seconds. Pause on a frame and draw an arrow. The tools stay put. Open Notes to type, then dismiss it and continue at the same frame and magnification.

Give the header, tool strip, Notes panel, timeline controls and filmstrip independent visibility settings. Each area has a small pin toggle and a menu. **View → Panels** lists every area and offers Reset layout, so a hidden panel is always recoverable.

| State | Behaviour | Reopen or change |
| --- | --- | --- |
| Pinned | Remains visible during playback, focus mode and pointer exit. Reserve its space once when docked. | Unpin the filmstrip for On click. Other panels return to Auto-hide. |
| On click | Open the project filmstrip beside the left toolbar or above the compact toolbar on phones. Moving the pointer leaves it unchanged. | Toggle its toolbar button, use the close button or press Escape. |
| Auto-hide | Reveals temporarily over the workspace. Dismiss after two seconds of idle playback for the header and transport, or after leaving a temporary panel for 400 ms. | Move to its edge handle, focus the handle by keyboard or tap it. Pause reveals playback controls immediately. |
| Hidden | Stays closed until deliberately reopened. No hover activation. | Use View → Panels, or the persistent View button in focus mode. |

**Defaults.** Pin the tool strip on desktop. Auto-hide the header and transport during playback. Keep the transport visible when paused. Open Notes on demand. Set the filmstrip to On click. Treat the audio waveform as content and keep it visible.

- Suspend dismissal while the pointer is over controls, focus is inside, a menu is open, or someone is drawing, dragging, scrubbing or typing. Preserve unsent feedback if a reviewer closes Notes. Reveal a compact draft indicator.
- A temporary panel must never refit the media. Keep the current zoom, playhead and point of interest stable. If an overlay would cover the selected detail, open it on the opposite side or shift just enough to keep the detail visible.
- Give pinned panels, favourite tools and pinned projects separate controls. A star adds a tool to the compact toolbar or a project to Favourites. A location marker places a review note. A shield protects an asset from cleanup. Favouriting never changes retention.
- Save these choices, panel widths and tool order locally per reviewer and device layout. Allow a user to turn off automatic hiding. A layout reset leaves media, notes, drafts and storage policy untouched.

### Visual design and motion

**Apple-inspired direction.** Keep attention on the work with neutral surfaces, crisp type, precise alignment and a restrained accent. Preserve Review Room's identity. Use the existing Inter family, tabular timecode digits, a 4 px spacing grid, 8–12 px corner radii and subtle dividers. Offer System, Light and Dark. Keep the viewing background independently selectable for colour checks.

**Icons and branding.** Standardise on the existing Lucide set with a consistent stroke weight, 18–20 px glyphs and visually aligned spacing. Use familiar symbols for play, pause, frame step, compare, undo, redo and fullscreen. Pair unfamiliar controls with text, and provide tooltips, shortcut hints and accessible names. Distinguish active, hover, pressed, disabled and keyboard focus states by more than colour.

Refine the existing indigo play symbol and yellow dot into an original Review Room app icon, compact mark and wordmark. Check legibility at 16, 24 and 32 px, on both themes and at launcher size. Use the full wordmark in the library and the compact mark in the viewer. Keep branding outside the reviewed media and exported annotations.

| Interaction | Proposed timing | Feedback |
| --- | --- | --- |
| Hover, press, focus | 80–120 ms | Tint the surface gently. Show keyboard focus immediately. |
| Tool choice, pin, favourite | 120–160 ms | Move the selection highlight or change icon fill. Update the label and pressed state immediately. |
| Panel reveal, menu, sheet | 160–220 ms | Fade with a short 4–8 px slide. Reverse smoothly if interrupted. |
| Post, resolve, undo | 140–180 ms | Confirm with a check and a short fade. Keep the next note under the pointer stable. |
| Drawing, zoom, scrub, frame step, A/B switch | Immediate | Track input directly. Keep compared frames free of fades or motion that could mask a change. |

Use shared timing and easing settings. Animate opacity and transforms where possible. Avoid continuous effects over playing media and heavy live blur on the canvas. Cancel obsolete animations on rapid input. Respect the system reduced-motion preference and provide an in-app motion switch. In reduced motion, replace slides and scaling with immediate state changes.

### Responsive layout checks

| Available width | Layout and controls |
| --- | --- |
| Wide, 1200 px and above | Left toolbar, resizable Notes and optional filmstrip. Collapse secondary labels before shrinking the canvas. |
| Medium, 768–1199 px | Compact tools, one temporary side panel and an overflow menu for secondary actions. Keep Compare, Notes and playback in reach. |
| Narrow, below 768 px | Bottom tools and a notes sheet above the on-screen keyboard. Keep a pinned panel accessible as a compact dock. Offer stacked or swipeable A/B views with labelled buttons. |

Treat widths as starting points. Adapt to short landscape windows and actual space after docking. Restore the desktop layout when space returns. Allow at least 44 × 44 CSS px touch targets, support safe areas and provide a tap or keyboard route for every hover action.

**Release check.** Test 390 × 844, 844 × 390, 1024 × 768, 1280 × 720 and 1920 × 1080, plus browser zoom at 200%. Pin a tool, reveal Notes, type a draft, rotate or resize, return to the original width and reload. Verify saved layout, draft recovery, stable media coordinates, visible focus and no clipped controls. Repeat with reduced motion and keyboard-only navigation.

## 3. A Photoshop-style annotation toolbar

Keep the left strip outside the picture, usable with Notes closed. Place one compact options row above the canvas. Only show properties that apply to the selected tool. Keep colour swatches separate from the image background selector.

| Group, top to bottom | First release | Follow-up |
| --- | --- | --- |
| Select and navigate | Select (V), middle-drag to pan, wheel to zoom, Fit and 100% | Multi-select, duplicate and distribute marks |
| Feedback | Pin (P), text callout (T), numbered pins with individual notes | Reusable stamps for recurring review requests |
| Drawing | Pen (B), translucent highlighter, arrow (A), line, rectangle (R), ellipse (O) | Pressure sensitivity, smoothing control and polygon outlines |
| Correction | Object eraser (E), undo, redo, hide marks temporarily | Partial stroke eraser and per-author visibility |
| Properties | Recent and custom colours, width, opacity, fill, arrowheads, text size | Saved tool presets, stylus preferences |

- **Mark immediately.** Pause video on the displayed frame at first contact. Draw as many objects as needed. A compact draft bar offers Add note, Post and Discard. Allow a drawing-only note. Keep unsent marks if posting fails.
- **Edit precisely.** Select a draft mark to move, resize, rotate, recolour or delete it. Shift constrains shapes and angles. Arrow keys nudge a selected mark. With no selection they retain existing playback or asset navigation. Preserve Space for play/pause on timed media. Disable shortcuts while typing.
- **Recover easily.** Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z undo and redo individual draft actions. Escape cancels the active gesture first. Confirm clearing a whole draft. Posted edits respect authorship and keep a revision record.
- **Make targeting obvious.** During comparison show Mark A, Mark B or Both where coordinates match. Default existing matched pairs to Both. Keep sound selection separate. Never apply a mark to a different version automatically.
- **Keep the agent's view faithful.** Store editable objects in media coordinates with stable IDs, target side, version and optional time span. Render the same paths, text and arrowheads in the browser and agent preview. The current server turns drawings into red bounding boxes, losing arrow direction. Provide the original frame, annotated view and structured notes on demand.
- **Acceptance test.** At 100% zoom, mark a precise edge, open Notes, pan, switch to wipe, undo and redo, post, then reopen from the link. The tip stays on the same source pixel. The agent preview shows the same arrow and label.

## 4. Media review and version history

| Medium | Essential workflow | Later improvements |
| --- | --- | --- |
| Video | Preserve frame stepping, speed, markers and side-by-side playback. Add range notes, loop selection, timeline zoom and optional waveform. | Wipe, quick A/B toggle and alignment across documented cuts. |
| Image | Support single PNG, JPEG and WebP assets. Retain pixel inspection, paired PNGs, shared pan, named regions and original downloads. Compare any two still revisions. | Blink and difference view for aligned images. Offer independent pan for different dimensions. |
| Audio | WAV, MP3 and M4A with codec validation. Show waveform, timestamps, range handles, loop and A/B at the same position. | Channel isolation and optional loudness comparison. |

Preserve one asset history per medium. An image reference and a previous revision serve different purposes. Label the comparison explicitly as **Against reference** or **Against version**. For audio, agents receive timestamps and range boundaries. Visual pins are unavailable there.

### Ideas worth adapting from v2.video

The [v2 website](https://v2.video/) describes a video versioning workflow. Its [public repository](https://github.com/agentnativeinc/v2) includes the MIT-licensed CLI and local comparison viewer. I inspected commit [84d51af](https://github.com/agentnativeinc/v2/tree/84d51af9047a6159c18c8f69d4e571481847bd8f). The hosted service was outside this code review.

| Source inspected | Review Room adaptation | Priority |
| --- | --- | --- |
| [Version feed](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/web/src/Feed.tsx) | Add a one-line change summary and linked note IDs per upload. Let reviewers jump from a note to the proposed fix. Keep private prompts out of guest views. | First |
| [Drawing export](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/web/src/Ink.tsx) | Preserve actual marks in previews sent to agents. Generate these on demand to avoid a second library of screenshots. | First |
| [Timeline](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/web/src/Timeline.tsx) | Keep one progress bar with comment markers for a single video. Select timed edits in the Changes panel. | Implemented |
| [Comparison](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/web/src/Compare.tsx) and [time mapping](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/web/src/lib.ts) | When an editor supplies a cut list, map corresponding moments. Otherwise label the view Same time and allow a manual offset. Mark removed passages and shorter endings explicitly. | Next |
| [Media store](https://github.com/agentnativeinc/v2/blob/84d51af9047a6159c18c8f69d4e571481847bd8f/internal/store/store.go) | Reuse repeated reference images and generated previews by content hash. Check all live and restorable references before removing shared bytes. | Later |

Keep publishing, source control and editing outside this roadmap. A version may claim to address a note. Resolve it only after the fix is checked. Existing exports without change metadata remain fully reviewable.

## 5. Prevent SSD growth

**Offer a clear choice at import.** The owner sets a library default and can override it for a project or file. Show estimated added bytes and the destination drive before ingest. Keep existing copies intact on upgrade.

| Mode | Best for | What happens if the source changes |
| --- | --- | --- |
| Link in place | Large finished renders in stable folders on this machine. Available to trusted local CLI and MCP imports. | Keep the review record. Flag missing or changed files, pause review and offer Relink or Add as new version. Verify identity before reconnecting. |
| Managed copy | Exports that may be overwritten, removed or shared with guests. Default for browser uploads. | Review Room keeps an independent snapshot. Show how much space the copy and previews require. |

**Linking must be explicit.** A browser upload cannot reliably supply a durable local path. Register linked files on the host, serve by asset ID and keep source paths private. Check file identity on access, invalidate stale previews and never delete an external file. Do not silently fall back to copying. Offer a verified move of the managed library to another drive as a later option.

**Settings → Storage.** Show active media, generated cache, Trash, temporary files and free drive space separately. Sort by largest project, asset and version. Let the owner set a cap, warning threshold and cache budget. Store shared policy per library and viewing preferences per browser. Include CLI, MCP and browser activity in the same accounting.

1. **Prevent overfill.** Reserve space for concurrent jobs and staging. Evict regenerable cache first. If a copy still cannot fit, show the shortfall and offer Link, Storage or Cancel. Keep existing reviews and replies available.
2. **Make removal reversible.** Support bulk Trash, restore and explicit permanent removal. Save complete version records and comments before removal. Allocate unique IDs and never reuse version links. Treat legacy Trash separately until restorability is known.
3. **Automate only after restore works.** Preview a proposed 30-day inactivity rule for superseded versions. Offer whole inactive projects separately so single-version jobs can expire. Exclude protected, approved, open-note, active and importing work. Check again immediately before removal.
4. **Show the real deletion date.** With an optional seven-day Trash window, day 30 moves an eligible file and day 37 can reclaim space. Permanent purge requires separate opt-in. Run daily and catch up on startup. Report actual bytes freed and failures. No default purge of old Trash.

## 6. Make the common actions fast

Keep the SvelteKit app, existing media range support and visible-tile rendering. Start by measuring the actions a reviewer feels. The following budgets are proposed release tests.

| Action | Proposed target | First engineering change |
| --- | --- | --- |
| Open a project | Usable grid within 1 s on a warm local run | Fetch compact summaries and visible thumbnails. Load full notes for the active asset only. |
| Open review | First useful preview within 1 s warm, 2 s cold | Show poster or low-resolution image first. Prioritise visible tiles and cancel obsolete requests. |
| Draw and pan | 95% of pointer updates visible within 32 ms at 60 Hz | Reuse canvas buffers, isolate the live stroke and repaint at most once per animation frame. Keep drafts local. |
| Scrub and compare | Playhead responds within 50 ms. Paused matching frames align within one frame on a known test cut. | Coalesce seeks, separate drag preview from decoded position, correct drift and label unmatched portions. |
| Post a note during import | 95% of local confirmations under 250 ms | Queue FFmpeg, image tiling and waveform jobs outside the request path. Limit concurrency, report progress and support retry. |
| Receive a live update | Send the changed note or status for routine edits | Replace full-project events with revisioned updates. Fetch a snapshot on a missed revision or reconnect. |
| Review 20 assets in succession | Cache stays within budget and memory settles after closing assets | Bound decoded image memory by bytes, unload inactive players and reuse waveform peaks. Generate proxies only when needed. |

**How to test.** Record hardware, browser, display scale and codec. Measure cold and warm runs separately, with at least 30 samples for timing percentiles. Repeat with a 4K pair, a long H.264 cut, a densely annotated project, a long WAV and a concurrent import. Track dropped frames, peak memory, temporary disk usage and bytes transferred. Test LAN guests separately. Do not assume that fast metadata requests prove smooth drawing or playback.

## 7. Delivery sequence

| Milestone | Ship together | Release gate |
| --- | --- | --- |
| 1 · Control storage | Usage, settings, cap, linked local imports, managed copies, cleanup preview and performance baselines | Import a large linked cut without duplicating its media. Detect a replaced source. Reject over-limit copies without partial assets. |
| 2 · Recover safely | Complete Trash records, restore, bulk removal, stable version IDs, then opt-in retention | Restore a version and all marks after a later upload. Simulate days 30 and 37, an interrupted purge and a new note arriving mid-cleanup. |
| 3 · Unify review | Responsive layout, pinned and auto-hidden panels, shared icons and motion, left tools, editable drafts, faithful previews and still images | Complete the same mark, undo, post and reopen flow on video and stills. Existing review links still work. Pass the layout and reduced-motion checks. |
| 4 · Add audio | Waveforms, range notes, loop, A/B, shared queue and agent support | A mixed project can be reviewed end to end by keyboard. A selected passage reopens at the same boundaries. |
| 5 · Improve revisions | Change summaries, linked fixes, searchable edit history and cut-aware compare | Verify one shortened edit with a cut list and another without one. Never imply a match when none is known. |

Define icon, spacing, focus and motion rules with the first Settings screen. Start measuring performance in milestone 1 and enforce the relevant budgets in each release. Prototype the toolbar alongside the storage work. Keep automatic purge disabled until the recovery tests pass.

**Decisions to settle before enabling automation** — Should stable local exports default to Link? Does the 30-day goal mean removal from review or actual disk reclamation? Should text feedback survive permanent media removal? What maximum library size and minimum free drive space suit the workstation?
