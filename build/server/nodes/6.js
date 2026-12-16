import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.CCivFmNL.js","_app/immutable/chunks/BgnYAQTN.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DQUw_u67.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/Zep2uXtY.js","_app/immutable/chunks/D1_UZgD4.js","_app/immutable/chunks/DqlV92tc.js","_app/immutable/chunks/92ncWvam.js","_app/immutable/chunks/CKEbU2n5.js","_app/immutable/chunks/hVEYPCDu.js","_app/immutable/chunks/BgAj_3O0.js","_app/immutable/chunks/SzptFW79.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Choice.Cr_XEt3h.css","_app/immutable/assets/HelpCenter.DyjJAmzO.css","_app/immutable/assets/6.D8Ji56X1.css"];
export const fonts = [];
