import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/link-horizontal.svelte
var __iconData = {
	"name": "link-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "M9 17H7A5 5 0 0 1 7 7h2" }],
		["path", { "d": "M15 7h2a5 5 0 1 1 0 10h-2" }],
		["line", {
			"x1": "8",
			"x2": "16",
			"y1": "12",
			"y2": "12"
		}]
	],
	"aliases": ["link-2"]
};
__iconData.node;
function Link_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Link_horizontal as t };

