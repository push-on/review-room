import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.DE8Ea05V.js","_app/immutable/chunks/rbDurYLB.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CI3hBJrc.js","_app/immutable/chunks/DQhO5QJH.js","_app/immutable/chunks/WoFa0w1D.js","_app/immutable/chunks/B52FkJsO.js","_app/immutable/chunks/Cv_U7A_S.js","_app/immutable/chunks/D8qnyV8L.js","_app/immutable/chunks/DJMiUJiB.js","_app/immutable/chunks/DGZULDWD.js","_app/immutable/chunks/CBVrLdzf.js","_app/immutable/chunks/B-O4y-OX.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/ellipsis.BeFatHgM.css","_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Library.OPi9bjwc.css"];
export const fonts = [];
