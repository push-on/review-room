import * as server from '../entries/pages/_page.server.ts.js';

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/2.sgom_wtw.js","_app/immutable/chunks/BBJU3cuY.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/Dl5ixN3h.js","_app/immutable/chunks/CppMkaNi.js","_app/immutable/chunks/C8184DPc.js","_app/immutable/chunks/BwAHFAov.js","_app/immutable/chunks/DsA2y5oo.js","_app/immutable/chunks/Cv9FgmLV.js"];
export const stylesheets = ["_app/immutable/assets/search.CeVPCfHh.css","_app/immutable/assets/ellipsis.DVYO49Pa.css","_app/immutable/assets/Library.OPi9bjwc.css"];
export const fonts = [];
