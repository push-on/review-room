import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.B_jvjLSs.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CBCS1ue2.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/BCGFb0nW.js","_app/immutable/chunks/Cnc86dxm.js","_app/immutable/chunks/CcFn1D0d.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/KN9NTAAX.js","_app/immutable/chunks/Cv7_HXC5.js","_app/immutable/chunks/BAbq6qM9.js","_app/immutable/chunks/DB4xOdiO.js","_app/immutable/chunks/CyKsHMja.js","_app/immutable/chunks/YNBp_tiD.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/check.DiKcZ46E.css","_app/immutable/assets/Choice.CV-KWLNP.css","_app/immutable/assets/HelpCenter.CZ91Jqmv.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
