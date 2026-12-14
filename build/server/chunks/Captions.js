import { t as attr_class } from "./server2.js";
// src/lib/components/review/Captions.svelte
function Captions($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, time, raised } = $$props;
		$$renderer.push(`<div part="captions"${attr_class("svelte-342n8i", void 0, { "raised": raised })}></div>`);
	});
}
export { Captions as default };

