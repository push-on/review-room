import "../../../../chunks/server2.js";
import "../../../../chunks/navigation.js";
import { t as Library } from "../../../../chunks/Library.js";
import "../../../../chunks/button.js";
// src/routes/p/[pid]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		Library($$renderer, {
			owner: data.role === "owner",
			directory: data.directory,
			project: void 0 === data.project.id ? void 0 : data.project
		});
	});
}
export { _page as default };

