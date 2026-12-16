# Review Lab · Canvas tools

**Goal** — Point out the right detail on the first pass. Keep the picture visible while adjusting the pen. Leave original media, notes and playback alone during inspection.

[Watch the four gestures](http://127.0.0.1:8767/lab) · [Experiment rules](experiments.md)

## Ready to try in Lab

| Gesture | Result |
| --- | --- |
| Middle drag, release while moving | Glide. Tune distance in **Settings → Lab**. Pause before release to stop in place. |
| **B**, **U** or **X**, then hold **Shift** and drag horizontally | Preview the pen, highlighter or stroke eraser. Right grows the tip, left shrinks it. Release to commit or use **Esc** to cancel. |
| **Shift+G** or **Shift+D** | Cycle framing guides or toggle grayscale. |
| Click **Safe zones** | Check **Social - Vertical posts**. Hover for **Social ads** and custom margins. |
| Click **Rulers** | Show the strips outside the frame. Hover for grids, units, sampling and grayscale. |
| Drag from a ruler | Pull down from the top for a horizontal guide or right from the left for a vertical guide. Hold **Shift** to snap every 5%. |
| Use **Select** on a guide | Drag to move it. Pull it back past the picture edge to remove it. |
| **B** then **Ctrl+drag** | Make a straight pen stroke. Add Shift to constrain the angle. |
| **V** then **Alt+drag** or **Alt+click** | Measure distance and angle or estimate the displayed media colour. Click the result to copy it. |

The [Lab settings](experiments.md#brush-preview-and-sizing) let you disable the experiments.
Use a still or pause the video to measure distance or sample colour. On touchscreens choose **Rulers → Measure or sample colour**.

## Trial order

1. **Move** — Compare a short correction with a fast middle-button throw. Use the last part of the drag, keep the release continuous and settle at zero speed. A pause before release, a new press or Esc must stop travel. Budget one camera update per display frame. Keep the image, ink and reference aligned.
2. **Mark** — Show the footprint of the next pen or highlighter stroke. Hold Shift and drag horizontally to change width over the picture. Keep the outline at the starting point and update the width without drawing or pausing playback. Test on light and dark detail at fit and actual size.
3. **Inspect** — Test optional framing guides and grayscale on the same image or paused cut. Check dimensions in source pixels. Keep review marks in colour. Start clean on the next asset.
4. **Learn** — Put the gestures and switches in Lab, alongside the existing controls. Try a pass without the additions. Keep an idea only if it saves trips to a menu or makes the note more precise.

## Which Krita features help a reviewer?

The links point to the source features. The last column describes the Review Room equivalent or a proposed adaptation. Krita's keyboard layout stays separate so existing review shortcuts keep working.

| Task | Source idea | Review Room plan |
| --- | --- | --- |
| Travel around a large frame | [Canvas navigation](https://docs.krita.org/en/user_manual/getting_started/navigation.html) and [zoom steps](https://docs.krita.org/en/reference_manual/preferences/general_settings.html) | Lab trial 1. Keep middle drag, cursor-centred zoom, **0** fit and **1** actual pixels. Tune momentum independently of zoom. |
| Keep context at high zoom | [Overview navigator](https://docs.krita.org/en/reference_manual/dockers/overview.html) | Next. Try a small viewport rectangle only while zoomed, using the existing thumbnail. Avoid another decoder. |
| Place a stroke accurately | [Tip shape and outline settings](https://docs.krita.org/en/reference_manual/preferences/general_settings.html) and [Photoshop painting cursors](https://helpx.adobe.com/photoshop/desktop/apply-painting-techniques/brushes-presets/set-cursor-preferences-for-painting-tools.html) | Lab trial 2. A contrasting edge and centre target follow the rendered brush width. |
| Size a mark over its target | [Shift brush sizing](https://docs.krita.org/en/reference_manual/tools/freehand_brush.html) | Lab trial 2. Shift with a left drag changes width. Keep the existing Width slider for keyboard and touch. |
| Draw steadily with a pen or mouse | [Pressure, smoothing and stabilizer](https://docs.krita.org/en/reference_manual/tools/freehand_brush.html) | Pressure and smoothing already exist. Test a stronger stabilizer only if reviewers still fight shaky lines. Avoid lag on quick arrows. |
| Switch to a straight edge briefly | [Temporary straight line](https://docs.krita.org/en/reference_manual/tools/line.html) | Existing line and arrow tools support constrained angles. Consider a momentary line while drawing. Keep **V** for Select. |
| Switch tips and colours in place | [Pop-up palette](https://docs.krita.org/en/reference_manual/popup-palette.html) and [swatches](https://docs.krita.org/en/reference_manual/dockers/palette_docker.html) | Right-click brush tips, recent colours, favourites and saved presets already exist. Test a compact preset row before adding any extra palette. |
| Check branding | [Colour sampler](https://docs.krita.org/en/reference_manual/tools/color_sampler.html) | Lab trial 3. Alt+click in Select for a display estimate with a swatch and hex readout. Excludes annotations. |
| Check alignment and framing | [Grids and guides](https://docs.krita.org/en/reference_manual/dockers/grids_and_guides.html) | Lab trial 3. Try thirds, centre lines and inset margins locked to the image. Keep pointer hit tests on the media. |
| Specify an exact fix | [Measure distance and angle](https://docs.krita.org/en/reference_manual/tools/measure.html) | Lab trial 3. Measure offsets and angles without creating a draft. Use the source dimensions so zoom does not change the result. |
| Check readability | [Desaturated references](https://docs.krita.org/en/reference_manual/tools/reference_images_tool.html) | Lab trial 3. Temporarily remove colour from the picture and reference to check contrast and silhouettes. |
| Spot imbalance or edge seams | [Mirror, wrap and pixel grid](https://docs.krita.org/en/reference_manual/main_menu/view_menu.html) | Later. Test a temporary flip or pixel grid at high magnification. Preserve comment positions, readable text and exact export coordinates. Wrap is useful mainly for repeating backgrounds. |
| Compare an approved look | [Reference images and sets](https://docs.krita.org/en/reference_manual/tools/reference_images_tool.html) | Use the existing reference button, paired views, linked zoom and blink. Consider named sets for a campaign with several approved looks. |
| Inspect motion between frames | [Onion skins](https://docs.krita.org/en/reference_manual/dockers/onion_skin.html) | Next for video. Start with one neighbouring frame on pause, adjustable opacity and an immediate return to clean playback. Measure seek cost first. |
| Review a timing change | [Timeline range, stepping and playback speed](https://docs.krita.org/en/reference_manual/dockers/animation_timeline.html) | Use existing frame step, in and out points, loop and speed controls. Keep the single progress track. |
| Remove distractions | [Canvas only](https://docs.krita.org/en/reference_manual/preferences/canvas_only_mode.html) | Existing focus mode, panel pins, auto-hide and **M** for marks. Preserve Tab for accessible navigation. |
| Revisit a decision | [Undo history](https://docs.krita.org/en/reference_manual/dockers/undo_history.html) and [compositions](https://docs.krita.org/en/reference_manual/dockers/compositions.html) | Use draft undo, versions and previous comments. Try named views for repeat checks if view links are insufficient. Keep posted comments independent of the draft undo stack. |
| Review colour delivery | [Soft proofing](https://docs.krita.org/en/reference_manual/main_menu/view_menu.html) and [channel inspection](https://docs.krita.org/en/reference_manual/dockers/lut_management.html) | Defer calibrated checks until display and file colour profiles can be verified. A grayscale preview is a visual check only. |

## Promotion checks

- Compare the same drag with flick off and on. Check slow placement, reversal, high refresh, interruption, an image pair, a video and a reference. Respect reduced motion.
- Compare the outline with actual strokes including zoom, pressure, dotted tips and highlighter. Resize, cancel, then draw once. One undo should remove exactly that stroke.
- Inspect a still and a video with notes visible. Compare panes at different zoom levels. Clear every inspection aid and verify clean playback and unchanged annotations.
- Keep each experiment independently reversible on the Lab branch. Promote individual changes to Development only after review.
