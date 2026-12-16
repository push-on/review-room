# Help videos

Use the **?** button on the main toolbar, Settings → Help or the **?** keyboard shortcut.
Owners can open `/whats-new` or link to a specific lesson with `/whats-new?lesson=text-move`.
The owner guide has 56 silent, six-second chapters. Search a task, filter by topic or use
the progress bar. Only the current movie loads. The next chapter starts when the current one ends.
Reduced motion waits for Play. Lesson controls never operate on the project or call paid services.

Use `/whats-new?lesson=card-motion` for the card transition and `/whats-new?lesson=open-original` for read-only links.

The catalog in `src/lib/help.js` controls lesson names, search keywords, access, playback order
and the list of media files permitted in packages. Shared reviews omit owner actions.
The six topics are Library, Playback, Compare, Markup, Framing and Feedback.
The graphics use simplified controls and invented example content. Each animation shows one task.

See **Social - Vertical posts** at `/whats-new?lesson=instagram` and **Social ads** at
`/whats-new?lesson=social-ads`. Start `/whats-new?lesson=rulers` to see how to drag from each bar.
The next two clips show how to move and remove guides, change units and switch grids.
Start `/whats-new?lesson=smart-snap` for the magnet, Alt bypass, mirrored margins and midpoint placement,
followed by `snap-text` and `snap-shapes`. Watch `/whats-new?lesson=move-shapes` for dragging a
selection and Shift-clicking to move a group. Open `tool-groups` to see the full toolbar buttons.
Other clips cover custom edges, grouped Pen tools, Ctrl-drag and the toolbar note button.
See the local file drop in `/whats-new?lesson=file-path` and offline transcripts in
`/whats-new?lesson=scribe`. The [review tools guide](review-tools.md) explains how the social
presets fit a picture and how to make precise adjustments.

Open `/whats-new?lesson=open-original` to see how to link a new export from disk.
Use `/whats-new?lesson=find-originals` for matching existing snapshots in a project.
The project removal and restore lessons use whole projects. Linking and removing a
project leave original files in their folders.

## Footage

The finished tutorials use two stock clips from Envato’s Mixkit under its [Free License](https://mixkit.co/license/) and [terms](https://mixkit.co/terms/).

- [Turquoise blue water bay from above](https://mixkit.co/free-stock-video/turquoise-blue-water-bay-from-above-5008/) (5008)
- [Rocky cape seen from above](https://mixkit.co/free-stock-video/rocky-cape-seen-from-above-5012/) (5012)

The tutorials combine cropped footage with the Review Room interface, pointer gestures and annotation examples.
Only the finished instructional videos ship. Download the originals directly from Mixkit for a new render and
keep them outside the repository. From an installed development checkout with FFmpeg available, run

```sh
node scripts/render-help.mjs /path/to/bay.mp4 /path/to/cape.mp4
node scripts/render-help.mjs /path/to/bay.mp4 /path/to/cape.mp4 dock brush-size
```

The renderer uses the app’s drawing code, icons and typography. Output is silent VP9 at 1024 × 576,
24 frames per second. `scripts/guide-scenes.mjs` contains the additional scenes. Check the
complete set with `npm run build` and `npm test`. Tests cover one video element, time precision,
catalog completeness, filtering, byte ranges and, with ffprobe installed, duration and codec.
