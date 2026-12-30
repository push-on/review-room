import { f as spread_props } from "./server2.js";
import { a as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/pause.svelte
var __iconData$2 = {
	"name": "pause",
	"size": 24,
	"node": [["rect", {
		"x": "14",
		"y": "3",
		"width": "5",
		"height": "18",
		"rx": "1"
	}], ["rect", {
		"x": "5",
		"y": "3",
		"width": "5",
		"height": "18",
		"rx": "1"
	}]]
};
__iconData$2.node;
function Pause($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/maximize.svelte
var __iconData$1 = {
	"name": "maximize",
	"size": 24,
	"node": [
		["path", { "d": "M8 3H5a2 2 0 0 0-2 2v3" }],
		["path", { "d": "M21 8V5a2 2 0 0 0-2-2h-3" }],
		["path", { "d": "M3 16v3a2 2 0 0 0 2 2h3" }],
		["path", { "d": "M16 21h3a2 2 0 0 0 2-2v-3" }]
	]
};
__iconData$1.node;
function Maximize($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/audio-lines.svelte
var __iconData = {
	"name": "audio-lines",
	"size": 24,
	"node": [
		["path", { "d": "M2 10v3" }],
		["path", { "d": "M6 6v11" }],
		["path", { "d": "M10 3v18" }],
		["path", { "d": "M14 8v7" }],
		["path", { "d": "M18 5v13" }],
		["path", { "d": "M22 10v3" }]
	]
};
__iconData.node;
function Audio_lines($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Maximize as n, Pause as r, Audio_lines as t };

