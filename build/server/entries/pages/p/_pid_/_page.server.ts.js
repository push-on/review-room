import { t as error } from "../../../../chunks/exports.js";
import { d as store } from "../../../../chunks/app.js";
// src/routes/p/[pid]/+page.server.ts
var load = ({ params }) => {
	const p = store.load(params.pid);
	if (!p) error(404, "No such project");
	return { project: store.view(p, "") };
};
export { load };

