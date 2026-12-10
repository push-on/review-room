import * as server from '../entries/pages/_page.server.ts.js';

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/2.D3JtxUT7.js","_app/immutable/chunks/DhIYwqr8.js","_app/immutable/chunks/1NRcsKm0.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DsiUEzzj.js","_app/immutable/chunks/B8FJepms.js","_app/immutable/chunks/DDyjxZeE.js","_app/immutable/chunks/IvDVLOWr.js"];
export const stylesheets = [];
export const fonts = [];
