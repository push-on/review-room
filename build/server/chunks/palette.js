import { Nt as attr, a as bind_props, c as ensure_array_like, f as spread_props, n as attr_style, o as derived, t as attr_class } from "./server2.js";
import { lt as Icon, t as Button } from "./button.js";
import { t as Input } from "./input.js";
import { i as Popover_content, n as Popover, r as Popover_trigger } from "./circle-question-mark.js";
import { u as Label } from "./options.js";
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
// node_modules/@lucide/svelte/dist/icons/zoom-in.svelte
var __iconData$5 = {
	"name": "zoom-in",
	"size": 24,
	"node": [
		["circle", {
			"cx": "11",
			"cy": "11",
			"r": "8"
		}],
		["line", {
			"x1": "21",
			"x2": "16.65",
			"y1": "21",
			"y2": "16.65"
		}],
		["line", {
			"x1": "11",
			"x2": "11",
			"y1": "8",
			"y2": "14"
		}],
		["line", {
			"x1": "8",
			"x2": "14",
			"y1": "11",
			"y2": "11"
		}]
	]
};
__iconData$5.node;
function Zoom_in($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/grid-3x3.svelte
var __iconData$4 = {
	"name": "grid-3x3",
	"size": 24,
	"node": [
		["rect", {
			"width": "18",
			"height": "18",
			"x": "3",
			"y": "3",
			"rx": "2"
		}],
		["path", { "d": "M3 9h18" }],
		["path", { "d": "M3 15h18" }],
		["path", { "d": "M9 3v18" }],
		["path", { "d": "M15 3v18" }]
	],
	"aliases": ["grid", "grid-3-x-3"]
};
__iconData$4.node;
function Grid_3x3($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/sliders-horizontal.svelte
var __iconData$3 = {
	"name": "sliders-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "M10 5H3" }],
		["path", { "d": "M12 19H3" }],
		["path", { "d": "M14 3v4" }],
		["path", { "d": "M16 17v4" }],
		["path", { "d": "M21 12h-9" }],
		["path", { "d": "M21 19h-5" }],
		["path", { "d": "M21 5h-7" }],
		["path", { "d": "M8 10v4" }],
		["path", { "d": "M8 12H3" }]
	]
};
__iconData$3.node;
function Sliders_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/pipette.svelte
var __iconData$2 = {
	"name": "pipette",
	"size": 24,
	"node": [
		["path", { "d": "m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12" }],
		["path", { "d": "m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z" }],
		["path", { "d": "m2 22 .414-.414" }]
	]
};
__iconData$2.node;
function Pipette($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// src/lib/components/app/ColorPicker.svelte
function ColorPicker($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { value = void 0, label, recent = [], onpreview, oncommit } = $$props;
		let open = false;
		let text = "";
		let valid = derived(() => /^#?[0-9a-f]{6}$/i.test(text));
		function choose(hex) {
			const normalized = hex.toLowerCase();
			if (normalized === value.toLowerCase()) return;
			value = normalized;
			onpreview?.(value);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Popover) {
				$$renderer.push("<!--[-->");
				Popover($$renderer, {
					get open() {
						return open;
					},
					set open($$value) {
						open = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						{
							function child($$renderer, { props }) {
								Button($$renderer, spread_props([props, {
									size: "room",
									variant: "ghost",
									class: "icon pigment",
									"aria-label": label,
									title: label,
									style: "--chosen:" + value,
									children: ($$renderer) => {
										Pipette($$renderer, {});
									},
									$$slots: { default: true }
								}]));
							}
							if (Popover_trigger) {
								$$renderer.push("<!--[-->");
								Popover_trigger($$renderer, {
									child,
									$$slots: { child: true }
								});
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
						}
						$$renderer.push(` `);
						if (Popover_content) {
							$$renderer.push("<!--[-->");
							Popover_content($$renderer, {
								class: "pop room-palette",
								"aria-label": label,
								sideOffset: 8,
								collisionPadding: 10,
								children: ($$renderer) => {
									$$renderer.push(`<div class="spectrum svelte-88zpl"><hex-color-picker${attr("color", value)} class="svelte-88zpl"></hex-color-picker> `);
									if (recent.length) {
										$$renderer.push(`<!--[0--><div class="recent svelte-88zpl" role="group" aria-label="Recent custom colours"><!--[-->`);
										const each_array = ensure_array_like(recent);
										for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
											let color = each_array[$$index];
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon",
												"aria-pressed": value === color,
												"aria-label": "Recent colour " + color,
												title: color,
												onclick: () => choose(color),
												children: ($$renderer) => {
													$$renderer.push(`<span${attr_class("svelte-88zpl", void 0, { "chosen": value === color })}${attr_style("", { background: color })}></span>`);
												},
												$$slots: { default: true }
											});
										}
										$$renderer.push(`<!--]--></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									Label($$renderer, {
										class: "hex",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Hex `);
											Input($$renderer, {
												"aria-label": "Hex colour",
												class: "field",
												type: "text",
												maxlength: 7,
												"aria-invalid": !valid(),
												oninput: (e) => {
													const next = e.currentTarget.value.trim();
													if (/^#?[0-9a-f]{6}$/i.test(next)) choose("#" + next.replace("#", ""));
												},
												get value() {
													return text;
												},
												set value($$value) {
													text = $$value;
													$$settled = false;
												}
											});
											$$renderer.push(`<!---->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									Button($$renderer, {
										size: "room",
										variant: "default",
										class: "action",
										disabled: !valid(),
										onclick: () => open = false,
										children: ($$renderer) => {
											$$renderer.push(`<!---->Done`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div>`);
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
		bind_props($$props, { value });
	});
}
// node_modules/@lucide/svelte/dist/icons/monitor.svelte
var __iconData$1 = {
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
__iconData$1.node;
function Monitor($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/palette.svelte
var __iconData = {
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
__iconData.node;
function Palette($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Grid_3x3 as a, Sliders_horizontal as i, Monitor as n, Zoom_in as o, ColorPicker as r, Hand as s, Palette as t };

