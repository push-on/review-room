import { Vt as escape_html, a as derived, d as spread_props, f as stringify, jt as attr, n as attr_style, s as ensure_array_like, t as attr_class } from "../../../../chunks/server2.js";
import { a as Card_header, i as Card_title, n as Film, o as Card_description, r as Card, t as Message_square } from "../../../../chunks/message-square.js";
import { c as Empty, f as Empty_header, i as media, l as Empty_title, n as ago, p as Empty_description, s as Badge, u as Empty_media } from "../../../../chunks/util.js";
import { n as STATUS_STYLE } from "../../../../chunks/Pickers.js";
import { i as Icon } from "../../../../chunks/state.svelte.js";
// src/lib/components/app/StatusBadge.svelte
function StatusBadge($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { status } = $$props;
		const s = derived(() => STATUS_STYLE[status || ""]);
		Badge($$renderer, {
			variant: "outline",
			class: `gap-1.5 text-sm font-normal ${stringify(status ? s().on : "")}`,
			children: ($$renderer) => {
				$$renderer.push(`<span${attr_class(`size-2 rounded-full ${stringify(s().dot)}`)}></span>${escape_html(status ? s().label : "No status")}`);
			},
			$$slots: { default: true }
		});
	});
}
// node_modules/@lucide/svelte/dist/icons/layers.svelte
var __iconData = {
	"name": "layers",
	"size": 24,
	"node": [
		["path", { "d": "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
		["path", { "d": "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
		["path", { "d": "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
	],
	"aliases": ["layers-3"]
};
__iconData.node;
function Layers($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/p/[pid]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let project = data.project;
		const openCount = (aid) => project.comments.filter((c) => c.asset === aid && c.status === "open").length;
		const latest = (a) => a.versions[a.versions.length - 1];
		$$renderer.push(`<div class="mx-auto grid max-w-7xl gap-6 p-6"><div class="flex flex-wrap items-baseline gap-3"><h1 class="text-3xl font-semibold tracking-tight">${escape_html(project.title)}</h1> <span class="text-muted-foreground">${escape_html(project.assets.length)} video${escape_html(project.assets.length === 1 ? "" : "s")}</span></div> `);
		if (project.assets.length) {
			$$renderer.push(`<!--[0--><div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5"><!--[-->`);
			const each_array = ensure_array_like(project.assets);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let a = each_array[$$index];
				const v = latest(a);
				$$renderer.push(`<a${attr("href", `/p/${stringify(project.id)}/a/${stringify(a.id)}`)} class="group">`);
				if (Card) {
					$$renderer.push("<!--[-->");
					Card($$renderer, {
						class: "gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20",
						children: ($$renderer) => {
							$$renderer.push(`<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat"${attr_style(v.poster ? `background-image:url('${media(project.id, a.id, v.poster)}')` : "")}>`);
							if (!v.poster) {
								$$renderer.push("<!--[0-->");
								Film($$renderer, { class: "text-muted-foreground size-9" });
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Badge($$renderer, {
								variant: "secondary",
								class: "absolute top-2.5 left-2.5 text-sm",
								children: ($$renderer) => {
									Layers($$renderer, {});
									$$renderer.push(`<!---->v${escape_html(v.n)}`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							if (openCount(a.id)) {
								$$renderer.push("<!--[0-->");
								Badge($$renderer, {
									class: "absolute top-2.5 right-2.5 text-sm",
									children: ($$renderer) => {
										Message_square($$renderer, {});
										$$renderer.push(`<!---->${escape_html(openCount(a.id))} open`);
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
													$$renderer.push(`<!---->${escape_html(a.title)}`);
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
												class: "flex flex-wrap items-center gap-2 text-sm",
												children: ($$renderer) => {
													StatusBadge($$renderer, { status: v.status });
													$$renderer.push(`<!---->`);
													if (v.dur) $$renderer.push(`<!--[0--><span>${escape_html(v.dur.toFixed(1))} s</span>`);
													else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--><span>${escape_html(ago(v.created))}</span>`);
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
												Film($$renderer, {});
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
												$$renderer.push(`<!---->No videos yet`);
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
												$$renderer.push(`<!---->The AI adds them with MCP <code>add_video</code>, or the CLI <code>add</code> command.`);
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