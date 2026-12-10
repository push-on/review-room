# Review Room

Read AGENTS.md for the review loop, the MCP tools, the data format and the API.

Working on the app itself:
- SvelteKit 3 + Svelte 5 runes. Imports use the `#lib/...` alias with full file paths and extensions
  (`#lib/components/ui/button/index.js`, `#lib/client/util.js`), never `$lib`.
- UI: shadcn-svelte components only (`src/lib/components/ui`). Add new ones with `npx shadcn-svelte@latest add <name>`;
  use Tailwind theme tokens (`bg-card`, `text-muted-foreground`...) so the look stays consistent. Icons: `@lucide/svelte`.
- `src/lib/server/core.js` is plain JavaScript so the CLI and MCP server (`bin/reviewroom.js`) can import it without
  a build. Keep all data rules there.
- Keep the security model: owner = loopback client and loopback Host; guests only with the share key; writes need a
  JSON (or video) content type and a same-origin Origin. Never write outside `data/`. Removing moves to `data/trash`.
- After changes: `npm run check` (0 errors), then test in the browser (comment, pin, draw, reply, resolve, version
  switch, compare) and the CLI/MCP.
