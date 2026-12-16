import * as server from '../entries/pages/_page.server.ts.js';

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/2.BO90DGUB.js","_app/immutable/chunks/KzkoCXgH.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/D1HB-CGU.js","_app/immutable/chunks/B-YY2s7F.js","_app/immutable/chunks/BAgjPluz.js","_app/immutable/chunks/Bh9SJ0c4.js","_app/immutable/chunks/DjXz8rZ5.js","_app/immutable/chunks/BcXSdemF.js","_app/immutable/chunks/DPqTv93b.js","_app/immutable/chunks/CKhJwycS.js","_app/immutable/chunks/DOfy-Ia6.js","_app/immutable/chunks/Bx6yztZ2.js"];
export const stylesheets = ["_app/immutable/assets/search.Cr_XEt3h.css","_app/immutable/assets/ellipsis.BeFatHgM.css","_app/immutable/assets/arrow-left.PhfTV4nw.css","_app/immutable/assets/Library.C-cmKkHf.css"];
export const fonts = [];
