import { o as derived } from "./server2.js";
import { dt as app } from "./button.js";
import { n as beforeNavigate } from "./navigation.js";
import "./input.js";
import { u as TaskProgress } from "./options.js";
import "./switch.js";
import "./dialog.js";
import "./link-horizontal.js";
import "./copy.js";
import "./check.js";
import "./Choice.js";
// src/lib/components/app/LocalMedia.svelte
function LocalMedia($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { request } = $$props;
		let percent = null;
		derived(() => 0);
		derived(() => !request.referenceFor && !request.relink && false);
		derived(() => request.relink ? "Relink original" : request.asset ? "Add a version" : request.referenceFor ? "Pin a reference" : "Open media");
		function close() {
			app.localRequest = null;
		}
		beforeNavigate(() => close());
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<!--[0--><div class="link-task svelte-pexe2z" role="status">`);
			TaskProgress($$renderer, {
				label: "Choosing files",
				percent,
				delay: 250
			});
			$$renderer.push(`<!----></div>`);
			$$renderer.push(`<!--]-->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { LocalMedia as default };

