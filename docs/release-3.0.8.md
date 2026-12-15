## What’s new

- **Press ? for Help.** Five short videos show how to find the file, switch tools and style brushes, text and lines. Drag the progress bar or choose a chapter. Your review stays in place.
- **Automatic updates.** Review Room checks signed GitHub releases in the background. A verified update waits for open reviews and media jobs to finish before switching. No prompts or forced reloads.
- **A cleaner review space.** Select is the default. Middle-drag pans, the wheel zooms and right-click offers file actions and drawing styles. Tool families share a slot, and the header moves between images, videos and audio.

## Install or upgrade

With Node.js, Git and FFmpeg installed, run

```sh
npm install -g github:push-on/review-room#release
reviewroom serve --open
```

If you already have a library, keep your existing data path. Versions before 3.0.8 need this first upgrade.
The two release assets are for the automatic updater. See the [installation guide](https://github.com/push-on/review-room#readme).
