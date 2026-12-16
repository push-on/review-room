import { Pt as clsx, a as bind_props, r as attributes } from "./server2.js";
import { s as cn } from "./button.js";
// src/lib/components/ui/kbd/kbd.svelte
function Kbd($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<kbd${attributes({
			"data-slot": "kbd",
			class: clsx(cn("bg-muted text-muted-foreground in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 h-5 w-fit min-w-5 gap-1 rounded-sm px-1 font-sans text-xs font-medium [&_svg:not([class*='size-'])]:size-3 pointer-events-none inline-flex items-center justify-center select-none", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></kbd>`);
		bind_props($$props, { ref });
	});
}
export { Kbd as t };

