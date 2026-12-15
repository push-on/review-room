import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.BjdbegfX.js","_app/immutable/chunks/rbDurYLB.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CBVrLdzf.js","_app/immutable/chunks/D8qnyV8L.js","_app/immutable/chunks/g427Fwb8.js","_app/immutable/chunks/Cv_U7A_S.js","_app/immutable/chunks/DR5Eyu0o.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/HelpCenter.WXoJcFi8.css","_app/immutable/assets/6.D8Ji56X1.css"];
export const fonts = [];
