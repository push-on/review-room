import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.CTPGaXp5.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DGo7emPH.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/snz61XF1.js","_app/immutable/chunks/DphzJF8Z.js","_app/immutable/chunks/DUpBiZ92.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/DV_nYjgt.js","_app/immutable/chunks/NMk5hGrP.js","_app/immutable/chunks/B_7WVeZP.js","_app/immutable/chunks/DbmlAXsv.js","_app/immutable/chunks/9aWwctcL.js","_app/immutable/chunks/B71hoWoJ.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/check.DiKcZ46E.css","_app/immutable/assets/Choice.CV-KWLNP.css","_app/immutable/assets/HelpCenter.CZ91Jqmv.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
