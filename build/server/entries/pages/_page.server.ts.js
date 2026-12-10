import { s as store } from "../../chunks/app.js";
// src/routes/+page.server.ts
var load = () => ({ projects: store.ids().map((id) => store.summary(store.load(id))) });
export { load };

//# sourceMappingURL=_page.server.ts.js.map