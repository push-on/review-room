import "../../chunks/server2.js";
import "../../chunks/navigation.js";
import { t as Library } from "../../chunks/Library.js";
import "../../chunks/button.js";
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		Library($$renderer, {
			owner: data.role === "owner",
			projects: data.projects
		});
	});
}
export { _page as default };

