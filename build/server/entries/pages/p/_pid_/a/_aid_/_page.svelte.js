import { Vt as escape_html, a as derived, d as spread_props, f as stringify } from "../../../../../../chunks/server2.js";
import { n as goto } from "../../../../../../chunks/navigation.js";
import { t as page } from "../../../../../../chunks/state.js";
import { n as toast } from "../../../../../../chunks/toast-state.svelte.js";
import { i as Tip, n as STATUS_STYLE, t as Pickers, u as Button } from "../../../../../../chunks/Pickers.js";
import { a as Transport, i as ReviewStage, n as Composer, r as CommentsPanel, t as Arrow_left } from "../../../../../../chunks/arrow-left.js";
import { i as Icon } from "../../../../../../chunks/state.svelte.js";
import { i as media, o as userColor, r as api } from "../../../../../../chunks/util.js";
import { t as Info } from "../../../../../../chunks/info.js";
// node_modules/@lucide/svelte/dist/icons/columns-2.svelte
var __iconData = {
	"name": "columns-2",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "18",
		"x": "3",
		"y": "3",
		"rx": "2"
	}], ["path", { "d": "M12 3v18" }]],
	"aliases": ["columns"]
};
__iconData.node;
function Columns_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/p/[pid]/a/[aid]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let project = data.project;
		const asset = derived(() => project.assets.find((a) => a.id === data.aid) ?? data.project.assets.find((a) => a.id === data.aid));
		const latest = derived(() => asset().versions[asset().versions.length - 1].n);
		const version = derived(() => asset().versions.find((v) => v.n === Number(page.url.searchParams.get("v"))) ?? asset().versions[asset().versions.length - 1]);
		const vnum = derived(() => version().n);
		const fps = derived(() => asset().fps || version().fps || 30);
		const composer = new Composer();
		let sel = null;
		let filter = "all";
		let allVersions = false;
		let video = void 0;
		let time = 0;
		let paused = true;
		let vw = 16;
		let vh = 9;
		let box = void 0;
		const stage = derived(() => {
			const s = Math.max(.01, Math.min(-32 / vw, -32 / vh));
			return {
				w: Math.floor(vw * s),
				h: Math.floor(vh * s)
			};
		});
		const mine = derived(() => project.comments.filter((c) => c.asset === asset().id && c.v === vnum()).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created)));
		const numOf = (c) => mine().indexOf(c) + 1;
		const markers = derived(() => mine().map((c) => ({
			id: c.id,
			t: c.t,
			label: String(numOf(c)),
			color: userColor(c.author),
			dim: c.status === "resolved",
			title: `#${numOf(c)} ${c.author}: ${c.text}`
		})));
		const openCounts = derived(() => Object.fromEntries(asset().versions.map((v) => [v.n, project.comments.filter((c) => c.asset === asset().id && c.v === v.n && c.status === "open").length])));
		function select(c) {
			if (c.v !== vnum()) {
				goto(`?v=${c.v}&c=${c.id}`, { replaceState: true });
				return;
			}
			sel = c.id;
			document.querySelector(`[data-comment="${c.id}"]`)?.scrollIntoView({ block: "nearest" });
		}
		async function setStatus(s) {
			try {
				project = await api("PATCH", `/api/projects/${project.id}/assets/${asset().id}`, {
					status: s || "none",
					v: vnum()
				});
				toast.success(`v${vnum()}: ${STATUS_STYLE[s].label}`);
			} catch (e) {
				toast.error(e.message);
			}
		}
		function compare() {
			const ns = asset().versions.map((v) => v.n), other = vnum() === latest() ? ns[ns.length - 2] : latest();
			goto(`/p/${project.id}/a/${asset().id}/compare?l=${Math.min(other, vnum())}&r=${Math.max(other, vnum())}`);
		}
		function lock() {
			if (composer.at === null) composer.at = time;
			sel = null;
			if (Math.abs(time - composer.at) > .5 / fps());
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px]"><section class="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0"><div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3">`);
			Tip($$renderer, {
				text: "Back to the project",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						href: `/p/${stringify(project.id)}`,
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
				value: vnum(),
				versions: asset().versions,
				counts: openCounts(),
				keys: true,
				onpick: (n) => goto(`?v=${n}`, { replaceState: true })
			});
			$$renderer.push(`<!----> `);
			if (asset().versions.length > 1) {
				$$renderer.push("<!--[0-->");
				Tip($$renderer, {
					text: "Play two versions side by side",
					children: ($$renderer) => {
						Button($$renderer, {
							variant: "outline",
							onclick: compare,
							children: ($$renderer) => {
								Columns_2($$renderer, {});
								$$renderer.push(`<!---->Compare`);
							},
							$$slots: { default: true }
						});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <span class="flex-1"></span> `);
			Pickers($$renderer, {
				kind: "status",
				value: version().status || "",
				onpick: setStatus
			});
			$$renderer.push(`<!----></div> <div class="relative flex min-h-0 flex-1 items-center justify-center bg-black p-4"><!---->`);
			ReviewStage($$renderer, {
				src: media(project.id, asset().id, version().file),
				poster: version().poster ? media(project.id, asset().id, version().poster) : void 0,
				width: stage().w,
				height: stage().h,
				comments: mine(),
				numOf,
				composer,
				time,
				paused,
				fps: fps(),
				sel,
				filter,
				onsize: (w, h) => (vw = w, vh = h),
				ontoggle: () => void 0,
				onlock: lock,
				get video() {
					return video;
				},
				set video($$value) {
					video = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <div class="absolute right-3 bottom-3">`);
			Tip($$renderer, {
				side: "left",
				text: [
					version().w && version().h ? `${version().w}×${version().h}` : "",
					`${+fps().toFixed(2)} fps`,
					version().dur ? `${version().dur.toFixed(1)} s` : ""
				].filter(Boolean).join(" · "),
				children: ($$renderer) => {
					$$renderer.push(`<span class="flex size-7 items-center justify-center text-white/50 transition hover:text-white" role="img" aria-label="Video details">`);
					Info($$renderer, { class: "size-4" });
					$$renderer.push(`<!----></span>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></div> `);
			if (video) {
				$$renderer.push("<!--[0-->");
				Transport($$renderer, {
					videos: [video],
					fps: fps(),
					duration: version().dur || 0,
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
				scope: allVersions ? asset().versions.map((v) => v.n) : [vnum()],
				current: vnum(),
				target: vnum(),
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
				},
				get allVersions() {
					return allVersions;
				},
				set allVersions($$value) {
					allVersions = $$value;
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