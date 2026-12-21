import { Ft as attr, Gt as escape_html, Ht as run, c as ensure_array_like, f as spread_props, l as head, n as attr_style, o as derived, r as attributes, t as attr_class } from "./server2.js";
import { t as titlePrefix } from "./channel.js";
import { t as Input } from "./input.js";
import { a as defaults, n as saveGrid, o as wavePath, r as savedGrid } from "./review-motion.js";
import { Bt as toast, Ct as toggleLibraryFavorite, Gt as api, Jt as clock, Ut as STATUS, Wt as ago, Xt as media, Yt as errorText, a as Icon, ft as onDestroy, ht as app, i as Control_hint, pt as tick, qt as bytes, t as Button, vt as prefs, xt as settings, yt as protect } from "./button.js";
import { a as Chevron_right, c as Collapsible_content, n as Checkbox, o as Collapsible, s as Collapsible_trigger, t as Shield_check } from "./shield-check.js";
import { C as Pin_off, S as Panel_left_close, T as ToolButton, a as Settings, b as Context_menu_item, d as Context_menu_trigger, g as Context_menu_separator, h as Context_menu_shortcut, i as File_plus_corner, n as Message_square, o as Menu, r as Star, s as FileActions, t as Ellipsis, u as Context_menu, w as Pin, x as Context_menu_content } from "./ellipsis.js";
import { a as MediaIcon, c as Audio_lines, d as kinds, h as Check, l as Film, m as still, o as Images, s as Image, t as Choice, u as kindOf } from "./Choice.js";
import { a as onNavigate, i as invalidateAll, r as goto } from "./navigation.js";
import { a as prepareSettings, r as confirmAction } from "./prompts.svelte.js";
import { d as TaskProgress, o as statusOptions, t as kindOptions, u as Label } from "./options.js";
import { i as Toggle_group_item, r as Segments, t as Hard_drive } from "./hard-drive.js";
import { n as Kbd } from "./tooltip.js";
import { a as NoticeIndicator, o as Folder_open, t as Circle_question_mark } from "./circle-question-mark.js";
import { n as Brand, t as Arrow_left } from "./arrow-left.js";
import { t as Clock_3 } from "./clock-3.js";
import { t as Trash } from "./trash.js";
import { t as Search } from "./search.js";
import { t as X } from "./x.js";
// node_modules/@lucide/svelte/dist/icons/panel-left-open.svelte
var __iconData$11 = {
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
__iconData$11.node;
function Panel_left_open($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$11 }]));
}
// src/lib/client/library-selection.js
/** @typedef {{left:number, top:number, width:number, height:number}} Box */
/** Shift uses the visible sort order. A missing anchor starts a new selection.
* @param {string[]} order @param {Set<string>} current @param {string} anchor
* @param {string} key @param {boolean} range @param {boolean} additive */
function pick(order, current, anchor, key, range, additive) {
	const start = order.indexOf(anchor);
	const end = order.indexOf(key);
	if (end < 0) return current;
	if (range && start >= 0) {
		const slice = order.slice(Math.min(start, end), Math.max(start, end) + 1);
		return new Set(additive ? [...current, ...slice] : slice);
	}
	const next = new Set(current);
	if (next.has(key)) next.delete(key);
	else next.add(key);
	return next;
}
// src/lib/client/library-removal.ts
var amount = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");
async function send(action, params) {
	const label = action === "restore" ? "Restoring from Trash" : params.permanent ? "Deleting permanently" : "Moving to Trash";
	app.libraryTasks.push({ label });
	const task = app.libraryTasks.at(-1);
	try {
		return await api("POST", "/api/storage", {
			action,
			...params
		});
	} finally {
		app.libraryTasks = app.libraryTasks.filter((entry) => entry !== task);
	}
}
async function refresh() {
	app.generation++;
	await invalidateAll();
}
async function undo(ids) {
	try {
		const result = await send("restore", { items: ids });
		if (result.done) toast.success(result.done + " restored");
		if (result.failures.length) toast.error(result.failures[0]);
		await refresh();
	} catch (error) {
		toast.error(errorText(error));
	}
}
/** Keep the exact targets shown at confirmation, even if a live update arrives. */
async function removeProjects(cards, permanent) {
	const scope = "project";
	if (!cards.length || cards.some((c) => c.locked || c.target.aid !== void 0 || c.target.v !== void 0)) return [];
	const items = cards.map((c) => ({
		...c.target,
		rev: c.rev
	}));
	const count = amount(items.length, scope);
	const titles = cards.slice(0, 2).map((card) => "“" + (card.label.length > 46 ? card.label.slice(0, 45) + "…" : card.label) + "”").join(", ") + (cards.length > 2 ? " and " + (cards.length - 2) + " more" : "");
	const versions = amount(cards.reduce((n, c) => n + c.versions, 0), "version");
	const notes = amount(cards.reduce((n, c) => n + c.notes, 0), "note");
	const message = titles + ". " + versions + ", " + notes + ", replies and any stored snapshots " + (permanent ? "will be deleted permanently. This cannot be undone." : "will move to Trash.") + " Original files stay where they are.";
	if (!await confirmAction(permanent ? "Delete " + count + " permanently?" : "Move " + count + " to Trash?", message, permanent ? "Delete permanently" : "Move to Trash")) return [];
	try {
		const result = await send("remove", {
			items,
			scope,
			permanent,
			confirm: permanent ? "permanently-delete" : void 0
		});
		if (result.trash.length) toast.success(amount(result.trash.length, scope) + " moved to Trash", {
			duration: 9e3,
			action: {
				label: "Undo",
				onClick: () => void undo(result.trash)
			}
		});
		const deleted = result.removed.length - result.pending;
		if (permanent && deleted) toast.success(amount(deleted, scope) + " deleted permanently · " + bytes(result.freed) + " freed");
		if (result.pending) toast.error(result.pending + " could not be fully deleted. Check Trash to retry.", { action: {
			label: "Trash",
			onClick: () => settings("trash")
		} });
		const skipped = items.length - result.removed.length;
		if (skipped) {
			const moved = new Set(result.removed);
			const failure = result.failures.find((f) => !moved.has(f.key));
			toast.error(skipped + " skipped", { description: failure?.message });
		}
		return result.removed;
	} catch (error) {
		toast.error(errorText(error));
		return [];
	} finally {
		await refresh().catch(() => toast.error("Refresh the library to see the latest changes."));
	}
}
// node_modules/@lucide/svelte/dist/icons/square-dashed-mouse-pointer.svelte
var __iconData$10 = {
	"name": "square-dashed-mouse-pointer",
	"size": 24,
	"node": [
		["path", { "d": "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" }],
		["path", { "d": "M5 3a2 2 0 0 0-2 2" }],
		["path", { "d": "M19 3a2 2 0 0 1 2 2" }],
		["path", { "d": "M5 21a2 2 0 0 1-2-2" }],
		["path", { "d": "M9 3h1" }],
		["path", { "d": "M9 21h2" }],
		["path", { "d": "M14 3h1" }],
		["path", { "d": "M3 9v1" }],
		["path", { "d": "M21 9v2" }],
		["path", { "d": "M3 14v1" }]
	],
	"aliases": ["mouse-pointer-square-dashed"]
};
__iconData$10.node;
function Square_dashed_mouse_pointer($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$10 }]));
}
// node_modules/@lucide/svelte/dist/icons/shredder.svelte
var __iconData$9 = {
	"name": "shredder",
	"size": 24,
	"node": [
		["path", { "d": "M4 13V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5" }],
		["path", { "d": "M14 2v5a1 1 0 0 0 1 1h5" }],
		["path", { "d": "M10 22v-5" }],
		["path", { "d": "M14 19v-2" }],
		["path", { "d": "M18 20v-3" }],
		["path", { "d": "M2 13h20" }],
		["path", { "d": "M6 20v-3" }]
	]
};
__iconData$9.node;
function Shredder($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$9 }]));
}
// node_modules/@lucide/svelte/dist/icons/loader-circle.svelte
var __iconData$8 = {
	"name": "loader-circle",
	"size": 24,
	"node": [["path", { "d": "M21 12a9 9 0 1 1-6.219-8.56" }]],
	"aliases": ["loader-2"]
};
__iconData$8.node;
function Loader_circle($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$8 }]));
}
// node_modules/@lucide/svelte/dist/icons/layout-grid.svelte
var __iconData$7 = {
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
__iconData$7.node;
function Layout_grid($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$7 }]));
}
// node_modules/@lucide/svelte/dist/icons/list.svelte
var __iconData$6 = {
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
__iconData$6.node;
function List($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// node_modules/@lucide/svelte/dist/icons/file-plus.svelte
var __iconData$5 = {
	"name": "file-plus",
	"size": 24,
	"node": [
		["path", { "d": "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
		["path", { "d": "M14 2v5a1 1 0 0 0 1 1h5" }],
		["path", { "d": "M9 15h6" }],
		["path", { "d": "M12 18v-6" }]
	]
};
__iconData$5.node;
function File_plus($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/archive.svelte
var __iconData$4 = {
	"name": "archive",
	"size": 24,
	"node": [
		["rect", {
			"width": "20",
			"height": "5",
			"x": "2",
			"y": "3",
			"rx": "1"
		}],
		["path", { "d": "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }],
		["path", { "d": "M10 12h4" }]
	]
};
__iconData$4.node;
function Archive($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/folder.svelte
var __iconData$3 = {
	"name": "folder",
	"size": 24,
	"node": [["path", { "d": "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]]
};
__iconData$3.node;
function Folder($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// src/lib/components/app/ProjectCover.svelte
function ProjectCover($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { tiles = [] } = $$props;
		$$renderer.push(`<div class="mosaic svelte-lnw7ps"${attr("data-count", tiles.length)} aria-hidden="true">`);
		const each_array = ensure_array_like(tiles);
		if (each_array.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let tile = each_array[$$index];
				$$renderer.push(`<div class="tile svelte-lnw7ps"${attr("data-preview-asset", tile.id)}${attr("data-media", tile.kind)}>`);
				if (tile.kind === "audio") $$renderer.push(`<!--[0--><svg viewBox="0 0 120 36" preserveAspectRatio="none" class="svelte-lnw7ps"><path${attr("d", wavePath)}></path></svg>`);
				else {
					$$renderer.push("<!--[-1-->");
					MediaIcon($$renderer, { kind: tile.kind });
				}
				$$renderer.push(`<!--]--> `);
				if (tile.poster) {
					$$renderer.push(`<!--[0--><!---->`);
					$$renderer.push(`<img${attr("src", tile.poster)} loading="lazy" decoding="async" alt="" draggable="false" class="svelte-lnw7ps" onerror="this.__e=event"/>`);
					$$renderer.push(`<!---->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			Folder_open($$renderer, {});
			$$renderer.push(`<!---->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/link.svelte
var __iconData$2 = {
	"name": "link",
	"size": 24,
	"node": [
		["path", { "d": "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" }],
		["path", { "d": "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" }],
		["path", { "d": "m9 15 6-6" }]
	]
};
__iconData$2.node;
function Link($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/triangle-exclamation-point.svelte
var __iconData$1 = {
	"name": "triangle-exclamation-point",
	"size": 24,
	"node": [
		["path", { "d": "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
		["path", { "d": "M12 9v4" }],
		["path", { "d": "M12 17h.01" }]
	],
	"aliases": ["alert-triangle", "triangle-alert"]
};
__iconData$1.node;
function Triangle_exclamation_point($$renderer, $$props) {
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
		const prior = run(() => savedGrid(project?.id ?? ""));
		let query = prior?.query ?? "";
		let sort = prior?.sort ?? "Recent";
		let type = prior?.type ?? "";
		let status = prior?.status ?? "";
		let group = prior?.group ?? 0;
		onNavigate(({ to }) => {
			if (project ? to?.params?.pid === project.id && to.params.aid : to?.params?.pid && !to.params.aid) saveGrid({
				pid: project?.id ?? "",
				query,
				sort,
				type,
				status,
				group
			});
		});
		const title = derived(() => project?.title || [
			"Projects",
			"Needs review",
			"Open notes",
			"Favourites"
		][group]);
		const all = derived(() => {
			if (!project) return projects.map((p) => ({
				label: p.title,
				rev: p.rev || 0,
				versions: p.versions,
				notes: p.notes,
				locked: !!p.keep || p.protectedMedia,
				href: "/p/" + p.id,
				open: p.open,
				first: p.first,
				preview: p.preview,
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
					rev: p.rev || 0,
					versions: a.versions.length,
					notes: a.notes || 0,
					locked: !!(a.keep || p.keep || a.versions.some((version) => version.keep)),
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
					size: a.versions.reduce((s, x) => s + (x.linked && !x.recoveryCopy ? 0 : x.size), 0),
					needs: v.status === "needs-review" ? 1 : 0
				};
			});
		});
		const filter = (item, g) => g === 0 || g === 1 && !!item.needs || g === 2 && !!item.open || g === 3 && prefs.favorites.includes(item.favorite);
		const shown = derived(() => all().filter((item) => filter(item, group) && item.label.toLowerCase().includes(query.trim().toLowerCase()) && (!type || item.kind === type || type === "image" && item.kind === "pair") && (!status || item.status === status)).sort((a, b) => sort === "Name" ? a.label.localeCompare(b.label) : sort === "Size" ? b.size - a.size : sort === "Open notes" ? b.open - a.open : b.updated.localeCompare(a.updated)));
		const openCount = derived(() => all().reduce((n, item) => n + item.open, 0));
		const nearLimit = derived(() => false);
		const space = derived(() => "");
		const trashSize = derived(() => "");
		const queue = derived(() => project?.queue?.[0]);
		let selection = /* @__PURE__ */ new Set();
		let anchor = "";
		let removing = false;
		const selectable = derived(() => owner && !project);
		const order = derived(() => selectable() ? shown().filter((item) => !item.locked).map((item) => item.favorite) : []);
		const chosen = derived(() => shown().filter((item) => selectable() && !item.locked && selection.has(item.favorite)));
		const full = derived(() => order().length > 0 && chosen().length === order().length);
		function select(keys) {
			selection = keys;
			anchor = keys.values().next().value || "";
		}
		function selectAll() {
			select(new Set(order()));
			if (shown().length > order().length) toast.info(shown().length - order().length + " protected · skipped");
		}
		function toggle(item, event) {
			if (!selectable() || removing || item.locked) return;
			selection = pick(order(), selection, anchor, item.favorite, !!event?.shiftKey, !!(event?.ctrlKey || event?.metaKey));
			if (!event?.shiftKey || !anchor) anchor = item.favorite;
		}
		async function remove(permanent, cards = chosen()) {
			if (!selectable() || removing || !cards.length) return;
			removing = true;
			try {
				const removed = new Set(await removeProjects(cards, permanent));
				if (removed.size) select(new Set([...selection].filter((key) => !removed.has(key))));
			} finally {
				removing = false;
			}
		}
		let peek = false;
		let trigger = null;
		let timeout;
		const narrow = derived(() => app.device === "narrow");
		const auto = derived(() => !narrow() && prefs.librarySidebar === "auto");
		const settingsInRail = derived(() => !narrow() && prefs.librarySidebar === "pinned");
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
		function chooseOriginal(asset, options = false) {
			if (owner && !app.localRequest) app.localRequest = {
				pid: project?.id,
				project: project?.title,
				asset,
				options
			};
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
					$$renderer.push(`<title>${escape_html(titlePrefix)}${escape_html(title())} · Review Room</title>`);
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
							"collapsed": !sidebarOpen(),
							"card-motion": prefs.motion && prefs.cardMotion
						})}${attr_style("", { "--press-scale": defaults.press })}>`);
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
									Brand($$renderer, { compact: !narrow() });
									$$renderer.push(`<!----></div> <div class="navset svelte-1e7uaob" role="group"${attr("aria-label", project ? "Asset filters" : "Project filters")}><!--[-->`);
									const each_array = ensure_array_like(buckets);
									for (let i = 0, $$length = each_array.length; i < $$length; i++) {
										let bucket = each_array[i];
										const label = i === 0 && project ? "All assets" : bucket.name;
										const count = i === 2 ? openCount() : all().filter((row) => filter(row, i)).length;
										ToolButton($$renderer, {
											class: "library-filter",
											label,
											hint: label + " · " + count,
											"aria-description": String(count),
											"aria-pressed": i === group,
											side: narrow() ? "bottom" : "right",
											onclick: () => {
												clear();
												group = i;
											},
											children: ($$renderer) => {
												if (bucket.icon) {
													$$renderer.push("<!--[-->");
													bucket.icon($$renderer, { class: "tone-" + i });
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
											},
											$$slots: { default: true }
										});
									}
									$$renderer.push(`<!--]--></div> `);
									if (project) {
										$$renderer.push(`<!--[0--><div class="navset desktop-only svelte-1e7uaob" role="group" aria-label="Media filters"><!--[-->`);
										const each_array_1 = ensure_array_like([
											"video",
											"image",
											"audio"
										]);
										for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
											let k = each_array_1[$$index_1];
											const Icon = icons[k];
											ToolButton($$renderer, {
												class: "type-filter",
												"data-media": k,
												label: kinds[k],
												"aria-pressed": type === k,
												side: "right",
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
												},
												$$slots: { default: true }
											});
										}
										$$renderer.push(`<!--]--></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="spacer desktop-only"></div> <div class="navset desktop-only svelte-1e7uaob" role="group" aria-label="Library controls">`);
									if (owner) {
										$$renderer.push("<!--[0-->");
										ToolButton($$renderer, {
											class: nearLimit() ? "quota warn" : "quota",
											label: "Storage",
											hint: space() ? "Storage · " + space() : "Storage",
											"aria-description": space() || void 0,
											side: "right",
											onclick: () => settings("storage"),
											children: ($$renderer) => {
												Hard_drive($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										ToolButton($$renderer, {
											label: "Trash",
											hint: trashSize() ? "Trash · " + trashSize() : "Trash",
											"aria-description": trashSize() || void 0,
											side: "right",
											onclick: () => settings("trash"),
											children: ($$renderer) => {
												Trash($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									if (settingsInRail()) {
										$$renderer.push("<!--[0-->");
										ToolButton($$renderer, {
											label: "Settings",
											side: "right",
											onpointerenter: prepareSettings,
											onfocus: prepareSettings,
											onclick: () => settings(),
											children: ($$renderer) => {
												Settings($$renderer, {});
											},
											$$slots: { default: true }
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div> <div class="navset desktop-only svelte-1e7uaob" role="group" aria-label="Sidebar controls">`);
									ToolButton($$renderer, {
										label: auto() ? "Pin library sidebar" : "Auto-hide library sidebar",
										side: "right",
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
											label: "Close library sidebar",
											shortcut: "Esc",
											side: "right",
											onclick: () => showSidebar(false),
											children: ($$renderer) => {
												X($$renderer, {});
											},
											$$slots: { default: true }
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div></aside>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` <main${attr_class("svelte-1e7uaob", void 0, {
							"selectable": owner,
							"dragging": false
						})}>`);
						if (app.libraryTasks.length) {
							$$renderer.push(`<!--[0--><div class="library-progress svelte-1e7uaob">`);
							TaskProgress($$renderer, {
								label: app.libraryTasks[0].label,
								delay: 240
							});
							$$renderer.push(`<!----></div>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <header class="svelte-1e7uaob">`);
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
						$$renderer.push(` `);
						if (project) {
							$$renderer.push(`<!--[0--><a href="/" class="crumb svelte-1e7uaob" aria-label="Project library">`);
							Arrow_left($$renderer, {});
							$$renderer.push(`<!---->Projects</a>`);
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
						NoticeIndicator($$renderer, {});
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
						if (!settingsInRail()) {
							$$renderer.push("<!--[0-->");
							ToolButton($$renderer, {
								label: "Settings",
								side: "bottom",
								onpointerenter: prepareSettings,
								onfocus: prepareSettings,
								onclick: () => settings(),
								children: ($$renderer) => {
									Settings($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></header> <section class="content svelte-1e7uaob"><div class="topline svelte-1e7uaob"><div class="heading svelte-1e7uaob">`);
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
						$$renderer.push(`<!--]--> `);
						if (project) {
							$$renderer.push(`<!--[0--><span class="folder-icon svelte-1e7uaob"${attr("data-project-icon", project.id)}>`);
							Folder_open($$renderer, { "aria-hidden": "true" });
							$$renderer.push(`<!----></span>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <h1${attr("title", title())} class="svelte-1e7uaob">${escape_html(title())}</h1> <span class="total svelte-1e7uaob">${escape_html(shown().length)}</span> `);
						if (owner && all().length) {
							$$renderer.push("<!--[0-->");
							ToolButton($$renderer, {
								label: "Open original",
								disabled: !!app.localRequest,
								side: "bottom",
								hint: "Open original · Shift-click for storage options",
								onclick: (event) => chooseOriginal(void 0, event.shiftKey),
								children: ($$renderer) => {
									File_plus($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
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
						$$renderer.push(`<!--]--> <div class="spacer svelte-1e7uaob"></div> `);
						if (selectable() && shown().length) {
							$$renderer.push(`<!--[0--><div class="bulk svelte-1e7uaob" role="group" aria-label="Selection"${attr("aria-busy", removing)}><span class="sr-only" role="status">${escape_html(chosen().length)} selected</span> `);
							if (chosen().length && !full()) {
								$$renderer.push("<!--[0-->");
								Button($$renderer, {
									variant: "ghost",
									size: "room",
									class: "icon clear-picks",
									disabled: removing,
									"aria-label": "Clear selection",
									title: "Clear selection · Esc",
									"aria-keyshortcuts": "Escape",
									onclick: () => select(/* @__PURE__ */ new Set()),
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(chosen().length)}<span>selected</span>`);
										X($$renderer, {});
										$$renderer.push(`<!---->`);
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							ToolButton($$renderer, {
								class: full() ? "clear-picks" : "",
								label: full() ? "Clear selection" : "Select all visible projects",
								hint: full() ? "Deselect all" : "Select all visible · drag to select a group",
								shortcut: full() ? "Esc" : "Ctrl / ⌘ A",
								"aria-pressed": full(),
								"aria-keyshortcuts": full() ? "Escape" : "Control+A Meta+A",
								disabled: removing || !order().length,
								onclick: () => full() ? select(/* @__PURE__ */ new Set()) : selectAll(),
								children: ($$renderer) => {
									if (removing) {
										$$renderer.push("<!--[0-->");
										Loader_circle($$renderer, { class: "working" });
									} else if (full()) {
										$$renderer.push(`<!--[1-->${escape_html(chosen().length)}<span>selected</span>`);
										X($$renderer, {});
										$$renderer.push(`<!---->`);
									} else {
										$$renderer.push("<!--[-1-->");
										Square_dashed_mouse_pointer($$renderer, {});
									}
									$$renderer.push(`<!--]-->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> <span class="divider svelte-1e7uaob"></span> `);
							ToolButton($$renderer, {
								label: "Move to Trash",
								shortcut: "Del",
								"aria-keyshortcuts": "Delete",
								disabled: removing || !chosen().length,
								onclick: () => remove(false),
								children: ($$renderer) => {
									Trash($$renderer, {});
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							ToolButton($$renderer, {
								label: "Delete permanently",
								class: "permanent",
								shortcut: "Shift Del",
								"aria-keyshortcuts": "Shift+Delete",
								disabled: removing || !chosen().length,
								onclick: () => remove(true),
								children: ($$renderer) => {
									Shredder($$renderer, {});
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						{
							function trigger($$renderer) {
								Arrow_up_down($$renderer, {});
								$$renderer.push(`<!----><span>${escape_html(sort)}</span>`);
							}
							function children($$renderer, close) {
								$$renderer.push(`<span class="kicker">Sort by</span> <!--[-->`);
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
						$$renderer.push(`<!----></div> <div${attr_class("collection svelte-1e7uaob", void 0, {
							"rows": !prefs.grid,
							"picking": chosen().length > 0
						})}>`);
						const each_array_3 = ensure_array_like(shown());
						if (each_array_3.length !== 0) {
							$$renderer.push("<!--[-->");
							for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
								let item = each_array_3[$$index_3];
								const checked = !item.locked && selection.has(item.favorite);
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
														$$renderer.push(`<article${attr("data-media", item.kind)}${attr("data-select-key", selectable() && !item.locked ? item.favorite : void 0)}${attr_class("svelte-1e7uaob", void 0, {
															"row": !prefs.grid,
															"checked": checked
														})}><a${attr("href", item.href)} class="item svelte-1e7uaob"${attr("aria-label", item.label)}${attr("draggable", selectable() ? false : void 0)}${attr("data-review-card", project ? item.favorite : void 0)}${attr("data-project-card", !project ? item.favorite : void 0)}${attr("data-kind", item.kind)}${attr("data-version", item.version)}${attr("data-w", item.source?.w)}${attr("data-h", item.source?.h)}${attr("data-offline", item.missing || item.source?.image?.areas?.length || item.source?.pair?.areas?.length ? "" : void 0)}><div${attr_class("poster svelte-1e7uaob", void 0, { "sound": item.kind === "audio" })}>`);
														if (!project) {
															$$renderer.push("<!--[0-->");
															ProjectCover($$renderer, { tiles: item.preview });
														} else if (item.poster) $$renderer.push(`<!--[1--><img loading="lazy" decoding="async"${attr("src", item.poster)} alt=""${attr("draggable", owner ? false : void 0)} class="svelte-1e7uaob"/>`);
														else if (item.missing) {
															$$renderer.push("<!--[2-->");
															Triangle_exclamation_point($$renderer, {});
														} else if (project && item.kind === "audio") $$renderer.push(`<!--[3--><svg class="wave-cover svelte-1e7uaob" aria-hidden="true" viewBox="0 0 120 36" preserveAspectRatio="none"><path${attr("d", wavePath)}></path></svg>`);
														else {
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
															$$renderer.push(`<!--[0--><span class="folder-icon svelte-1e7uaob"${attr("data-project-icon", item.favorite)} aria-hidden="true">`);
															Folder($$renderer, {});
															$$renderer.push(`<!----> `);
															Folder_open($$renderer, {});
															$$renderer.push(`<!----></span>`);
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> <strong class="cut svelte-1e7uaob">${escape_html(item.label)}</strong> `);
														if (item.locked) {
															$$renderer.push("<!--[0-->");
															Shield_check($$renderer, { "aria-label": "Protected from deletion" });
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (item.source && owner) {
															$$renderer.push("<!--[0-->");
															const sourceHint = item.linked ? "Linked original · read only" : "Snapshot stored in Review Room";
															{
																function render($$renderer, attributes$1) {
																	$$renderer.push(`<span${attributes({
																		class: "source-state",
																		role: "img",
																		"aria-label": sourceHint,
																		...attributes$1
																	}, "svelte-1e7uaob")}>`);
																	if (item.linked) {
																		$$renderer.push("<!--[0-->");
																		Link($$renderer, {});
																	} else {
																		$$renderer.push("<!--[-1-->");
																		Archive($$renderer, {});
																	}
																	$$renderer.push(`<!--]--></span>`);
																}
																Control_hint($$renderer, {
																	attributes: { title: sourceHint },
																	render,
																	$$slots: { render: true }
																});
															}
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
															$$renderer.push(`<!--]--> <span>${escape_html(item.linked ? "Linked · " + bytes(item.source?.size || 0) : bytes(item.size))}</span></span>`);
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--></a> `);
														if (selectable() && !item.locked) {
															$$renderer.push("<!--[0-->");
															Checkbox($$renderer, {
																class: "card-check",
																checked,
																disabled: removing,
																"aria-label": "Select " + item.label,
																onclick: (event) => {
																	if (event.shiftKey) {
																		event.preventDefault();
																		toggle(item, event);
																	}
																},
																onCheckedChange: () => toggle(item)
															});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]--> `);
														if (item.open) {
															$$renderer.push("<!--[0-->");
															{
																function render($$renderer, attributes$2) {
																	$$renderer.push(`<a${attributes({
																		class: "open-count",
																		href: item.first || item.href,
																		...attributes$2,
																		"aria-label": item.open + (item.open === 1 ? " open note in " : " open notes in ") + item.label
																	}, "svelte-1e7uaob")}>`);
																	Message_square($$renderer, {});
																	$$renderer.push(`<!---->${escape_html(item.open)}</a>`);
																}
																Control_hint($$renderer, {
																	attributes: { title: "Jump to open notes" },
																	render,
																	$$slots: { render: true }
																});
															}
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
																	if (item.target.aid) {
																		$$renderer.push("<!--[0-->");
																		Button($$renderer, {
																			size: "room",
																			variant: "ghost",
																			class: "menu-item",
																			onclick: () => {
																				close();
																				chooseOriginal(item.target.aid);
																			},
																			children: ($$renderer) => {
																				File_plus_corner($$renderer, {});
																				$$renderer.push(`<!---->Add version`);
																			},
																			$$slots: { default: true }
																		});
																	} else $$renderer.push("<!--[-1-->");
																	$$renderer.push(`<!--]--> `);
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
																	if (selectable()) {
																		$$renderer.push("<!--[0-->");
																		Button($$renderer, {
																			size: "room",
																			variant: "destructive",
																			class: "menu-item danger",
																			disabled: item.locked || removing,
																			onclick: () => {
																				close();
																				remove(false, [item]);
																			},
																			children: ($$renderer) => {
																				Trash($$renderer, {});
																				$$renderer.push(`<!---->Move to Trash`);
																			},
																			$$slots: { default: true }
																		});
																	} else $$renderer.push("<!--[-1-->");
																	$$renderer.push(`<!--]-->`);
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
															$$renderer.push(`<!----> `);
															if (owner) {
																$$renderer.push("<!--[0-->");
																if (Context_menu_item) {
																	$$renderer.push("<!--[-->");
																	Context_menu_item($$renderer, {
																		onSelect: () => chooseOriginal(item.target.aid),
																		children: ($$renderer) => {
																			File_plus_corner($$renderer, {});
																			$$renderer.push(`<!---->Add version`);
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
															if (selectable()) {
																$$renderer.push("<!--[0-->");
																if (Context_menu_item) {
																	$$renderer.push("<!--[-->");
																	Context_menu_item($$renderer, {
																		variant: "destructive",
																		disabled: item.locked || removing,
																		onSelect: () => remove(false, selection.has(item.favorite) ? chosen() : [item]),
																		children: ($$renderer) => {
																			Trash($$renderer, {});
																			$$renderer.push(`<!---->${escape_html(checked && chosen().length > 1 ? "Move " + chosen().length + " to Trash" : "Move to Trash")}`);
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
								$$renderer.push(`<!----> <h2 class="svelte-1e7uaob">${escape_html(project ? "No media yet" : "Your review library is ready")}</h2> <p class="muted">${escape_html(owner ? "Drop files here or choose an original. Linked files stay in place." : "New reviews will appear here.")}</p> `);
								if (owner) {
									$$renderer.push("<!--[0-->");
									Button($$renderer, {
										variant: "default",
										size: "room",
										class: "action",
										"aria-label": "Open original",
										disabled: !!app.localRequest,
										onclick: (event) => chooseOriginal(void 0, event.shiftKey),
										children: ($$renderer) => {
											File_plus($$renderer, {});
											$$renderer.push(`<!---->Open original`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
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
			$$renderer.push(` `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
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

