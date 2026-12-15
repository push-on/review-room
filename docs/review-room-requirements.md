# Review Room requirements

> This is the original proposal. See the [version 3 implementation notes](implementation.md) for current behaviour and release decisions.

Draft for discussion · 14 December 2026

## What needs to change

Review Room keeps a copy of every imported cut so reviewers can return to any version. Each revision takes more SSD space. Removing a cut currently moves its files to Trash on the same drive, where they continue to take up space. There is no automatic expiry or storage ceiling. A project with only one large render can also sit untouched for months.

The owner needs to see what is using space, decide what to keep, and know when space will actually be freed. Reviewers also need to review standalone audio and images alongside video in the same project.

| Requested capability | Expected outcome |
| --- | --- |
| Automatic cleanup | Set an age limit, such as 30 days, for old review files. |
| Manual deletion | Remove selected versions, assets or projects from the app and reclaim disk space when needed. |
| Maximum storage | Set a limit for the whole library and see how much room remains. |
| Settings | Change and save preferences from a menu in Review Room. |
| Audio review | Listen and leave feedback at the relevant moment or passage. |
| Image review | Inspect a single image or compare images and mark the exact area that needs work. |

The behavior and defaults below are proposals. No cleanup policy has been enabled. The open decisions at the end affect what may be permanently deleted.

## 1. Storage and cleanup

### Show where the space goes

Add **Settings → Storage** with the active data folder, drive free space, library usage, configured limit and remaining allowance. Count all app-managed files once, including original review copies, image pairs, generated previews, thumbnails, waveforms, temporary uploads, project records and Trash. Calculate usage from the files on disk. A single recorded version size can omit the reference image and its previews.

Let the owner sort projects, assets and versions by size or last activity, filter by media type and age, and select multiple items. Show version number, open notes, approval status, protection and the next cleanup date or reason for exclusion. Distinguish **space that could be freed** from **space already freed**.

### Decide what expires

| Control | Proposed behavior |
| --- | --- |
| Automatic cleanup | Off until the owner sees a preview and enables it. Suggest 30 days of inactivity and allow a custom period. |
| Old versions | Move superseded versions to Trash after the inactivity period. Count from the later of supersession or last review activity. |
| Inactive projects | Separate opt-in rule for entire projects, including latest and only versions. Count from the most recent activity anywhere in the project. |
| Review activity | An import, comment, reply, resolution, reopening or review status change resets the relevant clock. Opening or playing media does not. |
| Keep | Let the owner protect a project, asset or version. Protection applies to everything below it. |
| Exclusions | Skip protected items, approved versions, versions with open notes, active reviews and in-progress imports. Skip a whole-project cleanup if any item is excluded. Flag unknown dates for manual review. |
| Trash retention | Suggest seven days from removal, then permanently erase expired items if automatic purge is enabled. Display both dates before the owner opts in. |

**Example** — With 30 days of inactivity and a seven-day Trash period, an eligible cut leaves the library after 30 days and frees space after 37 days at the earliest. An owner who needs space today can permanently delete selected items from Trash.

Run cleanup daily while the server is running and catch up at startup. Provide **Preview cleanup** and **Run now**. Preview the exact items, exclusions, estimated bytes and deletion dates. Recheck eligibility before acting, including changes made since preview. Record when cleanup ran, what moved, what was purged, actual bytes freed and any failures. Never silently purge existing Trash on first upgrade.

### Delete and restore manually

- Offer **Move to Trash** from the version picker, asset and project menus, and bulk storage view. Confirm the scope, size, affected comments and any protected or approved content. Require explicit removal of protection first.
- Explain when deleting the last version also removes the asset. Keep surviving version numbers and links stable. Never let an old review link silently point to a different upload.
- Store enough information to restore media, previews, version numbers, status, comments, pins, drawings and replies. Restore without overwriting subsequent work. Explain conflicts and identify older Trash entries that lack enough information for a full restore.
- Allow **Restore**, **Delete permanently** and **Empty Trash**. Before irreversible removal, show exactly which files and feedback will be lost and how much space will be reclaimed. Refresh usage after the operation.
- Restrict cleanup to Review Room’s managed copies and generated files. Never touch source renders, original recordings, external files or unrelated folders. Failed operations must remain visible and retryable.

### Enforce a library limit

Let the owner set a maximum in GB or choose unlimited. Warn at a configurable threshold, suggested at 80%. Include Trash in the total. Lowering the limit below current usage must leave existing reviews accessible.

Check capacity for imports and generated files across the browser API, CLI and MCP, even when the web server is offline. Account for simultaneous imports and temporary space. If an import cannot fit, stop it cleanly, remove its partial files and report the shortfall. Offer cleanup or a limit change. Never silently erase a review to make room. Comments and replies should remain available while the library is over its configured limit.

## 2. Settings

