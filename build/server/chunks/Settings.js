import { Gt as escape_html, c as ensure_array_like, f as spread_props, i as await_block, o as derived } from "./server2.js";
import { t as Input } from "./input.js";
import { It as toast, a as Icon, dt as app, ft as panelNames, gt as resetLayout, mt as prefs, pt as panels, t as Button } from "./button.js";
import { t as Switch } from "./switch.js";
import { a as speedOptions, l as Label, o as volumeLabel, r as panelOptions, u as TaskProgress } from "./options.js";
import { n as Kbd } from "./tooltip.js";
import { i as Grid_3x3, n as ColorPicker, r as Sliders_horizontal, t as Zoom_in } from "./zoom-in.js";
import { t as Range } from "./Range.js";
import { t as Choice } from "./Choice.js";
import { n as Segments, r as Toggle_group_item } from "./undo-2.js";
import { t as Textarea } from "./textarea.js";
import { a as Dialog_description, n as Dialog_title, o as Dialog_content, t as Dialog } from "./dialog.js";
import { n as setMode, r as userPrefersMode } from "./dist.js";
import { t as NoticeIndicator } from "./NoticeIndicator.js";
import { t as X } from "./x.js";
import { n as Hard_drive, t as Clock_3 } from "./clock-3.js";
import { t as Trash } from "./trash.js";
import { t as Rotate_ccw } from "./rotate-ccw.js";
// node_modules/@lucide/svelte/dist/icons/expand.svelte
var __iconData$8 = {
	"name": "expand",
	"size": 24,
	"node": [
		["path", { "d": "m15 15 6 6" }],
		["path", { "d": "m15 9 6-6" }],
		["path", { "d": "M21 16v5h-5" }],
		["path", { "d": "M21 8V3h-5" }],
		["path", { "d": "M3 16v5h5" }],
		["path", { "d": "m3 21 6-6" }],
		["path", { "d": "M3 8V3h5" }],
		["path", { "d": "M9 9 3 3" }]
	]
};
__iconData$8.node;
function Expand($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$8 }]));
}
// node_modules/@lucide/svelte/dist/icons/circle-play.svelte
var __iconData$7 = {
	"name": "circle-play",
	"size": 24,
	"node": [["path", { "d": "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" }], ["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}]],
	"aliases": ["play-circle"]
};
__iconData$7.node;
function Circle_play($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$7 }]));
}
// node_modules/@lucide/svelte/dist/icons/hand.svelte
var __iconData$6 = {
	"name": "hand",
	"size": 24,
	"node": [
		["path", { "d": "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
		["path", { "d": "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
		["path", { "d": "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" }],
		["path", { "d": "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" }]
	]
};
__iconData$6.node;
function Hand($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// node_modules/@lucide/svelte/dist/icons/brush.svelte
var __iconData$5 = {
	"name": "brush",
	"size": 24,
	"node": [
		["path", { "d": "m11 10 3 3" }],
		["path", { "d": "M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z" }],
		["path", { "d": "M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031" }]
	]
};
__iconData$5.node;
function Brush($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// src/lib/components/app/ReviewPreferences.svelte
function ReviewPreferences($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<h3>Canvas and controls</h3> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "card-motion",
				children: ($$renderer) => {
					Expand($$renderer, { size: 17 });
					$$renderer.push(`<!---->Open from card`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "card-motion",
				"aria-label": "Open from card",
				"aria-describedby": "card-motion-hint",
				get checked() {
					return prefs.cardMotion;
				},
				set checked($$value) {
					prefs.cardMotion = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="card-motion-hint">Animate projects and reviews when opening or returning. Search and scroll position are preserved either way.</p></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-hide-paused",
				children: ($$renderer) => {
					Circle_play($$renderer, { size: 17 });
					$$renderer.push(`<!---->Hide controls on pause`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-hide-paused",
				"aria-label": "Hide controls on pause",
				get checked() {
					return prefs.hidePaused;
				},
				set checked($$value) {
					prefs.hidePaused = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im">Move the pointer or press Tab to bring them back. Pinned controls stay visible.</p></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-smooth",
				children: ($$renderer) => {
					Zoom_in($$renderer, { size: 17 });
					$$renderer.push(`<!---->Smooth zoom`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-smooth",
				"aria-label": "Smooth zoom",
				"aria-describedby": "review-smooth-hint",
				get checked() {
					return prefs.smoothZoom;
				},
				set checked($$value) {
					prefs.smoothZoom = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-smooth-hint">Scroll over a detail to zoom around it. Use `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->+`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> and `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->−`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to zoom from the centre.</p> <div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-flick",
				children: ($$renderer) => {
					Hand($$renderer, { size: 17 });
					$$renderer.push(`<!---->Flick panning`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-flick",
				"aria-label": "Flick panning",
				"aria-describedby": "review-flick-hint",
				get checked() {
					return prefs.flickPan;
				},
				set checked($$value) {
					prefs.flickPan = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-flick-hint">Flick with the middle button. Pause before release for precision. Click or press `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to stop.</p> `);
			if (prefs.flickPan) {
				$$renderer.push(`<!--[0--><div class="setting glide svelte-e4v0im"><span>Glide distance</span> `);
				Range($$renderer, {
					label: "Glide distance",
					min: 60,
					max: 140,
					step: 5,
					format: (n) => n + "%",
					get value() {
						return prefs.glide;
					},
					set value($$value) {
						prefs.glide = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="fine svelte-e4v0im">Both follow your app and system motion settings.</p></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-brush",
				children: ($$renderer) => {
					Brush($$renderer, { size: 17 });
					$$renderer.push(`<!---->Brush preview &amp; sizing`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-brush",
				"aria-label": "Brush preview and sizing",
				"aria-describedby": "review-brush-hint",
				get checked() {
					return prefs.brushPreview;
				},
				set checked($$value) {
					prefs.brushPreview = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-brush-hint">Use Pen `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->B`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->, Highlighter `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->U`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> or Stroke eraser `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->X`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->.
		Drag left to shrink or right to grow. `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> cancels.</p> `);
			if (prefs.brushPreview) {
				$$renderer.push(`<!--[0--><div class="setting svelte-e4v0im"><span>Resize brush</span> `);
				Choice($$renderer, {
					label: "Resize brush",
					options: [["Shift", "Shift + drag"], ["Alt", "Alt + drag"]],
					get value() {
						return prefs.brushSizeKey;
					},
					set value($$value) {
						prefs.brushSizeKey = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im">`);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->Alt`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> + `);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->[`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> or `);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->]`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> adjusts one step. Add Shift for five.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-aids",
				children: ($$renderer) => {
					Grid_3x3($$renderer, { size: 17 });
					$$renderer.push(`<!---->Review aids`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-aids",
				"aria-label": "Review aids",
				"aria-describedby": "review-aids-hint",
				get checked() {
					return prefs.reviewAids;
				},
				set checked($$value) {
					prefs.reviewAids = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-aids-hint">Click Rulers, then drag down from the top bar or right from the left bar to add a guide. Hover Safe zones for Social - Vertical posts and Social ads. Cycle grids with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->⇧ G`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->, check grayscale with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->⇧ D`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> and clear with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->.
		Press `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Q`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> for smart snapping or hold `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> during a drag to bypass it.
		In Select, `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> + click samples a colour. Drag with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to measure.</p></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// node_modules/@lucide/svelte/dist/icons/circle-question-mark.svelte
var __iconData$4 = {
	"name": "circle-question-mark",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "10"
		}],
		["path", { "d": "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
		["path", { "d": "M12 17h.01" }]
	],
	"aliases": ["help-circle", "circle-help"]
};
__iconData$4.node;
function Circle_question_mark($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/palette.svelte
var __iconData$3 = {
	"name": "palette",
	"size": 24,
	"node": [
		["path", { "d": "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" }],
		["circle", {
			"cx": "13.5",
			"cy": "6.5",
			"r": ".5",
			"fill": "currentColor"
		}],
		["circle", {
			"cx": "17.5",
			"cy": "10.5",
			"r": ".5",
			"fill": "currentColor"
		}],
		["circle", {
			"cx": "6.5",
			"cy": "12.5",
			"r": ".5",
			"fill": "currentColor"
		}],
		["circle", {
			"cx": "8.5",
			"cy": "7.5",
			"r": ".5",
			"fill": "currentColor"
		}]
	]
};
__iconData$3.node;
function Palette($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/sun.svelte
var __iconData$2 = {
	"name": "sun",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "4"
		}],
		["path", { "d": "M12 2v2" }],
		["path", { "d": "M12 20v2" }],
		["path", { "d": "m4.93 4.93 1.41 1.41" }],
		["path", { "d": "m17.66 17.66 1.41 1.41" }],
		["path", { "d": "M2 12h2" }],
		["path", { "d": "M20 12h2" }],
		["path", { "d": "m6.34 17.66-1.41 1.41" }],
		["path", { "d": "m19.07 4.93-1.41 1.41" }]
	]
};
__iconData$2.node;
function Sun($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/moon.svelte
var __iconData$1 = {
	"name": "moon",
	"size": 24,
	"node": [["path", { "d": "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" }]]
};
__iconData$1.node;
function Moon($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/monitor.svelte
var __iconData = {
	"name": "monitor",
	"size": 24,
	"node": [
		["rect", {
			"width": "20",
			"height": "14",
			"x": "2",
			"y": "3",
			"rx": "2"
		}],
		["line", {
			"x1": "8",
			"x2": "16",
			"y1": "21",
			"y2": "21"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "17",
			"y2": "21"
		}]
	]
};
__iconData.node;
function Monitor($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/Settings.svelte
function Settings($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { owner, version } = $$props;
		const items = [
			{
				id: "appearance",
				label: "Appearance",
				icon: Palette
			},
			{
				id: "playback",
				label: "Review",
				icon: Sliders_horizontal
			},
			{
				id: "help",
				label: "Help",
				icon: Circle_question_mark
			},
			{
				id: "storage",
				label: "Storage",
				icon: Hard_drive,
				admin: true
			},
			{
				id: "cleanup",
				label: "Cleanup",
				icon: Clock_3,
				admin: true
			},
			{
				id: "trash",
				label: "Trash",
				icon: Trash,
				admin: true
			}
		];
		const themes = [
			{
				id: "system",
				label: "System",
				icon: Monitor
			},
			{
				id: "light",
				label: "Light",
				icon: Sun
			},
			{
				id: "dark",
				label: "Dark",
				icon: Moon
			}
		];
		const tab = derived(() => app.dialog || "appearance");
		const layout = derived(() => prefs.layout[app.device]);
		function close() {
			app.dialog = null;
			app.destination = null;
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog) {
				$$renderer.push("<!--[-->");
				Dialog($$renderer, {
					open: true,
					onOpenChange: (value) => {
						if (!value) close();
					},
					children: ($$renderer) => {
						if (Dialog_content) {
							$$renderer.push("<!--[-->");
							Dialog_content($$renderer, {
								class: "room-settings",
								showCloseButton: false,
								children: ($$renderer) => {
									if (Dialog_description) {
										$$renderer.push("<!--[-->");
										Dialog_description($$renderer, {
											class: "sr-only",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Review Room preferences for this browser and library`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` <div class="settings-frame svelte-hnwmu7"><header class="svelte-hnwmu7">`);
									if (Dialog_title) {
										$$renderer.push("<!--[-->");
										Dialog_title($$renderer, {
											class: "settings-title",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Settings`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` <span class="spacer"></span> `);
									NoticeIndicator($$renderer, { settings: true });
									$$renderer.push(`<!----> `);
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "icon",
										"aria-label": "Close settings",
										title: "Close settings (Esc)",
										onclick: close,
										children: ($$renderer) => {
											X($$renderer, {});
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></header> <nav aria-label="Settings" class="svelte-hnwmu7"><!--[-->`);
									const each_array = ensure_array_like(items);
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let item = each_array[$$index];
										if (!item.admin || owner) {
											$$renderer.push("<!--[0-->");
											if (item.id === "storage") $$renderer.push(`<!--[0--><span class="kicker svelte-hnwmu7">Library</span>`);
											else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "menu-item" + (item.id === tab() ? " chosen" : ""),
												"aria-current": tab() === item.id ? "page" : void 0,
												onclick: () => {
													app.destination = null;
													app.dialog = item.id;
												},
												children: ($$renderer) => {
													if (item.icon) {
														$$renderer.push("<!--[-->");
														item.icon($$renderer, {});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(`${escape_html(item.label)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!---->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									}
									$$renderer.push(`<!--]--> <small class="svelte-hnwmu7">Review Room ${escape_html(version)}${escape_html("")}</small></nav> <div class="settings-body svelte-hnwmu7">`);
									if (tab() === "appearance") {
										$$renderer.push(`<!--[0--><h2>Appearance</h2> <p class="fine">Saved in this browser, across projects.</p> <div class="group-box"><div class="setting"><span>Theme</span> `);
										Segments($$renderer, {
											label: "Theme",
											value: userPrefersMode.current,
											onchange: (v) => setMode(v),
											children: ($$renderer) => {
												$$renderer.push(`<!--[-->`);
												const each_array_1 = ensure_array_like(themes);
												for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
													let theme = each_array_1[$$index_1];
													Toggle_group_item($$renderer, {
														value: theme.id,
														children: ($$renderer) => {
															if (theme.icon) {
																$$renderer.push("<!--[-->");
																theme.icon($$renderer, {});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(`${escape_html(theme.label)}`);
														},
														$$slots: { default: true }
													});
												}
												$$renderer.push(`<!--]-->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Accent colour `);
												Choice($$renderer, {
													label: "Accent colour",
													swatches: {
														blue: "#4285ed",
														gray: "#909090",
														graphite: "#606060",
														silver: "#bebebe"
													},
													options: [
														["blue", "Blue"],
														["gray", "Neutral"],
														["graphite", "Graphite"],
														["silver", "Silver"]
													],
													get value() {
														return prefs.accent;
													},
													set value($$value) {
														prefs.accent = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Video progress `);
												Choice($$renderer, {
													label: "Video progress",
													options: [
														["neutral", "Neutral"],
														["accent", "Match accent"],
														["silver", "Silver"]
													],
													get value() {
														return prefs.videoTrack;
													},
													set value($$value) {
														prefs.videoTrack = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Interface animations`);
												Switch($$renderer, {
													get checked() {
														return prefs.motion;
													},
													set checked($$value) {
														prefs.motion = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Image backdrop`);
												ColorPicker($$renderer, {
													label: "Image backdrop",
													get value() {
														return prefs.background;
													},
													set value($$value) {
														prefs.background = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> <h3>Workspace on this screen</h3> <div class="group-box">`);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Auto-hide idle controls`);
												Switch($$renderer, {
													get checked() {
														return prefs.autoHide;
													},
													set checked($$value) {
														prefs.autoHide = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> <!--[-->`);
										const each_array_2 = ensure_array_like(panels);
										for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
											let key = each_array_2[$$index_2];
											Label($$renderer, {
												class: "setting",
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(panelNames[key])} `);
													Choice($$renderer, {
														label: panelNames[key] + " visibility",
														options: panelOptions(key),
														get value() {
															return layout()[key];
														},
														set value($$value) {
															layout()[key] = $$value;
															$$settled = false;
														}
													});
													$$renderer.push(`<!---->`);
												},
												$$slots: { default: true }
											});
										}
										$$renderer.push(`<!--]--> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Notes width `);
												Range($$renderer, {
													label: "Notes width",
													min: 290,
													max: 600,
													step: 2,
													format: (n) => n + " px",
													get value() {
														return layout().width;
													},
													set value($$value) {
														layout().width = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										Button($$renderer, {
											size: "room",
											variant: "secondary",
											class: "btn",
											onclick: () => {
												resetLayout();
												toast.success("Layout reset");
											},
											children: ($$renderer) => {
												Rotate_ccw($$renderer, {});
												$$renderer.push(`<!---->Reset layout`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
									} else if (tab() === "playback") {
										$$renderer.push(`<!--[1--><h2>Review preferences</h2> <p class="fine">Your tools and playback settings on this device.</p> <div class="group-box">`);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Display name`);
												Input($$renderer, {
													class: "field",
													type: "text",
													maxlength: 40,
													placeholder: "Reviewer",
													get value() {
														return prefs.reviewer;
													},
													set value($$value) {
														prefs.reviewer = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Playback speed`);
												Choice($$renderer, {
													label: "Playback speed",
													options: speedOptions,
													get value() {
														return prefs.rate;
													},
													set value($$value) {
														prefs.rate = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Volume`);
												Range($$renderer, {
													label: "Volume",
													format: volumeLabel,
													get value() {
														return prefs.volume;
													},
													set value($$value) {
														prefs.volume = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Show waveform under video`);
												Switch($$renderer, {
													get checked() {
														return prefs.wave;
													},
													set checked($$value) {
														prefs.wave = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Thumbnail previews while seeking`);
												Switch($$renderer, {
													get checked() {
														return prefs.preview;
													},
													set checked($$value) {
														prefs.preview = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Show frame timecode`);
												Switch($$renderer, {
													get checked() {
														return prefs.frameClock;
													},
													set checked($$value) {
														prefs.frameClock = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Initial image zoom`);
												Choice($$renderer, {
													label: "Initial image zoom",
													options: [["fit", "Fit view"], ["native", "100%"]],
													get value() {
														return prefs.fit;
													},
													set value($$value) {
														prefs.fit = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> <h3>Drawing</h3> <div class="group-box">`);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Drawing tool shortcuts`);
												Switch($$renderer, {
													get checked() {
														return prefs.showToolKeys;
													},
													set checked($$value) {
														prefs.showToolKeys = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Text stamps `);
												Textarea($$renderer, {
													class: "field",
													rows: 3,
													value: prefs.stamps.join("\n"),
													placeholder: "One per line",
													onchange: (e) => prefs.stamps = e.currentTarget.value.split("\n").map((t) => t.trim().slice(0, 100)).filter(Boolean).slice(0, 20)
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										ReviewPreferences($$renderer, {});
										$$renderer.push(`<!---->`);
									} else if (tab() === "help") {
										$$renderer.push("<!--[2-->");
										await_block($$renderer, import("./HelpCenter2.js"), () => {
											TaskProgress($$renderer, {
												label: "Opening Help",
												delay: 150
											});
										}, ({ default: HelpCenter }) => {
											if (HelpCenter) {
												$$renderer.push("<!--[-->");
												HelpCenter($$renderer, {
													owner,
													version
												});
												$$renderer.push("<!--]-->");
											} else {
												$$renderer.push("<!--[!-->");
												$$renderer.push("<!--]-->");
											}
										});
										$$renderer.push(`<!--]-->`);
									} else if (owner) {
										$$renderer.push("<!--[3-->");
										await_block($$renderer, import("./Storage.js"), () => {
											TaskProgress($$renderer, {
												label: "Opening Storage",
												delay: 150
											});
										}, ({ default: Storage }) => {
											if (Storage) {
												$$renderer.push("<!--[-->");
												Storage($$renderer, { tab: tab() });
												$$renderer.push("<!--]-->");
											} else {
												$$renderer.push("<!--[!-->");
												$$renderer.push("<!--]-->");
											}
										});
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div></div>`);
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
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { Settings as default };

