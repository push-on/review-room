import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/copy.svelte
var __iconData = {
	"name": "copy",
	"size": 24,
	"node": [["rect", {
		"width": "14",
		"height": "14",
		"x": "8",
		"y": "8",
		"rx": "2",
		"ry": "2"
	}], ["path", { "d": "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]]
};
__iconData.node;
function Copy($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Copy as t };

