import "../../../../../../chunks/server2.js";
import { t as page } from "../../../../../../chunks/state.js";
import { t as Workspace } from "../../../../../../chunks/Workspace.js";
// src/routes/p/[pid]/a/[aid]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<!---->`);
		Workspace($$renderer, {
			project: data.project,
			aid: data.aid,
			owner: data.role === "owner",
			query: new URLSearchParams((page.shallow?.url ?? page.url).search)
		});
		$$renderer.push(`<!---->`);
	});
}
export { _page as default };

