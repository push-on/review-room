import { d as spread_props } from "./server2.js";
import { i as Icon } from "./state.svelte.js";
// node_modules/@lucide/svelte/dist/icons/info.svelte
var __iconData = {
	"name": "info",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "10"
		}],
		["path", { "d": "M12 16v-4" }],
		["path", { "d": "M12 8h.01" }]
	]
};
__iconData.node;
function Info($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Info as t };

//# sourceMappingURL=info.js.map