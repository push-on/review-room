# Help videos

Open Settings → Help or press **?** in a review or the library. Owners can also open `/whats-new`.
The five silent, six-second WebM clips play in sequence. Choose any chapter to go directly to it.
Reduced motion pauses the first frame until you press Play. There is no walkthrough state or real project data.

## Footage

The finished tutorials use two stock clips from Envato’s Mixkit under its [Free License](https://mixkit.co/license/) and [terms](https://mixkit.co/terms/).

- [Turquoise blue water bay from above](https://mixkit.co/free-stock-video/turquoise-blue-water-bay-from-above-5008/) (5008)
- [Rocky cape seen from above](https://mixkit.co/free-stock-video/rocky-cape-seen-from-above-5012/) (5012)

The tutorials combine cropped footage with the Review Room interface, pointer gestures and annotation examples.
Only the finished instructional videos ship. Download the originals directly from Mixkit for a new render and
keep them outside the repository. From an installed development checkout with FFmpeg available, run

```sh
node scripts/render-help.mjs /path/to/bay.mp4 /path/to/cape.mp4
```

The renderer uses the app’s drawing code, icons and typography. Output is silent VP9 at 1024 × 576,
24 frames per second. Keep the duration and filenames in sync with HelpCenter and the release allowlist.
