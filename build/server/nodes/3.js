import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.BYPd8ROM.js","_app/immutable/chunks/uUuW3a16.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CulRG-mq.js","_app/immutable/chunks/CGJF5zFX.js","_app/immutable/chunks/B7I3UpdI.js","_app/immutable/chunks/DDa7gZHo.js","_app/immutable/chunks/BrZ0xou9.js","_app/immutable/chunks/HWvzy57I.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/ellipsis.DVYO49Pa.css","_app/immutable/assets/Library.OPi9bjwc.css"];
export const fonts = [];
