import { f as spread_props } from "./server2.js";
import { a as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/hard-drive.svelte
var __iconData$1 = {
	"name": "hard-drive",
	"size": 24,
	"node": [
		["path", { "d": "M10 16h.01" }],
		["path", { "d": "M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }],
		["path", { "d": "M21.946 12.013H2.054" }],
		["path", { "d": "M6 16h.01" }]
	]
};
__iconData$1.node;
function Hard_drive($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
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
export { Hard_drive as n, Clock_3 as t };

