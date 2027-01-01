import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.CtfjIr5F.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DjUtvt-O.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/Djy6Qb9l.js","_app/immutable/chunks/DqRKhJ2H.js","_app/immutable/chunks/B9Y4V1L4.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/BYDe_kbo.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/C0uH4Ka9.js","_app/immutable/chunks/D-QH0pcu.js","_app/immutable/chunks/xPV2jAKQ.js","_app/immutable/chunks/Dp4Jau35.js","_app/immutable/chunks/Bj8SMFUz.js","_app/immutable/chunks/BVr7VWfE.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/Choice.CQysoNCz.css","_app/immutable/assets/ReleaseNotice.BbkcN2Q6.css","_app/immutable/assets/HelpCenter.BLY6xE27.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
