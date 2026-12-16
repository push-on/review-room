import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/x.svelte
var __iconData = {
	"name": "x",
	"size": 24,
	"node": [["path", { "d": "M18 6 6 18" }], ["path", { "d": "m6 6 12 12" }]]
};
__iconData.node;
function X($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { X as t };

