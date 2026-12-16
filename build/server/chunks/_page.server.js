import { t as error } from "./exports.js";
import { d as store } from "./app.js";
// src/routes/p/[pid]/a/[aid]/+page.server.ts
var load = ({ params, locals }) => {
	const p = store.load(params.pid);
	if (!p) error(404, "No such project");
	if (!p.assets.some((a) => a.id === params.aid)) error(404, "This asset is not in the project");
	return {
		project: store.view(p, params.aid, locals.role === "owner"),
		aid: params.aid
	};
};
export { load as t };

