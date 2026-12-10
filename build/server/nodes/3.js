import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.N1up-Jtv.js","_app/immutable/chunks/DhIYwqr8.js","_app/immutable/chunks/B8FJepms.js","_app/immutable/chunks/DDyjxZeE.js","_app/immutable/chunks/IvDVLOWr.js","_app/immutable/chunks/CbCcK4JV.js","_app/immutable/chunks/3edojvK1.js"];
export const stylesheets = [];
export const fonts = [];
