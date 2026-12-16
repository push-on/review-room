# Review Room experiments

Everyday work happens in development. Use the lab when the goal is to try an idea, compare designs or
learn whether a workflow is worth keeping. A reviewer can use the working board throughout.

| Purpose | Branch | Local address | Data |
| --- | --- | --- | --- |
| Normal feature work, fixes and integration | `codex/review-room-dev` | [Development](http://127.0.0.1:8766/) | Development worktree only |
| Exploring an idea | `codex/review-room-experimental` | [Lab](http://127.0.0.1:8767/) | Experimental worktree only |
| Actual reviews | `main` and the published `release` package | [Working board](http://127.0.0.1:8765/) | Working library only |

## Open from card

Open an asset in a filtered project, then choose **Back to project**. Review Room returns to the same
search, filters, sort order, scroll position and keyboard focus. Try [the six-second guide](http://127.0.0.1:8767/whats-new?lesson=card-motion).
The header's version switch changes the picture immediately and briefly highlights the new version number.

Use **Settings → Lab → Open from card** to compare with an instant switch. **Tune motion** opens
DialKit locally. Start with 250 ms to open, 190 ms to return, a pressed scale of 0.976 and ease out
of 0.86. **Restore defaults** resets all four. Only this browser's Lab preferences change.
The panel loads on demand. No editor plugin or file writer is configured.

Only an existing poster or symbolic waveform moves. The player opens immediately and handles input
during the transition. Play, a resize or a new interaction ends it early. Cases without a matching
picture, including a direct link, a zoomed view, a different version or a missing source, switch
directly. Reduced motion and the app motion switch preserve focus and navigation without travel.

## Smooth zoom and flick panning

Open **Settings → Lab** to try the two motion switches separately. Both start on in Lab.
Turning off app motion or enabling reduced motion in your system keeps zoom immediate and stops panning on release.
Use **Glide distance** to tune the throw from 60% to 140%. The default is 100%. The new curve
starts at the measured speed and slows to a full stop, with a shorter glide near the edge.
Small movements reuse surrounding image tiles so the still can move between pixels.
Turn **Flick panning** off to compare with direct middle dragging.
See the [canvas trial plan](krita-review.md) for the Krita research and checks.

| Try it on a still, video or reference | Expected result |
| --- | --- |
| Scroll over a small detail, then reverse direction | The detail stays under the pointer and the zoom eases to a stop. |
| Press **+** or **−** | Zoom from the centre. **0** fits and **1** shows actual pixels immediately. |
| Drag with the middle button and release quickly | The hand becomes Select immediately and the picture coasts a short distance. |
| Pause before release, click, or press **Esc** | Motion stops for precise placement. A left drag in Select never moves the picture. |
| Compare two versions, then turn off linked pan and zoom | The two panes move together while linked and independently when unlocked. |

The goal is to inspect details with fewer mouse movements while keeping precise placement predictable.
No momentum is added to audio, playback, drawing, or the timeline.

## Brush preview and sizing

Turn **Settings → Lab → Brush preview and sizing** on or off to compare. It starts on in Lab.
Pick Pen (**B**), Highlighter (**U**) or Stroke eraser (**X**). Move over the media to see the tip.
Hold **Shift** (or **Alt** if chosen in Lab settings) before pressing or touching down. Drag right to
enlarge, left to shrink. The outline stays where you started and the number matches the toolbar.
Release to keep the width. **Esc** restores it. **Alt+[** and **Alt+]** adjust one step.
The Width slider works with a keyboard or touch. A single tap with Pen or Highlighter leaves a dot.

Pen and Highlighter share the existing picture-relative width. The visible diameter follows zoom.
With stylus pressure enabled the pen shows its normal width on hover and pressure while drawing.
Stroke eraser uses a separate diameter in display pixels, starting at 28 px. **E** still removes
whole marks. Right-click keeps the contextual menu. Shift during a stroke keeps its original function.

## Framing and grayscale

Click **Safe zones** for [Social - Vertical posts](http://127.0.0.1:8767/whats-new?lesson=instagram).
Hover to choose [Social ads](http://127.0.0.1:8767/whats-new?lesson=social-ads),
[safe margins](http://127.0.0.1:8767/whats-new?lesson=guides) or **Custom** to change each edge.

Click **Rulers** to show the bars and measurements outside the picture.
[Drag down from the top or right from the left](http://127.0.0.1:8767/whats-new?lesson=rulers)
to add a horizontal or vertical guide. Hold **Shift** to snap to 5% steps.

The [magnet](http://127.0.0.1:8767/whats-new?lesson=smart-snap) in **Rulers** or **Q** switches smart snapping on and off. When an edge, centre, guide or mark lines up, the cue turns gold. Hold **Alt** during a drag to bypass it. See [mirror and midpoint](http://127.0.0.1:8767/whats-new?lesson=snap-spacing), [text alignment](http://127.0.0.1:8767/whats-new?lesson=snap-text) and [shapes and pins](http://127.0.0.1:8767/whats-new?lesson=snap-shapes).

With **Select**, [drag a guide to move it](http://127.0.0.1:8767/whats-new?lesson=move-guides)
or pull it back past the edge to remove it. **Esc** cancels a drag. Click **Rulers** again
to hide the guides. The browser remembers them per asset across versions. To remove all of
them from this asset, choose **Rulers → Clear custom guides**.

Click the corner to [switch between pixels and percentages](http://127.0.0.1:8767/whats-new?lesson=ruler-grids).
Hover **Rulers** for grids, measurement and grayscale. A hidden toolbar moves these options to
**View and settings**. Try **Shift+G** to cycle thirds, centre lines, your
chosen margins, then off. **Shift+D** checks grayscale while review marks stay in colour.
Pan and zoom on a reference or paired image, then clear with **Esc**. Difference mode
temporarily suspends the aids. [Social placement notes](lab-workspace.md#social-presets)
explain the ad-safe preset.

These checks stay in the current workspace. They never alter the source, drafts or exported
feedback. The margins are visual references. Use the delivery spec for required boundaries.
Disable them in **Settings → Lab → Review aids**.

### Measure and sample

On a still or paused video press **V** for Select. **Alt+drag** measures distance and angle in
source coordinates. The angle starts at the right and is positive upwards. Click the result
to copy the length, angle and horizontal and vertical spans. Pan or zoom to inspect the same line.

**Alt+click** samples the media beneath the annotations. Click the result to copy the hex value.
The ≈ symbol marks an estimate from the displayed image tile or decoded video frame, before the grayscale
preview. Compression, scaling and colour management can affect it. Transparent pixels include alpha.
No screen capture, upload or clipboard access occurs on sampling.

For touch or a keyboard without Alt, open **Rulers → Measure or sample colour**.
Click or drag once, then continue with the original tool. Dismiss the readout with **Esc** or **×**.
Disable both gestures in **Settings → Lab → Review aids**.

## A one-minute tour

Press **?** for the full set of 53 six-second tutorials, or open [Help](http://127.0.0.1:8767/whats-new).
Try the four [snapping chapters](http://127.0.0.1:8767/whats-new?lesson=smart-snap) for rulers, spacing, text and drawing.
New Lab profiles start with the grouped tools and contextual menus from development. Your existing
Lab settings are preserved. The switches let you compare the old controls with the current ones.

Open the [walkthrough](http://127.0.0.1:8767/lab) or **Lab → Show me what's new**.
The opening sequence demonstrates Flick, Size, Guides and Inspect in under 18 seconds.
Pause, scrub or replay a gesture. **Canvas plan** below the chapters summarises the other ideas.
The five older examples still have interactive menus. The demo uses a sample canvas. It never
opens folders, writes to the clipboard or posts notes. **Try in Lab** enables the selected trial
or the older examples' contextual menus and grouped tools in this Lab browser. Use **×** to exit
without changing preferences.

1. Open the [Lab library](http://127.0.0.1:8767/) and choose an image or video. The purple **Lab**
   badge and **[LAB]** tab title identify the test library. Use the top arrows to move between files.
   The version button keeps you on the current file and switches cuts. The filmstrip opens by click
   from the left toolbar.
2. Try **V** for Select. Left-click a mark to select it. Dragging with the left button leaves both the
   picture and marks in place. Use **Space** for playback. Hold the middle button and drag to pan,
   then release. Scroll to zoom around the pointer. The same toolbar slot shows the hand or magnifier
   briefly. Right-click the picture for actions at that point.
3. Use **View and settings → Experiments** to enable **Drawing tool shortcuts**. Look for **B**, **A**
   and **V** on Pen, Arrow and Select. Switch between them, pan, then release. The shortcut stays
   attached to its button while the icon changes. Turn the switch off to compare.

Steps 1 and 2 cover everyday development controls. The shortcut labels in step 3 are the first optional
Lab trial. Their purpose is to help reviewers learn the tools without stopping to hover or opening a
menu. The test is whether they save time without distracting from the picture. The switch affects this
browser in Lab only. Development and live reviews keep their own settings and drafts.

## Open the lab

1. In the experimental linked Git worktree, run `npm ci` once. Use the lockfile in that worktree.
2. Run `Start Experimental.cmd` on Windows or `npm run experimental` on any supported platform.
   If it is already running, open the Lab link above. The tab title starts with **[LAB]**.
3. Confirm that `/api/storage` points to the experimental checkout's own ignored `data` folder.
   Local browser preferences and drafts use a separate origin and library identifier.
4. Use disposable samples or link approved stable exports with `--link`. Each checkout keeps its own
   notes, versions, thumbnails and caches. Local sample assets are never included in Git.
5. For a one-off MCP session, run `Start Experimental.cmd mcp` or `npm run --silent experimental -- mcp`.
   Keep the regular Review Room connection for real reviews. Keep test servers on loopback.

The lab launcher checks the worktree and branch, rejects a redirected data directory and refuses
port overrides and sharing. If 8767 is busy, check the existing listener. Leave the other servers running.
The base version number refers to the development snapshot. The lab is not a release.

## Try an idea

Start from an up-to-date development baseline. If development has moved, integrate its changes into the
lab in a separate commit and retain unpromoted experiments. Keep normal fixes in development.

For each idea, record the review task, the expected improvement, the baseline, a way to turn the idea off
and the evidence that would make us keep or drop it. Compare one change at a time on the same test media.
Keep trials off by default. Preserve keyboard access, reduced motion and stable review links.

## Trial 1 · Drawing tool shortcuts

Open **Lab** in the library or **View and settings → Experiments** in a review. Turn on **Drawing
tool shortcuts**. The switch is off by default and affects this browser in the lab. It adds a key label
to each available drawing tool on images and video. The audio controls keep their existing layout.

Try a still and a paused video. Switch from Select to Pen to Arrow and back without hovering each icon.
Repeat with labels off. Keep the idea only if it is easier to find the right key and the tool icons still
read clearly at the smallest size. Check that the active tool, draft and playhead survive toggling.

## Trial 2 · Contextual menus

With **Contextual menus** on in Lab, right-click a picture, waveform, filmstrip thumbnail or project
file. **Show in File Explorer** selects the reviewed file. **Copy** offers its path, display filename
and, where relevant, the view link and timecode. Test the two sides of a comparison and an older cut.
Linked media points at the original. A managed review points at the stored copy. Browser-only references
have no desktop path. Only the local owner can trigger the file manager or copy a path.

With **Pen** or **Highlighter** active, right-click the canvas for **Brush tip**. With **Text**,
choose an outline, dark label or plain lettering. **Line style** works on lines, arrows and shapes.
The tool remembers its default in this browser. Right-clicking a draft mark instead changes just the
selection, with undo. Disabling the trial preserves the appearance of existing notes.

The aim is to find the exact file without searching folders or reopening the library. Switch the trial
off for the original context menu. Keep it if the usual actions take fewer steps and the target is clear.

## Trial 3 · Grouped drawing tools

With **Grouped drawing tools** on, hover over an icon to see its tools without changing selection.
Click to use it and show its group. Long press, right-click and Down Arrow on a focused tool also open the strip.
Choose **Highlighter**, **Arrow** or **Line** under Pen, **Ellipse** or **Polygon** under Rectangle
and **Stroke eraser** under Eraser. The last choice stays in the same slot. Keyboard shortcuts and
the **All tools and favourites** menu still reach individual tools.

Press **B** for Pen. **Ctrl+drag** draws straight from the starting point. You can also press
Ctrl during a stroke to straighten it through release. Use Command on macOS. Add Shift to snap
to 45° increments. Try [the six-second example](http://127.0.0.1:8767/whats-new?lesson=straight-pen).

This trial frees space on short screens. Compare how quickly you can draw, highlight and erase with
the switch on and off. Keep it if the extra choices are easy to find and you scroll the rail less.

## Text, notes and local files

Use the grip to float the tools or dock them left or top. Select a draft label to reveal its move,
size and rotation controls. Double-click or press Enter to edit in place. Shift snaps rotation to 15°.

Use **C** or the note button on the toolbar for any media. Drop a file into the draft or Notes.
Drop onto a posted comment to draft a reply. Check the paths before posting. If a browser hides the
path and Windows cannot identify a unique selected file, paste **Copy as path** into the draft or
its paperclip menu. Only the path is saved. A Lab note is available to the isolated Lab MCP.
[Watch the file drop](http://127.0.0.1:8767/whats-new?lesson=file-path).

## Keep or drop

- **Keep** after the reviewer chooses the change. Apply only the relevant feature commit or parts of it to
  development. Adapt it to normal settings and strip out any lab launchers, branding, fixtures and switches.
  Verify the result in the development worktree with its own data. Run checks, build, tests and browser review.
- **Revise** in the lab if the outcome is still uncertain. Keep the baseline available for comparison.
- **Drop** by disabling or reverting that feature in the lab. Do not rewrite shared history.
- **Ship** from tested development through main only when requested. Verify packaging with
  `npm run release -- --dry-run`. Publishing and updating the active installation are separate steps.
  Keep both long-lived worktrees for the next cycle.

Never promote a test library, local settings, media or review notes by copying them between environments.
