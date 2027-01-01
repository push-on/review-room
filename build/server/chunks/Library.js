import { Ft as attr, Gt as escape_html, Ht as run, a as bind_props, c as ensure_array_like, f as spread_props, l as head, n as attr_style, o as derived, r as attributes, t as attr_class } from "./server2.js";
import { t as ReleaseNotice } from "./ReleaseNotice.js";
import { t as page } from "./state.js";
import { Bt as ago, Gt as errorText, It as toast, Ut as bytes, Vt as api, Wt as clock, _t as settings, a as Icon, dt as app, ht as protect, i as Control_hint, mt as prefs, qt as media, t as Button, yt as toggleLibraryFavorite, zt as STATUS } from "./button.js";
import { a as onNavigate, i as invalidateAll, r as goto } from "./navigation.js";
import { a as Dialog_description, n as Dialog_title, o as Dialog_content, r as Dialog_header, t as Dialog } from "./dialog.js";
import { a as prepareSettings, n as askText, r as confirmAction } from "./prompts.svelte.js";
import { t as Input, z as getIconContext } from "./input.js";
import { a as MediaIcon, c as WaveformIcon, d as kinds, h as StackIcon, i as Check, l as FilmStripIcon, m as still, o as ImagesIcon, s as ImageIcon, t as Choice, u as kindOf } from "./Choice.js";
import { A as PencilSimpleIcon, D as Context_menu_content, E as Context_menu_item, O as Menu, S as Context_menu_separator, _ as Context_menu_trigger, a as FilePlusIcon, c as Decisions, d as List_filter, g as Context_menu, i as StarIcon, k as TrashIcon, l as StatusOptions, n as HardDriveIcon, o as QuestionIcon, p as FileActions, r as ChatIcon, s as GearSixIcon, t as Ellipsis, u as StatusIcon, x as Context_menu_shortcut } from "./ellipsis.js";
import { o as Folder_open, t as NoticeIndicator } from "./NoticeIndicator.js";
import { a as defaults, n as saveGrid, o as wavePath, r as savedGrid } from "./review-motion.js";
import { t as folderPreviews } from "./project-preview.js";
import { t as titlePrefix } from "./channel.js";
import { t as ToolButton } from "./ToolButton.js";
import { n as Checkbox, t as Shield_check } from "./shield-check.js";
import { l as Label, t as kindOptions, u as TaskProgress } from "./options.js";
import { n as Segments, r as Toggle_group_item } from "./undo-2.js";
import { n as Kbd } from "./tooltip.js";
import { a as thumbnail, r as coverVersion } from "./history.js";
import { n as Brand, t as Arrow_left } from "./arrow-left.js";
import { t as Search } from "./search.js";
import { t as X } from "./x.js";
// node_modules/phosphor-svelte/lib/FolderIcon.svelte
function FolderIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M216,68H133.39l-26-29.29a20,20,0,0,0-15-6.71H40A20,20,0,0,0,20,52V200.62A19.41,19.41,0,0,0,39.38,220H216.89A19.13,19.13,0,0,0,236,200.89V88A20,20,0,0,0,216,68ZM44,56H90.61l10.67,12H44ZM212,196H44V92H212Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M128,80H32V56a8,8,0,0,1,8-8H92.69a8,8,0,0,1,5.65,2.34Z" opacity="0.2"></path><path d="M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM92.69,56l16,16H40V56ZM216,200H40V88H216Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M216,72H131.31L104,44.69A15.88,15.88,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.41,15.41,0,0,0,39.39,216h177.5A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M216,74H130.49l-27.9-27.9a13.94,13.94,0,0,0-9.9-4.1H40A14,14,0,0,0,26,56V200.62A13.39,13.39,0,0,0,39.38,214H216.89A13.12,13.12,0,0,0,230,200.89V88A14,14,0,0,0,216,74ZM40,54H92.69a2,2,0,0,1,1.41.59L113.51,74H38V56A2,2,0,0,1,40,54ZM218,200.89a1.11,1.11,0,0,1-1.11,1.11H39.38A1.4,1.4,0,0,1,38,200.62V86H216a2,2,0,0,1,2,2Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40ZM216,200H40V88H216Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M216,76H129.66L101.17,47.52A11.9,11.9,0,0,0,92.69,44H40A12,12,0,0,0,28,56V200.62A11.4,11.4,0,0,0,39.38,212H216.89A11.12,11.12,0,0,0,228,200.89V88A12,12,0,0,0,216,76ZM36,56a4,4,0,0,1,4-4H92.69a4,4,0,0,1,2.82,1.17L118.34,76H36ZM220,200.89a3.12,3.12,0,0,1-3.11,3.11H39.38A3.39,3.39,0,0,1,36,200.62V84H216a4,4,0,0,1,4,4Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// node_modules/phosphor-svelte/lib/DotsThreeIcon.svelte
function DotsThreeIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M144,128a16,16,0,1,1-16-16A16,16,0,0,1,144,128ZM60,112a16,16,0,1,0,16,16A16,16,0,0,0,60,112Zm136,0a16,16,0,1,0,16,16A16,16,0,0,0,196,112Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M240,96v64a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V96A16,16,0,0,1,32,80H224A16,16,0,0,1,240,96Z" opacity="0.2"></path><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M224,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V96A16,16,0,0,0,224,80ZM60,140a12,12,0,1,1,12-12A12,12,0,0,1,60,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,196,140Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M138,128a10,10,0,1,1-10-10A10,10,0,0,1,138,128ZM60,118a10,10,0,1,0,10,10A10,10,0,0,0,60,118Zm136,0a10,10,0,1,0,10,10A10,10,0,0,0,196,118Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M136,128a8,8,0,1,1-8-8A8,8,0,0,1,136,128Zm-76-8a8,8,0,1,0,8,8A8,8,0,0,0,60,120Zm136,0a8,8,0,1,0,8,8A8,8,0,0,0,196,120Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/folder-input.svelte
var __iconData$9 = {
	"name": "folder-input",
	"size": 24,
	"node": [
		["path", { "d": "M2 13h8" }],
		["path", { "d": "M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1" }],
		["path", { "d": "m7 16 3-3-3-3" }]
	]
};
__iconData$9.node;
function Folder_input($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$9 }]));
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
					$$renderer.push(`<img${attr("src", tile.poster)} loading="lazy" decoding="async" alt="" draggable="false" class="svelte-lnw7ps"${attr_style("", { background: tile.kind === "image" || tile.kind === "pair" ? prefs.background : void 0 })} onerror="this.__e=event"/>`);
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
// node_modules/phosphor-svelte/lib/FolderOpenIcon.svelte
function FolderOpenIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M248.23,112.31A20,20,0,0,0,232,104H220V88a20,20,0,0,0-20-20H132L105.34,48a20.12,20.12,0,0,0-12-4H40A20,20,0,0,0,20,64V208a12,12,0,0,0,12,12H211.1a12,12,0,0,0,11.33-8l28.49-81.47.06-.17A20,20,0,0,0,248.23,112.31ZM92,68l28.8,21.6A12,12,0,0,0,128,92h68v12H69.77a20,20,0,0,0-18.94,13.58L44,137.15V68ZM202.59,196H48.89l23.72-68H226.37Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M208,88v24H69.77a8,8,0,0,0-7.59,5.47L32,208V64a8,8,0,0,1,8-8H93.33a8,8,0,0,1,4.8,1.6L128,80h72A8,8,0,0,1,208,88Z" opacity="0.2"></path><path d="M245,110.64A16,16,0,0,0,232,104H216V88a16,16,0,0,0-16-16H130.67L102.94,51.2a16.14,16.14,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V208a8,8,0,0,0,8,8H211.1a8,8,0,0,0,7.59-5.47l28.49-85.47A16.05,16.05,0,0,0,245,110.64ZM93.34,64,123.2,86.4A8,8,0,0,0,128,88h72v16H69.77a16,16,0,0,0-15.18,10.94L40,158.7V64Zm112,136H43.1l26.67-80H232Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M245,110.64A16,16,0,0,0,232,104H216V88a16,16,0,0,0-16-16H130.67L102.94,51.2a16.14,16.14,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V208h0a8,8,0,0,0,8,8H211.1a8,8,0,0,0,7.59-5.47l28.49-85.47A16.05,16.05,0,0,0,245,110.64ZM93.34,64,123.2,86.4A8,8,0,0,0,128,88h72v16H69.77a16,16,0,0,0-15.18,10.94L40,158.7V64Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M243.36,111.81A14,14,0,0,0,232,106H214V88a14,14,0,0,0-14-14H130L101.74,52.8a14.06,14.06,0,0,0-8.4-2.8H40A14,14,0,0,0,26,64V208a6,6,0,0,0,6,6H211.1a6,6,0,0,0,5.69-4.1l28.49-85.47A14,14,0,0,0,243.36,111.81ZM40,62H93.34a2,2,0,0,1,1.2.4L124.4,84.8A6,6,0,0,0,128,86h72a2,2,0,0,1,2,2v18H69.77a14,14,0,0,0-13.28,9.57L38,171V64A2,2,0,0,1,40,62Zm193.9,58.63L206.78,202H40.33l27.54-82.63a2,2,0,0,1,1.9-1.37H232a2,2,0,0,1,1.9,2.63Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M245,110.64A16,16,0,0,0,232,104H216V88a16,16,0,0,0-16-16H130.67L102.94,51.2a16.14,16.14,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V208h0a8,8,0,0,0,8,8H211.1a8,8,0,0,0,7.59-5.47l28.49-85.47A16.05,16.05,0,0,0,245,110.64ZM93.34,64,123.2,86.4A8,8,0,0,0,128,88h72v16H69.77a16,16,0,0,0-15.18,10.94L40,158.7V64Zm112,136H43.1l26.67-80H232Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M241.72,113a11.88,11.88,0,0,0-9.73-5H212V88a12,12,0,0,0-12-12H129.33l-28.8-21.6a12.05,12.05,0,0,0-7.2-2.4H40A12,12,0,0,0,28,64V208a4,4,0,0,0,4,4H211.09a4,4,0,0,0,3.79-2.74l28.49-85.47A11.86,11.86,0,0,0,241.72,113ZM40,60H93.33a4,4,0,0,1,2.4.8L125.6,83.2a4,4,0,0,0,2.4.8h72a4,4,0,0,1,4,4v20H69.76a12,12,0,0,0-11.38,8.21L36,183.35V64A4,4,0,0,1,40,60Zm195.78,61.26L208.2,204H37.55L66,118.74A4,4,0,0,1,69.76,116H232a4,4,0,0,1,3.79,5.26Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// src/lib/components/app/LibraryTree.svelte
function LibraryTree($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { project, projects, owner, folder, query, clear } = $$props;
		const folders = derived(() => project?.folders ?? []);
		const path = derived(() => "/p/" + project?.id);
		const url = (id) => path() + (id ? "?folder=" + id : "");
		function trail(nodes, id = "") {
			const result = [];
			const seen = /* @__PURE__ */ new Set();
			while (id && !seen.has(id)) {
				seen.add(id);
				const node = nodes.find((n) => n.id === id);
				if (!node) break;
				result.unshift(node);
				id = node.parent || "";
			}
			return result;
		}
		const projectPath = derived(() => trail(projects, project?.id));
		const folderPath = derived(() => trail(folders(), folder));
		const term = derived(() => query.toLowerCase().trim());
		const current = derived(() => folders().find((f) => f.id === folder));
		const children = derived(() => project ? [...projects.filter((p) => !folder && p.parent === project?.id).map((p) => ({
			...p,
			kind: "project"
		})), ...folders().filter((f) => f.parent === folder || term()).map((f) => ({
			...f,
			kind: "folder"
		}))].filter((n) => n.title.toLowerCase().includes(term())).sort((a, b) => a.title.localeCompare(b.title)) : []);
		const previews = derived(() => project ? folderPreviews(project) : void 0);
		const counts = derived(() => {
			const items = /* @__PURE__ */ new Map();
			for (const asset of project?.assets ?? []) if (asset.folder) items.set(asset.folder, (items.get(asset.folder) ?? 0) + 1);
			for (const child of folders()) if (child.parent) items.set(child.parent, (items.get(child.parent) ?? 0) + 1);
			return items;
		});
		let moving = void 0;
		const choices = derived(() => {
			if (!moving) return [];
			const { node, kind } = moving;
			const nodes = kind === "project" ? projects : folders();
			const options = nodes.flatMap((n) => {
				const chain = trail(nodes, n.id);
				if (kind !== "asset" && chain.some((c) => c.id === node.id)) return [];
				return [{
					id: n.id,
					title: chain.map((c) => c.title).join(" / ")
				}];
			});
			return [{
				id: "",
				title: kind === "project" ? "All projects" : project.title + " (root)"
			}, ...options.sort((a, b) => a.title.localeCompare(b.title))];
		});
		function move(kind, node) {
			moving = {
				kind,
				node
			};
		}
		async function change(pid, action, data) {
			try {
				await api("PATCH", "/api/projects/" + pid, {
					action,
					...data
				});
				moving = void 0;
				await invalidateAll();
				return true;
			} catch (e) {
				toast.error(errorText(e));
				return false;
			}
		}
		async function create(kind) {
			const p = project;
			const name = await askText(kind === "folder" ? "New folder" : p ? "New subproject" : "New project", kind === "folder" ? "Organize assets inside " + (current()?.title ?? p?.title) : p ? "Separate assets and feedback inside " + p.title : "Name your project", "Create", "", { limit: 120 });
			if (!name?.trim()) return;
			clear();
			if (kind === "folder" && p) await change(p.id, "create-folder", {
				title: name,
				parent: folder
			});
			else try {
				const child = await api("POST", "/api/projects", {
					title: name,
					parent: p?.id
				});
				await goto("/p/" + child.id);
			} catch (e) {
				toast.error(errorText(e));
			}
		}
		async function rename(node) {
			const title = await askText("Rename folder", "Folder name", "Rename", node.title, { limit: 120 });
			if (title?.trim()) await change(project.id, "rename-folder", {
				id: node.id,
				title
			});
		}
		async function remove(node) {
			if (await confirmAction("Remove empty folder?", node.title, "Remove")) await change(project.id, "remove-folder", { id: node.id });
		}
		if (project && (projectPath().length > 1 || folder)) {
			$$renderer.push(`<!--[0--><nav aria-label="Project path" class="svelte-v7nkmv"><a href="/" class="svelte-v7nkmv">Projects</a> <!--[-->`);
			const each_array = ensure_array_like(projectPath());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let n = each_array[$$index];
				$$renderer.push(`<a${attr("href", "/p/" + n.id)} class="svelte-v7nkmv">${escape_html(n.title)}</a>`);
			}
			$$renderer.push(`<!--]--> <!--[-->`);
			const each_array_1 = ensure_array_like(folderPath());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let n = each_array_1[$$index_1];
				$$renderer.push(`<a${attr("href", url(n.id))} class="svelte-v7nkmv">${escape_html(n.title)}</a>`);
			}
			$$renderer.push(`<!--]--></nav>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (children().length) {
			$$renderer.push(`<!--[0--><div${attr_class("branches svelte-v7nkmv", void 0, { "list": !prefs.grid })}><!--[-->`);
			const each_array_2 = ensure_array_like(children());
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let n = each_array_2[$$index_2];
				const count = counts().get(n.id) ?? 0;
				$$renderer.push(`<div class="branch svelte-v7nkmv"><a${attr("href", n.kind === "project" ? "/p/" + n.id : url(n.id))} class="svelte-v7nkmv"><div class="poster svelte-v7nkmv">`);
				ProjectCover($$renderer, { tiles: n.kind === "folder" ? previews()?.get(n.id) : void 0 });
				$$renderer.push(`<!----></div> <div class="description svelte-v7nkmv"><div class="name svelte-v7nkmv"><span class="symbol svelte-v7nkmv" aria-hidden="true">`);
				if (n.kind === "project") {
					$$renderer.push("<!--[0-->");
					StackIcon($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					FolderIcon($$renderer, {});
					$$renderer.push(`<!---->`);
					FolderOpenIcon($$renderer, {});
					$$renderer.push(`<!---->`);
				}
				$$renderer.push(`<!--]--></span> <strong class="svelte-v7nkmv">${escape_html(n.title)}</strong></div> <small class="svelte-v7nkmv">${escape_html(n.kind === "project" ? "Subproject" : count === 0 ? "Empty" : count === 1 ? "1 item" : count + " items")}</small></div></a> `);
				if (owner) {
					$$renderer.push("<!--[0-->");
					{
						function trigger($$renderer) {
							DotsThreeIcon($$renderer, {});
						}
						function children($$renderer, close) {
							Button($$renderer, {
								variant: "ghost",
								size: "room",
								class: "menu-item",
								onclick: () => {
									close();
									move(n.kind, n);
								},
								children: ($$renderer) => {
									Folder_input($$renderer, {});
									$$renderer.push(`<!---->Move to…`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							if (n.kind === "folder") {
								$$renderer.push("<!--[0-->");
								Button($$renderer, {
									variant: "ghost",
									size: "room",
									class: "menu-item",
									onclick: () => {
										close();
										rename(n);
									},
									children: ($$renderer) => {
										PencilSimpleIcon($$renderer, {});
										$$renderer.push(`<!---->Rename`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									variant: "ghost",
									size: "room",
									class: "menu-item",
									onclick: () => {
										close();
										remove(n);
									},
									children: ($$renderer) => {
										TrashIcon($$renderer, {});
										$$renderer.push(`<!---->Remove empty folder`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						Menu($$renderer, {
							label: "Organize " + n.title,
							class: "icon small",
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (moving) {
			$$renderer.push("<!--[0-->");
			const target = moving;
			if (Dialog) {
				$$renderer.push("<!--[-->");
				Dialog($$renderer, {
					open: true,
					onOpenChange: (open) => {
						if (!open) moving = void 0;
					},
					children: ($$renderer) => {
						if (Dialog_content) {
							$$renderer.push("<!--[-->");
							Dialog_content($$renderer, {
								class: "room-question",
								children: ($$renderer) => {
									if (Dialog_header) {
										$$renderer.push("<!--[-->");
										Dialog_header($$renderer, {
											children: ($$renderer) => {
												if (Dialog_title) {
													$$renderer.push("<!--[-->");
													Dialog_title($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->Move ${escape_html(target.kind)}`);
														},
														$$slots: { default: true }
													});
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
												$$renderer.push(` `);
												if (Dialog_description) {
													$$renderer.push("<!--[-->");
													Dialog_description($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->${escape_html(target.node.title)} · Choose destination`);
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
									$$renderer.push(` <div class="destinations svelte-v7nkmv"><!--[-->`);
									const each_array_3 = ensure_array_like(choices());
									for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
										let n = each_array_3[$$index_3];
										Button($$renderer, {
											variant: "ghost",
											size: "room",
											class: "menu-item",
											disabled: n.id === (target.node.parent || ""),
											onclick: () => change(target.kind === "project" ? target.node.id : project.id, "move-" + target.kind, {
												id: target.node.id,
												parent: n.id
											}),
											children: ($$renderer) => {
												FolderIcon($$renderer, {});
												$$renderer.push(`<!----><span class="svelte-v7nkmv">${escape_html(n.title)}</span>`);
											},
											$$slots: { default: true }
										});
									}
									$$renderer.push(`<!--]--></div>`);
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
		$$renderer.push(`<!--]-->`);
		bind_props($$props, {
			move,
			create
		});
	});
}
// node_modules/phosphor-svelte/lib/FolderPlusIcon.svelte
function FolderPlusIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M216,68H133.39l-26-29.29a20,20,0,0,0-15-6.71H40A20,20,0,0,0,20,52V200.62A19.41,19.41,0,0,0,39.38,220H216.89A19.13,19.13,0,0,0,236,200.89V88A20,20,0,0,0,216,68ZM90.61,56l10.67,12H44V56ZM212,196H44V92H212Zm-72-76v12h12a12,12,0,0,1,0,24H140v12a12,12,0,0,1-24,0V156H104a12,12,0,0,1,0-24h12V120a12,12,0,0,1,24,0Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M128,80H32V56a8,8,0,0,1,8-8H92.69a8,8,0,0,1,5.65,2.34Z" opacity="0.2"></path><path d="M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM92.69,56l16,16H40V56ZM216,200H40V88H216Zm-88-88a8,8,0,0,1,8,8v16h16a8,8,0,0,1,0,16H136v16a8,8,0,0,1-16,0V152H104a8,8,0,0,1,0-16h16V120A8,8,0,0,1,128,112Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M216,72H131.31L104,44.69A15.88,15.88,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.41,15.41,0,0,0,39.39,216h177.5A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40Zm112,96H136v16a8,8,0,0,1-16,0V152H104a8,8,0,0,1,0-16h16V120a8,8,0,0,1,16,0v16h16a8,8,0,0,1,0,16Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M216,74H130.49l-27.9-27.9a13.94,13.94,0,0,0-9.9-4.1H40A14,14,0,0,0,26,56V200.62A13.39,13.39,0,0,0,39.38,214H216.89A13.12,13.12,0,0,0,230,200.89V88A14,14,0,0,0,216,74ZM40,54H92.69a2,2,0,0,1,1.41.59L113.51,74H38V56A2,2,0,0,1,40,54ZM218,200.89a1.11,1.11,0,0,1-1.11,1.11H39.38A1.4,1.4,0,0,1,38,200.62V86H216a2,2,0,0,1,2,2ZM158,144a6,6,0,0,1-6,6H134v18a6,6,0,0,1-12,0V150H104a6,6,0,0,1,0-12h18V120a6,6,0,0,1,12,0v18h18A6,6,0,0,1,158,144Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM92.69,56l16,16H40V56ZM216,200H40V88H216Zm-88-88a8,8,0,0,1,8,8v16h16a8,8,0,0,1,0,16H136v16a8,8,0,0,1-16,0V152H104a8,8,0,0,1,0-16h16V120A8,8,0,0,1,128,112Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M216,76H129.66L101.17,47.52A11.9,11.9,0,0,0,92.69,44H40A12,12,0,0,0,28,56V200.62A11.4,11.4,0,0,0,39.38,212H216.89A11.12,11.12,0,0,0,228,200.89V88A12,12,0,0,0,216,76ZM40,52H92.69a4,4,0,0,1,2.82,1.17L118.34,76H36V56A4,4,0,0,1,40,52ZM220,200.89a3.12,3.12,0,0,1-3.11,3.11H39.38A3.39,3.39,0,0,1,36,200.62V84H216a4,4,0,0,1,4,4ZM156,144a4,4,0,0,1-4,4H132v20a4,4,0,0,1-8,0V148H104a4,4,0,0,1,0-8h20V120a4,4,0,0,1,8,0v20h20A4,4,0,0,1,156,144Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// node_modules/phosphor-svelte/lib/TreeStructureIcon.svelte
function TreeStructureIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M160,116h48a20,20,0,0,0,20-20V48a20,20,0,0,0-20-20H160a20,20,0,0,0-20,20V60H128a28,28,0,0,0-28,28v28H76v-4A20,20,0,0,0,56,92H24A20,20,0,0,0,4,112v32a20,20,0,0,0,20,20H56a20,20,0,0,0,20-20v-4h24v28a28,28,0,0,0,28,28h12v12a20,20,0,0,0,20,20h48a20,20,0,0,0,20-20V160a20,20,0,0,0-20-20H160a20,20,0,0,0-20,20v12H128a4,4,0,0,1-4-4V88a4,4,0,0,1,4-4h12V96A20,20,0,0,0,160,116ZM52,140H28V116H52Zm112,24h40v40H164Zm0-112h40V92H164Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M64,112v32a8,8,0,0,1-8,8H24a8,8,0,0,1-8-8V112a8,8,0,0,1,8-8H56A8,8,0,0,1,64,112ZM208,40H160a8,8,0,0,0-8,8V96a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V48A8,8,0,0,0,208,40Zm0,112H160a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152Z" opacity="0.2"></path><path d="M160,112h48a16,16,0,0,0,16-16V48a16,16,0,0,0-16-16H160a16,16,0,0,0-16,16V64H128a24,24,0,0,0-24,24v32H72v-8A16,16,0,0,0,56,96H24A16,16,0,0,0,8,112v32a16,16,0,0,0,16,16H56a16,16,0,0,0,16-16v-8h32v32a24,24,0,0,0,24,24h16v16a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V160a16,16,0,0,0-16-16H160a16,16,0,0,0-16,16v16H128a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8h16V96A16,16,0,0,0,160,112ZM56,144H24V112H56v32Zm104,16h48v48H160Zm0-112h48V96H160Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M144,96V80H128a8,8,0,0,0-8,8v80a8,8,0,0,0,8,8h16V160a16,16,0,0,1,16-16h48a16,16,0,0,1,16,16v48a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V192H128a24,24,0,0,1-24-24V136H72v8a16,16,0,0,1-16,16H24A16,16,0,0,1,8,144V112A16,16,0,0,1,24,96H56a16,16,0,0,1,16,16v8h32V88a24,24,0,0,1,24-24h16V48a16,16,0,0,1,16-16h48a16,16,0,0,1,16,16V96a16,16,0,0,1-16,16H160A16,16,0,0,1,144,96Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M160,110h48a14,14,0,0,0,14-14V48a14,14,0,0,0-14-14H160a14,14,0,0,0-14,14V66H128a22,22,0,0,0-22,22v34H70V112A14,14,0,0,0,56,98H24a14,14,0,0,0-14,14v32a14,14,0,0,0,14,14H56a14,14,0,0,0,14-14V134h36v34a22,22,0,0,0,22,22h18v18a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V160a14,14,0,0,0-14-14H160a14,14,0,0,0-14,14v18H128a10,10,0,0,1-10-10V88a10,10,0,0,1,10-10h18V96A14,14,0,0,0,160,110ZM58,144a2,2,0,0,1-2,2H24a2,2,0,0,1-2-2V112a2,2,0,0,1,2-2H56a2,2,0,0,1,2,2Zm100,16a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2v48a2,2,0,0,1-2,2H160a2,2,0,0,1-2-2Zm0-112a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2V96a2,2,0,0,1-2,2H160a2,2,0,0,1-2-2Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M160,112h48a16,16,0,0,0,16-16V48a16,16,0,0,0-16-16H160a16,16,0,0,0-16,16V64H128a24,24,0,0,0-24,24v32H72v-8A16,16,0,0,0,56,96H24A16,16,0,0,0,8,112v32a16,16,0,0,0,16,16H56a16,16,0,0,0,16-16v-8h32v32a24,24,0,0,0,24,24h16v16a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V160a16,16,0,0,0-16-16H160a16,16,0,0,0-16,16v16H128a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8h16V96A16,16,0,0,0,160,112ZM56,144H24V112H56v32Zm104,16h48v48H160Zm0-112h48V96H160Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M160,108h48a12,12,0,0,0,12-12V48a12,12,0,0,0-12-12H160a12,12,0,0,0-12,12V68H128a20,20,0,0,0-20,20v36H68V112a12,12,0,0,0-12-12H24a12,12,0,0,0-12,12v32a12,12,0,0,0,12,12H56a12,12,0,0,0,12-12V132h40v36a20,20,0,0,0,20,20h20v20a12,12,0,0,0,12,12h48a12,12,0,0,0,12-12V160a12,12,0,0,0-12-12H160a12,12,0,0,0-12,12v20H128a12,12,0,0,1-12-12V88a12,12,0,0,1,12-12h20V96A12,12,0,0,0,160,108ZM60,144a4,4,0,0,1-4,4H24a4,4,0,0,1-4-4V112a4,4,0,0,1,4-4H56a4,4,0,0,1,4,4Zm96,16a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4v48a4,4,0,0,1-4,4H160a4,4,0,0,1-4-4Zm0-112a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4V96a4,4,0,0,1-4,4H160a4,4,0,0,1-4-4Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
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
async function removeCards(cards, permanent) {
	const scope = cards[0]?.target.aid ? "asset" : "project";
	if (!cards.length || cards.some((c) => c.locked || scope === "asset" !== !!c.target.aid || c.target.v !== void 0)) return [];
	const items = cards.map((c) => ({
		...c.target,
		rev: c.rev
	}));
	const count = amount(items.length, scope);
	const titles = cards.slice(0, 2).map((card) => "“" + (card.label.length > 46 ? card.label.slice(0, 45) + "…" : card.label) + "”").join(", ") + (cards.length > 2 ? " and " + (cards.length - 2) + " more" : "");
	const versions = amount(cards.reduce((n, c) => n + c.versions, 0), "version");
	const notes = amount(cards.reduce((n, c) => n + c.notes, 0), "note");
	const message = titles + ". " + versions + ", " + notes + ", replies and any stored snapshots " + (permanent ? "will be deleted permanently. This cannot be undone." : "will move to Trash.") + (scope === "project" ? " Subprojects stay in the library." : "") + " Original files stay where they are.";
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
var __iconData$8 = {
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
__iconData$8.node;
function Square_dashed_mouse_pointer($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$8 }]));
}
// node_modules/@lucide/svelte/dist/icons/shredder.svelte
var __iconData$7 = {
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
__iconData$7.node;
function Shredder($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$7 }]));
}
// node_modules/@lucide/svelte/dist/icons/loader-circle.svelte
var __iconData$6 = {
	"name": "loader-circle",
	"size": 24,
	"node": [["path", { "d": "M21 12a9 9 0 1 1-6.219-8.56" }]],
	"aliases": ["loader-2"]
};
__iconData$6.node;
function Loader_circle($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// node_modules/phosphor-svelte/lib/SquaresFourIcon.svelte
function SquaresFourIcon($$renderer, $$props) {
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
		if (weight() === "bold") $$renderer.push(`<!--[0--><path d="M100,36H56A20,20,0,0,0,36,56v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,100,36ZM96,96H60V60H96ZM200,36H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,200,36Zm-4,60H160V60h36Zm-96,40H56a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,100,136Zm-4,60H60V160H96Zm104-60H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,200,136Zm-4,60H160V160h36Z"></path>`);
		else if (weight() === "duotone") $$renderer.push(`<!--[1--><path d="M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm88-8H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Zm-96,96H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96,0H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,200,144Z" opacity="0.2"></path><path d="M200,136H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48ZM104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Z"></path>`);
		else if (weight() === "fill") $$renderer.push(`<!--[2--><path d="M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z"></path>`);
		else if (weight() === "light") $$renderer.push(`<!--[3--><path d="M104,42H56A14,14,0,0,0,42,56v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V56A14,14,0,0,0,104,42Zm2,62a2,2,0,0,1-2,2H56a2,2,0,0,1-2-2V56a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm94-62H152a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V56A14,14,0,0,0,200,42Zm2,62a2,2,0,0,1-2,2H152a2,2,0,0,1-2-2V56a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm-98,34H56a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V152A14,14,0,0,0,104,138Zm2,62a2,2,0,0,1-2,2H56a2,2,0,0,1-2-2V152a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm94-62H152a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V152A14,14,0,0,0,200,138Zm2,62a2,2,0,0,1-2,2H152a2,2,0,0,1-2-2V152a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Z"></path>`);
		else if (weight() === "regular") $$renderer.push(`<!--[4--><path d="M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z"></path>`);
		else if (weight() === "thin") $$renderer.push(`<!--[5--><path d="M104,44H56A12,12,0,0,0,44,56v48a12,12,0,0,0,12,12h48a12,12,0,0,0,12-12V56A12,12,0,0,0,104,44Zm4,60a4,4,0,0,1-4,4H56a4,4,0,0,1-4-4V56a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4Zm92-60H152a12,12,0,0,0-12,12v48a12,12,0,0,0,12,12h48a12,12,0,0,0,12-12V56A12,12,0,0,0,200,44Zm4,60a4,4,0,0,1-4,4H152a4,4,0,0,1-4-4V56a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4ZM104,140H56a12,12,0,0,0-12,12v48a12,12,0,0,0,12,12h48a12,12,0,0,0,12-12V152A12,12,0,0,0,104,140Zm4,60a4,4,0,0,1-4,4H56a4,4,0,0,1-4-4V152a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4Zm92-60H152a12,12,0,0,0-12,12v48a12,12,0,0,0,12,12h48a12,12,0,0,0,12-12V152A12,12,0,0,0,200,140Zm4,60a4,4,0,0,1-4,4H152a4,4,0,0,1-4-4V152a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4Z"></path>`);
		else $$renderer.push(`<!--[-1-->${escape_html((console.error("Unsupported icon weight. Choose from \"thin\", \"light\", \"regular\", \"bold\", \"fill\", or \"duotone\"."), ""))}`);
		$$renderer.push(`<!--]--></svg>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/list.svelte
var __iconData$5 = {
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
__iconData$5.node;
function List($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/file-plus.svelte
var __iconData$4 = {
	"name": "file-plus",
	"size": 24,
	"node": [
		["path", { "d": "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
		["path", { "d": "M14 2v5a1 1 0 0 0 1 1h5" }],
		["path", { "d": "M9 15h6" }],
		["path", { "d": "M12 18v-6" }]
	]
};
__iconData$4.node;
function File_plus($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/archive.svelte
var __iconData$3 = {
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
__iconData$3.node;
function Archive($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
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
		let { owner, projects = [], project, directory = [] } = $$props;
		const icons = {
			image: ImageIcon,
			video: FilmStripIcon,
			audio: WaveformIcon,
			pair: ImagesIcon
		};
		let search = null;
		const prior = run(() => savedGrid(project?.id ?? ""));
		let query = prior?.query ?? "";
		let sort = prior?.sort ?? "Recent";
		let type = prior?.type ?? "";
		let status = prior?.status ?? "";
		onNavigate(({ to }) => {
			if (project ? to?.params?.pid === project.id && to.params.aid : to?.params?.pid && !to.params.aid) saveGrid({
				pid: project?.id ?? "",
				query,
				sort,
				type,
				status
			});
		});
		let tree;
		const folders = derived(() => project?.folders || []);
		const folderIds = derived(() => new Set(folders().map((f) => f.id)));
		const current = derived(() => folders().find((f) => f.id === page.url.searchParams.get("folder")));
		const folder = derived(() => current()?.id || "");
		const hasBranches = derived(() => !!project && (folders().some((f) => f.parent === folder()) || !folder() && directory.some((p) => p.parent === project?.id)));
		const parent = derived(() => directory.find((n) => n.id === project?.parent));
		const up = derived(() => current() ? "/p/" + project.id + (current().parent ? "?folder=" + current().parent : "") : parent() ? "/p/" + parent().id : "/");
		const upName = derived(() => current() ? folders().find((n) => n.id === current().parent)?.title || project.title : parent()?.title || "Projects");
		const roots = derived(() => new Set(projects.map((p) => p.id)));
		const title = derived(() => current()?.title || project?.title || "Projects");
		const all = derived(() => {
			if (!project) return projects.filter((p) => query.trim() || !p.parent || !roots().has(p.parent)).map((p) => ({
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
			return p.assets.filter((a) => query.trim() || (a.folder && folderIds().has(a.folder) ? a.folder : "") === folder()).map((a) => {
				const v = a.versions.at(-1);
				const cover = coverVersion(a) || v;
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
					poster: !cover.unavailable && cover.poster ? media(p.id, a.id, thumbnail(cover)) : "",
					coverKind: kindOf(cover),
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
		const shown = derived(() => all().filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()) && (!type || item.kind === type || type === "image" && item.kind === "pair") && (!status || item.status === status)).sort((a, b) => sort === "Name" ? a.label.localeCompare(b.label) : sort === "Size" ? b.size - a.size : sort === "Open notes" ? b.open - a.open : b.updated.localeCompare(a.updated)));
		const openCount = derived(() => all().reduce((n, item) => n + item.open, 0));
		const noteCount = derived(() => project?.queue?.length ?? 0);
		const queue = derived(() => project?.queue?.[0]);
		let selection = /* @__PURE__ */ new Set();
		let anchor = "";
		let removing = false;
		const selectable = derived(() => owner);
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
				const removed = new Set(await removeCards(cards, permanent));
				if (removed.size) select(new Set([...selection].filter((key) => !removed.has(key))));
			} finally {
				removing = false;
			}
		}
		function chooseOriginal(asset, options = false) {
			if (owner && !app.localRequest) app.localRequest = {
				pid: project?.id,
				project: project?.title,
				folder: asset ? void 0 : folder() || void 0,
				asset,
				options
			};
		}
		function clear() {
			query = "";
			type = "";
			status = "";
		}
		let saving = {};
		async function decide(item, next, expected = item.status || "") {
			const { pid, aid } = item.target;
			const key = item.favorite;
			if (!aid || !item.version || saving[key]) return;
			saving[key] = true;
			try {
				await api("PATCH", "/api/projects/" + pid + "/assets/" + aid + "?compact=1", {
					status: next || "none",
					v: item.version,
					expected
				});
				toast.success(item.label + " · " + STATUS[next], {
					id: "status:" + pid + ":" + aid + ":" + item.version,
					action: {
						label: "Undo",
						onClick: () => void decide(item, expected, next)
					}
				});
			} catch (e) {
				toast.error(errorText(e));
			} finally {
				try {
					await invalidateAll();
				} finally {
					delete saving[key];
				}
			}
		}
		function moveItem(item) {
			const aid = item.target.aid;
			if (aid) tree.move("asset", {
				id: aid,
				title: item.label,
				parent: project?.assets.find((a) => a.id === aid)?.folder
			});
			else tree.move("project", {
				id: item.target.pid,
				title: item.label,
				parent: projects.find((p) => p.id === item.target.pid)?.parent
			});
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
		function sortChoices($$renderer, close) {
			$$renderer.push(`<span class="kicker">Sort by</span> <!--[-->`);
			const each_array = ensure_array_like([
				"Recent",
				"Name",
				"Size",
				"Open notes"
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let key = each_array[$$index];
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
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			head("1e7uaob", $$renderer, ($$renderer) => {
				$$renderer.title(($$renderer) => {
					$$renderer.push(`<title>${escape_html(titlePrefix)}${escape_html(title())} · Review Room</title>`);
				});
			});
			$$renderer.push(`<div${attr_class("library svelte-1e7uaob", void 0, { "card-motion": prefs.motion && prefs.cardMotion })}${attr_style("", { "--press-scale": defaults.press })}><main${attr_class("svelte-1e7uaob", void 0, {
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
			if (project) {
				$$renderer.push(`<!--[0--><a${attr("href", up())} class="crumb svelte-1e7uaob"${attr("aria-label", up() === "/" ? "Project library" : "Back to " + upName())}>`);
				Arrow_left($$renderer, {});
				$$renderer.push(`<!----><span class="cut">${escape_html(upName())}</span></a>`);
			} else {
				$$renderer.push("<!--[-1-->");
				Brand($$renderer, { compact: true });
			}
			$$renderer.push(`<!--]--> <div class="spacer"></div> `);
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
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon desktop-only",
				"aria-label": "Help",
				"aria-keyshortcuts": "?",
				title: "Help · ?",
				onclick: () => settings("help"),
				children: ($$renderer) => {
					QuestionIcon($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			ToolButton($$renderer, {
				label: "Settings",
				side: "bottom",
				onpointerenter: prepareSettings,
				onfocus: prepareSettings,
				onclick: () => settings(),
				children: ($$renderer) => {
					GearSixIcon($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></header> <section class="content svelte-1e7uaob">`);
			ReleaseNotice($$renderer, {});
			$$renderer.push(`<!----> `);
			if (!project) {
				$$renderer.push(`<!--[0--><div class="topline svelte-1e7uaob"><div class="heading svelte-1e7uaob"><h1${attr("title", title())} class="svelte-1e7uaob">${escape_html(title())}</h1> <span class="total svelte-1e7uaob">${escape_html(shown().length)}</span> `);
				if (owner) {
					$$renderer.push("<!--[0-->");
					ToolButton($$renderer, {
						label: "New project",
						side: "bottom",
						onclick: () => tree.create("project"),
						children: ($$renderer) => {
							TreeStructureIcon($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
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
				$$renderer.push(`<!--]--></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div${attr_class("toolbar svelte-1e7uaob", void 0, {
				"project-bar": !!project,
				"selecting": !!chosen().length
			})}>`);
			if (project) {
				$$renderer.push(`<!--[0--><div class="heading svelte-1e7uaob"><span class="folder-icon svelte-1e7uaob"${attr("data-project-icon", project.id)}>`);
				FolderOpenIcon($$renderer, { "aria-hidden": "true" });
				$$renderer.push(`<!----></span> <h1${attr("title", title())} class="svelte-1e7uaob">${escape_html(title())}</h1> `);
				if (shown().length) $$renderer.push(`<!--[0--><span class="total svelte-1e7uaob">${escape_html(shown().length)}</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (owner) {
					$$renderer.push("<!--[0-->");
					{
						function trigger($$renderer) {
							Ellipsis($$renderer, {});
						}
						function children($$renderer, close) {
							if (all().length) {
								$$renderer.push(`<!--[0--><div class="compact-actions svelte-1e7uaob">`);
								Button($$renderer, {
									variant: "ghost",
									size: "room",
									class: "menu-item",
									disabled: !!app.localRequest,
									onclick: (event) => {
										close();
										chooseOriginal(void 0, event.shiftKey);
									},
									children: ($$renderer) => {
										File_plus($$renderer, {});
										$$renderer.push(`<!---->Open original`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								if (selectable() && shown().length) {
									$$renderer.push("<!--[0-->");
									Button($$renderer, {
										variant: "ghost",
										size: "room",
										class: "menu-item",
										onclick: () => {
											close();
											selectAll();
										},
										children: ($$renderer) => {
											Square_dashed_mouse_pointer($$renderer, {});
											$$renderer.push(`<!---->Select all visible assets`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></div>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Button($$renderer, {
								variant: "ghost",
								size: "room",
								class: "menu-item",
								onclick: () => {
									close();
									tree.create("folder");
								},
								children: ($$renderer) => {
									FolderPlusIcon($$renderer, {});
									$$renderer.push(`<!---->New folder`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							if (!folder()) {
								$$renderer.push("<!--[0-->");
								Button($$renderer, {
									variant: "ghost",
									size: "room",
									class: "menu-item",
									onclick: () => {
										close();
										tree.create("project");
									},
									children: ($$renderer) => {
										TreeStructureIcon($$renderer, {});
										$$renderer.push(`<!---->New subproject`);
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Button($$renderer, {
								variant: "ghost",
								size: "room",
								class: "menu-item",
								onclick: () => {
									close();
									settings("storage", { pid: project.id });
								},
								children: ($$renderer) => {
									GearSixIcon($$renderer, {});
									$$renderer.push(`<!---->Project storage`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!---->`);
						}
						Menu($$renderer, {
							label: "Project options",
							class: "icon",
							align: "left",
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!----> `);
					if (all().length) {
						$$renderer.push("<!--[0-->");
						ToolButton($$renderer, {
							class: "project-add",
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
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="spacer svelte-1e7uaob"></div> `);
				if (queue()) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						variant: "ghost",
						size: "room",
						class: "btn project-notes",
						"aria-label": "Review " + noteCount() + " open " + (noteCount() === 1 ? "note" : "notes"),
						title: "Review open notes",
						href: "/p/" + project.id + "/a/" + queue().asset + "?v=" + queue().v + "&c=" + queue().id + "&queue=1",
						children: ($$renderer) => {
							ChatIcon($$renderer, {});
							$$renderer.push(`<!---->${escape_html(noteCount())}<span>${escape_html(noteCount() === 1 ? "note" : "notes")}</span>`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (all().length || type || status) {
					$$renderer.push(`<!--[0--><div class="inline-filters svelte-1e7uaob">`);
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
					StatusOptions($$renderer, {
						filter: true,
						value: status,
						change: (next) => status = next
					});
					$$renderer.push(`<!----></div> <div class="compact-filters svelte-1e7uaob">`);
					{
						function trigger($$renderer) {
							List_filter($$renderer, {});
						}
						function children($$renderer, close) {
							$$renderer.push(`<div class="compact-sort svelte-1e7uaob">`);
							sortChoices($$renderer, close);
							$$renderer.push(`<!----></div> <span class="kicker">Status</span> `);
							StatusOptions($$renderer, {
								filter: true,
								value: status,
								change: (next) => status = next
							});
							$$renderer.push(`<!----> <span class="kicker">Media type</span> <!--[-->`);
							const each_array_1 = ensure_array_like(kindOptions);
							for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
								let [key, label] = each_array_1[$$index_1];
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "menu-item",
									onclick: () => {
										type = key;
										close();
									},
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(label)}`);
										if (type === key) {
											$$renderer.push(`<!--[0--><span class="spacer svelte-1e7uaob"></span>`);
											Check($$renderer, {});
											$$renderer.push(`<!---->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									},
									$$slots: { default: true }
								});
							}
							$$renderer.push(`<!--]-->`);
						}
						Menu($$renderer, {
							label: "Media options",
							active: !!(type || status),
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!----></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push(`<!--[-1--><span class="muted svelte-1e7uaob">${escape_html(all().reduce((s, p) => s + p.needs, 0))} awaiting review <span class="middot svelte-1e7uaob">·</span> ${escape_html(openCount())} open ${escape_html(openCount() === 1 ? "note" : "notes")}</span> <div class="spacer svelte-1e7uaob"></div>`);
			$$renderer.push(`<!--]--> `);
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
					label: full() ? "Clear selection" : project ? "Select all visible assets" : "Select all visible projects",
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
						TrashIcon($$renderer, {});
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
			if (!project || all().length) {
				$$renderer.push("<!--[0-->");
				{
					function trigger($$renderer) {
						Arrow_up_down($$renderer, {});
						$$renderer.push(`<!----><span>${escape_html(sort)}</span>`);
					}
					function children($$renderer, close) {
						sortChoices($$renderer, close);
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
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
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
							SquaresFourIcon($$renderer, {});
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
			$$renderer.push(`<!----></div> `);
			LibraryTree($$renderer, {
				project,
				projects: project ? directory : projects,
				owner,
				folder: folder(),
				query,
				clear
			});
			$$renderer.push(`<!----> <div${attr_class("collection svelte-1e7uaob", void 0, {
				"rows": !prefs.grid,
				"picking": chosen().length > 0
			})}>`);
			const each_array_2 = ensure_array_like(shown());
			if (each_array_2.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let item = each_array_2[$$index_2];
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
											})}><a${attr("href", item.href)} class="item svelte-1e7uaob"${attr("aria-label", item.label)}${attr("draggable", selectable() ? false : void 0)}${attr("data-review-card", project ? item.favorite : void 0)}${attr("data-project-card", !project ? item.favorite : void 0)}${attr("data-kind", item.kind)}${attr("data-version", item.version)}${attr("data-w", item.source?.w)}${attr("data-h", item.source?.h)}${attr("data-offline", item.missing || item.source?.image?.areas?.length || item.source?.pair?.areas?.length ? "" : void 0)}><div${attr_class("poster svelte-1e7uaob", void 0, { "sound": item.coverKind === "audio" })}${attr_style("", { background: item.poster && (item.coverKind === "image" || item.coverKind === "pair") ? prefs.background : void 0 })}>`);
											if (!project) {
												$$renderer.push("<!--[0-->");
												ProjectCover($$renderer, { tiles: item.preview });
											} else if (item.poster) $$renderer.push(`<!--[1--><img loading="lazy" decoding="async"${attr("src", item.poster)} alt=""${attr("draggable", owner ? false : void 0)} class="svelte-1e7uaob"/>`);
											else if (item.missing) {
												$$renderer.push("<!--[2-->");
												Triangle_exclamation_point($$renderer, {});
											} else if (project && item.coverKind === "audio") $$renderer.push(`<!--[3--><svg class="wave-cover svelte-1e7uaob" aria-hidden="true" viewBox="0 0 120 36" preserveAspectRatio="none"><path${attr("d", wavePath)}></path></svg>`);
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
												FolderIcon($$renderer, {});
												$$renderer.push(`<!----> `);
												FolderOpenIcon($$renderer, {});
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
													function render($$renderer, attributes$2) {
														$$renderer.push(`<span${attributes({
															class: "source-state",
															role: "img",
															"aria-label": sourceHint,
															...attributes$2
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
											else if (item.status !== void 0) {
												$$renderer.push("<!--[1-->");
												StatusIcon($$renderer, { status: item.status });
												$$renderer.push(`<!---->${escape_html(STATUS[item.status])}`);
											} else $$renderer.push(`<!--[-1-->${escape_html(item.detail)}`);
											$$renderer.push(`<!--]--> <span class="cut age svelte-1e7uaob">· ${escape_html(ago(item.updated))}</span></div></div> `);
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
													function render($$renderer, attributes$1) {
														$$renderer.push(`<a${attributes({
															class: "open-count",
															href: item.first || item.href,
															...attributes$1,
															"aria-label": item.open + (item.open === 1 ? " open note in " : " open notes in ") + item.label
														}, "svelte-1e7uaob")}>`);
														ChatIcon($$renderer, {});
														$$renderer.push(`<!---->${escape_html(item.open)}</a>`);
													}
													Control_hint($$renderer, {
														attributes: { title: "Jump to open notes" },
														render,
														$$slots: { render: true }
													});
												}
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											if (item.source) {
												$$renderer.push(`<!--[0--><div class="decide svelte-1e7uaob">`);
												Decisions($$renderer, {
													small: true,
													version: item.source,
													label: item.label,
													pending: !!saving[item.favorite],
													change: (next) => decide(item, next)
												});
												$$renderer.push(`<!----></div>`);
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
													StarIcon($$renderer, { weight: star ? "fill" : "regular" });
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
															FolderIcon($$renderer, {});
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
															StarIcon($$renderer, { weight: star ? "fill" : "regular" });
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
															onclick: () => {
																close();
																moveItem(item);
															},
															children: ($$renderer) => {
																Folder_input($$renderer, {});
																$$renderer.push(`<!---->Move to…`);
															},
															$$slots: { default: true }
														});
														$$renderer.push(`<!----> `);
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
																	FilePlusIcon($$renderer, {});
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
																HardDriveIcon($$renderer, {});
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
																	TrashIcon($$renderer, {});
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
															FolderIcon($$renderer, {});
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
																FilePlusIcon($$renderer, {});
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
															ChatIcon($$renderer, {});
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
														StarIcon($$renderer, { weight: star ? "fill" : "regular" });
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
														onSelect: () => moveItem(item),
														children: ($$renderer) => {
															Folder_input($$renderer, {});
															$$renderer.push(`<!---->Move to…`);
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
															HardDriveIcon($$renderer, {});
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
																TrashIcon($$renderer, {});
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
				$$renderer.push("<!--[!-->");
				if (hasBranches() && !all().length && !query.trim()) {
					$$renderer.push("<!--[0-->");
					if (owner) {
						$$renderer.push(`<!--[0--><div class="folder-drop svelte-1e7uaob"><span>Drop files here or open a folder to add media inside it.</span> `);
						Button($$renderer, {
							variant: "secondary",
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
						$$renderer.push(`<!----></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push(`<!--[-1--><div class="empty svelte-1e7uaob">`);
					if (!all().length) {
						$$renderer.push("<!--[0-->");
						FolderIcon($$renderer, {});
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
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div></section></main></div> `);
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

