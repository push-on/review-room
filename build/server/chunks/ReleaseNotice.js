import { Gt as escape_html, c as ensure_array_like, o as derived, r as attributes, t as attr_class } from "./server2.js";
import { t as Button } from "./button.js";
import { t as page } from "./state.js";
import { t as ToolButton } from "./ToolButton.js";
import { t as X } from "./x.js";
import { g as Chevron_down } from "./Choice.js";
import { z as getIconContext } from "./input.js";
// node_modules/phosphor-svelte/lib/MegaphoneSimpleIcon.svelte
function MegaphoneSimpleIcon($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const ctx = getIconContext();
		let { children, $$slots, $$events, ...props } = $$props;
		let weight = derived(() => props.weight ?? ctx.weight ?? "regular");
		let color = derived(() => props.color ?? ctx.color ?? "currentColor");
		let size = derived(() => props.size ?? ctx.size ?? "1em");
		let mirrored = derived(() => props.mirrored ?? ctx.mirrored ?? false);
		function svgAttr(obj) {
			let { weight, color, size, mirrored, ...attrs } = obj;
			return attrs;
		}
		$$renderer.push(`<svg${attributes({
			xmlns: "http://www.w3.org/2000/svg",
			role: "img",
			width: size(),
			height: size(),
			fill: color(),
			transform: mirrored() ? "scale(-1, 1)" : void 0,
			viewBox: "0 0 256 256",
			...svgAttr(ctx),
			...svgAttr(props)
		}, void 0, void 0, void 0, 3)}>`);
		if (children) {
			$$renderer.push("<!--[0-->");
			children($$renderer);
			$$renderer.push(`<!---->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><rect width="256" height="256" fill="none"></rect>`);
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M229.7,82.84l-175.94-54-.16-.05A20,20,0,0,0,28,48V192a20,20,0,0,0,19.94,20,20.38,20.38,0,0,0,5.66-.81l.16,0,78.24-24V196a20,20,0,0,0,20,20h32a20,20,0,0,0,20-20V165.06l25.7-7.89A20.1,20.1,0,0,0,244,138V102A20.1,20.1,0,0,0,229.7,82.84ZM52,186.58V53.43L132,78V162ZM180,192H156V179.78l24-7.36Zm40-56.95-64,19.63V85.33L220,105Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M144,69.09V170.91L50.24,199.67A8,8,0,0,1,40,192V48a8,8,0,0,1,10.24-7.67Z" opacity="0.2"></path><path d="M228.54,86.66l-176.06-54A16,16,0,0,0,32,48V192a16,16,0,0,0,16,16,16,16,0,0,0,4.52-.65L136,181.73V192a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16v-29.9l28.54-8.75A16.09,16.09,0,0,0,240,138V102A16.09,16.09,0,0,0,228.54,86.66ZM136,165,48,192V48l88,27Zm48,27H152V176.82L184,167Zm40-54-.11,0L152,160.08V79.92l71.89,22,.11,0v36Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M228.54,86.66l-176.06-54A16,16,0,0,0,32,48V192a16,16,0,0,0,16,16,16,16,0,0,0,4.52-.65L136,181.73V192a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16v-29.9l28.54-8.75A16.09,16.09,0,0,0,240,138V102A16.09,16.09,0,0,0,228.54,86.66ZM184,192H152V176.82L184,167Zm40-54-.11,0L152,160.08V79.91L223.89,102l.11,0v36Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M228,88.59l-176.08-54A14,14,0,0,0,34,48V192a14,14,0,0,0,14,14,14.59,14.59,0,0,0,4-.59L138,179v13a14,14,0,0,0,14,14h32a14,14,0,0,0,14-14V160.62l30-9.19A14.07,14.07,0,0,0,238,138V102A14,14,0,0,0,228,88.59ZM48.56,193.92a2,2,0,0,1-1.76-.32A2,2,0,0,1,46,192V48a2,2,0,0,1,.8-1.6A2.05,2.05,0,0,1,48,46a1.79,1.79,0,0,1,.49.08L138,73.53v92.95ZM186,192a2,2,0,0,1-2,2H152a2,2,0,0,1-2-2V175.35l36-11Zm40-54a2,2,0,0,1-1.44,1.92l-.08,0L150,162.8V77.21l74.56,22.87A2,2,0,0,1,226,102Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M228.54,86.66l-176.06-54A16,16,0,0,0,32,48V192a16,16,0,0,0,16,16,16,16,0,0,0,4.52-.65L136,181.73V192a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16v-29.9l28.54-8.75A16.09,16.09,0,0,0,240,138V102A16.09,16.09,0,0,0,228.54,86.66ZM136,165,48,192V48l88,27Zm48,27H152V176.82L184,167Zm40-54-.11,0L152,160.08V79.92l71.89,22,.11,0v36Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M227.41,90.5l-176-54A12,12,0,0,0,36,48V192a12,12,0,0,0,12,12,12.41,12.41,0,0,0,3.45-.5L140,176.32V192a12,12,0,0,0,12,12h32a12,12,0,0,0,12-12V159.14l31.39-9.63A12.06,12.06,0,0,0,236,138V102A12,12,0,0,0,227.41,90.5ZM49.12,195.84A4,4,0,0,1,44,192V48a4,4,0,0,1,1.6-3.2A4,4,0,0,1,48,44a3.89,3.89,0,0,1,1.07.15L140,72.05V168ZM188,192a4,4,0,0,1-4,4H152a4,4,0,0,1-4-4V173.87l40-12.27Zm40-54a4,4,0,0,1-2.88,3.84l-.05,0L148,165.5v-91l77.12,23.66A4,4,0,0,1,228,102Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// src/lib/components/app/ReleaseNotice.svelte
function ReleaseNotice($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { history = false } = $$props;
		const lines = [
			"Organize work in subprojects and folders without changing review links.",
			"Compare two versions with the split button. Switch either side independently.",
			"Drop a reference image or video onto the viewer to compare in this tab without uploading it.",
			"Move comments with the top grip, resize from the left edge or pin them to the right. Add a comment just below the thread.",
			"Select review cards and move them to Trash with Delete. Shift+Delete asks before permanent removal. Original files stay in place.",
			"Spot Select, Highlighter and Arrow more easily with updated tool icons.",
			"Agents can inspect folder paths, organize reviews and prepare comparison links through MCP."
		];
		const version = derived(() => page.data.version);
		const key = derived(() => "rr:release:" + page.data.library);
		let visible = false;
		let expanded = false;
		function dismiss() {
			visible = false;
			try {
				localStorage.setItem(key(), version());
			} catch {}
		}
		if (lines.length && (visible || history)) {
			$$renderer.push(`<!--[0--><section${attr_class("release svelte-5dxcvx", void 0, { "history": history })} aria-label="Release notes"><div class="row svelte-5dxcvx">`);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: "read",
				"aria-expanded": expanded,
				onclick: () => expanded = !expanded,
				children: ($$renderer) => {
					MegaphoneSimpleIcon($$renderer, {});
					$$renderer.push(`<!----><strong>What’s new in ${escape_html(version())}</strong> `);
					if (!history && !expanded) $$renderer.push(`<!--[0--><span class="summary svelte-5dxcvx">${escape_html(lines[0])}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Chevron_down($$renderer, { class: "chevron" });
					$$renderer.push(`<!---->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			if (!history) {
				$$renderer.push("<!--[0-->");
				ToolButton($$renderer, {
					label: "Dismiss update notice",
					side: "bottom",
					onclick: dismiss,
					children: ($$renderer) => {
						X($$renderer, {});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (expanded) {
				$$renderer.push(`<!--[0--><ul class="svelte-5dxcvx"><!--[-->`);
				const each_array = ensure_array_like(lines);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let line = each_array[$$index];
					$$renderer.push(`<li class="svelte-5dxcvx">${escape_html(line)}</li>`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
export { ReleaseNotice as t };

