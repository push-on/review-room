import { Gt as escape_html, f as spread_props } from "./server2.js";
import { Z as mergeProps, o as Tooltip_trigger, t as Button } from "./button.js";
import { i as Tooltip_content, n as Kbd, r as Tooltip } from "./tooltip.js";
// src/lib/components/app/ToolButton.svelte
function ToolButton($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { label, shortcut, hint, flyoutOnHover = false, side = "top", class: className = "", children, $$slots, $$events, ...rest } = $$props;
		function hintTrigger(props) {
			if (!flyoutOnHover) return props;
			const { onpointerenter, onpointermove, ...focusProps } = props;
			return focusProps;
		}
		if (Tooltip) {
			$$renderer.push("<!--[-->");
			Tooltip($$renderer, {
				children: ($$renderer) => {
					{
						function child($$renderer, { props }) {
							Button($$renderer, spread_props([mergeProps(hintTrigger(props), rest), {
								variant: "ghost",
								size: "room",
								class: "icon " + className,
								"aria-label": label,
								children: ($$renderer) => {
									children($$renderer);
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							}]));
						}
						if (Tooltip_trigger) {
							$$renderer.push("<!--[-->");
							Tooltip_trigger($$renderer, {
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
					if (Tooltip_content) {
						$$renderer.push("<!--[-->");
						Tooltip_content($$renderer, {
							class: "room-tip",
							side,
							sideOffset: 5,
							collisionPadding: 10,
							children: ($$renderer) => {
								$$renderer.push(`<!---->${escape_html(hint || label)}`);
								if (shortcut) {
									$$renderer.push("<!--[0-->");
									Kbd($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(shortcut)}`);
										},
										$$slots: { default: true }
									});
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
	});
}
export { ToolButton as t };

