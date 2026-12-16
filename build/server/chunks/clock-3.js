import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/clock-3.svelte
var __iconData = {
	"name": "clock-3",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "M12 6v6h4" }]]
};
__iconData.node;
function Clock_3($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Clock_3 as t };

