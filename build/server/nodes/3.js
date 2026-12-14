import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.CEYpKdBW.js","_app/immutable/chunks/BzMfi-ne.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/BgW1raJO.js","_app/immutable/chunks/CyMOJjT4.js","_app/immutable/chunks/D09n78Z_.js","_app/immutable/chunks/mgnPzC-_.js","_app/immutable/chunks/DRvfff4_.js","_app/immutable/chunks/CBNCx3W4.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/ellipsis.PhfTV4nw.css","_app/immutable/assets/Library.OPi9bjwc.css"];
export const fonts = [];
