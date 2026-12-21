import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.Dni4s324.js","_app/immutable/chunks/D-A89bp1.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/BjTwY_M2.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/CvbO2mWN.js","_app/immutable/chunks/CquGLs-M.js","_app/immutable/chunks/C6ufQPXw.js","_app/immutable/chunks/DhzXqPED.js","_app/immutable/chunks/BiyASD9M.js","_app/immutable/chunks/BZgNbiv_.js","_app/immutable/chunks/DaNZ0cam.js","_app/immutable/chunks/C9xoQ1gs.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Choice.Cr_XEt3h.css","_app/immutable/assets/HelpCenter.DyjJAmzO.css","_app/immutable/assets/6.D8Ji56X1.css"];
export const fonts = [];
