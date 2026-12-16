import * as server from '../entries/pages/_page.server.ts.js';

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/2.DEx1i917.js","_app/immutable/chunks/BgnYAQTN.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/BDNeaKu_.js","_app/immutable/chunks/zkE9C6I-.js","_app/immutable/chunks/B8_4CvFx.js","_app/immutable/chunks/DgDopAIx.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/C2xtxFeg.js","_app/immutable/chunks/DySFpA7M.js","_app/immutable/chunks/B3sBWsYM.js","_app/immutable/chunks/Cz10EMr2.js","_app/immutable/chunks/WQRQG0fy.js","_app/immutable/chunks/BTfR5fUy.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/shield-check.CxdHVqDL.css","_app/immutable/assets/ellipsis.BeFatHgM.css","_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Library.IWvb2psZ.css"];
export const fonts = [];
