import { Vt as escape_html, a as derived, f as stringify, jt as attr, s as ensure_array_like, t as attr_class } from "../../../../../../../chunks/server2.js";
import { n as goto } from "../../../../../../../chunks/navigation.js";
import { t as page } from "../../../../../../../chunks/state.js";
import { i as Tip, t as Pickers, u as Button } from "../../../../../../../chunks/Pickers.js";
import { a as Transport, i as ReviewStage, n as Composer, o as Volume_2, r as CommentsPanel, t as Arrow_left } from "../../../../../../../chunks/arrow-left.js";
import "../../../../../../../chunks/state.svelte.js";
import { i as media, o as userColor } from "../../../../../../../chunks/util.js";
// src/routes/p/[pid]/a/[aid]/compare/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let project = data.project;
		const asset = derived(() => project.assets.find((a) => a.id === data.aid) ?? data.project.assets.find((a) => a.id === data.aid));
		const vs = derived(() => asset().versions);
		const L = derived(() => vs().find((v) => v.n === Number(page.url.searchParams.get("l"))) ?? vs()[0]);
		const R = derived(() => vs().find((v) => v.n === Number(page.url.searchParams.get("r"))) ?? vs()[vs().length - 1]);
		const fps = derived(() => asset().fps || R().fps || 30);
		const composer = new Composer();
		let target = 0;
		let sound = "r";
		let sel = null;
		let filter = "all";
		let vl = void 0;
		let vr = void 0;
		let box = void 0;
		let dims = [[16, 9], [16, 9]];
		let time = 0;
		let paused = true;
		const fit = (i) => {
			const [w, h] = dims[i], s = Math.max(.01, Math.min(-24 / w, -32 / h));
			return {
				w: Math.floor(w * s),
				h: Math.floor(h * s)
			};
		};
		const openCounts = derived(() => Object.fromEntries(vs().map((v) => [v.n, project.comments.filter((c) => c.asset === asset().id && c.v === v.n && c.status === "open").length])));
		const byV = (n) => project.comments.filter((c) => c.asset === asset().id && c.v === n).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created));
		const cl = derived(() => byV(L().n));
		const cr = derived(() => byV(R().n));
		const numOf = (c) => (c.v === L().n ? cl() : cr()).indexOf(c) + 1;
		const markers = derived(() => [...cl(), ...cr()].map((c) => ({
			id: c.id,
			t: c.t,
			label: String(numOf(c)),
			color: userColor(c.author),
			dim: c.status === "resolved",
			title: `v${c.v} #${numOf(c)} ${c.author}: ${c.text}`
		})));
		function setTarget(n) {
			if (n === target) return;
			if (composer.marking) composer.clear();
			target = n;
		}
		function select(c) {
			setTarget(c.v);
			sel = c.id;
			document.querySelector(`[data-comment="${c.id}"]`)?.scrollIntoView({ block: "nearest" });
		}
		function lock() {
			if (composer.at === null) composer.at = time;
			sel = null;
			if (Math.abs(time - composer.at) > .5 / fps());
		}
		const go = (l, r) => goto(`?l=${l}&r=${r}`, { replaceState: true });
		function label($$renderer, n, side) {
			$$renderer.push(`<div class="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5"><span class="rounded-md bg-black/75 px-2 py-0.5 text-sm font-bold">v${escape_html(n)}</span> `);
			Tip($$renderer, {
				text: sound === side ? "Sound is from this side" : "Play sound from this side",
				children: ($$renderer) => {
					$$renderer.push(`<button${attr_class(`flex size-7 items-center justify-center rounded-md transition ${sound === side ? "bg-primary text-primary-foreground" : "bg-black/75 text-white/60 hover:text-white"}`)}${attr("aria-label", `Sound from v${stringify(n)}`)}>`);
					Volume_2($$renderer, { class: "size-4" });
					$$renderer.push(`<!----></button>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div>`);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px]"><section class="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0"><div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3">`);
			Tip($$renderer, {
				text: "Back to the player",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						href: `/p/${stringify(project.id)}/a/${stringify(asset().id)}?v=${stringify(R().n)}`,
						"aria-label": "Back",
						children: ($$renderer) => {
							Arrow_left($$renderer, {});
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <h2 class="max-w-[28%] truncate text-lg font-semibold">${escape_html(asset().title)}</h2> `);
			Pickers($$renderer, {
				kind: "version",
				value: L().n,
				versions: vs(),
				counts: openCounts(),
				onpick: (n) => go(n, R().n)
			});
			$$renderer.push(`<!----> <span class="text-muted-foreground">vs</span> `);
			Pickers($$renderer, {
				kind: "version",
				value: R().n,
				versions: vs(),
				counts: openCounts(),
				keys: true,
				onpick: (n) => go(L().n, n)
			});
			$$renderer.push(`<!----> <span class="flex-1"></span> <span class="text-muted-foreground text-sm">Click a side to comment on it. Both play in sync.</span></div> <div class="flex min-h-0 flex-1 items-center justify-center gap-4 bg-black p-4"><!---->`);
			{
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like([L(), R()]);
				for (let i = 0, $$length = each_array.length; i < $$length; i++) {
					let v = each_array[i];
					const sz = fit(i);
					const side = i ? "r" : "l";
					$$renderer.push(`<div${attr_class(`relative transition ${target === v.n ? "outline-primary outline-2 outline-offset-4 outline" : "opacity-80 hover:opacity-100"}`)}>`);
					if (i === 0) {
						$$renderer.push("<!--[0-->");
						ReviewStage($$renderer, {
							src: media(project.id, asset().id, v.file),
							width: sz.w,
							height: sz.h,
							comments: cl(),
							numOf,
							composer,
							active: target === v.n,
							time,
							paused,
							fps: fps(),
							sel,
							filter,
							onsize: (w, h) => dims[0] = [w, h],
							ontoggle: () => void 0,
							onlock: lock,
							onactivate: () => setTarget(v.n),
							get video() {
								return vl;
							},
							set video($$value) {
								vl = $$value;
								$$settled = false;
							},
							children: ($$renderer) => {
								label($$renderer, v.n, side);
							},
							$$slots: { default: true }
						});
					} else {
						$$renderer.push("<!--[-1-->");
						ReviewStage($$renderer, {
							src: media(project.id, asset().id, v.file),
							width: sz.w,
							height: sz.h,
							comments: cr(),
							numOf,
							composer,
							active: target === v.n,
							time,
							paused,
							fps: fps(),
							sel,
							filter,
							onsize: (w, h) => dims[1] = [w, h],
							ontoggle: () => void 0,
							onlock: lock,
							onactivate: () => setTarget(v.n),
							get video() {
								return vr;
							},
							set video($$value) {
								vr = $$value;
								$$settled = false;
							},
							children: ($$renderer) => {
								label($$renderer, v.n, side);
							},
							$$slots: { default: true }
						});
					}
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!----></div> `);
			if (vl && vr) {
				$$renderer.push("<!--[0-->");
				Transport($$renderer, {
					videos: [vr, vl],
					audio: [vr],
					fps: fps(),
					duration: Math.max(L().dur || 0, R().dur || 0),
					markers: markers(),
					onmarker: (id) => select(project.comments.find((c) => c.id === id)),
					fullscreenEl: box,
					get time() {
						return time;
					},
					set time($$value) {
						time = $$value;
						$$settled = false;
					},
					get paused() {
						return paused;
					},
					set paused($$value) {
						paused = $$value;
						$$settled = false;
					}
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section> `);
			CommentsPanel($$renderer, {
				asset: asset(),
				scope: [L().n, R().n],
				current: target,
				target,
				targets: [L().n, R().n],
				ontarget: setTarget,
				fps: fps(),
				owner: data.role === "owner",
				composer,
				time,
				onselect: select,
				onseek: (t) => void 0,
				onpause: () => void 0,
				get project() {
					return project;
				},
				set project($$value) {
					project = $$value;
					$$settled = false;
				},
				get sel() {
					return sel;
				},
				set sel($$value) {
					sel = $$value;
					$$settled = false;
				},
				get filter() {
					return filter;
				},
				set filter($$value) {
					filter = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map