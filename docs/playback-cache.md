# Local playback and cache

Open Storage to choose **Auto** or **Original only**. Auto starts with the browser’s original player. For single 4K reviews above 2x, Auto starts preparing the fast stream immediately to avoid a stall during detection. For other videos, after repeated stalls or two consecutive two-second windows of unexpected frame loss, the local owner can request four-second H.264 fragments from FFmpeg. The player requests up to 1080p through 2× and up to 720p above 2×. No source is upscaled. Shared viewers continue to use originals.

A **Proxy** badge identifies a playback copy. Above 2×, a single owner player can use Media Source Extensions to append four-second fragments to one timeline. The fast stream uses 24 fps H.264 and copies supported AAC packets without remixing. The original pauses while the fast stream runs. The timeline stays in original media seconds. Seeking, channel isolation and changing speed restore the original. Unsupported media or a stalled stream falls back to the original.

At lower speeds, in comparisons or without Media Source Extensions, a muted picture layer follows the original player’s audio and clock. Pause, frame steps, scrubbing and colour inspection return to the original. This layer can keep both decoders active. Performance depends on the machine and codec. If an encode is late, the player keeps the original visible. If there is insufficient capacity, the player displays **Cache full · Playing original**. Playback responses use no-store.

## Storage

- The meter covers participating local libraries using the same user registry on the same filesystem device. The lowest configured positive budget wins, up to 10,000,000,000 bytes. A zero budget resets to 10 GB. Turn off **Disk caching** to stop new cache writes in this library.
- Used space includes temporary files and recognized legacy cache in Trash. Reserved space covers unwritten bytes and finalization headroom. Reclaimable space applies to the open library. The library quota and a drive reserve of at least 2 GB apply independently.
- At 90% usage, maintenance tries to reduce usage to 80%. Startup, periodic checks and job completion trigger maintenance. **Clear unused cache** removes eligible generated files only from this library. Locked files, hard links, unknown files and recovery bundles can prevent reaching the target.
- The local registry stores library paths under the user state directory. Other users, independent registries, browser caches and unmanaged installations fall outside this meter. Keep the same registry across workers and app processes. Use REVIEWROOM_CACHE_INDEX only to isolate disposable tests.
- A drive lock precedes library locks. Each partial filename identifies its process, worker and allocation ceiling. Readers copy bounded objects into memory under lock. Writers stream through a checked reservation, revalidate the source and publish by same-volume rename. Uncertain accounting suspends cache writes. A worker exit releases its own partials. Maintenance can reclaim abandoned partials after the owning process exits.

## Verification

Run npm run check, npm run build and npm test. The drive tests simulate capacity limits and locking faults with disposable libraries. The media tests use FFmpeg when available. For playback QA use an isolated browser and a separate test registry. Verify the development server's storage root before importing synthetic clips. Record native frame counters separately from visible proxy samples and measure actual audio sync separately from media element timestamps.
