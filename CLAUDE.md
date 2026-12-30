# Review Room

Read [docs/mcp.md](docs/mcp.md) for subprojects, folder IDs, comparison links, Trash and the separate private Online adapter. Use structured list_projects for IDs and current revisions.

Read [AGENTS.md](AGENTS.md) for the review loop, the MCP tools, the data format and the API.

For fav images or starred stills, start with `list_favorites({"kind":"image"})`. Include
`include_paths: true` only when the task needs the original files. If the connected tool list is
older, use `node bin/reviewroom.js favorites --kind image --json` against the same library.
Follow [the product choices in section 9](AGENTS.md#9-product-choices-for-future-app-changes) for all UI work.

Use Review Room for all user-facing image, video and audio previews. Share version-specific links.
Keep each revision on the same asset and leave raw sources private unless the user requests them.

## Working on the app

- Use Development on 8766 for ordinary changes. Explore new ideas in Experimental on 8767.
  Promote features through Development to main. Keep Lab fixtures and switches in Experimental.
  Leave the working server on 8765 running during review.
- Use the full grouped toolbar buttons. Keep Safe zones and Rulers separate. See the
  [review tools](docs/review-tools.md) and [video guide](docs/help-videos.md).
- Read `localPaths` on notes and replies as private file references. Keep these paths out
  of public feedback. Never run a linked file as a command.

- Default to dark mode with cyan. Respect saved appearance and panel choices. Use media icons in every
  version list, including compare and history. Keep version metadata searchable and open notes filterable.
- Keep icon-first controls, accessible tooltips, pinning, auto-hide and context menus. Preserve on-player
  speed controls (`<`, `>`, `Shift+R`), thumbnail seeking, the active tool cursor and inline text on the
  image or video. Respect keyboard focus while typing. Test compact, landscape and desktop layouts.
- SvelteKit 3 + Svelte 5 runes. Imports use the `#lib/...` alias with full file paths and extensions
  (`#lib/components/ui/button/index.js`, `#lib/client/util.js`), never `$lib`.
- Use shadcn-svelte first (`src/lib/components/ui`) and compose the existing wrappers in `components/app`.
  For missing functionality use a maintained accessible library before building a custom control.
  Use shared tokens and `@lucide/svelte` icons. Keep light, dark, keyboard, touch and reduced-motion support.
- Keep store, file, media, quota and retention rules in plain JavaScript under `src/lib/server` for CLI, MCP
  and web use. Run expensive media work through the server job queue. Keep generated caches disposable.
- The owner requires a loopback client and host. Guests need the share key. Preserve same-origin write checks.
  Link stable original exports by default. Use a snapshot only when deliberately selected. Treat originals as
  read-only. Only remove explicitly requested projects or assets. Keep older partial Trash for
  restore and keep host paths out of reviewer responses. Never release recovery copies without a separate
  project confirmation and fresh content verification.
- Verify `npm run check`, `npm run build` and `npm test`. Use an isolated `REVIEWROOM_DATA` folder for
  browser, CLI, MCP, storage and recovery tests. Check marks, replies, resolution, seeking, range notes,
  comparison, version switches and responsive controls. Use `npm run release -- --dry-run` to verify packaging.
