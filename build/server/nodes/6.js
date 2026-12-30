import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.BNfxfLR6.js","_app/immutable/chunks/D-A89bp1.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/2AQ4-Nag.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/AQrqvRPt.js","_app/immutable/chunks/BZ8MZbNg.js","_app/immutable/chunks/gaWjQRB4.js","_app/immutable/chunks/BUEr-ts-.js","_app/immutable/chunks/198RaNDn.js","_app/immutable/chunks/CuApRKP4.js","_app/immutable/chunks/BkBblbdX.js","_app/immutable/chunks/BmrBQnxO.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Choice.Cr_XEt3h.css","_app/immutable/assets/HelpCenter.DyjJAmzO.css","_app/immutable/assets/6.D8Ji56X1.css"];
export const fonts = [];