Provide a gear menu accessible from the project list and review screen. Group controls under **Storage**, **Cleanup**, **Appearance & layout** and **Review preferences**.

- **Library settings** belong to the active data folder. Save them on the server so they survive restarts and apply consistently to the web app, CLI and MCP. Show the actual path in use, including any configured override. Keep existing sharing configuration intact.
- **Personal preferences** such as playback speed, volume and image fit can stay in each reviewer’s browser. One reviewer’s choices must not change another’s.
- **Owner controls** include storage details, limits, retention, deletion and restore. Guests can change their own viewing preferences only.
- Validate values, confirm a successful save and show errors without losing the previous settings. Resetting preferences must never delete media or trigger cleanup.

### Appearance and layout

- Offer Pinned, On click and Hidden for the project filmstrip. Open it from the review toolbar without a hover target over the media. Keep Hand and Zoom off the toolbar, including saved favourites and compact layouts.
- Let each reviewer pin, auto-hide or hide other panels. Provide a permanent way to show them again, turn off auto-hide and reset the layout. Preserve choices across sessions and adapt them to the available space.
- Keep favourite tools and projects within easy reach. Distinguish favourites, pinned panels, feedback markers and storage protection.
- Preserve the current zoom, frame, selection and draft during panel changes. Keep controls visible during active work. Automatically hide idle playback controls only when enabled.
- Use a consistent family of familiar icons, an original Review Room logo and a quiet Apple-inspired visual style across desktop, tablet and phone. Include light, dark and system themes.
- Give interactive controls subtle feedback. Respect reduced motion, keep precision actions immediate and support keyboard, mouse, pen and touch. See the [product plan](review-room-product-plan.md#panel-visibility-and-pinning) for interaction rules.

## 3. Audio review

Support standalone audio as a versioned asset. Proposed first formats are WAV, MP3 and M4A. Explain unsupported codecs at import.

- Show a waveform, duration, current time, play/pause, scrubbing, volume, speed and keyboard navigation.
- Attach comments to a timestamp or selected range. Selecting a comment seeks to the relevant audio and lets the reviewer replay that passage.
- Preserve replies, resolution and approval per version. Allow switching between revisions at the same timestamp and handle shorter revisions gracefully.
- Let agents import audio and retrieve timestamps, ranges and replies through the CLI and MCP. Audio feedback must be usable without a video frame.

## 4. Image review

The local checkout already includes work on comparing two equal-size PNGs. Build on that work and support single images as first-class assets. Proposed first formats for single images are PNG, JPEG and WebP.

- Allow one image to be reviewed without a second file. Support fit, 100% zoom, pan, pins, drawings and comments. Selecting a note returns to the marked detail.
- Preserve the existing paired-image workflow, including synchronized zoom and pan, wipe comparison, named details and original-resolution inspection.
- Compare two versions of one image. If dimensions differ, show both sizes and offer independent views without stretching either image.
- Keep annotations attached to the correct version and image coordinates at every zoom level. Make marked regions available to agents. Include both images and all generated previews in storage accounting.

## 5. Acceptance checks

| Scenario | Expected result |
| --- | --- |
| An existing library is upgraded | Nothing is deleted. The owner can inspect usage and preview the proposed policy. |
| A project has one old, unprotected render | Old-version cleanup leaves it alone. Inactive-project cleanup can include it only when separately enabled and eligible. |
| Someone adds a note after a cleanup preview | The run skips the newly active item and explains why. |
| A version is trashed and restored after another upload | Its original feedback and links work again. The newer upload is intact. |
| The owner empties Trash | Usage falls by the bytes actually removed. The source files remain unchanged. |
| A 2 GB import is attempted with 1 GB remaining | Every import path reports the shortfall without leaving a partial version. |
| The server restarts or a guest opens the app | Saved library rules still apply. Guests cannot change them or delete media. |
| A reviewer pins Tools and plays a cut | Idle playback controls can hide. Tools remain accessible and the layout survives a restart. |
| Notes opens during a 100% inspection | Magnification stays at 100% and the selected detail remains visible. |
| A reviewer uses touch, keyboard or reduced motion | All panels are recoverable without hover. Precision actions remain immediate and focus stays visible. |
| An audio range or image pin is selected | Reviewers and agents can identify the same passage or region on the same version. |

## Decisions before implementation

1. Should 30 days mean removal from the library or permanent deletion from the SSD?
2. Should inactive projects be eligible by default, or should cleanup initially cover only superseded versions?
3. Should permanent cleanup preserve a searchable text history of comments and approvals after media is gone?
4. What storage ceiling, if any, should a new installation start with?
5. Should owners also be able to move the library to another drive or link to source files without copying them? Linked reviews could stop working if a source moves or changes.

Suggested order of work is storage visibility and saved settings first, then manual deletion and reliable restore, then automated cleanup and limits. Audio and standalone image review can use the same storage and version rules.
