import { f as spread_props } from "./server2.js";
import { lt as Icon } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/file-question-mark.svelte
var __iconData = {
	"name": "file-question-mark",
	"size": 24,
	"node": [
		["path", { "d": "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
		["path", { "d": "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
		["path", { "d": "M12 17h.01" }]
	],
	"aliases": ["file-question"]
};
__iconData.node;
function File_question_mark($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { File_question_mark as t };

