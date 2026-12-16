import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/rotate-ccw.svelte
var __iconData = {
	"name": "rotate-ccw",
	"size": 24,
	"node": [["path", { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }], ["path", { "d": "M3 3v5h5" }]]
};
__iconData.node;
function Rotate_ccw($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Rotate_ccw as t };

