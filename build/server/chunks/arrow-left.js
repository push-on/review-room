import { f as spread_props, r as attributes } from "./server2.js";
import { i as Control_hint, lt as Icon } from "./button.js";
// src/lib/components/app/Brand.svelte
function Brand($$renderer, $$props) {
	let { compact = false } = $$props;
	{
		function render($$renderer, attributes$1) {
			$$renderer.push(`<a${attributes({
				class: "wordmark",
				href: "/",
				...attributes$1,
				"aria-label": "Review Room library"
			}, "svelte-g5i90d", { compact })}><img src="/icon.svg" alt="" width="30" height="30" class="svelte-g5i90d"/> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (!compact) $$renderer.push(`<!--[0--><span>Review Room</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></a>`);
		}
		Control_hint($$renderer, {
			attributes: { title: "Review Room library" },
			render,
			$$slots: { render: true }
		});
	}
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

