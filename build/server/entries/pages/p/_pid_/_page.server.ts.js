import { t as error } from "../../../../chunks/exports.js";
import { f as store } from "../../../../chunks/app.js";
// src/routes/p/[pid]/+page.server.ts
var load = ({ params }) => {
	const p = store.load(params.pid);
	if (!p) error(404, "No such project");
	return {
		directory: store.ids().map((id) => {
			const { id: key, title, parent } = store.snapshot(id);
			return {
				id: key,
				title,
				parent
			};
		}),
		project: store.view(p, "")
	};
};
export { load };

