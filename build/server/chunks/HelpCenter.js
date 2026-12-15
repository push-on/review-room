import { Nt as attr, Ut as escape_html, c as ensure_array_like, f as spread_props, o as derived } from "./server2.js";
import { R as tick, j as Icon, t as Button } from "./button.js";
import { t as Folder_search } from "./folder-search.js";
import { a as Move_up_right, c as Range, i as Play, n as Rotate_ccw, o as Type, r as Pause, s as Pencil, t as Maximize } from "./maximize.js";
// node_modules/@lucide/svelte/dist/icons/shapes.svelte
var __iconData = {
	"name": "shapes",
	"size": 24,
	"node": [
		["path", { "d": "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" }],
		["rect", {
			"x": "3",
			"y": "14",
			"width": "7",
			"height": "7",
			"rx": "1"
		}],
		["circle", {
			"cx": "17.5",
			"cy": "17.5",
			"r": "3.5"
		}]
	]
};
__iconData.node;
function Shapes($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/HelpCenter.svelte
function HelpCenter($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { owner, version } = $$props;
		const clips = [
			{
				id: "find-file",
				name: "Files",
				icon: Folder_search,
				hint: "Right-click the review to show the current file in its folder."
			},
			{
				id: "tool-groups",
				name: "Tools",
				icon: Shapes,
				hint: "Click the corner of a tool to see related shapes."
			},
			{
				id: "brush",
				name: "Brush",
				icon: Pencil,
				hint: "With the pen selected, right-click and choose a dotted brush."
			},
			{
				id: "text",
				name: "Text",
				icon: Type,
				hint: "Choose Label from the text menu, type on the frame and press Enter."
			},
			{
				id: "line",
				name: "Lines",
				icon: Move_up_right,
				hint: "Right-click with the arrow tool to switch to a dashed line."
			}
		];
		const seconds = 6;
		const total = clips.length * seconds;
		const stepsPerSecond = 20;
		const clock = (n) => "0:" + String(Math.floor(n)).padStart(2, "0");
		let index = 0;
		let clip = derived(() => clips[index]);
		let position = 0;
		let video = null;
		let player;
		let playing = false;
		let failed = false;
		let expandable = false;
		let request = 0;
		async function fullscreen() {
			try {
				await player.requestFullscreen();
			} catch {
				expandable = false;
			}
		}
		async function play() {
			try {
				await video.play();
			} catch {}
		}
		async function seek(n, resume) {
			++request;
			const target = Math.min(clips.length - 1, Math.floor(n / seconds));
			position = n;
			index = target;
			failed = playing = false;
			await /* @__PURE__ */ tick();
		}
		function toggle() {
			if (failed || position >= total) seek(failed ? index * seconds : 0, true);
			else if (video.paused) play();
			else video.pause();
		}
		$$renderer.push(`<div class="heading svelte-j9k1e2"><h2 class="svelte-j9k1e2">What’s new</h2> <span class="svelte-j9k1e2">v${escape_html(version)}</span> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="player svelte-j9k1e2"><div class="screen svelte-j9k1e2"><!---->`);
		$$renderer.push(`<video${attr("src", "/help/" + clip().id + ".webm")} muted="" playsinline="" preload="metadata"${attr("aria-label", clip().hint)} class="svelte-j9k1e2"></video>`);
		$$renderer.push(`<!----> `);
		if (failed) {
			$$renderer.push(`<!--[0--><div class="failure svelte-j9k1e2"><p>${escape_html(clip().hint)}</p> `);
			Button($$renderer, {
				variant: "secondary",
				size: "sm",
				onclick: toggle,
				children: ($$renderer) => {
					Rotate_ccw($$renderer, {});
					$$renderer.push(`<!---->Retry video`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="controls svelte-j9k1e2">`);
		Button($$renderer, {
			size: "room",
			variant: "ghost",
			class: "icon",
			onclick: toggle,
			"aria-label": failed ? "Retry video" : position >= total ? "Replay videos" : playing ? "Pause" : "Play",
			children: ($$renderer) => {
				if (failed || position >= total) {
					$$renderer.push("<!--[0-->");
					Rotate_ccw($$renderer, {});
				} else if (playing) {
					$$renderer.push("<!--[1-->");
					Pause($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Play($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Range($$renderer, {
			compact: true,
			label: "Video progress",
			max: total * stepsPerSecond,
			value: Math.round(position * stepsPerSecond),
			format: (step) => clock(step / stepsPerSecond),
			oninput: (step) => seek(step / stepsPerSecond, !video.paused)
		});
		$$renderer.push(`<!----> <span class="mono">${escape_html(clock(position))} / ${escape_html(clock(total))}</span> `);
		if (expandable) {
			$$renderer.push("<!--[0-->");
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				onclick: fullscreen,
				"aria-label": "Fullscreen",
				children: ($$renderer) => {
					$$renderer.push("<!--[-1-->");
					Maximize($$renderer, {});
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div> <div role="group" aria-label="Videos" class="clips svelte-j9k1e2"><!--[-->`);
		const each_array = ensure_array_like(clips);
		for (let i = 0, $$length = each_array.length; i < $$length; i++) {
			let item = each_array[i];
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "chapter",
				"aria-pressed": i === index,
				onclick: () => seek(i * seconds, true),
				children: ($$renderer) => {
					if (item.icon) {
						$$renderer.push("<!--[-->");
						item.icon($$renderer, {});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(`${escape_html(item.name)}`);
				},
				$$slots: { default: true }
			});
		}
		$$renderer.push(`<!--]--></div> <p class="hint svelte-j9k1e2">${escape_html(clip().hint)}</p>`);
	});
}
export { HelpCenter as t };

