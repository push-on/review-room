import * as server from '../entries/pages/whats-new/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/whats-new/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/whats-new/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.CeVPMNQR.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DjUtvt-O.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/Djy6Qb9l.js","_app/immutable/chunks/DqRKhJ2H.js","_app/immutable/chunks/ocF48eh5.js","_app/immutable/chunks/P3Pd_6ND.js","_app/immutable/chunks/BhxAMQwu.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/C0uH4Ka9.js","_app/immutable/chunks/BcFfW7Yj.js","_app/immutable/chunks/In2NkeYp.js","_app/immutable/chunks/Dp4Jau35.js","_app/immutable/chunks/Bj8SMFUz.js","_app/immutable/chunks/BVr7VWfE.js"];
export const stylesheets = ["_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/Choice.CQysoNCz.css","_app/immutable/assets/ReleaseNotice.BbkcN2Q6.css","_app/immutable/assets/HelpCenter.BLY6xE27.css","_app/immutable/assets/6.CADEd2Dz.css"];
export const fonts = [];
