import { Ft as attr, Gt as escape_html, c as ensure_array_like, f as spread_props, n as attr_style, o as derived, t as attr_class } from "./server2.js";
import { Gt as errorText, Ut as bytes, Vt as api, Xt as stamp, a as Icon, dt as app, ht as protect, t as Button, zt as STATUS } from "./button.js";
import { i as Folder_search, n as Checkbox, t as Shield_check } from "./shield-check.js";
import { t as Link_horizontal } from "./link-horizontal.js";
import { n as Segments, r as Toggle_group_item, t as Undo_2 } from "./undo-2.js";
import { n as MediaIcon, t as Check } from "./check.js";
import { d as Progress, l as Label, n as modeOptions, o as volumeLabel, t as kindOptions, u as TaskProgress } from "./options.js";
import { n as Settings_2, t as Disclosure } from "./Disclosure.js";
import { t as Input } from "./input.js";
import { t as Switch } from "./switch.js";
import { t as Choice } from "./Choice.js";
import { t as Range } from "./Range.js";
import { i as invalidateAll, r as goto } from "./navigation.js";
import { t as page } from "./state.js";
import { t as Trash } from "./trash.js";
import { n as Hard_drive, t as Clock_3 } from "./clock-3.js";
import { t as Play } from "./play.js";
import { t as Search } from "./search.js";
// src/lib/components/app/Originals.svelte
function Originals($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { project, versions, busy, run, updated } = $$props;
		const snapshots = derived(() => versions.filter((v) => !v.linked && !v.protectedBy));
		const backups = derived(() => versions.filter((v) => v.recoveryCopy));
		const backupSize = derived(() => backups().reduce((total, v) => total + v.sourceBytes, 0));
		const protectedCopy = derived(() => backups().some((v) => v.protectedBy));
		let result = void 0;
		let confirming = false;
		const labels = {
			find: "Checking originals against saved snapshots",
			link: "Verifying links",
			restore: "Checking saved snapshots",
			release: "Rechecking both copies before freeing space"
		};
		function action(type) {
			const { pid, rev } = project;
			const ticket = result?.ticket;
			return run(async () => {
				result = void 0;
				confirming = false;
				const url = "/api/originals";
				if (type === "find") {
					const found = await api("POST", url, {
						pid,
						rev,
						action: type
					});
					if (!found.cancelled) result = found;
					return;
				}
				const { freed } = await api("POST", url, {
					pid,
					rev,
					action: type,
					ticket: type === "link" ? ticket : void 0,
					confirm: type === "release" ? "release-verified-copies" : void 0
				});
				await updated(type === "link" ? "Originals linked. Test playback before freeing space." : type === "restore" ? "Project switched back to snapshots." : bytes(freed || 0) + " freed. Originals and feedback kept.");
			}, labels[type]);
		}
		if (backups().length || snapshots().length) {
			$$renderer.push(`<!--[0--><section aria-label="Original media" class="originals svelte-1qjjxeo"><h3 class="svelte-1qjjxeo">`);
			Link_horizontal($$renderer, {});
			$$renderer.push(`<!---->${escape_html(backups().length ? "Recovery copies" : "Link existing snapshots")}</h3> `);
			if (backups().length) {
				$$renderer.push(`<!--[0--><p class="svelte-1qjjxeo">${escape_html(backups().length)} linked with ${escape_html(bytes(backupSize()))} in recovery copies. Keep each original under a separate filename.</p> `);
				if (protectedCopy()) $$renderer.push(`<!--[0--><p class="svelte-1qjjxeo">A recovery copy is protected. No changes will be made.</p>`);
				else if (confirming) {
					$$renderer.push(`<!--[1--><p role="alert" class="svelte-1qjjxeo">Free ${escape_html(bytes(backupSize()))} for this project? Review Room will verify every match again. You’ll need the originals for playback. You can’t undo this step.</p> <div class="actions svelte-1qjjxeo">`);
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn",
						disabled: busy,
						onclick: () => confirming = false,
						children: ($$renderer) => {
							$$renderer.push(`<!---->Cancel`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "destructive",
						class: "btn danger",
						disabled: busy,
						onclick: () => action("release"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Free verified copies`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div>`);
				} else {
					$$renderer.push(`<!--[-1--><div class="actions svelte-1qjjxeo">`);
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn",
						disabled: busy,
						onclick: () => action("restore"),
						children: ($$renderer) => {
							Undo_2($$renderer, {});
							$$renderer.push(`<!---->Restore snapshots`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn",
						disabled: busy,
						onclick: () => confirming = true,
						children: ($$renderer) => {
							$$renderer.push(`<!---->Free ${escape_html(bytes(backupSize()))}`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div>`);
				}
				$$renderer.push(`<!--]-->`);
			} else if (result?.ticket) {
				$$renderer.push(`<!--[1--><p role="status" class="svelte-1qjjxeo">Exact matches · ${escape_html(bytes(result.matches.reduce((sum, match) => sum + match.bytes, 0)))}</p> <ul class="svelte-1qjjxeo"><!--[-->`);
				const each_array = ensure_array_like(result.matches);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let match = each_array[$$index];
					$$renderer.push(`<li class="svelte-1qjjxeo"><span class="svelte-1qjjxeo">${escape_html(match.title)} · v${escape_html(match.n)}</span><span class="svelte-1qjjxeo">${escape_html(bytes(match.bytes))}</span></li>`);
				}
				$$renderer.push(`<!--]--></ul> <p class="svelte-1qjjxeo">Use stable exports that won’t be overwritten. We’ll keep recovery copies until you decide to free space.</p> <div class="actions svelte-1qjjxeo">`);
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					class: "btn",
					disabled: busy,
					onclick: () => result = void 0,
					children: ($$renderer) => {
						$$renderer.push(`<!---->Cancel`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				Button($$renderer, {
					size: "room",
					variant: "default",
					class: "action",
					disabled: busy,
					onclick: () => action("link"),
					children: ($$renderer) => {
						Link_horizontal($$renderer, {});
						$$renderer.push(`<!---->Link matches`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div>`);
			} else {
				$$renderer.push(`<!--[-1--><p role="status" class="svelte-1qjjxeo">${escape_html(result ? "No unique, identical originals found. Snapshots are unchanged." : "Choose an export folder to check for exact matches. Missing, shared or ambiguous files stay as snapshots.")}</p> <div class="actions svelte-1qjjxeo">`);
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					class: "btn",
					disabled: busy,
					onclick: () => action("find"),
					children: ($$renderer) => {
						Folder_search($$renderer, {});
						$$renderer.push(`<!---->Find originals`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div>`);
			}
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/reclaim.js
/** Sum only bytes released by the complete selection. A managed image or
* tile can have owners in both the live library and recoverable Trash.
* @param {{bundles:{keys:string[],bytes:number}[]}} inventory
* @param {{key:string,reclaim:number}[]} versions
* @param {{id:string,reclaim:number}[]} [trash]
*/
function reclaimable(inventory, versions, trash = []) {
	const keys = new Set(versions.map((v) => v.key));
	let total = versions.reduce((sum, v) => sum + v.reclaim, 0);
	for (const entry of trash) {
		keys.add("trash/" + entry.id);
		total += entry.reclaim;
	}
	for (const shared of inventory.bundles) if (shared.keys.every((key) => keys.has(key))) total += shared.bytes;
	return total;
}
// node_modules/@lucide/svelte/dist/icons/shield.svelte
var __iconData$2 = {
	"name": "shield",
	"size": 24,
	"node": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]]
};
__iconData$2.node;
function Shield($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/refresh-cw.svelte
var __iconData$1 = {
	"name": "refresh-cw",
	"size": 24,
	"node": [
		["path", { "d": "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
		["path", { "d": "M21 3v5h-5" }],
		["path", { "d": "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
		["path", { "d": "M8 16H3v5" }]
	]
};
__iconData$1.node;
function Refresh_cw($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/layers.svelte
var __iconData = {
	"name": "layers",
	"size": 24,
	"node": [
		["path", { "d": "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
		["path", { "d": "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
		["path", { "d": "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
	],
	"aliases": ["layers-3"]
};
__iconData.node;
function Layers($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/Storage.svelte
function Storage($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { tab } = $$props;
		let data = void 0;
		let config = void 0;
		let busy = false;
		let progressLabel = "";
		let message = "";
		let error = "";
		let query = "";
		let kind = "";
		let age = 0;
		let sort = "size";
		let group = "project";
		let pendingVersion = void 0;
		let selection = [];
		let confirm = "";
		let preview = void 0;
		let scope = null;
		const admin = (action, params = {}) => api("POST", "/api/storage", {
			action,
			...params
		});
		const changed = derived(() => JSON.stringify(config) !== JSON.stringify(data?.policy));
		const valid = derived(() => preview && JSON.stringify(config) === preview.policy ? preview : null);
		const validNumbers = derived(() => config && [
			config.limitGB,
			config.cacheGB,
			config.freeGB,
			config.warning,
			config.days,
			config.trashDays
		].every((v) => Number.isFinite(v) && v >= 0) && Number.isInteger(config.days) && Number.isInteger(config.trashDays) && config.days >= 1 && config.days <= 36500 && config.trashDays >= 1 && config.trashDays <= 36500 && config.warning >= 1 && config.warning <= 100);
		const needsPreview = derived(() => config && data && (config.cleanup || config.purge) && (config.cleanup !== data.policy.cleanup || config.purge !== data.policy.purge || config.inactive !== data.policy.inactive || config.days !== data.policy.days || config.trashDays !== data.policy.trashDays));
		const categories = [
			{
				key: "media",
				text: "Media",
				color: "var(--iris)"
			},
			{
				key: "previews",
				text: "Previews",
				color: "#9f9f9f"
			},
			{
				key: "trash",
				text: "Trash",
				color: "#a6a6a6"
			},
			{
				key: "temporary",
				text: "Temporary",
				color: "#898989"
			},
			{
				key: "records",
				text: "Records",
				color: "var(--hint)"
			}
		];
		const rows = derived(() => {
			if (!data) return [];
			const map = /* @__PURE__ */ new Map();
			for (const v of data.rows) {
				if (scope && (v.pid !== scope.pid || scope.aid && scope.aid !== v.aid || scope.v && scope.v !== v.v)) continue;
				const project = group === "project", asset = group === "asset";
				const id = project ? v.pid : asset ? v.pid + "/" + v.aid : v.key;
				if (!map.has(id)) map.set(id, {
					id,
					target: project ? { pid: v.pid } : asset ? {
						pid: v.pid,
						aid: v.aid
					} : {
						pid: v.pid,
						aid: v.aid,
						v: v.v
					},
					name: project ? v.project : asset ? v.asset : v.asset + " · v" + v.v,
					detail: project ? "" : asset ? v.project : v.project + " / " + v.name + (v.linked ? v.recoveryCopy ? " · linked with backup" : " · linked" : ""),
					bytes: 0,
					last: 0,
					keep: project ? v.projectKeep : asset ? v.assetKeep : v.keep,
					protectedBy: v.projectKeep ? "project" : !project && v.assetKeep ? "asset" : !project && !asset && v.keep ? "version" : "",
					open: 0,
					comments: 0,
					versions: [],
					skip: project ? data.projects.find((p) => p.pid === v.pid)?.skip || "" : asset ? "" : v.skip,
					due: project ? v.projectDue : asset ? null : v.due
				});
				const row = map.get(id);
				row.versions.push(v);
				row.bytes += v.bytes;
				row.comments += v.comments;
				row.open += v.open;
				row.last = Math.max(row.last, v.last || 0);
			}
			for (const p of data.projects) if (group === "project" && !map.has(p.pid) && (!scope || scope.pid === p.pid)) map.set(p.pid, {
				id: p.pid,
				target: { pid: p.pid },
				name: p.title,
				detail: "",
				bytes: 0,
				last: 0,
				keep: p.keep,
				protectedBy: p.keep ? "project" : "",
				open: 0,
				comments: 0,
				versions: [],
				skip: p.skip,
				due: p.due
			});
			return [...map.values()].filter((row) => (!kind || row.versions.some((v) => v.kind === kind)) && (!age || row.last <= Date.now() - age * 864e5) && (row.name + " " + row.detail).toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === "size" ? b.bytes - a.bytes : sort === "age" ? a.last - b.last : a.name.localeCompare(b.name));
		});
		const selected = derived(() => rows().filter((r) => selection.includes(r.id)));
		const selectedVersions = derived(() => selected().flatMap((row) => row.versions));
		const count = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");
		const trashed = derived(() => data?.trash.filter((r) => selection.includes(r.id)) || []);
		const candidates = derived(() => valid()?.report.rows.filter((r) => r.eligible || r.whole) || []);
		const expiring = derived(() => valid()?.report.trash.filter((r) => r.eligible) || []);
		const projectSelection = derived(() => group === "project" && !scope?.aid);
		const projectTrash = derived(() => data?.trash.filter((t) => t.whole) || []);
		const retiring = derived(() => valid()?.report.projects.filter((p) => p.eligible) || []);
		const canRemove = (row) => !row.protectedBy && !row.versions.some((v) => !!v.protectedBy);
		const nextGroup = (g) => {
			group = g;
			selection = [];
			scope = null;
		};
		const toggle = (id) => selection = selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id];
		const fmt = (t) => stamp(t);
		async function run(fn, label = "") {
			if (busy) return;
			busy = true;
			progressLabel = label;
			error = "";
			message = "";
			try {
				await fn();
			} catch (e) {
				error = errorText(e);
			} finally {
				busy = false;
				progressLabel = "";
			}
		}
		async function refresh(reset = true) {
			const next = await api("GET", "/api/storage");
			data = next;
			if (reset) config = { ...next.policy };
			selection = [];
			confirm = "";
			preview = void 0;
		}
		async function storageUpdated(text) {
			app.generation++;
			await refresh(false);
			message = text;
			await invalidateAll();
		}
		function focusProject(pid) {
			nextGroup("project");
			scope = { pid };
			query = kind = "";
			age = 0;
		}
		function showScope() {
			scope = app.destination;
			if (scope) {
				group = scope.v ? "version" : scope.aid ? "asset" : "project";
				selection = [];
			}
		}
		async function inspect() {
			preview = {
				...await admin("preview", { options: config }),
				policy: JSON.stringify(config)
			};
		}
		async function save() {
			await admin("save", {
				options: config,
				token: valid()?.token
			});
			app.generation++;
			await refresh();
			message = "Library settings saved";
		}
		async function execute() {
			const task = confirm;
			if (task === "trash-version") {
				if (!pendingVersion) return;
				const { pid, aid, v, rev } = pendingVersion;
				await admin(task, { target: {
					pid,
					aid,
					v,
					rev
				} });
				message = "V" + v + " moved to Trash. Restore it from Settings > Trash.";
			} else if (task === "run") {
				const result = await admin("run", { token: valid()?.token });
				message = `${result.moved.length} moved to Trash · ${result.skipped.length} skipped · ${bytes(result.freed)} freed`;
				error = result.errors.join(" · ");
			} else if (task === "cache") {
				const result = await admin("cache");
				message = bytes(result.freed) + " freed from cache";
			} else {
				if (task === "trash" && (!projectSelection() || selected().some((r) => r.target.aid || !canRemove(r)))) return;
				if (task === "purge" && trashed().some((t) => !t.manualPurge)) return;
				const items = task === "trash" ? selected().map((r) => ({
					...r.target,
					rev: data.projects.find((p) => p.pid === r.id)?.rev
				})) : trashed().map((r) => r.id);
				const result = await admin(task, {
					items,
					confirm: task === "purge" ? "permanently-delete" : void 0
				});
				message = `${result.done} ${task === "trash" ? "moved to Trash" : task === "restore" ? "restored" : "deleted · " + bytes(result.freed) + " freed"}`;
				error = result.failures.join(" · ");
			}
			app.generation++;
			await refresh(!changed());
			const { pid, aid } = page.params;
			if (pid && !data?.projects.some((p) => p.pid === pid)) {
				app.dialog = null;
				await goto("/");
			} else if (pid && aid && !data?.rows.some((r) => r.pid === pid && r.aid === aid)) {
				app.dialog = null;
				await goto("/p/" + pid);
			} else await invalidateAll();
		}
		const actionTitle = {
			"trash-version": "Move rejected version to Trash",
			trash: "Move projects to Trash",
			restore: "Restore",
			purge: "Delete permanently",
			cache: "Clear cache",
			run: "Run cleanup"
		};
		const dateOf = (v) => v.skip || (!v.last ? "Unknown" : v.latest ? "Latest version" : "Previous version");
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="storage svelte-2d6qid">`);
			if (busy && data) {
				$$renderer.push(`<!--[0--><div class="storage-progress svelte-2d6qid">`);
				TaskProgress($$renderer, {
					label: progressLabel || (confirm ? actionTitle[confirm] : "Updating storage"),
					delay: 240
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (message) {
				$$renderer.push(`<!--[0--><div role="status" class="notice svelte-2d6qid">`);
				Check($$renderer, {});
				$$renderer.push(`<!---->${escape_html(message)}</div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (error) {
				$$renderer.push(`<!--[0--><div role="alert" class="notice danger svelte-2d6qid">${escape_html(error)}`);
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					class: "btn mini",
					onclick: () => run(() => refresh()),
					children: ($$renderer) => {
						$$renderer.push(`<!---->Refresh`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (!data || !config) {
				$$renderer.push("<!--[0-->");
				if (!error) {
					$$renderer.push("<!--[0-->");
					TaskProgress($$renderer, {
						label: "Measuring library",
						delay: 180
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else if (confirm) {
				$$renderer.push(`<!--[1--><div class="confirmation svelte-2d6qid"><h2 class="svelte-2d6qid">${escape_html(actionTitle[confirm])}?</h2> `);
				if (confirm === "trash-version" && pendingVersion) $$renderer.push(`<!--[0--><h3>${escape_html(pendingVersion.project)} / ${escape_html(pendingVersion.asset)} / V${escape_html(pendingVersion.v)}</h3> <p class="svelte-2d6qid">${escape_html(pendingVersion.name)}</p> <p class="svelte-2d6qid">Only this version and its ${escape_html(count(pendingVersion.comments, "note"))} will move to Trash.
					You can restore them together. Other versions and linked originals stay in place.</p>`);
				else if (confirm === "trash") {
					$$renderer.push(`<!--[1--><p class="svelte-2d6qid">These projects, their snapshots and feedback will move to Trash. Original files stay in place.</p> <p class="fine svelte-2d6qid">Moving to Trash frees 0 B. Permanent deletion could later free ${escape_html(bytes(reclaimable(data, selectedVersions())))} of media and previews. Shared files stay until the last copy is removed.</p> <!--[-->`);
					const each_array = ensure_array_like(selected());
					for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
						let row = each_array[$$index_1];
						$$renderer.push(`<h3>${escape_html(row.name)} · ${escape_html(bytes(row.bytes))} total · ${escape_html(count(row.comments, "note"))}</h3> <!--[-->`);
						const each_array_1 = ensure_array_like(row.versions);
						for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
							let v = each_array_1[$$index];
							$$renderer.push(`<p class="fine svelte-2d6qid">`);
							MediaIcon($$renderer, {
								kind: v.kind,
								filename: v.name,
								small: true
							});
							$$renderer.push(`<!----> v${escape_html(v.v)} · ${escape_html(v.name)} · ${escape_html(STATUS[v.status])} · ${escape_html(v.open)} open ${escape_html(v.linked ? v.recoveryCopy ? "· linked with backup" : "· link only" : "")}</p>`);
						}
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--> `);
					if (data.policy.purge) $$renderer.push(`<!--[0--><p class="danger svelte-2d6qid">Automatic deletion after ${escape_html(data.policy.trashDays)} days in Trash.</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else if (confirm === "cache") $$renderer.push(`<!--[2--><p class="svelte-2d6qid">Remove unused posters, tiles, waveforms and playback copies from this library. Original media and review records stay intact. Up
					to ${escape_html(bytes(data.cache.reclaimable))} can be freed.</p>`);
				else if (confirm === "run") {
					$$renderer.push(`<!--[3--><p class="svelte-2d6qid">Move ${escape_html(retiring().length)} inactive projects to Trash and permanently delete ${escape_html(expiring().length)} expired
					Trash entries. Newly active reviews will be skipped.</p> <!--[-->`);
					const each_array_2 = ensure_array_like(retiring());
					for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
						let p = each_array_2[$$index_2];
						$$renderer.push(`<p class="fine svelte-2d6qid">${escape_html(p.title)} · ${escape_html(bytes(p.bytes))}</p>`);
					}
					$$renderer.push(`<!--]--> <!--[-->`);
					const each_array_3 = ensure_array_like(expiring());
					for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
						let item = each_array_3[$$index_3];
						$$renderer.push(`<p class="danger svelte-2d6qid">${escape_html(item.title)} · ${escape_html(item.comments)} notes · ${escape_html(bytes(item.reclaim))} · ${escape_html(item.names.join(", "))}</p>`);
					}
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push("<!--[-1-->");
					if (confirm === "purge") $$renderer.push(`<!--[0--><p class="svelte-2d6qid">This permanently removes the selected reviews, snapshots, notes and replies. It cannot be undone.
						External source files stay in place.</p> <p class="fine svelte-2d6qid">${escape_html(bytes(reclaimable(data, [], trashed())))} reclaimable across this selection. Shared files still
						in use are excluded.</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <!--[-->`);
					const each_array_4 = ensure_array_like(trashed());
					for (let $$index_5 = 0, $$length = each_array_4.length; $$index_5 < $$length; $$index_5++) {
						let item = each_array_4[$$index_5];
						$$renderer.push(`<h3>${escape_html(item.title)} · ${escape_html(bytes(item.bytes))} total · ${escape_html(count(item.comments, "note"))}</h3> <!--[-->`);
						const each_array_5 = ensure_array_like(item.names);
						for (let $$index_4 = 0, $$length = each_array_5.length; $$index_4 < $$length; $$index_4++) {
							let name = each_array_5[$$index_4];
							$$renderer.push(`<p class="fine svelte-2d6qid">${escape_html(name)}</p>`);
						}
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]--> <div class="buttons sticky-bar svelte-2d6qid">`);
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					class: "btn",
					disabled: busy,
					onclick: () => confirm = "",
					children: ($$renderer) => {
						$$renderer.push(`<!---->Cancel`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				Button($$renderer, {
					size: "room",
					variant: "default",
					class: "action" + (confirm === "purge" || confirm === "trash-version" || confirm === "trash" || confirm === "run" && !!expiring().length ? " danger" : ""),
					disabled: busy,
					onclick: () => run(execute),
					children: ($$renderer) => {
						$$renderer.push(`<!---->${escape_html(busy ? "Working…" : actionTitle[confirm])}`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				const used = data.used;
				const limit = data.policy.limitGB * 1e9;
				$$renderer.push(`<div class="line svelte-2d6qid"><h2>${escape_html(tab === "storage" ? "Storage" : tab === "cleanup" ? "Automatic cleanup" : "Trash")}</h2> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon",
					title: "Refresh usage",
					"aria-label": "Refresh usage",
					disabled: busy,
					onclick: () => run(() => refresh(false)),
					children: ($$renderer) => {
						Refresh_cw($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div> `);
				if (tab === "storage") {
					$$renderer.push(`<!--[0--><p class="fine path svelte-2d6qid">`);
					Hard_drive($$renderer, {});
					$$renderer.push(`<!---->${escape_html(data.root)}</p> <div class="usage svelte-2d6qid"><div class="line svelte-2d6qid"><div><strong class="svelte-2d6qid">${escape_html(bytes(used))}</strong> ${escape_html(limit ? "of " + bytes(limit) : "used")}</div> <span class="fine">${escape_html(bytes(data.free))} free on drive</span></div> `);
					Progress($$renderer, {
						class: "track",
						"aria-label": "Storage in use",
						"aria-valuetext": bytes(used) + " used",
						value: used,
						max: Math.max(used, limit, 1),
						segments: categories.map((c) => ({
							color: c.color,
							value: data.bytes[c.key]
						}))
					});
					$$renderer.push(`<!----> <div class="legend svelte-2d6qid"><!--[-->`);
					const each_array_6 = ensure_array_like(categories);
					for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
						let category = each_array_6[$$index_6];
						$$renderer.push(`<span><i class="svelte-2d6qid"${attr_style("", { background: category.color })}></i>${escape_html(category.text)} <b class="svelte-2d6qid">${escape_html(bytes(data.bytes[category.key]))}</b></span>`);
					}
					$$renderer.push(`<!--]--></div> `);
					if (limit) $$renderer.push(`<!--[0--><p${attr_class("fine svelte-2d6qid", void 0, {
						"danger": used >= limit,
						"warning": used < limit && used / limit * 100 >= data.policy.warning
					})}>${escape_html(used >= limit ? "Limit reached. New copies are paused." : (used / limit * 100 >= data.policy.warning ? "Approaching limit. " : "") + bytes(limit - used) + " remaining in the library")}</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (data.reserved) $$renderer.push(`<!--[0--><p class="fine">${escape_html(bytes(data.reserved))} reserved for active imports</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> <div class="group-box svelte-2d6qid"><h3>Drive cache</h3> `);
					if (data.cache.unknown) $$renderer.push(`<!--[0--><p role="alert">Cache accounting unavailable. Playing originals.</p>`);
					else {
						$$renderer.push("<!--[-1-->");
						const c = data.cache;
						Progress($$renderer, {
							value: Math.min(100, 100 * (c.used + c.reserved) / Math.max(1, c.limit)),
							"aria-label": "Drive cache"
						});
						$$renderer.push(`<!----> <p class="fine svelte-2d6qid">${escape_html(bytes(c.used))} used / ${escape_html(bytes(c.limit))} limit · ${escape_html(bytes(c.reserved))} reserved · ${escape_html(bytes(c.remaining))} remaining</p> <p class="fine svelte-2d6qid">${escape_html(bytes(c.proxies))} playback · ${escape_html(bytes(c.other))} other · ${escape_html(bytes(c.reclaimable))} reclaimable here</p> `);
						if (c.over) $$renderer.push(`<!--[0--><p role="alert">Over budget by ${escape_html(bytes(c.over))}. New cache writes paused.</p>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--></div> `);
					{
						function title($$renderer) {
							Settings_2($$renderer, {});
							$$renderer.push(`<!---->Import and storage limits <span class="fine svelte-2d6qid">${escape_html(config?.mode === "copy" ? "Snapshot" : "Link in place")}</span>`);
						}
						Disclosure($$renderer, {
							class: "prefs",
							expand: changed(),
							title,
							children: ($$renderer) => {
								$$renderer.push(`<div class="group-box svelte-2d6qid">`);
								Label($$renderer, {
									class: "setting",
									children: ($$renderer) => {
										$$renderer.push(`<!---->Default for local imports`);
										Choice($$renderer, {
											label: "Default for local imports",
											options: modeOptions,
											get value() {
												return config.mode;
											},
											set value($$value) {
												config.mode = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!---->`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> <div class="fine svelte-2d6qid">Links read your original in place. Use a separate filename for each cut. A snapshot stores a full copy.</div> `);
								if (data.projects.length) {
									$$renderer.push("<!--[0-->");
									{
										function title($$renderer) {
											$$renderer.push(`<!---->Per-project defaults`);
										}
										Disclosure($$renderer, {
											class: "project-mode",
											title,
											children: ($$renderer) => {
												$$renderer.push(`<!--[-->`);
												const each_array_7 = ensure_array_like(data.projects);
												for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
													let p = each_array_7[$$index_7];
													Label($$renderer, {
														class: "setting",
														children: ($$renderer) => {
															$$renderer.push(`<!---->${escape_html(p.title)} `);
															Choice($$renderer, {
																label: p.title + " import mode",
																value: p.mode,
																options: [["", "Library default"], ...modeOptions],
																disabled: busy,
																onchange: (mode) => run(async () => {
																	await admin("mode", {
																		pid: p.pid,
																		mode
																	});
																	await refresh(false);
																	message = "Import preference saved";
																})
															});
															$$renderer.push(`<!---->`);
														},
														$$slots: { default: true }
													});
												}
												$$renderer.push(`<!--]-->`);
											},
											$$slots: {
												title: true,
												default: true
											}
										});
									}
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								Label($$renderer, {
									class: "setting",
									children: ($$renderer) => {
										$$renderer.push(`<!---->Maximum library size (GB)`);
										Input($$renderer, {
											class: "field",
											type: "number",
											min: "0",
											step: ".1",
											get value() {
												return config.limitGB;
											},
											set value($$value) {
												config.limitGB = $$value;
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
										$$renderer.push(`<!---->Playback`);
										Choice($$renderer, {
											label: "Playback",
											options: [["auto", "Auto"], ["original", "Original only"]],
											get value() {
												return config.playback;
											},
											set value($$value) {
												config.playback = $$value;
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
										$$renderer.push(`<!---->Disk caching`);
										Switch($$renderer, {
											get checked() {
												return config.cacheEnabled;
											},
											set checked($$value) {
												config.cacheEnabled = $$value;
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
										$$renderer.push(`<!---->Cache budget (GB)`);
										Input($$renderer, {
											max: "10",
											class: "field",
											type: "number",
											min: "0",
											step: ".1",
											get value() {
												return config.cacheGB;
											},
											set value($$value) {
												config.cacheGB = $$value;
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
										$$renderer.push(`<!---->Keep drive space free (GB)`);
										Input($$renderer, {
											class: "field",
											type: "number",
											min: "0",
											step: ".1",
											get value() {
												return config.freeGB;
											},
											set value($$value) {
												config.freeGB = $$value;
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
										$$renderer.push(`<!---->Warn at`);
										Range($$renderer, {
											label: "Warning threshold",
											min: 1,
											format: volumeLabel,
											get value() {
												return config.warning;
											},
											set value($$value) {
												config.warning = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!---->`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> <p class="fine svelte-2d6qid">A library limit of 0 GB disables that quota. Cache is shared across this drive, up to 10 GB.
						A cache limit of 0 resets to 10 GB. Turn off disk caching to stop new writes. Cache keeps at least 2 GB free.</p> <div class="buttons svelte-2d6qid">`);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn",
									disabled: busy || !data.cache.reclaimable,
									onclick: () => confirm = "cache",
									children: ($$renderer) => {
										$$renderer.push(`<!---->Clear unused cache / ${escape_html(bytes(data.cache.reclaimable))}`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									size: "room",
									variant: "default",
									class: "action",
									disabled: busy || !validNumbers() || !changed() || !!needsPreview(),
									onclick: () => run(save),
									children: ($$renderer) => {
										$$renderer.push(`<!---->Save settings`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div></div>`);
							},
							$$slots: {
								title: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!----> <div class="line svelte-2d6qid"><h3>${escape_html(scope ? scope.aid ? "Selected item" : "Project storage" : "Manage library")}</h3> `);
					if (scope) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "secondary",
							class: "btn mini",
							onclick: () => nextGroup("project"),
							children: ($$renderer) => {
								$$renderer.push(`<!---->Show all`);
							},
							$$slots: { default: true }
						});
					} else {
						$$renderer.push("<!--[-1-->");
						Segments($$renderer, {
							label: "Group storage by",
							value: group,
							onchange: (g) => nextGroup(g),
							children: ($$renderer) => {
								$$renderer.push(`<!--[-->`);
								const each_array_8 = ensure_array_like([
									"project",
									"asset",
									"version"
								]);
								for (let $$index_8 = 0, $$length = each_array_8.length; $$index_8 < $$length; $$index_8++) {
									let g = each_array_8[$$index_8];
									Toggle_group_item($$renderer, {
										value: g,
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(g[0].toUpperCase() + g.slice(1))}s`);
										},
										$$slots: { default: true }
									});
								}
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
					}
					$$renderer.push(`<!--]--></div> `);
					if (scope && projectSelection()) {
						$$renderer.push("<!--[0-->");
						const project = data.projects.find((p) => p.pid === scope?.pid);
						if (project) {
							$$renderer.push(`<!--[0--><!---->`);
							Originals($$renderer, {
								project,
								versions: rows()[0]?.versions || [],
								busy,
								run,
								updated: storageUpdated
							});
							$$renderer.push(`<!---->`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (!scope) {
						$$renderer.push(`<!--[0--><div class="filters svelte-2d6qid">`);
						Label($$renderer, {
							class: "field",
							children: ($$renderer) => {
								Search($$renderer, { class: "symbol" });
								$$renderer.push(`<!---->`);
								Input($$renderer, {
									type: "search",
									"aria-label": "Search storage",
									placeholder: "Search",
									get value() {
										return query;
									},
									set value($$value) {
										query = $$value;
										$$settled = false;
									}
								});
								$$renderer.push(`<!---->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Choice($$renderer, {
							label: "Filter by media",
							options: kindOptions,
							media: true,
							get value() {
								return kind;
							},
							set value($$value) {
								kind = $$value;
								$$settled = false;
							}
						});
						$$renderer.push(`<!----> `);
						Choice($$renderer, {
							label: "Filter by age",
							options: [[0, "Any age"], ...[
								7,
								30,
								60,
								90
							].map((n) => [n, n + "+ days"])],
							get value() {
								return age;
							},
							set value($$value) {
								age = $$value;
								$$settled = false;
							}
						});
						$$renderer.push(`<!----> `);
						Choice($$renderer, {
							label: "Sort storage",
							options: [
								["size", "Largest"],
								["age", "Oldest"],
								["name", "Name"]
							],
							get value() {
								return sort;
							},
							set value($$value) {
								sort = $$value;
								$$settled = false;
							}
						});
						$$renderer.push(`<!----></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (projectSelection() && !scope) {
						$$renderer.push(`<!--[0--><div class="line svelte-2d6qid">`);
						Label($$renderer, {
							class: "toggler",
							children: ($$renderer) => {
								Checkbox($$renderer, {
									checked: !!rows().length && selected().length === rows().filter(canRemove).length && !!selected().length,
									onCheckedChange: (e) => selection = e ? rows().filter(canRemove).map((r) => r.id) : []
								});
								$$renderer.push(`<!---->Select available`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "destructive",
							class: "btn danger",
							disabled: !selected().length || selected().some((row) => !canRemove(row)) || busy,
							onclick: () => confirm = "trash",
							children: ($$renderer) => {
								Trash($$renderer, {});
								$$renderer.push(`<!---->Move projects to Trash ${escape_html(selected().length ? "(" + selected().length + ")" : "")}`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <p class="fine">Use the project grid to remove individual reviews. In Versions, you can move a rejected version to Trash if another version remains. Originals stay in place. Sizes include previews.</p> <div class="rows svelte-2d6qid">`);
					const each_array_9 = ensure_array_like(rows());
					if (each_array_9.length !== 0) {
						$$renderer.push("<!--[-->");
						for (let $$index_9 = 0, $$length = each_array_9.length; $$index_9 < $$length; $$index_9++) {
							let r = each_array_9[$$index_9];
							$$renderer.push(`<div class="storage-row svelte-2d6qid">`);
							Label($$renderer, {
								children: ($$renderer) => {
									if (projectSelection() && !scope) {
										$$renderer.push("<!--[0-->");
										Checkbox($$renderer, {
											checked: selection.includes(r.id),
											disabled: !canRemove(r),
											onCheckedChange: () => toggle(r.id)
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="svelte-2d6qid"><strong class="svelte-2d6qid">`);
									if (r.target.aid && r.versions[0]) {
										$$renderer.push("<!--[0-->");
										MediaIcon($$renderer, {
											kind: r.versions[0].kind,
											filename: r.target.v ? r.versions[0].name : "",
											small: true
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]-->${escape_html(r.name)}</strong> <p class="fine">${escape_html(r.detail)}${escape_html(!r.target.v ? " · " + r.versions.length + " versions" : "")}</p> <p class="fine">${escape_html(fmt(r.last))} · ${escape_html(r.open)} open · ${escape_html(r.protectedBy ? "Protected " + r.protectedBy : !canRemove(r) ? "Has protected items" : r.target.v ? dateOf(r.versions[0]) : r.skip || r.comments + " notes")}</p></div>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> <span class="mono svelte-2d6qid">${escape_html(bytes(r.bytes))}</span> `);
							if (r.target.v && r.versions[0]?.canTrashVersion) {
								$$renderer.push("<!--[0-->");
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon",
									disabled: busy,
									"aria-label": "Move rejected " + r.name + " to Trash",
									title: "Move rejected version to Trash",
									onclick: () => {
										pendingVersion = r.versions[0];
										confirm = "trash-version";
									},
									children: ($$renderer) => {
										Trash($$renderer, {});
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (!scope && projectSelection() && r.versions.some((v) => v.recoveryCopy || !v.linked && !v.protectedBy)) {
								$$renderer.push("<!--[0-->");
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon",
									disabled: busy,
									"aria-label": "Manage originals for " + r.name,
									title: "Manage originals",
									onclick: () => focusProject(r.id),
									children: ($$renderer) => {
										Folder_search($$renderer, {});
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon",
								"aria-label": r.keep ? "Remove protection" : "Protect " + r.name,
								title: r.keep ? "Remove protection" : "Protect from deletion",
								"aria-pressed": r.keep,
								disabled: busy || !r.keep && !!r.protectedBy,
								onclick: () => run(async () => {
									await protect(r.target, !r.keep);
									await refresh(false);
									showScope();
								}),
								children: ($$renderer) => {
									if (r.keep || r.protectedBy) {
										$$renderer.push("<!--[0-->");
										Shield_check($$renderer, {});
									} else {
										$$renderer.push("<!--[-1-->");
										Shield($$renderer, {});
									}
									$$renderer.push(`<!--]-->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div>`);
						}
					} else $$renderer.push(`<!--[!--><p class="fine">No matching items.</p>`);
					$$renderer.push(`<!--]--></div>`);
				} else if (tab === "cleanup") {
					$$renderer.push(`<!--[1--><p class="fine">Preview exact dates before enabling a rule. Checks run daily and on server startup.</p> <div class="group-box svelte-2d6qid">`);
					Label($$renderer, {
						class: "setting toggler",
						children: ($$renderer) => {
							$$renderer.push(`<!---->Move inactive projects to Trash`);
							Switch($$renderer, {
								checked: config.inactive,
								onCheckedChange: (value) => {
									if (config) {
										config.inactive = value;
										if (!value) config.cleanup = false;
									}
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
							$$renderer.push(`<!---->Days without review activity`);
							Input($$renderer, {
								class: "field",
								type: "number",
								min: "1",
								max: "36500",
								get value() {
									return config.days;
								},
								set value($$value) {
									config.days = $$value;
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
							$$renderer.push(`<!---->Run project cleanup daily`);
							Switch($$renderer, {
								disabled: !config.inactive,
								get checked() {
									return config.cleanup;
								},
								set checked($$value) {
									config.cleanup = $$value;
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
							$$renderer.push(`<!---->Permanently delete future trashed projects`);
							Switch($$renderer, {
								get checked() {
									return config.purge;
								},
								set checked($$value) {
									config.purge = $$value;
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
							$$renderer.push(`<!---->Days to keep in Trash`);
							Input($$renderer, {
								class: "field",
								type: "number",
								min: "1",
								max: "36500",
								get value() {
									return config.trashDays;
								},
								set value($$value) {
									config.trashDays = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!---->`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> <p class="fine">Moving to Trash frees no space. ${escape_html(config.purge ? "With both rules active, space is freed after at least " + (Number(config.days) + Number(config.trashDays)) + " days." : "Trash stays on disk until you permanently remove it.")} Existing Trash stays excluded on first opt-in.</p> <p class="fine">Cleanup skips projects with protected items, recovery copies, approvals, attached references,
				open notes, active reviews or imports. Opening a file does not reset its age.</p> <div class="buttons svelte-2d6qid">`);
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn",
						disabled: !validNumbers() || busy,
						onclick: () => run(inspect),
						children: ($$renderer) => {
							Clock_3($$renderer, {});
							$$renderer.push(`<!---->Preview cleanup`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "default",
						class: "action",
						disabled: busy || !validNumbers() || !changed() || !!(needsPreview() && !valid()),
						onclick: () => run(save),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Save policy`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> `);
					if (valid()) {
						$$renderer.push(`<!--[0--><h3>Cleanup preview</h3> <p>${escape_html(retiring().length)} projects to Trash · ${escape_html(expiring().length)} permanent removals</p> <p class="fine">${escape_html(bytes(reclaimable(valid().report, candidates(), expiring()) - reclaimable(valid().report, [], expiring())))} potentially reclaimable later · ${escape_html(bytes(reclaimable(valid().report, [], expiring())))} reclaimable now</p> `);
						if (!config.cleanup) $$renderer.push(`<!--[0--><p class="fine">Scheduling is off. Run now applies this preview once.</p>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (changed()) $$renderer.push(`<!--[0--><p class="fine">Save this policy and preview again before running it manually.</p>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						Button($$renderer, {
							size: "room",
							variant: "secondary",
							class: "btn",
							disabled: busy || changed() || !candidates().length && !expiring().length,
							onclick: () => confirm = "run",
							children: ($$renderer) => {
								Play($$renderer, {});
								$$renderer.push(`<!---->Run now`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> <div class="rows svelte-2d6qid"><!--[-->`);
						const each_array_10 = ensure_array_like(expiring());
						for (let $$index_10 = 0, $$length = each_array_10.length; $$index_10 < $$length; $$index_10++) {
							let r = each_array_10[$$index_10];
							$$renderer.push(`<div class="fine danger">${escape_html(r.title)} · Delete permanently · ${escape_html(fmt(r.due))}</div>`);
						}
						$$renderer.push(`<!--]--> <!--[-->`);
						const each_array_11 = ensure_array_like(valid().report.rows);
						for (let $$index_11 = 0, $$length = each_array_11.length; $$index_11 < $$length; $$index_11++) {
							let v = each_array_11[$$index_11];
							const due = config.inactive ? v.projectDue : null;
							$$renderer.push(`<div class="storage-row svelte-2d6qid"><div class="svelte-2d6qid"><strong class="svelte-2d6qid">`);
							MediaIcon($$renderer, {
								kind: v.kind,
								filename: v.name,
								small: true
							});
							$$renderer.push(`<!----> ${escape_html(v.project)} / ${escape_html(v.asset)} · v${escape_html(v.v)}</strong> <p class="fine">${escape_html(v.whole ? "Entire project to Trash" : v.skip || (!due ? "Keep" : "Not due yet"))} `);
							if (due) {
								$$renderer.push(`<!--[0-->· Trash ${escape_html(fmt(due))}`);
								if (config.purge) $$renderer.push(`<!--[0-->· Delete from ${escape_html(fmt(Math.max(Date.now(), due) + config.trashDays * 864e5))}`);
								else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--></p></div> <span class="mono svelte-2d6qid">${escape_html(bytes(v.bytes))}</span></div>`);
						}
						$$renderer.push(`<!--]--></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <h3>Recent activity</h3> `);
					const each_array_12 = ensure_array_like(data.log);
					if (each_array_12.length !== 0) {
						$$renderer.push("<!--[-->");
						for (let $$index_13 = 0, $$length = each_array_12.length; $$index_13 < $$length; $$index_13++) {
							let evt = each_array_12[$$index_13];
							{
								function title($$renderer) {
									$$renderer.push(`<!---->${escape_html(new Date(evt.time).toLocaleString())} · ${escape_html(evt.moved.length)} moved · ${escape_html(evt.purged.length)} purged · ${escape_html(bytes(evt.freed))} freed`);
								}
								Disclosure($$renderer, {
									class: "prefs",
									title,
									children: ($$renderer) => {
										$$renderer.push(`<!--[-->`);
										const each_array_13 = ensure_array_like([
											...evt.moved,
											...evt.purged,
											...evt.skipped,
											...evt.errors
										]);
										for (let $$index_12 = 0, $$length = each_array_13.length; $$index_12 < $$length; $$index_12++) {
											let entry = each_array_13[$$index_12];
											$$renderer.push(`<p class="fine">${escape_html(entry)}</p>`);
										}
										$$renderer.push(`<!--]-->`);
									},
									$$slots: {
										title: true,
										default: true
									}
								});
							}
						}
					} else $$renderer.push(`<!--[!--><p class="fine">No cleanup runs yet.</p>`);
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push(`<!--[-1--><p class="fine">${escape_html(bytes(data.bytes.trash))} on disk. You can restore projects, assets and individual versions. Individual versions are restore-only.</p> <div class="buttons svelte-2d6qid">`);
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn",
						disabled: busy || !trashed().length || trashed().some((t) => t.legacy || t.phase === "purging"),
						onclick: () => confirm = "restore",
						children: ($$renderer) => {
							Undo_2($$renderer, {});
							$$renderer.push(`<!---->Restore`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "destructive",
						class: "btn danger",
						disabled: busy || !trashed().length || trashed().some((t) => !t.manualPurge),
						onclick: () => confirm = "purge",
						children: ($$renderer) => {
							$$renderer.push(`<!---->Delete permanently`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "destructive",
						class: "btn danger",
						disabled: busy || !projectTrash().length,
						onclick: () => {
							selection = projectTrash().map((i) => i.id);
							confirm = "purge";
						},
						children: ($$renderer) => {
							$$renderer.push(`<!---->Delete all trashed projects`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> <div class="rows svelte-2d6qid">`);
					const each_array_14 = ensure_array_like(data.trash);
					if (each_array_14.length !== 0) {
						$$renderer.push("<!--[-->");
						for (let $$index_14 = 0, $$length = each_array_14.length; $$index_14 < $$length; $$index_14++) {
							let t = each_array_14[$$index_14];
							$$renderer.push(`<div class="storage-row svelte-2d6qid">`);
							Label($$renderer, {
								children: ($$renderer) => {
									Checkbox($$renderer, {
										checked: selection.includes(t.id),
										onCheckedChange: () => toggle(t.id)
									});
									$$renderer.push(`<!----> <div class="svelte-2d6qid"><strong class="svelte-2d6qid">${escape_html(t.title)}</strong> <p class="fine">${escape_html(t.project)} · ${escape_html(count(t.names.length, "version"))} · ${escape_html(count(t.comments, "note"))} · ${escape_html(fmt(t.date))}</p> <p class="fine">${escape_html(t.legacy ? "Legacy entry. Restore manually from the data folder." : !t.manualPurge ? "Earlier review · restore only" : t.phase === "purging" ? "Deletion interrupted. Retry permanent deletion." : t.due ? "Permanent deletion " + fmt(t.due) : "Kept until removed")}</p></div>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> <span class="mono reclaim svelte-2d6qid"${attr("title", bytes(t.bytes) + " including shared files")}>${escape_html(bytes(t.reclaim))}<small class="fine svelte-2d6qid">reclaimable alone</small></span></div>`);
						}
					} else {
						$$renderer.push(`<!--[!--><div class="fine">`);
						Layers($$renderer, { class: "symbol" });
						$$renderer.push(`<!----> Trash is empty.</div>`);
					}
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { Storage as default };

