# Review notes • Development audit
Baseline 8620f34, clean worktree. Main and Lab excluded. Check both pointer and keyboard access. Tests use isolated local fixtures.

| Capability before changes | Destination and check |
|---|---|
| Notes, change history with search, transcript for owner, details | Retain tabs, pin, close, resize, auto-hide and mobile sheet |
| All / Open / Resolved, author and version filters | Retain segments and filter menu, add text search and order |
| Previous / next open note, exit queue | Preserve queue, header and shortcuts |
| Author, age, version, side, time, end, text | Retain body button and exact time or range, stills omit time |
| Select, seek, annotation, pin centering, jump to proposed fix, edit history | Retain row actions, drawing and navigation model |
| Resolve / reopen, copy link, edit, owner-only delete | Retain check and actions menu, owner-only one-click trash and 12-second Undo |
| Reply, post, link / drop / remove local paths, history | Keep a single reply target, preserve unsent text, file links and parent |
| C, draft, timestamp lock, range, pins, drawings, undo, edit, Ctrl/Cmd+Enter, Escape | Same Draft in panel while visible, floating on canvas otherwise |
| Timeline marker, player controls, keyboard, versions, compare, project navigation | Preserve marker targets, shortcuts, view and player behavior |
| AI, MCP, permission boundaries, storage, original links, model and history | No protocol, file format or permission changes |

## Verification

- Passed the production build, Svelte diagnostics and 186 tests. Four added checks cover version numbering, overlapping annotation ranges, search scope and scrolling boundaries.
- In Chromium with synthetic fixtures, verified empty, single, 20 and 1,000 thread states. Exercised selection through note 1,000, time ranges, pins, drawing jumps, reply search, ordering, resolving, reopening, keyboard reply, minimising, rapid toggles, draft restoration, post, disk read, reload and v2 → v1 → v2.
- Compared resting and reply layouts at 1920×1080, 1366×768, 768×1024, 390×844 and 844×390. Simulated a 390×490 keyboard viewport and checked reduced motion. Physical phone keyboard and assistive technology still need device checks.
- The footer now hosts the existing editor and a single active reply. Escape minimises without changing its parent. The rail and C remain entry points. Playback keeps its intentional pause when locking a new time or seeking. Replying and resolving do not issue a pause.
- The long feed replaces Show more with a measured scrolling window. Keyboard focus retains its row. Search covers text, authors, replies and pin notes. A filter indicator shows custom ordering or a restricted scope. Open the filter menu to return to timecode order.
- Unchanged controls and permission paths were audited in source and covered by the existing suite where available. This does not claim manual coverage of every owner/guest combination or a live cloud transcription job. No changes to shared tokens, identity, player controls, brand or server APIs.
