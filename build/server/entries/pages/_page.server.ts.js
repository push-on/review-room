import { f as store } from "../../chunks/app.js";
// src/routes/+page.server.ts
var load = () => ({ projects: store.ids().map((id) => store.summary(store.snapshot(id))) });
export { load };

