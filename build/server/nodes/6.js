import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.BGe3eUys.js","_app/immutable/chunks/D-A89bp1.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/bDwPXVjf.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/BSGjRaKL.js","_app/immutable/chunks/BxlFL63R.js","_app/immutable/chunks/B5BY2k9-.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/DRbUppsL.js","_app/immutable/chunks/JMtNGgj2.js","_app/immutable/chunks/CKmN75sp.js","_app/immutable/chunks/BzKMETeC.js","_app/immutable/chunks/3P43qg03.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/Choice.CQysoNCz.css","_app/immutable/assets/HelpCenter.BLY6xE27.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
