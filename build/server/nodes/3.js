import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.BiH8lEKf.js","_app/immutable/chunks/BBJU3cuY.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/Dl5ixN3h.js","_app/immutable/chunks/BLitS3FK.js","_app/immutable/chunks/BTl9ZlAL.js","_app/immutable/chunks/BwAHFAov.js","_app/immutable/chunks/ueQQnBax.js","_app/immutable/chunks/Dw1g2WsN.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/ellipsis.DVYO49Pa.css","_app/immutable/assets/Library.OPi9bjwc.css"];
export const fonts = [];
