import * as server from '../entries/pages/p/_pid_/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/p/_pid_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/p/[pid]/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.C436hw8o.js","_app/immutable/chunks/BNnAmswZ.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DSw58ZAX.js","_app/immutable/chunks/BoN5EFNB.js","_app/immutable/chunks/HacAT1ek.js","_app/immutable/chunks/_20eDKnL.js","_app/immutable/chunks/Djy6Qb9l.js","_app/immutable/chunks/C0uH4Ka9.js","_app/immutable/chunks/DjUtvt-O.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/D-QH0pcu.js","_app/immutable/chunks/B-RhqLKG.js","_app/immutable/chunks/4mO8MwjW.js","_app/immutable/chunks/Dp4jZlf_.js","_app/immutable/chunks/CSH49BZe.js","_app/immutable/chunks/BhdfskTS.js","_app/immutable/chunks/B8dgbts7.js","_app/immutable/chunks/-rT-SG2l.js","_app/immutable/chunks/CJD22BT-.js","_app/immutable/chunks/CDfnR1X4.js","_app/immutable/chunks/DqRKhJ2H.js","_app/immutable/chunks/Dp4Jau35.js"];
export const stylesheets = ["_app/immutable/assets/Choice.CQysoNCz.css","_app/immutable/assets/ReleaseNotice.BbkcN2Q6.css","_app/immutable/assets/NoticeIndicator.pWD3keaK.css","_app/immutable/assets/options.CxdHVqDL.css","_app/immutable/assets/ellipsis.BnPYvDSU.css","_app/immutable/assets/arrow-left.aT6GyBPB.css","_app/immutable/assets/Library.C9qBKXJf.css","_app/immutable/assets/monitor.CArnQ8o4.css","_app/immutable/assets/Settings.liUvtvZs.css"];
export const fonts = [];
