import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.fqWS5cSX.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CPehyKEf.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/Djy6Qb9l.js","_app/immutable/chunks/DqRKhJ2H.js","_app/immutable/chunks/DUJCt5Fo.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/BZXp-XGq.js","_app/immutable/chunks/DfmZ1FZ9.js","_app/immutable/chunks/CvQLI0Po.js","_app/immutable/chunks/Dp4Jau35.js","_app/immutable/chunks/Bj8SMFUz.js","_app/immutable/chunks/BVr7VWfE.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/check.DiKcZ46E.css","_app/immutable/assets/Choice.CV-KWLNP.css","_app/immutable/assets/HelpCenter.CZ91Jqmv.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
