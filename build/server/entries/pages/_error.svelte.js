import { Pt as clsx, Ut as escape_html, a as bind_props, l as head, r as attributes } from "../../chunks/server2.js";
import { t as page } from "../../chunks/state.js";
import { _t as settings, r as tv, s as cn, t as Button } from "../../chunks/button.js";
import { t as File_question_mark } from "../../chunks/file-question-mark.js";
import { t as Trash } from "../../chunks/trash.js";
// src/lib/components/ui/empty/empty-content.svelte
function Empty_content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty-content",
			class: clsx(cn("gap-4 text-sm flex w-full max-w-sm min-w-0 flex-col items-center text-balance", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/empty/empty-description.svelte
function Empty_description($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty-description",
			class: clsx(cn("text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/empty/empty-header.svelte
function Empty_header($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty-header",
			class: clsx(cn("gap-2 flex max-w-sm flex-col items-center", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/empty/empty-media.svelte
var emptyMediaVariants = tv({
	base: "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
	variants: { variant: {
		default: "bg-transparent",
		icon: "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-6"
	} },
	defaultVariants: { variant: "default" }
});
function Empty_media($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, variant = "default", $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty-icon",
			"data-variant": variant,
			class: clsx(cn(emptyMediaVariants({ variant }), className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/empty/empty-title.svelte
function Empty_title($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty-title",
			class: clsx(cn("text-lg font-medium tracking-tight", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/empty/empty.svelte
function Empty($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "empty",
			class: clsx(cn("gap-4 rounded-lg border-dashed p-12 flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/routes/+error.svelte
function _error($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		head("1j96wlh", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Review unavailable · Review Room</title>`);
			});
		});
		$$renderer.push(`<main class="svelte-1j96wlh">`);
		if (Empty) {
			$$renderer.push("<!--[-->");
			Empty($$renderer, {
				children: ($$renderer) => {
					if (Empty_header) {
						$$renderer.push("<!--[-->");
						Empty_header($$renderer, {
							children: ($$renderer) => {
								if (Empty_media) {
									$$renderer.push("<!--[-->");
									Empty_media($$renderer, {
										variant: "icon",
										children: ($$renderer) => {
											File_question_mark($$renderer, {});
										},
										$$slots: { default: true }
									});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								$$renderer.push(` `);
								if (Empty_title) {
									$$renderer.push("<!--[-->");
									Empty_title($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(page.status === 404 ? "Review unavailable" : "Unable to open this review")}`);
										},
										$$slots: { default: true }
									});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								$$renderer.push(` `);
								if (Empty_description) {
									$$renderer.push("<!--[-->");
									Empty_description($$renderer, {
										children: ($$renderer) => {
											if (page.status === 404) $$renderer.push(`<!--[0-->This link may refer to a review that was moved to Trash. Check the library or ask the owner for
					an updated link.`);
											else $$renderer.push(`<!--[-1-->${escape_html(page.error?.message || "Please try again.")}`);
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
							},
							$$slots: { default: true }
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(` `);
					if (Empty_content) {
						$$renderer.push("<!--[-->");
						Empty_content($$renderer, {
							children: ($$renderer) => {
								$$renderer.push(`<div class="flex flex-wrap justify-center gap-2">`);
								Button($$renderer, {
									href: "/",
									class: "action",
									children: ($$renderer) => {
										$$renderer.push(`<!---->Open library`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								if (page.data.role === "owner" && page.status === 404) {
									$$renderer.push("<!--[0-->");
									Button($$renderer, {
										variant: "secondary",
										class: "btn",
										onclick: () => settings("trash"),
										children: ($$renderer) => {
											Trash($$renderer, {});
											$$renderer.push(`<!---->Check Trash`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></div>`);
							},
							$$slots: { default: true }
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		$$renderer.push(`</main>`);
	});
}
export { _error as default };

