import { a as bind_props, c as ensure_array_like, f as spread_props, n as attr_style, o as derived, r as attributes, u as props_id } from "./server2.js";
import { M as createBitsAttrs, V as attachRef, Wt as STATUS, X as mergeProps, _ as createId, rt as boxWith, s as cn } from "./button.js";
import { d as kinds } from "./Choice.js";
// node_modules/bits-ui/dist/bits/label/label.svelte.js
var labelAttrs = createBitsAttrs({
	component: "label",
	parts: ["root"]
});
var LabelRootState = class LabelRootState {
	static create(opts) {
		return new LabelRootState(opts);
	}
	opts;
	attachment;
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef(this.opts.ref);
		this.onmousedown = this.onmousedown.bind(this);
	}
	onmousedown(e) {
		if (e.detail > 1) e.preventDefault();
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[labelAttrs.root]: "",
		onmousedown: this.onmousedown,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/bits-ui/dist/bits/label/components/label.svelte
function Label$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, for: forProp, $$slots, $$events, ...restProps } = $$props;
		const rootState = LabelRootState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, rootState.props, { for: forProp }));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><label${attributes({
				...mergedProps(),
				for: forProp
			})}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></label>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/progress/progress.svelte.js
var progressAttrs = createBitsAttrs({
	component: "progress",
	parts: ["root"]
});
var ProgressRootState = class ProgressRootState {
	static create(opts) {
		return new ProgressRootState(opts);
	}
	opts;
	attachment;
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef(this.opts.ref);
	}
	#props = derived(() => ({
		role: "progressbar",
		value: this.opts.value.current,
		"aria-valuemin": this.opts.min.current,
		"aria-valuemax": this.opts.max.current,
		"aria-valuenow": this.opts.value.current === null ? void 0 : this.opts.value.current,
		"data-value": this.opts.value.current === null ? void 0 : this.opts.value.current,
		"data-state": getProgressDataState(this.opts.value.current, this.opts.max.current),
		"data-max": this.opts.max.current,
		"data-min": this.opts.min.current,
		"data-indeterminate": this.opts.value.current === null ? "" : void 0,
		[progressAttrs.root]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
function getProgressDataState(value, max) {
	if (value === null) return "indeterminate";
	return value === max ? "loaded" : "loading";
}
// node_modules/bits-ui/dist/bits/progress/components/progress.svelte
function Progress$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { child, children, value = 0, max = 100, min = 0, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const rootState = ProgressRootState.create({
			value: boxWith(() => value),
			max: boxWith(() => max),
			min: boxWith(() => min),
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, rootState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><div${attributes({ ...mergedProps() })}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></div>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/progress/progress.svelte
function Progress($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, max = 100, segments, value, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Progress$1) {
				$$renderer.push("<!--[-->");
				Progress$1($$renderer, spread_props([
					{
						"data-slot": "progress",
						class: cn("bg-muted h-1.5 rounded-full relative flex w-full items-center overflow-x-hidden", className),
						value,
						max
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						},
						children: ($$renderer) => {
							if (segments) {
								$$renderer.push(`<!--[0--><!--[-->`);
								const each_array = ensure_array_like(segments);
								for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
									let segment = each_array[$$index];
									$$renderer.push(`<span data-slot="progress-segment"${attr_style("", {
										background: segment.color,
										width: 100 * segment.value / (max || 1) + "%"
									})}></span>`);
								}
								$$renderer.push(`<!--]-->`);
							} else $$renderer.push(`<!--[-1--><div data-slot="progress-indicator" class="bg-primary size-full flex-1 transition-all"${attr_style("", { transform: value == null ? void 0 : "translateX(-" + (100 - 100 * value / (max ?? 1)) + "%)" })}></div>`);
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					}
				]));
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
		bind_props($$props, { ref });
	});
}
// src/lib/components/app/TaskProgress.svelte
function TaskProgress($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { label, percent = null, delay = 0, quiet = false } = $$props;
		derived(() => percent == null ? null : Math.max(0, Math.min(100, Math.round(percent))));
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/components/ui/label/label.svelte
function Label($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Label$1) {
				$$renderer.push("<!--[-->");
				Label$1($$renderer, spread_props([
					{
						"data-slot": "label",
						class: cn("gap-2 text-sm leading-none font-medium group-data-[disabled=true]:opacity-50 peer-disabled:opacity-50 flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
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
		bind_props($$props, { ref });
	});
}
// src/lib/speed.js
/** Rates shared by the player, audio toolbar, context menu and preferences. */
var rates = [
	.25,
	.5,
	.75,
	1,
	1.25,
	1.5,
	1.75,
	2,
	2.5,
	3,
	4
];
/** Keyboard and +/- steps stop at each end. The compact single button cycles back to normal.
* @param {number} current
* @param {-1|0|1} direction
* @param {boolean} [cycle]
*/
function stepRate(current, direction, cycle = false) {
	if (!direction || !Number.isFinite(current)) return 1;
	if (direction < 0) return rates.findLast((n) => n < current) ?? rates[0];
	return rates.find((n) => n > current) ?? (cycle ? 1 : rates[rates.length - 1]);
}
// src/lib/client/options.ts
var panelOptions = (panel) => [
	["pinned", "Pinned"],
	["auto", panel === "filmstrip" ? "On click" : "Auto-hide"],
	["hidden", "Hidden"]
];
var speedOptions = rates.map((n) => [n, n + "×"]);
var modeOptions = [["link", "Link in place"], ["copy", "Save a snapshot"]];
var statusOptions = Object.entries(STATUS);
var kindOptions = [["", "All media"], ...Object.entries(kinds)];
var percent = (n) => Math.round(n * 100) + "%";
var volumeLabel = (n) => Math.round(n) + "%";
export { speedOptions as a, rates as c, TaskProgress as d, Progress as f, percent as i, stepRate as l, modeOptions as n, statusOptions as o, panelOptions as r, volumeLabel as s, kindOptions as t, Label as u };

