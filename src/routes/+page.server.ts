import { store } from '#lib/server/app.js';

export const load = () => ({ projects: store.ids().map((id) => store.summary(store.snapshot(id))) });
