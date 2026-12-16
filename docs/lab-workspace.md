# Review Room Lab workspace plan

Use the Experimental launcher on 8767 with its own library. Keep the working board and Development available. Promote each trial separately after review.

## Feature queue

**Promoted to main · 16 December 2026.** Both requests and the matching tutorials are in 3.1.0. See the [review tools](review-tools.md) and [video guide](help-videos.md).

1. [x] **Smart snapping for rulers and annotations.** Start with guides dragged from either ruler. Then extend alignment to text, pins, shapes and straight strokes.
2. [x] **Remove the small toolbar triangles.** Clean up grouped tools, including Safe zones and Rulers. Keep the subtools accessible.

### 1 · Smart snapping

| Gesture | Behaviour |
| --- | --- |
| Drag a guide | Snap to nearby frame edges, centre lines, visible thirds, crop and safe-zone boundaries, other guides and visible annotation bounds. Ignore the guide being moved. |
| Move text | Align the visible edges or centre of the label, including rotated text. Drag a selected draft mark to move it or its group. Dragging empty space leaves the picture alone. |
| Place a pin or draw a shape | Align the pin, corners, line endpoints, arrows and straight Pen strokes. Leave freehand strokes, erasing, colour sampling and measurements precise. |
| Fine-tune a position | Toggle the magnet in Rulers or press Q. Hold Alt during a drag to bypass it. Keep Shift for 5% guide steps and existing drawing constraints. Keep keyboard nudges exact. |

Show a thin temporary alignment line and a cue in the ruler bar. Keep labels outside the footage. Use a consistent on-screen distance at every zoom and a slightly wider release distance to avoid jitter. A guide dragged back to the ruler must still be removable. Ignore hidden targets. Never save alignment cues to notes or exports.

Check both axes, close targets, zoom, pan, portrait and landscape, comparison panes, touch, Escape, undo and the off switch. Existing guides must reopen at their saved positions.

### 2 · Toolbar triangles

Remove the small lower-right triangles and their corner hover backgrounds from the grouped toolbar buttons. Give the main button the full click area so an invisible corner cannot steal a click. Keep the selected tool icon, hover and click flyouts, right-click, touch long press and keyboard access. Preserve the draggable guide handles on the ruler bars.

Check the left, top, floating and narrow layouts. Verify that all subtools remain reachable, that a click toggles Safe zones or Rulers only once and that no extra keyboard focus stop is left behind. The updated videos start at `/whats-new?lesson=smart-snap`.

## Order of work

1. **Text on the frame.** Drag a selected draft mark to move it or its group. Dragging empty space leaves the picture alone. Select a draft label to expose separate move, size and rotation grips. In Text mode drag a label directly. Double-click to edit in place. Keep nudging, snap rotation with Shift, support Escape and record one undo per drag. Posted notes still require an explicit edit before their marks can change.
2. **Brush stability.** Pin the contact point and size readout through a resize. Keep the icon, numeric columns and tool positions fixed as the value changes. Offer bracket keys and a choice of drag modifier. Keep tap dots and pressure working.
3. **Workspace.** Put the margin and composition guides on the drawing toolbar. Add a grab handle, top and left snap targets and free placement. Keep a keyboard and touch alternative. Remember the position locally and keep the handle reachable after layout changes. Hide idle playback controls without changing the frame rectangle. Respect pinning, keyboard focus and reduced motion.
4. **Help.** Provide a Help button in the main toolbar. Make short, silent, seekable walkthroughs searchable by task, from opening the library to comparing versions and exporting feedback. Reuse the licensed demonstration footage. Load only the chosen clip.
5. **File references in notes.** Drop up to 20 files into a draft or the notes area to link the originals. Drop onto an existing comment to draft a reply. Check the paths, remove unwanted links and post. On Windows the local server can match the selected Explorer files by name, size and modification time. A missing or ambiguous match leaves the choice with you. Use Copy as path and paste into the draft or the paperclip menu. The note records paths for the user and local MCP without importing, copying or uploading any content. Shared guests cannot see those links. Removing a link leaves the original alone.

6. **Safe zones and rulers.** Give each a one-click toggle and a compact icon strip. Hover to explore without changing the frame, or click to act and open options. Keep right-click, long press and Down Arrow access. Put Social - Vertical posts, Social ads, 5% and 10% guides, crop, custom edges and shade under Safe zones. Put units, grids, sampling, distance, angle and grayscale under Rulers. Remember presets locally. Start each asset clean and keep overlays out of notes, exports, Difference and audio.
7. **Notes and strokes.** Put Add note (C) in the same place for all media. Keep a player fallback when the drawing dock is hidden. Merge Pen, Highlighter, Arrow and Line into one group. Ctrl-drag from the first pen point to draw straight, preserving the current brush and one-step undo. A tap still makes a dot. Preserve the existing shortcuts, pressure and brush sizing.
8. **Motion.** Load GSAP after mount. Animate comments, replies, drafts, flyouts, tools, tab changes and auto-hide without changing the video rectangle or timeline. Reverse fades from their current opacity and cancel active motion when the user turns it off. Respect the system motion preference.
9. **Visual checks.** Update the short Help videos to show file links, the new toolbar, social presets, custom margins, rulers and straight strokes. Verify both portrait and landscape, side-by-side review, zoom and narrow screens.

### Custom guides

Click **Rulers** to show the scales outside the picture. Drag down from the top bar to place a horizontal guide. Drag right from the left bar for a vertical guide. Hold **Shift** to snap to 5% steps. The position stays in the bar. Click **px** or **%** at the corner to change units.

With **Select**, drag a guide to reposition it or return it to the ruler to remove it. The small handles in the bars also work while a drawing tool is active. **Esc** cancels a drag. With the keyboard, focus a ruler and press **Enter** to add a centred guide. Use the arrow keys to nudge it, **Shift** for ten steps, and **Delete** to remove it.

Click **Rulers** again to hide the bars and guides. This browser remembers positions for each asset across versions. **Rulers → Clear custom guides** removes them for that asset. Guides stay out of comments and exports.

### Social presets

**Social - Vertical posts** follows the supplied short-form template. The cyan edge starts at (68, 243) in a 1080 × 1920 frame, spans to x = 986 and curves inward at y = 859 to x = 889 by y = 956. The bottom is y = 1533. Project this contour onto a centred 9:16 crop, leaving the picture clear inside it. The original graphic and its branding stay outside the app.

The separate **Social ads** preset uses the approximate ad-safe insets published by Meta for [Instagram Reels](https://en-gb.facebook.com/business/ads-guide/update/video/instagram-reels/outcome-engagement/post) and [Instagram Stories](https://en-gb.facebook.com/business/ads-guide/update/video/instagram-story/outcome-engagement/whatsapp?locale=en_GB). Reserve 14% above, 35% below and 6% on either side of the vertical frame. Treat these as a planning aid. Platform controls and organic placements can vary. Selecting either preset previews a centred 9:16 frame and leaves the original untouched. Other crop choices are framing previews.

## Before promoting a trial

- Check pointer, keyboard, touch cancellation, zoom, comparison panes and narrow layouts. Verify edits survive undo, redo and reopening.
- Verify the guide, toolbar and player change no review pixels or exported drawings. Check every help file for duration, dimensions, seekability and packaging.
- Exercise file references with ambiguous names, spaces, non-ASCII paths and missing sources. Verify the local MCP reads the same references. Check that media storage and external sources remain unchanged.
- Run type checks, production build and tests against disposable data. Keep independent experiments on the Lab branch.
