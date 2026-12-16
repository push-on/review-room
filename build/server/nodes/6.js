import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.D1NemRB_.js","_app/immutable/chunks/BgnYAQTN.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DgDopAIx.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/C2xtxFeg.js","_app/immutable/chunks/WQRQG0fy.js","_app/immutable/chunks/D7vtBgFX.js","_app/immutable/chunks/DM-OuKIh.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/HelpCenter.DyjJAmzO.css","_app/immutable/assets/6.D8Ji56X1.css"];
export const fonts = [];
