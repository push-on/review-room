import { t as error } from "./exports.js";
import { s as store } from "./app.js";
// src/routes/p/[pid]/a/[aid]/+page.server.ts
var load = ({ params }) => {
	const p = store.load(params.pid);
	if (!p) error(404, "No such project");
	if (!p.assets.some((a) => a.id === params.aid)) error(404, "This video is not in the project");
	return {
		project: p,
		aid: params.aid
	};
};
export { load as t };

//# sourceMappingURL=_page.server.js.map