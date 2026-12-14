import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.TdAFpvba.js","_app/immutable/chunks/oTt7qm4U.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/RrhMzqIw.js","_app/immutable/chunks/CDzfjOTS.js","_app/immutable/chunks/CJYV0eGB.js","_app/immutable/chunks/DMQ7ZmpV.js","_app/immutable/chunks/B-O50rfz.js","_app/immutable/chunks/JIAVdH4Y.js"];
export const stylesheets = ["_app/immutable/assets/search.CeVPCfHh.css","_app/immutable/assets/ellipsis.DVYO49Pa.css","_app/immutable/assets/Library.BhHlpwIk.css"];
export const fonts = [];
