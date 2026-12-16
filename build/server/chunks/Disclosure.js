import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
import { a as Chevron_right, c as Collapsible_content, o as Collapsible, s as Collapsible_trigger } from "./shield-check.js";
// node_modules/@lucide/svelte/dist/icons/undo-2.svelte
var __iconData$2 = {
	"name": "undo-2",
	"size": 24,
	"node": [["path", { "d": "M9 14 4 9l5-5" }], ["path", { "d": "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }]]
};
__iconData$2.node;
function Undo_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/settings-2.svelte
var __iconData$1 = {
	"name": "settings-2",
	"size": 24,
	"node": [
		["path", { "d": "M14 17H5" }],
		["path", { "d": "M19 7h-9" }],
		["circle", {
			"cx": "17",
			"cy": "17",
			"r": "3"
		}],
		["circle", {
			"cx": "7",
			"cy": "7",
			"r": "3"
		}]
	]
};
__iconData$1.node;
function Settings_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/refresh-cw.svelte
var __iconData = {
	"name": "refresh-cw",
	"size": 24,
	"node": [
		["path", { "d": "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
		["path", { "d": "M21 3v5h-5" }],
		["path", { "d": "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
		["path", { "d": "M8 16H3v5" }]
	]
};
__iconData.node;
function Refresh_cw($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/Disclosure.svelte
function Disclosure($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { title, children, class: className = "", expand = false } = $$props;
		let open = false;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Collapsible) {
				$$renderer.push("<!--[-->");
				Collapsible($$renderer, {
					class: "disclosure " + className,
					get open() {
						return open;
					},
					set open($$value) {
						open = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						if (Collapsible_trigger) {
							$$renderer.push("<!--[-->");
							Collapsible_trigger($$renderer, {
								class: "disclosure-title",
								children: ($$renderer) => {
									title($$renderer);
									$$renderer.push(`<!---->`);
									Chevron_right($$renderer, { class: "arrow" });
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` `);
						if (Collapsible_content) {
							$$renderer.push("<!--[-->");
							Collapsible_content($$renderer, {
								children: ($$renderer) => {
									children($$renderer);
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					},
					$$slots: { default: true }
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { Undo_2 as i, Refresh_cw as n, Settings_2 as r, Disclosure as t };

