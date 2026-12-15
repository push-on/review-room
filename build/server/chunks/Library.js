import { Nt as attr, Ut as escape_html, c as ensure_array_like, f as spread_props, l as head, o as derived, t as attr_class } from "./server2.js";
import { C as errorText, L as onDestroy, N as toast, R as tick, S as clock, _ as STATUS, c as protect, f as toggleLibraryFavorite, i as app, j as Icon, s as prefs, t as Button, u as settings, v as ago, w as media, x as bytes } from "./button.js";
import { A as still, C as Image, D as kinds, E as kindOf, I as Label, L as Circle_question_mark, M as Toggle_group_item, R as Input, S as Images, T as Film, a as Collapsible_trigger, f as statusOptions, g as Choice, i as Collapsible, j as Segments, n as Shield_check, o as Collapsible_content, r as Chevron_right, s as kindOptions, t as Search, v as Check, w as Audio_lines, x as MediaIcon, z as X } from "./search.js";
import { C as Pin_off, E as Kbd, S as Panel_left_close, T as ToolButton, a as Menu, b as Context_menu_item, d as Context_menu_trigger, g as Context_menu_separator, h as Context_menu_shortcut, i as Settings, n as Message_square, o as FileActions, r as Star, t as Ellipsis, u as Context_menu, w as Pin, x as Context_menu_content } from "./ellipsis.js";
import { i as Triangle_exclamation_point, n as Hard_drive, t as Clock_3 } from "./clock-3.js";
import { i as invalidateAll, r as goto } from "./navigation.js";
import { n as Brand, t as Arrow_left } from "./arrow-left.js";
import { t as Trash } from "./trash.js";
// node_modules/@lucide/svelte/dist/icons/panel-left-open.svelte
var __iconData$5 = {
	"name": "panel-left-open",
	"size": 24,
	"node": [
		["rect", {
			"width": "18",
			"height": "18",
			"x": "3",
			"y": "3",
			"rx": "2"
		}],
		["path", { "d": "M9 3v18" }],
		["path", { "d": "m14 9 3 3-3 3" }]
	],
	"aliases": ["sidebar-open"]
};
__iconData$5.node;
function Panel_left_open($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/layout-grid.svelte
var __iconData$4 = {
	"name": "layout-grid",
	"size": 24,
	"node": [
		["rect", {
			"width": "7",
			"height": "7",
			"x": "3",
			"y": "3",
			"rx": "1"
		}],
		["rect", {
			"width": "7",
			"height": "7",
			"x": "14",
			"y": "3",
			"rx": "1"
		}],
		["rect", {
			"width": "7",
			"height": "7",
			"x": "14",
			"y": "14",
			"rx": "1"
		}],
		["rect", {
			"width": "7",
			"height": "7",
			"x": "3",
			"y": "14",
			"rx": "1"
		}]
	]
};
__iconData$4.node;
function Layout_grid($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/list.svelte
var __iconData$3 = {
	"name": "list",
	"size": 24,
	"node": [
		["path", { "d": "M3 5h.01" }],
		["path", { "d": "M3 12h.01" }],
		["path", { "d": "M3 19h.01" }],
		["path", { "d": "M8 5h13" }],
		["path", { "d": "M8 12h13" }],
		["path", { "d": "M8 19h13" }]
	]
};
__iconData$3.node;
function List($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/folder.svelte
var __iconData$2 = {
	"name": "folder",
	"size": 24,
	"node": [["path", { "d": "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]]
};
__iconData$2.node;
function Folder($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/link.svelte
var __iconData$1 = {
	"name": "link",
	"size": 24,
	"node": [
		["path", { "d": "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" }],
		["path", { "d": "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" }],
		["path", { "d": "m9 15 6-6" }]
	]
};
__iconData$1.node;
function Link($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/arrow-up-down.svelte
var __iconData = {
	"name": "arrow-up-down",
	"size": 24,
	"node": [
		["path", { "d": "m21 16-4 4-4-4" }],
		["path", { "d": "M17 20V4" }],
		["path", { "d": "m3 8 4-4 4 4" }],
		["path", { "d": "M7 4v16" }]
	]
};
__iconData.node;
function Arrow_up_down($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/Library.svelte
function Library($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { owner, projects = [], project } = $$props;
		const icons = {
			image: Image,
			video: Film,
			audio: Audio_lines,
			pair: Images
		};
		const buckets = [
			{
				name: "All projects",
				icon: Folder
			},
			{
				name: "Needs review",
				icon: Clock_3
			},
			{
				name: "Open notes",
				icon: Message_square
			},
			{
				name: "Favourites",
				icon: Star
			}
		];
		let search = null;
		let query = "";
		let sort = "Recent";
		let type = "";
		let status = "";
		let group = 0;
		const title = derived(() => project?.title || [
			"Projects",
			"Needs review",
			"Open notes",
			"Favourites"
		][group]);
		const all = derived(() => {
			if (!project) return projects.map((p) => ({
				label: p.title,
				href: "/p/" + p.id,
				open: p.open,
				first: p.first,
				poster: p.poster,
				updated: p.updated,
				detail: `${p.assets} ${p.assets === 1 ? "asset" : "assets"}`,
				favorite: p.id,
				target: { pid: p.id },
				kind: p.kind || "video",
				size: p.bytes || 0,
				needs: p.needs || 0,
				keep: p.keep
			}));
			const p = project;
			return p.assets.map((a) => {
				const v = a.versions.at(-1);
				const note = p.queue?.find((c) => c.asset === a.id);
				const href = "/p/" + p.id + "/a/" + a.id;
				return {
					label: a.title,
					href,
					open: a.open || 0,
					first: note ? href + "?v=" + note.v + "&c=" + note.id + "&queue=1" : "",
					poster: !v.unavailable && v.poster ? media(p.id, a.id, v.poster) : "",
					updated: v.activity || v.created,
					detail: v.w && v.h ? `${v.w} × ${v.h}` : v.rate ? `${v.rate / 1e3} kHz` : kinds[kindOf(v)],
					duration: still(v) ? void 0 : v.dur,
					version: v.n,
					source: v,
					favorite: p.id + "/" + a.id,
					target: {
						pid: p.id,
						aid: a.id
					},
					kind: kindOf(v),
					status: v.status,
					keep: a.keep || p.keep,
					linked: v.linked,
					missing: v.unavailable,
					size: a.versions.reduce((s, x) => s + (x.linked ? 0 : x.size), 0),
					needs: v.status === "needs-review" ? 1 : 0
				};
			});
		});
		const filter = (item, g) => g === 0 || g === 1 && !!item.needs || g === 2 && !!item.open || g === 3 && prefs.favorites.includes(item.favorite);
		const shown = derived(() => all().filter((item) => filter(item, group) && item.label.toLowerCase().includes(query.trim().toLowerCase()) && (!type || item.kind === type || type === "image" && item.kind === "pair") && (!status || item.status === status)).sort((a, b) => sort === "Name" ? a.label.localeCompare(b.label) : sort === "Size" ? b.size - a.size : sort === "Open notes" ? b.open - a.open : b.updated.localeCompare(a.updated)));
		const openCount = derived(() => all().reduce((n, item) => n + item.open, 0));
		derived(() => 0);
		const queue = derived(() => project?.queue?.[0]);
		let peek = false;
		let trigger = null;
		let timeout;
		const narrow = derived(() => app.device === "narrow");
		const auto = derived(() => !narrow() && prefs.librarySidebar === "auto");
		const sidebarOpen = derived(() => narrow() || prefs.librarySidebar === "pinned" || auto() && peek);
		const toggleLabel = derived(() => sidebarOpen() ? "Collapse library sidebar" : "Open library sidebar");
		onDestroy(() => clearTimeout(timeout));
		function showSidebar(open) {
			if (narrow()) return;
			clearTimeout(timeout);
			if (auto()) peek = open;
			else prefs.librarySidebar = open ? "pinned" : "collapsed";
			if (open) (/* @__PURE__ */ tick()).then(() => void 0);
			else trigger?.focus({ preventScroll: true });
		}
		function togglePin() {
			clearTimeout(timeout);
			prefs.librarySidebar = auto() ? "pinned" : "auto";
			peek = false;
			if (prefs.librarySidebar === "auto") trigger?.focus({ preventScroll: true });
		}
		function clear() {
			query = "";
			type = "";
			status = "";
			group = 0;
		}
		async function keep(item) {
			try {
				await protect(item.target, !item.keep);
				await invalidateAll();
				toast.success(item.keep ? "Protection removed" : "Protected from cleanup");
			} catch (e) {
				toast.error(errorText(e));
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			head("1e7uaob", $$renderer, ($$renderer) => {
				$$renderer.title(($$renderer) => {
					$$renderer.push(`<title>${escape_html("")}${escape_html(title())} · Review Room</title>`);
				});
			});
			if (Collapsible) {
				$$renderer.push("<!--[-->");
				Collapsible($$renderer, {
					open: sidebarOpen(),
					onOpenChange: showSidebar,
					children: ($$renderer) => {
						$$renderer.push(`<div${attr_class("library svelte-1e7uaob", void 0, {
							"auto": auto(),
							"collapsed": !sidebarOpen()
						})}>`);
						if (auto() && !peek) $$renderer.push(`<!--[0--><div class="reveal-edge svelte-1e7uaob" aria-hidden="true"></div>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (Collapsible_content) {
							$$renderer.push("<!--[-->");
							Collapsible_content($$renderer, {
								class: "sidebar-shell",
								forceMount: true,
								inert: !sidebarOpen(),
								children: ($$renderer) => {
									$$renderer.push(`<aside aria-label="Library navigation" class="svelte-1e7uaob"><div class="sidebar-head svelte-1e7uaob">`);
									Brand($$renderer, { compact: auto() });
									$$renderer.push(`<!----> <div class="sidebar-actions desktop-only svelte-1e7uaob">`);
									ToolButton($$renderer, {
										class: "small",
										label: auto() ? "Pin library sidebar" : "Auto-hide library sidebar",
										side: "bottom",
										onclick: togglePin,
										children: ($$renderer) => {
											if (auto()) {
												$$renderer.push("<!--[0-->");
												Pin($$renderer, {});
											} else {
												$$renderer.push("<!--[-1-->");
												Pin_off($$renderer, {});
											}
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									if (auto()) {
										$$renderer.push("<!--[0-->");
										ToolButton($$renderer, {
											class: "small",
											label: "Close library sidebar",
											side: "bottom",
											onclick: () => showSidebar(false),
											children: ($$renderer) => {
												X($$renderer, {});
											},
											$$slots: { default: true }
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div></div> <div class="navset svelte-1e7uaob"><span class="kicker svelte-1e7uaob">${escape_html(project ? "Project" : "Library")}</span> <!--[-->`);
									const each_array = ensure_array_like(buckets);
									for (let i = 0, $$length = each_array.length; i < $$length; i++) {
										let bucket = each_array[i];
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "menu-item" + (i === group ? " chosen" : ""),
											"aria-pressed": i === group,
											onclick: () => {
												clear();
												group = i;
											},
											children: ($$renderer) => {
												if (bucket.icon) {
													$$renderer.push("<!--[-->");
													bucket.icon($$renderer, { class: "library-icon tone-" + i });
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
												$$renderer.push(`${escape_html(i === 0 && project ? "All assets" : bucket.name)} <span class="count svelte-1e7uaob">${escape_html(i === 2 ? openCount() : all().filter((row) => filter(row, i)).length)}</span>`);
											},
											$$slots: { default: true }
										});
									}
									$$renderer.push(`<!--]--></div> `);
									if (project) {
										$$renderer.push(`<!--[0--><div class="navset desktop-only svelte-1e7uaob"><span class="kicker svelte-1e7uaob">Media</span> <!--[-->`);
										const each_array_1 = ensure_array_like([
											"video",
											"image",
											"audio"
										]);
										for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
											let k = each_array_1[$$index_1];
											const Icon = icons[k];
											Button($$renderer, {
												"data-media": k,
												size: "room",
												variant: "ghost",
												class: "menu-item" + (type === k ? " chosen" : ""),
												onclick: () => type = type === k ? "" : k,
												children: ($$renderer) => {
													if (Icon) {
														$$renderer.push("<!--[-->");
														Icon($$renderer, {});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(`${escape_html(kinds[k])}`);
												},
												$$slots: { default: true }
											});
										}
										$$renderer.push(`<!--]--></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="spacer"></div> `);
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "menu-item desktop-only",
										onclick: () => settings(),
										children: ($$renderer) => {
											Settings($$renderer, {});
											$$renderer.push(`<!---->Settings`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></aside>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` <main class="svelte-1e7uaob"><header class="svelte-1e7uaob">`);
						if (Collapsible_trigger) {
							$$renderer.push("<!--[-->");
							Collapsible_trigger($$renderer, {
								class: "icon desktop-only sidebar-toggle",
								"aria-label": toggleLabel(),
								"aria-keyshortcuts": "Control+B Meta+B",
								title: toggleLabel() + " · Ctrl / ⌘ B",
								get ref() {
									return trigger;
								},
								set ref($$value) {
									trigger = $$value;
									$$settled = false;
								},
								children: ($$renderer) => {
									if (sidebarOpen()) {
										$$renderer.push("<!--[0-->");
										Panel_left_close($$renderer, {});
									} else {
										$$renderer.push("<!--[-1-->");
										Panel_left_open($$renderer, {});
									}
									$$renderer.push(`<!--]-->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` <a href="/" class="crumb svelte-1e7uaob" aria-label="Project library">`);
						Arrow_left($$renderer, {});
						$$renderer.push(`<!---->${escape_html(project ? "Projects" : "Library")}</a> `);
						if (project) {
							$$renderer.push("<!--[0-->");
							Chevron_right($$renderer, { class: "sep" });
							$$renderer.push(`<!----><span class="cut svelte-1e7uaob">${escape_html(project.title)}</span>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <div class="spacer svelte-1e7uaob"></div> `);
						Label($$renderer, {
							class: "field search",
							children: ($$renderer) => {
								Search($$renderer, { class: "symbol" });
								$$renderer.push(`<!---->`);
								Input($$renderer, {
									"aria-label": "Search",
									type: "search",
									placeholder: project ? "Search assets" : "Search projects",
									get ref() {
										return search;
									},
									set ref($$value) {
										search = $$value;
										$$settled = false;
									},
									get value() {
										return query;
									},
									set value($$value) {
										query = $$value;
										$$settled = false;
									}
								});
								$$renderer.push(`<!---->`);
								if (!query) {
									$$renderer.push("<!--[0-->");
									Kbd($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->/`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (owner) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon mobile",
								title: "Storage",
								"aria-label": "Storage",
								onclick: () => settings("storage"),
								children: ($$renderer) => {
									Hard_drive($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon desktop-only",
							"aria-label": "Help",
							"aria-keyshortcuts": "?",
							title: "Help · ?",
							onclick: () => settings("help"),
							children: ($$renderer) => {
								Circle_question_mark($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon",
							title: "Settings",
							"aria-label": "Settings",
							onclick: () => settings(),
							children: ($$renderer) => {
								Settings($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></header> <section class="content svelte-1e7uaob"><div class="topline svelte-1e7uaob"><div class="heading svelte-1e7uaob">`);
						if (project) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								variant: "ghost",
								size: "room",
								class: "icon mobile",
								href: "/",
								title: "Projects",
								"aria-label": "All projects",
								children: ($$renderer) => {
									Arrow_left($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <h1 class="svelte-1e7uaob">${escape_html(title())}</h1> <span class="total svelte-1e7uaob">${escape_html(shown().length)}</span> `);
						if (owner && project) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon",
								title: "Project storage",
								"aria-label": "Project storage",
								onclick: () => settings("storage", { pid: project.id }),
								children: ($$renderer) => {
									Ellipsis($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></div> `);
						if (project && queue()) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								variant: "default",
								size: "room",
								class: "action",
								href: "/p/" + project.id + "/a/" + queue().asset + "?v=" + queue().v + "&c=" + queue().id + "&queue=1",
								children: ($$renderer) => {
									Message_square($$renderer, {});
									$$renderer.push(`<!---->Review ${escape_html(openCount())} open ${escape_html(openCount() === 1 ? "note" : "notes")}`);
									Chevron_right($$renderer, {});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></div> <div class="toolbar svelte-1e7uaob">`);
						if (project) {
							$$renderer.push("<!--[0-->");
							Choice($$renderer, {
								label: "Media type",
								options: kindOptions,
								media: true,
								get value() {
									return type;
								},
								set value($$value) {
									type = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!----> `);
							Choice($$renderer, {
								label: "Review status",
								options: [["", "All statuses"], ...statusOptions.filter(([k]) => k)],
								status: true,
								get value() {
									return status;
								},
								set value($$value) {
									status = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!---->`);
						} else $$renderer.push(`<!--[-1--><span class="muted svelte-1e7uaob">${escape_html(all().reduce((s, p) => s + p.needs, 0))} awaiting review <span class="middot svelte-1e7uaob">·</span> ${escape_html(openCount())} open ${escape_html(openCount() === 1 ? "note" : "notes")}</span>`);
						$$renderer.push(`<!--]--> <div class="spacer"></div> `);
						{
							function trigger($$renderer) {
								Arrow_up_down($$renderer, {});
								$$renderer.push(`<!----><span>${escape_html(sort)}</span>`);
							}
							function children($$renderer, close) {
								$$renderer.push(`<span class="kicker svelte-1e7uaob">Sort by</span> <!--[-->`);
								const each_array_2 = ensure_array_like([
									"Recent",
									"Name",
									"Size",
									"Open notes"
								]);
								for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
									let key = each_array_2[$$index_2];
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "menu-item",
										onclick: () => {
											sort = key;
											close();
										},
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(key)}<span class="spacer svelte-1e7uaob"></span>`);
											if (sort === key) {
												$$renderer.push("<!--[0-->");
												Check($$renderer, {});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									});
								}
								$$renderer.push(`<!--]-->`);
							}
							Menu($$renderer, {
								label: "Sort by",
								class: "btn sort",
								trigger,
								children,
								$$slots: {
									trigger: true,
									default: true
								}
							});
						}
						$$renderer.push(`<!----> `);
						Segments($$renderer, {
							label: "Layout",
							value: prefs.grid ? "grid" : "list",
							onchange: (v) => prefs.grid = v === "grid",
							children: ($$renderer) => {
								Toggle_group_item($$renderer, {
									value: "grid",
									"aria-label": "Grid view",
									title: "Grid view",
									children: ($$renderer) => {
										Layout_grid($$renderer, {});
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Toggle_group_item($$renderer, {
									value: "list",
									"aria-label": "List view",
									title: "List view",
									children: ($$renderer) => {
										List($$renderer, {});
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div> <div${attr_class("collection svelte-1e7uaob", void 0, { "rows": !prefs.grid })}>`);
						const each_array_3 = ensure_array_like(shown());
						if (each_array_3.length !== 0) {
							$$renderer.push("<!--[-->");
							for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
								let item = each_array_3[$$index_3];
								const KindIcon = icons[item.kind];
								const star = prefs.favorites.includes(item.favorite);
								if (Context_menu) {
									$$renderer.push("<!--[-->");
									Context_menu($$renderer, {
										children: ($$renderer) => {
											if (Context_menu_trigger) {
												$$renderer.push("<!--[-->");
												Context_menu_trigger($$renderer, {
													class: "library-trigger",
													children: ($$renderer) => {
														$$renderer.push(`<article${attr("data-media", item.kind)}${attr_class("svelte-1e7uaob", void 0, { "row": !prefs.grid })}><a${attr("href", item.href)} class="item svelte-1e7uaob"${attr("aria-label", item.label)}><div${attr_class("poster svelte-1e7uaob", void 0, { "sound": item.kind === "audio" })}>`);
														if (item.poster) $$renderer.push(`<!--[0--><img loading="lazy" decoding="async"${attr("src", item.poster)} alt="" class="svelte-1e7uaob"/>`);
														else if (item.missing) {
															$$renderer.push("<!--[1-->");
															Triangle_exclamation_point($$renderer, {});
														} else {
															$$renderer.push("<!--[-1-->");
															if (KindIcon) {
																$$renderer.push("<!--[-->");
																KindIcon($$renderer, {});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
														}
														$$renderer.push(`<!--]--> `);
														if (project && item.version) {
															$$renderer.push(`<!--[0--><span class="tag version svelte-1e7uaob"><span class="item-type svelte-1e7uaob" role="img"${attr("aria-label", kinds[item.kind])}${attr("title", kinds[item.kind])}>`);
															if (KindIcon) {
																$$renderer.push("<!--[-->");
																KindIcon($$renderer, {});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(`</span>v${escape_html(item.version)}</span>`);
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (item.duration) $$renderer.push(`<!--[0--><span class="tag duration mono svelte-1e7uaob">${escape_html(clock(item.duration))}</span>`);
														else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--></div> <div class="copy svelte-1e7uaob"><div class="name svelte-1e7uaob">`);
														if (!project) {
															$$renderer.push("<!--[0-->");
															Folder($$renderer, {});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> <strong class="cut svelte-1e7uaob">${escape_html(item.label)}</strong> `);
														if (item.keep) {
															$$renderer.push("<!--[0-->");
															Shield_check($$renderer, {});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (item.linked) {
															$$renderer.push("<!--[0-->");
															Link($$renderer, {});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--></div> <div class="info svelte-1e7uaob">`);
														if (item.missing) $$renderer.push(`<!--[0--><span class="danger">Missing source</span>`);
														else if (item.status !== void 0) $$renderer.push(`<!--[1--><span class="status-dot"${attr("data-status", item.status)}></span>${escape_html(STATUS[item.status])}`);
														else $$renderer.push(`<!--[-1-->${escape_html(item.detail)}`);
														$$renderer.push(`<!--]--> <span>·</span>${escape_html(ago(item.updated))}</div></div> `);
														if (!prefs.grid) {
															$$renderer.push(`<!--[0--><span class="list-meta svelte-1e7uaob">`);
															if (project) {
																$$renderer.push(`<!--[0--><span>`);
																MediaIcon($$renderer, {
																	kind: item.kind,
																	small: true
																});
																$$renderer.push(`<!----> v${escape_html(item.version)} · ${escape_html(item.detail)}</span>`);
															} else $$renderer.push("<!--[-1-->");
															$$renderer.push(`<!--]--> <span>${escape_html(item.linked ? "Linked · " : "")}${escape_html(bytes(item.size))}</span></span>`);
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--></a> `);
														if (item.open) {
															$$renderer.push(`<!--[0--><a class="open-count svelte-1e7uaob"${attr("href", item.first || item.href)} title="Jump to open notes"${attr("aria-label", item.open + (item.open === 1 ? " open note in " : " open notes in ") + item.label)}>`);
															Message_square($$renderer, {});
															$$renderer.push(`<!---->${escape_html(item.open)}</a>`);
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> <div class="actions svelte-1e7uaob">`);
														Button($$renderer, {
															size: "room",
															variant: "ghost",
															class: "icon small fav" + (star ? " star" : ""),
															title: star ? "Remove favourite" : "Favourite",
															"aria-label": "Favourite " + item.label,
															"aria-pressed": star,
															onclick: () => toggleLibraryFavorite(item.favorite),
															children: ($$renderer) => {
																Star($$renderer, {});
															},
															$$slots: { default: true }
														});
														$$renderer.push(`<!----> `);
														{
															function trigger($$renderer) {
																Ellipsis($$renderer, {});
															}
															function children($$renderer, close) {
																Button($$renderer, {
																	size: "room",
																	variant: "ghost",
																	class: "menu-item",
																	onclick: () => {
																		close();
																		goto(item.href);
																	},
																	children: ($$renderer) => {
																		Folder($$renderer, {});
																		$$renderer.push(`<!---->Open`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push(`<!----> `);
																Button($$renderer, {
																	size: "room",
																	variant: "ghost",
																	class: "menu-item",
																	onclick: () => {
																		toggleLibraryFavorite(item.favorite);
																		close();
																	},
																	children: ($$renderer) => {
																		Star($$renderer, {});
																		$$renderer.push(`<!---->${escape_html(star ? "Remove favourite" : "Add to favourites")}`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push(`<!----> `);
																if (owner) {
																	$$renderer.push(`<!--[0--><span class="hr"></span> `);
																	Button($$renderer, {
																		size: "room",
																		variant: "ghost",
																		class: "menu-item",
																		disabled: !!project?.keep,
																		onclick: () => {
																			close();
																			keep(item);
																		},
																		children: ($$renderer) => {
																			Shield_check($$renderer, {});
																			$$renderer.push(`<!---->${escape_html(item.keep ? "Remove protection" : "Protect from cleanup")}`);
																		},
																		$$slots: { default: true }
																	});
																	$$renderer.push(`<!----> `);
																	Button($$renderer, {
																		size: "room",
																		variant: "ghost",
																		class: "menu-item",
																		onclick: () => {
																			close();
																			settings("storage", item.target);
																		},
																		children: ($$renderer) => {
																			Hard_drive($$renderer, {});
																			$$renderer.push(`<!---->Manage storage`);
																		},
																		$$slots: { default: true }
																	});
																	$$renderer.push(`<!----> `);
																	Button($$renderer, {
																		size: "room",
																		variant: "destructive",
																		class: "menu-item danger",
																		disabled: !!item.keep,
																		onclick: () => {
																			close();
																			settings("storage", item.target);
																		},
																		children: ($$renderer) => {
																			Trash($$renderer, {});
																			$$renderer.push(`<!---->Move to Trash…`);
																		},
																		$$slots: { default: true }
																	});
																	$$renderer.push(`<!---->`);
																} else $$renderer.push("<!--[-1-->");
																$$renderer.push(`<!--]-->`);
															}
															Menu($$renderer, {
																label: "Options for " + item.label,
																class: "icon small",
																trigger,
																children,
																$$slots: {
																	trigger: true,
																	default: true
																}
															});
														}
														$$renderer.push(`<!----></div></article>`);
													},
													$$slots: { default: true }
												});
												$$renderer.push("<!--]-->");
											} else {
												$$renderer.push("<!--[!-->");
												$$renderer.push("<!--]-->");
											}
											$$renderer.push(` `);
											if (Context_menu_content) {
												$$renderer.push("<!--[-->");
												Context_menu_content($$renderer, {
													class: "pop room-context",
													collisionPadding: 8,
													preventScroll: false,
													children: ($$renderer) => {
														if (Context_menu_item) {
															$$renderer.push("<!--[-->");
															Context_menu_item($$renderer, {
																onSelect: () => goto(item.href),
																children: ($$renderer) => {
																	if (project) {
																		$$renderer.push("<!--[0-->");
																		if (KindIcon) {
																			$$renderer.push("<!--[-->");
																			KindIcon($$renderer, {});
																			$$renderer.push("<!--]-->");
																		} else {
																			$$renderer.push("<!--[!-->");
																			$$renderer.push("<!--]-->");
																		}
																	} else {
																		$$renderer.push("<!--[-1-->");
																		Folder($$renderer, {});
																	}
																	$$renderer.push(`<!--]-->Open`);
																},
																$$slots: { default: true }
															});
															$$renderer.push("<!--]-->");
														} else {
															$$renderer.push("<!--[!-->");
															$$renderer.push("<!--]-->");
														}
														$$renderer.push(` `);
														if (item.source && item.target.aid) {
															$$renderer.push("<!--[0-->");
															FileActions($$renderer, {
																owner,
																pid: item.target.pid,
																aid: item.target.aid,
																v: item.source
															});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (item.open) {
															$$renderer.push("<!--[0-->");
															if (Context_menu_item) {
																$$renderer.push("<!--[-->");
																Context_menu_item($$renderer, {
																	onSelect: () => goto(item.first || item.href),
																	children: ($$renderer) => {
																		Message_square($$renderer, {});
																		$$renderer.push(`<!---->Open notes`);
																		if (Context_menu_shortcut) {
																			$$renderer.push("<!--[-->");
																			Context_menu_shortcut($$renderer, {
																				children: ($$renderer) => {
																					$$renderer.push(`<!---->${escape_html(item.open)}`);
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
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (Context_menu_item) {
															$$renderer.push("<!--[-->");
															Context_menu_item($$renderer, {
																onSelect: () => toggleLibraryFavorite(item.favorite),
																children: ($$renderer) => {
																	Star($$renderer, {});
																	$$renderer.push(`<!---->${escape_html(star ? "Remove favourite" : "Add to favourites")}`);
																},
																$$slots: { default: true }
															});
															$$renderer.push("<!--]-->");
														} else {
															$$renderer.push("<!--[!-->");
															$$renderer.push("<!--]-->");
														}
														$$renderer.push(` `);
														if (owner) {
															$$renderer.push("<!--[0-->");
															if (Context_menu_separator) {
																$$renderer.push("<!--[-->");
																Context_menu_separator($$renderer, {});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(` `);
															if (Context_menu_item) {
																$$renderer.push("<!--[-->");
																Context_menu_item($$renderer, {
																	disabled: !!project?.keep,
																	onSelect: () => keep(item),
																	children: ($$renderer) => {
																		Shield_check($$renderer, {});
																		$$renderer.push(`<!---->${escape_html(item.keep ? "Remove protection" : "Protect from cleanup")}`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(` `);
															if (Context_menu_item) {
																$$renderer.push("<!--[-->");
																Context_menu_item($$renderer, {
																	onSelect: () => settings("storage", item.target),
																	children: ($$renderer) => {
																		Hard_drive($$renderer, {});
																		$$renderer.push(`<!---->Manage storage`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(` `);
															if (Context_menu_item) {
																$$renderer.push("<!--[-->");
																Context_menu_item($$renderer, {
																	variant: "destructive",
																	disabled: !!item.keep || !!project?.keep,
																	onSelect: () => settings("storage", item.target),
																	children: ($$renderer) => {
																		Trash($$renderer, {});
																		$$renderer.push(`<!---->Move to Trash…`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
														} else $$renderer.push("<!--[-1-->");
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
							}
						} else {
							$$renderer.push(`<!--[!--><div class="empty svelte-1e7uaob">`);
							if (!all().length) {
								$$renderer.push("<!--[0-->");
								Folder($$renderer, {});
								$$renderer.push(`<!----> <h2 class="svelte-1e7uaob">${escape_html(project ? "No media yet" : "Your review library is ready")}</h2> <p class="muted">${escape_html(owner ? "Ask your agent to add a finished video, image or audio file." : "New reviews will appear here.")}</p> `);
								if (owner) $$renderer.push(`<!--[0--><code class="svelte-1e7uaob">reviewroom add cut.mp4 --project "${escape_html(project?.title || "My project")}"</code>`);
								else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							} else {
								$$renderer.push("<!--[-1-->");
								Search($$renderer, {});
								$$renderer.push(`<!----> <h2 class="svelte-1e7uaob">No matches</h2> `);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn",
									onclick: clear,
									children: ($$renderer) => {
										X($$renderer, {});
										$$renderer.push(`<!---->Clear filters`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
							}
							$$renderer.push(`<!--]--></div>`);
						}
						$$renderer.push(`<!--]--></div></section></main></div>`);
					},
					$$slots: { default: true }
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { Library as t };

