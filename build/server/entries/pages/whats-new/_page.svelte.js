import { Ut as escape_html, l as head } from "../../../chunks/server2.js";
import { t as titlePrefix } from "../../../chunks/channel.js";
import { n as Brand, t as Arrow_left } from "../../../chunks/arrow-left.js";
import { t as HelpCenter } from "../../../chunks/HelpCenter.js";
import { t as Button } from "../../../chunks/button.js";
// src/routes/whats-new/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		head("16x2oej", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(titlePrefix)}Video guide · Review Room</title>`);
			});
		});
		$$renderer.push(`<main class="svelte-16x2oej"><header class="svelte-16x2oej">`);
		Brand($$renderer, {});
		$$renderer.push(`<!----> `);
		Button($$renderer, {
			size: "sm",
			variant: "ghost",
			href: data.from,
			children: ($$renderer) => {
				Arrow_left($$renderer, {});
				$$renderer.push(`<!---->${escape_html(data.from.includes("/a/") ? "Back to review" : data.from === "/" ? "Open library" : "Back to project")}`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></header> <section class="svelte-16x2oej">`);
		HelpCenter($$renderer, {
			owner: data.role === "owner",
			version: data.version
		});
		$$renderer.push(`<!----></section></main>`);
	});
}
export { _page as default };

