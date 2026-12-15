import { Nt as attr, f as spread_props, t as attr_class } from "./server2.js";
import { j as Icon } from "./button.js";
// src/lib/components/app/Brand.svelte
function Brand($$renderer, $$props) {
	let { compact = false } = $$props;
	$$renderer.push(`<a${attr_class("wordmark svelte-g5i90d", void 0, { "compact": compact })} href="/" aria-label="Review Room library"${attr("title", "Review Room")}><img src="/icon.svg" alt="" width="30" height="30" class="svelte-g5i90d"/> `);
	$$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--> `);
	if (!compact) $$renderer.push(`<!--[0--><span>Review Room</span>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--></a>`);
}
// node_modules/@lucide/svelte/dist/icons/arrow-left.svelte
var __iconData = {
	"name": "arrow-left",
	"size": 24,
	"node": [["path", { "d": "m12 19-7-7 7-7" }], ["path", { "d": "M19 12H5" }]]
};
__iconData.node;
function Arrow_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Brand as n, Arrow_left as t };

