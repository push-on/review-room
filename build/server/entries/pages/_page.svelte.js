import { Vt as escape_html, d as spread_props, f as stringify, jt as attr, n as attr_style, s as ensure_array_like } from "../../chunks/server2.js";
import "../../chunks/navigation.js";
import { a as Card_header, i as Card_title, n as Film, o as Card_description, r as Card, t as Message_square } from "../../chunks/message-square.js";
import { c as Empty, f as Empty_header, l as Empty_title, n as ago, p as Empty_description, s as Badge, u as Empty_media } from "../../chunks/util.js";
import { i as Icon } from "../../chunks/state.svelte.js";
// node_modules/@lucide/svelte/dist/icons/folder-open.svelte
var __iconData = {
	"name": "folder-open",
	"size": 24,
	"node": [["path", { "d": "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" }]]
};
__iconData.node;
function Folder_open($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<div class="mx-auto max-w-7xl p-6"><h1 class="mb-6 text-3xl font-semibold tracking-tight">Projects</h1> `);
		if (data.projects.length) {
			$$renderer.push(`<!--[0--><div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5"><!--[-->`);
			const each_array = ensure_array_like(data.projects);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let p = each_array[$$index];
				$$renderer.push(`<a${attr("href", `/p/${stringify(p.id)}`)} class="group">`);
				if (Card) {
					$$renderer.push("<!--[-->");
					Card($$renderer, {
						class: "gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20",
						children: ($$renderer) => {
							$$renderer.push(`<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat"${attr_style(p.poster ? `background-image:url('${p.poster}')` : "")}>`);
							if (!p.poster) {
								$$renderer.push("<!--[0-->");
								Film($$renderer, { class: "text-muted-foreground size-9" });
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (p.open) {
								$$renderer.push("<!--[0-->");
								Badge($$renderer, {
									class: "absolute top-2.5 right-2.5 text-sm",
									children: ($$renderer) => {
										Message_square($$renderer, {});
										$$renderer.push(`<!---->${escape_html(p.open)} open`);
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--></div> `);
							if (Card_header) {
								$$renderer.push("<!--[-->");
								Card_header($$renderer, {
									class: "py-4",
									children: ($$renderer) => {
										if (Card_title) {
											$$renderer.push("<!--[-->");
											Card_title($$renderer, {
												class: "truncate text-lg",
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(p.title)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(` `);
										if (Card_description) {
											$$renderer.push("<!--[-->");
											Card_description($$renderer, {
												class: "text-sm",
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(p.assets)} video${escape_html(p.assets === 1 ? "" : "s")} · updated ${escape_html(ago(p.updated))}`);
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
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
				$$renderer.push(`</a>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			if (Empty) {
				$$renderer.push("<!--[-->");
				Empty($$renderer, {
					class: "border border-dashed",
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
												Folder_open($$renderer, {});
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
												$$renderer.push(`<!---->No projects yet`);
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
												$$renderer.push(`<!---->Videos are added by the AI (MCP <code>add_video</code>) or the CLI: <code>node bin/reviewroom.js add cut.mp4 --project "Name"</code>`);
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
					},
					$$slots: { default: true }
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map