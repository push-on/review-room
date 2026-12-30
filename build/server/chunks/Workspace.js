import { a as alignedTime, c as TOOLS, d as isTap, f as markStyle, g as tapDiameter, h as styleMenu, i as pathName, l as bounds, m as strokeWidth, n as copiedPaths, r as localPaths, s as cutMap } from "./local-paths.js";
import { Ft as attr, Gt as escape_html, Ht as run, It as clsx$1, Wt as clsx, _ as getContext, a as bind_props, c as ensure_array_like, f as spread_props, i as await_block, l as head, mt as snapshot, n as attr_style, o as derived, r as attributes, t as attr_class, u as props_id, v as hasContext, y as setContext } from "./server2.js";
import { r as goto } from "./navigation.js";
import { $t as stamp, A as boolToStr, At as measurement, B as watch$2, Bt as toast, Dt as guideAxis, Et as watchProject, Ft as sides, Gt as api, H as attachRef$1, Ht as COLORS, It as toScreen, J as afterTick$1, Jt as clock$1, Kt as byTime, Lt as toSource, M as boolToTrueOrUndef, Mt as rulerTicks, N as createBitsAttrs, Nt as sampleColor, Ot as guideGeometry, Pt as setMargin, Rt as verticalPreset, St as switchFavorite, U as DOMContext$1, Ut as STATUS, V as Context$1, Wt as ago, Xt as imageResolution, Yt as errorText, Z as mergeProps$1, Zt as media, _t as panels, a as Icon, an as on, bt as resetLayout, c as cn, cn as createSubscriber, en as tcode, ft as onDestroy, g as getEventTargetClosest, gt as panelNames, ht as app, i as Control_hint, in as createAttachmentKey, it as boxWith$1, jt as nextGuide, k as boolToEmptyStrOrUndef, kt as guideSettings, nn as userColor, pt as tick, qt as bytes, r as tv, rn as within, sn as SvelteMap, t as Button, tn as typing, ut as StyleToObject, v as createId, vt as prefs, wt as togglePin, xt as settings, yt as protect } from "./button.js";
import { A as ENTER, C as registerBitAgent, D as ARROW_UP, E as ARROW_RIGHT, M as HOME, S as noop$2, T as ARROW_LEFT, a as getFloatingContentCSSVars, b as resolveDirProp, n as Popper_layer_force_mount, o as Floating_layer, r as Popper_layer, t as Input, v as getFirstNonCommentChild, w as ARROW_DOWN, y as Portal } from "./input.js";
import { t as titlePrefix } from "./channel.js";
import { a as RovingFocusGroup, i as Toggle_group_item, n as Undo_2, o as cssEscape, r as Segments, t as Hard_drive } from "./hard-drive.js";
import { a as MediaIcon, b as srOnlyStyles$1, c as Audio_lines, d as kinds, f as pinLabel, g as Floating_layer_anchor, h as Check, i as Chevron_down, l as Film, m as still, n as Separator, p as pinsOf, r as Chevron_up, s as Image$1, t as Choice, u as kindOf } from "./Choice.js";
import { t as afterSleep } from "./after-sleep.js";
import { a as Chevron_right, n as Checkbox, r as Minus, t as Shield_check } from "./shield-check.js";
import "./dialog.js";
import { n as Kbd, t as Tooltip_provider } from "./tooltip.js";
import { A as MenuRootState, C as Pin_off, D as DropdownMenuTriggerState, E as Menu_item, O as MenuContentState, S as Panel_left_close, T as ToolButton, _ as Context_menu_radio_item, a as Settings, b as Context_menu_item, c as Timer, d as Context_menu_trigger, f as Context_menu_sub, g as Context_menu_separator, h as Context_menu_shortcut, i as File_plus_corner, k as MenuMenuState, l as File$1, m as Context_menu_sub_content, n as Message_square, o as Menu$1, p as Context_menu_sub_trigger, r as Star, s as FileActions, t as Ellipsis, u as Context_menu, v as Context_menu_radio_group, w as Pin, x as Context_menu_content, y as Context_menu_label } from "./ellipsis.js";
import { a as NoticeIndicator, i as Popover_content, n as Popover, r as Popover_trigger, s as Info, t as Circle_question_mark } from "./circle-question-mark.js";
import { a as speedOptions, c as rates, d as TaskProgress, i as percent, l as stepRate, o as statusOptions, r as panelOptions, s as volumeLabel, u as Label } from "./options.js";
import { n as Slider, t as Range } from "./Range.js";
import { t as Switch } from "./switch.js";
import { a as prepareSettings, n as askText, r as confirmAction } from "./prompts.svelte.js";
import { t as X } from "./x.js";
import { t as Textarea } from "./textarea.js";
import { t as File_question_mark } from "./file-question-mark.js";
import { t as Trash } from "./trash.js";
import { t as Copy } from "./copy.js";
import { t as Link_horizontal } from "./link-horizontal.js";
import { n as Brand, t as Arrow_left } from "./arrow-left.js";
import { t as Search } from "./search.js";
import { a as Grid_3x3, i as Sliders_horizontal, o as Zoom_in, r as ColorPicker, s as Hand, t as Palette } from "./palette.js";
import { t as Rotate_ccw } from "./rotate-ccw.js";
import { t as Play } from "./play.js";
import { n as Pause, t as Maximize } from "./maximize.js";
import { n as Refresh_cw, r as Settings_2, t as Disclosure } from "./Disclosure.js";
// node_modules/bits-ui/dist/bits/avatar/avatar.svelte.js
var avatarAttrs = createBitsAttrs({
	component: "avatar",
	parts: [
		"root",
		"image",
		"fallback"
	]
});
var AvatarRootContext = new Context$1("Avatar.Root");
var AvatarRootState = class AvatarRootState {
	static create(opts) {
		return AvatarRootContext.set(new AvatarRootState(opts));
	}
	opts;
	domContext;
	attachment;
	constructor(opts) {
		this.opts = opts;
		this.domContext = new DOMContext$1(this.opts.ref);
		this.loadImage = this.loadImage.bind(this);
		this.attachment = attachRef$1(this.opts.ref);
	}
	loadImage(src, crossorigin, referrerPolicy) {
		if (this.opts.loadingStatus.current === "loaded") return;
		let imageTimerId;
		const image = new Image();
		image.src = src;
		if (crossorigin !== void 0) image.crossOrigin = crossorigin;
		if (referrerPolicy) image.referrerPolicy = referrerPolicy;
		this.opts.loadingStatus.current = "loading";
		image.onload = () => {
			imageTimerId = this.domContext.setTimeout(() => {
				this.opts.loadingStatus.current = "loaded";
			}, this.opts.delayMs.current);
		};
		image.onerror = () => {
			this.opts.loadingStatus.current = "error";
		};
		return () => {
			image.onload = null;
			image.onerror = null;
			if (!imageTimerId) return;
			this.domContext.clearTimeout(imageTimerId);
		};
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[avatarAttrs.root]: "",
		"data-status": this.opts.loadingStatus.current,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var AvatarFallbackState = class AvatarFallbackState {
	static create(opts) {
		return new AvatarFallbackState(opts, AvatarRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(this.opts.ref);
	}
	#style = derived(() => this.root.opts.loadingStatus.current === "loaded" ? { display: "none" } : void 0);
	get style() {
		return this.#style();
	}
	set style($$value) {
		return this.#style($$value);
	}
	#props = derived(() => ({
		style: this.style,
		"data-status": this.root.opts.loadingStatus.current,
		[avatarAttrs.fallback]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/bits-ui/dist/bits/avatar/components/avatar.svelte
function Avatar$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { delayMs = 0, loadingStatus = "loading", onLoadingStatusChange, child, children, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const rootState = AvatarRootState.create({
			delayMs: boxWith$1(() => delayMs),
			loadingStatus: boxWith$1(() => loadingStatus, (v) => {
				if (loadingStatus !== v) {
					loadingStatus = v;
					onLoadingStatusChange?.(v);
				}
			}),
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, rootState.props));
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
		bind_props($$props, {
			loadingStatus,
			ref
		});
	});
}
// node_modules/bits-ui/dist/bits/avatar/components/avatar-fallback.svelte
function Avatar_fallback$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const fallbackState = AvatarFallbackState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, fallbackState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><span${attributes({ ...mergedProps() })}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></span>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/command/utils.js
function findNextSibling(el, selector) {
	let sibling = el.nextElementSibling;
	while (sibling) {
		if (sibling.matches(selector)) return sibling;
		sibling = sibling.nextElementSibling;
	}
}
function findPreviousSibling(el, selector) {
	let sibling = el.previousElementSibling;
	while (sibling) {
		if (sibling.matches(selector)) return sibling;
		sibling = sibling.previousElementSibling;
	}
}
// node_modules/bits-ui/dist/bits/command/command.svelte.js
var COMMAND_VALUE_ATTR = "data-value";
var commandAttrs = createBitsAttrs({
	component: "command",
	parts: [
		"root",
		"list",
		"input",
		"separator",
		"loading",
		"empty",
		"group",
		"group-items",
		"group-heading",
		"item",
		"viewport",
		"input-label"
	]
});
var COMMAND_GROUP_SELECTOR = commandAttrs.selector("group");
var COMMAND_GROUP_ITEMS_SELECTOR = commandAttrs.selector("group-items");
var COMMAND_GROUP_HEADING_SELECTOR = commandAttrs.selector("group-heading");
var COMMAND_ITEM_SELECTOR = commandAttrs.selector("item");
var COMMAND_VALID_ITEM_SELECTOR = `${commandAttrs.selector("item")}:not([aria-disabled="true"])`;
var CommandRootContext = new Context$1("Command.Root");
var CommandListContext = new Context$1("Command.List");
var CommandGroupContainerContext = new Context$1("Command.Group");
var defaultState = {
	search: "",
	value: "",
	filtered: {
		count: 0,
		items: /* @__PURE__ */ new Map(),
		groups: /* @__PURE__ */ new Set()
	}
};
var CommandRootState = class CommandRootState {
	static create(opts) {
		return CommandRootContext.set(new CommandRootState(opts));
	}
	opts;
	attachment;
	#updateScheduled = false;
	#isInitialMount = true;
	#isDestroyed = false;
	sortAfterTick = false;
	sortAndFilterAfterTick = false;
	allItems = /* @__PURE__ */ new Set();
	allGroups = /* @__PURE__ */ new Map();
	allIds = /* @__PURE__ */ new Map();
	key = 0;
	viewportNode = null;
	inputNode = null;
	inputValueBox = null;
	labelNode = null;
	commandState = defaultState;
	_commandState = defaultState;
	#snapshot() {
		return snapshot(this._commandState);
	}
	/** `afterTick` that skips `fn` if the root was destroyed in the meantime. */
	#afterTick(fn) {
		afterTick$1(() => {
			if (this.#isDestroyed) return;
			fn();
		});
	}
	#scheduleUpdate() {
		if (this.#updateScheduled) return;
		this.#updateScheduled = true;
		this.#afterTick(() => {
			this.#updateScheduled = false;
			const currentState = this.#snapshot();
			if (!Object.is(this.commandState, currentState)) {
				this.commandState = currentState;
				this.opts.onStateChange?.current?.(currentState);
			}
		});
	}
	setState(key, value, preventScroll) {
		if (Object.is(this._commandState[key], value)) return;
		this._commandState[key] = value;
		if (key === "search") {
			this.#filterItems();
			this.#sort({ forceSelectFirst: !this.#isInitialMount });
		} else if (key === "value") {
			if (!preventScroll) this.#scrollSelectedIntoView();
		}
		this.#scheduleUpdate();
	}
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef$1(this.opts.ref);
		const defaults = {
			...this._commandState,
			value: this.opts.value.current ?? ""
		};
		this._commandState = defaults;
		this.commandState = defaults;
		this.onkeydown = this.onkeydown.bind(this);
		registerBitAgent(this, {
			component: "command",
			getElements: () => [this.inputNode, this.opts.ref.current],
			getState: () => ({
				search: this._commandState.search,
				value: this._commandState.value
			}),
			getItems: () => this.getValidItems().map((el) => ({
				value: el.getAttribute(COMMAND_VALUE_ATTR) ?? "",
				element: el,
				...el.getAttribute("aria-disabled") === "true" ? { disabled: true } : {}
			})),
			pressTarget: {
				getContainer: () => this.viewportNode ?? this.opts.ref.current,
				selector: COMMAND_ITEM_SELECTOR
			},
			actions: {
				setSearch: (q) => {
					const next = q == null ? "" : String(q);
					if (this.inputValueBox) this.inputValueBox.current = next;
					this.setState("search", next);
					if (this.inputNode instanceof HTMLInputElement) {
						if (this.inputNode.value !== next) this.inputNode.value = next;
						this.inputNode.dispatchEvent(new Event("input", { bubbles: true }));
					}
				},
				setValue: (v) => {
					this.setValue(v == null ? "" : String(v));
				},
				clear: () => {
					if (this.inputValueBox) this.inputValueBox.current = "";
					this.setState("search", "");
					if (this.inputNode instanceof HTMLInputElement) {
						if (this.inputNode.value !== "") this.inputNode.value = "";
						this.inputNode.dispatchEvent(new Event("input", { bubbles: true }));
					}
				}
			}
		});
	}
	/**
	* Calculates score for an item based on search text and keywords.
	* Higher score = better match.
	*
	* @param value - Item's display text
	* @param keywords - Optional keywords to boost scoring
	* @returns Score from 0-1, where 0 = no match
	*/
	#score(value, keywords) {
		const filter = this.opts.filter.current ?? computeCommandScore;
		return value ? filter(value, this._commandState.search, keywords) : 0;
	}
	/**
	* Sorts items and groups based on search scores.
	* Groups are sorted by their highest scoring item.
	* When no search is active, preserves the current item unless a reset is requested.
	*/
	#sort(opts = {}) {
		if (!this._commandState.search || this.opts.shouldFilter.current === false) {
			if (!this._commandState.value || opts.forceSelectFirst) this.#selectFirstItem();
			else if (this.#isInitialMount && this._commandState.value) this.#scrollInitialValue();
			return;
		}
		const scores = this._commandState.filtered.items;
		const groups = [];
		for (const value of this._commandState.filtered.groups) {
			const items = this.allGroups.get(value);
			let max = 0;
			if (!items) {
				groups.push([value, max]);
				continue;
			}
			for (const item of items) {
				const score = scores.get(item);
				max = Math.max(score ?? 0, max);
			}
			groups.push([value, max]);
		}
		const listInsertionElement = this.viewportNode;
		const sorted = this.getValidItems().sort((a, b) => {
			const valueA = a.getAttribute("data-value");
			const valueB = b.getAttribute("data-value");
			const scoresA = scores.get(valueA) ?? 0;
			return (scores.get(valueB) ?? 0) - scoresA;
		});
		for (const item of sorted) {
			const group = item.closest(COMMAND_GROUP_ITEMS_SELECTOR);
			if (group) {
				const itemToAppend = item.parentElement === group ? item : item.closest(`${COMMAND_GROUP_ITEMS_SELECTOR} > *`);
				if (itemToAppend) group.appendChild(itemToAppend);
			} else {
				const itemToAppend = item.parentElement === listInsertionElement ? item : item.closest(`${COMMAND_GROUP_ITEMS_SELECTOR} > *`);
				if (itemToAppend) listInsertionElement?.appendChild(itemToAppend);
			}
		}
		const sortedGroups = groups.sort((a, b) => b[1] - a[1]);
		for (const group of sortedGroups) {
			const element = listInsertionElement?.querySelector(`${COMMAND_GROUP_SELECTOR}[${COMMAND_VALUE_ATTR}="${cssEscape(group[0])}"]`);
			element?.parentElement?.appendChild(element);
		}
		this.#selectFirstItem();
	}
	/**
	* Sets current value and triggers re-render if cleared.
	*
	* @param value - New value to set
	*/
	setValue(value, opts) {
		if (value !== this.opts.value.current && value === "") this.#afterTick(() => {
			this.key++;
		});
		this.setState("value", value, opts);
		this.opts.value.current = value;
	}
	/**
	* Selects first non-disabled item on next tick.
	*/
	#selectFirstItem() {
		this.#afterTick(() => {
			const value = this.getValidItems().find((item) => item.getAttribute("aria-disabled") !== "true")?.getAttribute(COMMAND_VALUE_ATTR);
			const shouldPreventScroll = this.#isInitialMount && this.opts.disableInitialScroll.current;
			this.setValue(value ?? "", shouldPreventScroll);
			this.#isInitialMount = false;
		});
	}
	#selectFirstItemIfValueMissing(value) {
		afterTick$1(() => {
			if (this._commandState.value !== value) return;
			if (!this.getValidItems().some((item) => item.getAttribute(COMMAND_VALUE_ATTR) === value)) this.#selectFirstItem();
		});
	}
	/**
	* Scrolls the initial value into view if it exists and is not the first item.
	* Called during initial mount when a value is provided.
	*/
	#scrollInitialValue() {
		this.#afterTick(() => {
			if (!this.opts.disableInitialScroll.current) this.#scrollSelectedIntoView();
			this.#isInitialMount = false;
		});
	}
	/**
	* Updates filtered items/groups based on search.
	* Recalculates scores and filtered count.
	*/
	#filterItems() {
		if (!this._commandState.search || this.opts.shouldFilter.current === false) {
			this._commandState.filtered.count = this.allItems.size;
			return;
		}
		this._commandState.filtered.groups = /* @__PURE__ */ new Set();
		let itemCount = 0;
		for (const id of this.allItems) {
			const value = this.allIds.get(id)?.value ?? "";
			const keywords = this.allIds.get(id)?.keywords ?? [];
			const rank = this.#score(value, keywords);
			this._commandState.filtered.items.set(id, rank);
			if (rank > 0) itemCount++;
		}
		for (const [groupId, group] of this.allGroups) for (const itemId of group) {
			const currItem = this._commandState.filtered.items.get(itemId);
			if (currItem && currItem > 0) {
				this._commandState.filtered.groups.add(groupId);
				break;
			}
		}
		this._commandState.filtered.count = itemCount;
	}
	/**
	* Gets all non-disabled, visible command items.
	*
	* @returns Array of valid item elements
	* @remarks Exposed for direct item access and bound checking
	*/
	getValidItems() {
		const node = this.opts.ref.current;
		if (!node) return [];
		return Array.from(node.querySelectorAll(COMMAND_VALID_ITEM_SELECTOR)).filter((el) => !!el);
	}
	/**
	* Gets all visible command items.
	*
	* @returns Array of valid item elements
	* @remarks Exposed for direct item access and bound checking
	*/
	getVisibleItems() {
		const node = this.opts.ref.current;
		if (!node) return [];
		return Array.from(node.querySelectorAll(COMMAND_ITEM_SELECTOR)).filter((el) => !!el);
	}
	/** Returns all visible items in a matrix structure
	*
	* @remarks Returns empty if the command isn't configured as a grid
	*
	* @returns
	*/
	get itemsGrid() {
		if (!this.isGrid) return [];
		const columns = this.opts.columns.current ?? 1;
		const items = this.getVisibleItems();
		const grid = [[]];
		let currentGroup = items[0]?.getAttribute("data-group");
		let column = 0;
		let row = 0;
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			const itemGroup = item?.getAttribute("data-group");
			if (currentGroup !== itemGroup) {
				currentGroup = itemGroup;
				column = 1;
				row++;
				grid.push([{
					index: i,
					firstRowOfGroup: true,
					ref: item
				}]);
			} else {
				column++;
				if (column > columns) {
					row++;
					column = 1;
					grid.push([]);
				}
				grid[row]?.push({
					index: i,
					firstRowOfGroup: grid[row]?.[0]?.firstRowOfGroup ?? i === 0,
					ref: item
				});
			}
		}
		return grid;
	}
	/**
	* Gets currently selected command item.
	*
	* @returns Selected element or undefined
	*/
	#getSelectedItem() {
		const node = this.opts.ref.current;
		if (!node) return;
		const selectedNode = node.querySelector(`${COMMAND_VALID_ITEM_SELECTOR}[data-selected]`);
		if (!selectedNode) return;
		return selectedNode;
	}
	/**
	* Scrolls selected item into view.
	* Special handling for first items in groups.
	*/
	#scrollSelectedIntoView() {
		this.#afterTick(() => {
			const item = this.#getSelectedItem();
			if (!item) return;
			const grandparent = item.parentElement?.parentElement;
			if (!grandparent) return;
			if (this.isGrid) {
				const isFirstRowOfGroup = this.#itemIsFirstRowOfGroup(item);
				item.scrollIntoView({ block: "nearest" });
				if (isFirstRowOfGroup) {
					(item?.closest(COMMAND_GROUP_SELECTOR)?.querySelector(COMMAND_GROUP_HEADING_SELECTOR))?.scrollIntoView({ block: "nearest" });
					return;
				}
			} else {
				const firstChildOfParent = getFirstNonCommentChild(grandparent);
				if (firstChildOfParent && firstChildOfParent.dataset?.value === item.dataset?.value) {
					const closestGroupHeader = item?.closest(COMMAND_GROUP_SELECTOR)?.querySelector(COMMAND_GROUP_HEADING_SELECTOR);
					if (closestGroupHeader) {
						item.scrollIntoView({ block: "nearest" });
						closestGroupHeader.scrollIntoView({ block: "nearest" });
						return;
					}
				}
			}
			item.scrollIntoView({ block: "nearest" });
		});
	}
	#itemIsFirstRowOfGroup(item) {
		const grid = this.itemsGrid;
		if (grid.length === 0) return false;
		for (let r = 0; r < grid.length; r++) {
			const row = grid[r];
			if (row === void 0) continue;
			for (let c = 0; c < row.length; c++) {
				const column = row[c];
				if (column === void 0 || column.ref !== item) continue;
				return column.firstRowOfGroup;
			}
		}
		return false;
	}
	/**
	* Sets selection to item at specified index in valid items array.
	* If index is out of bounds, does nothing.
	*
	* @param index - Zero-based index of item to select
	* @remarks
	* Uses `getValidItems()` to get selectable items, filtering out disabled/hidden ones.
	* Access valid items directly via `getValidItems()` to check bounds before calling.
	*
	* @example
	* // get valid items length for bounds check
	* const items = getValidItems()
	* if (index < items.length) {
	*   updateSelectedToIndex(index)
	* }
	*/
	updateSelectedToIndex(index) {
		const item = this.getValidItems()[index];
		if (!item) return;
		this.setValue(item.getAttribute(COMMAND_VALUE_ATTR) ?? "");
	}
	/**
	* Updates selected item by moving up/down relative to current selection.
	* Handles wrapping when loop option is enabled.
	*
	* @param change - Direction to move: 1 for next item, -1 for previous item
	* @remarks
	* The loop behavior wraps:
	* - From last item to first when moving next
	* - From first item to last when moving previous
	*
	* Uses `getValidItems()` to get all selectable items, which filters out disabled/hidden items.
	* You can call `getValidItems()` directly to get the current valid items array.
	*
	* @example
	* // select next item
	* updateSelectedByItem(1)
	*
	* // get all valid items
	* const items = getValidItems()
	*/
	updateSelectedByItem(change) {
		const selected = this.#getSelectedItem();
		const items = this.getValidItems();
		const index = items.findIndex((item) => item === selected);
		let newSelected = items[index + change];
		if (this.opts.loop.current) newSelected = index + change < 0 ? items[items.length - 1] : index + change === items.length ? items[0] : items[index + change];
		if (newSelected) this.setValue(newSelected.getAttribute(COMMAND_VALUE_ATTR) ?? "");
	}
	/**
	* Moves selection to the first valid item in the next/previous group.
	* If no group is found, falls back to selecting the next/previous item globally.
	*
	* @param change - Direction to move: 1 for next group, -1 for previous group
	* @example
	* // move to first item in next group
	* updateSelectedByGroup(1)
	*
	* // move to first item in previous group
	* updateSelectedByGroup(-1)
	*/
	updateSelectedByGroup(change) {
		let group = this.#getSelectedItem()?.closest(COMMAND_GROUP_SELECTOR);
		let item;
		while (group && !item) {
			group = change > 0 ? findNextSibling(group, COMMAND_GROUP_SELECTOR) : findPreviousSibling(group, COMMAND_GROUP_SELECTOR);
			item = group?.querySelector(COMMAND_VALID_ITEM_SELECTOR);
		}
		if (item) this.setValue(item.getAttribute(COMMAND_VALUE_ATTR) ?? "");
		else this.updateSelectedByItem(change);
	}
	/**
	* Maps item id to display value and search keywords.
	* Returns cleanup function to remove mapping.
	*
	* @param id - Unique item identifier
	* @param value - Display text
	* @param keywords - Optional search boost terms
	* @returns Cleanup function
	*/
	registerValue(value, keywords) {
		if (!(value && value === this.allIds.get(value)?.value)) this.allIds.set(value, {
			value,
			keywords
		});
		this._commandState.filtered.items.set(value, this.#score(value, keywords));
		if (!this.sortAfterTick) {
			this.sortAfterTick = true;
			this.#afterTick(() => {
				this.#sort();
				this.sortAfterTick = false;
			});
		}
		return () => {
			this.allIds.delete(value);
		};
	}
	/**
	* Registers item in command list and its group.
	* Handles filtering, sorting and selection updates.
	*
	* @param id - Item identifier
	* @param groupId - Optional group to add item to
	* @returns Cleanup function that handles selection
	*/
	registerItem(id, groupId) {
		this.allItems.add(id);
		if (groupId) {
			if (!this.allGroups.has(groupId)) this.allGroups.set(groupId, /* @__PURE__ */ new Set([id]));
			else this.allGroups.get(groupId).add(id);
		}
		if (!this.sortAndFilterAfterTick) {
			this.sortAndFilterAfterTick = true;
			this.#afterTick(() => {
				this.#filterItems();
				this.#sort();
				this.sortAndFilterAfterTick = false;
			});
		}
		this.#scheduleUpdate();
		return () => {
			const selectedItem = this.#getSelectedItem();
			this.allItems.delete(id);
			this.commandState.filtered.items.delete(id);
			this.#filterItems();
			if (selectedItem?.getAttribute("id") === id) {
				const selectedValue = selectedItem.getAttribute(COMMAND_VALUE_ATTR);
				if (selectedValue) this.#selectFirstItemIfValueMissing(selectedValue);
				else this.#selectFirstItem();
			}
			this.#scheduleUpdate();
		};
	}
	/**
	* Creates empty group if not exists.
	*
	* @param id - Group identifier
	* @returns Cleanup function
	*/
	registerGroup(id) {
		if (!this.allGroups.has(id)) this.allGroups.set(id, /* @__PURE__ */ new Set());
		return () => {
			this.allIds.delete(id);
			this.allGroups.delete(id);
		};
	}
	get isGrid() {
		return this.opts.columns.current !== null;
	}
	/**
	* Selects last valid item.
	*/
	#last() {
		return this.updateSelectedToIndex(this.getValidItems().length - 1);
	}
	/**
	* Handles next item selection:
	* - Meta: Jump to last
	* - Alt: Next group
	* - Default: Next item
	*
	* @param e - Keyboard event
	*/
	#next(e) {
		e.preventDefault();
		if (e.metaKey) this.#last();
		else if (e.altKey) this.updateSelectedByGroup(1);
		else this.updateSelectedByItem(1);
	}
	#down(e) {
		if (this.opts.columns.current === null) return;
		e.preventDefault();
		if (e.metaKey) this.updateSelectedByGroup(1);
		else this.updateSelectedByItem(this.#nextRowColumnOffset(e));
	}
	#getColumn(item, grid) {
		if (grid.length === 0) return null;
		for (let r = 0; r < grid.length; r++) {
			const row = grid[r];
			if (row === void 0) continue;
			for (let c = 0; c < row.length; c++) {
				const column = row[c];
				if (column === void 0 || column.ref !== item) continue;
				return {
					columnIndex: c,
					rowIndex: r
				};
			}
		}
		return null;
	}
	#nextRowColumnOffset(e) {
		const grid = this.itemsGrid;
		const selected = this.#getSelectedItem();
		if (!selected) return 0;
		const column = this.#getColumn(selected, grid);
		if (!column) return 0;
		let newItem = null;
		const skipRows = e.altKey ? 1 : 0;
		if (e.altKey && column.rowIndex === grid.length - 2 && !this.opts.loop.current) newItem = this.#findNextNonDisabledItem({
			start: grid.length - 1,
			end: grid.length,
			expectedColumnIndex: column.columnIndex,
			grid
		});
		else if (column.rowIndex === grid.length - 1) {
			if (!this.opts.loop.current) return 0;
			newItem = this.#findNextNonDisabledItem({
				start: 0 + skipRows,
				end: column.rowIndex,
				expectedColumnIndex: column.columnIndex,
				grid
			});
		} else {
			newItem = this.#findNextNonDisabledItem({
				start: column.rowIndex + 1 + skipRows,
				end: grid.length,
				expectedColumnIndex: column.columnIndex,
				grid
			});
			if (newItem === null && this.opts.loop.current) newItem = this.#findNextNonDisabledItem({
				start: 0,
				end: column.rowIndex,
				expectedColumnIndex: column.columnIndex,
				grid
			});
		}
		return this.#calculateOffset(selected, newItem);
	}
	/** Attempts to find the next non-disabled column that matches the expected column.
	*
	* @remarks
	* - Skips over disabled columns
	* - When a row is shorter than the expected column it defaults to the last item in the row
	*
	* @param param0
	* @returns
	*/
	#findNextNonDisabledItem({ start, end, grid, expectedColumnIndex }) {
		let newItem = null;
		for (let r = start; r < end; r++) {
			const row = grid[r];
			newItem = row[expectedColumnIndex]?.ref ?? null;
			if (newItem !== null && itemIsDisabled(newItem)) {
				newItem = null;
				continue;
			}
			if (newItem === null) for (let i = row.length - 1; i >= 0; i--) {
				const item = row[row.length - 1];
				if (item === void 0 || itemIsDisabled(item.ref)) continue;
				newItem = item.ref;
				break;
			}
			break;
		}
		return newItem;
	}
	#calculateOffset(selected, newSelected) {
		if (newSelected === null) return 0;
		const items = this.getValidItems();
		const ogIndex = items.findIndex((item) => item === selected);
		return items.findIndex((item) => item === newSelected) - ogIndex;
	}
	#up(e) {
		if (this.opts.columns.current === null) return;
		e.preventDefault();
		if (e.metaKey) this.updateSelectedByGroup(-1);
		else this.updateSelectedByItem(this.#previousRowColumnOffset(e));
	}
	#previousRowColumnOffset(e) {
		const grid = this.itemsGrid;
		const selected = this.#getSelectedItem();
		if (selected === void 0) return 0;
		const column = this.#getColumn(selected, grid);
		if (column === null) return 0;
		let newItem = null;
		const skipRows = e.altKey ? 1 : 0;
		if (e.altKey && column.rowIndex === 1 && this.opts.loop.current === false) newItem = this.#findNextNonDisabledItemDesc({
			start: 0,
			end: 0,
			expectedColumnIndex: column.columnIndex,
			grid
		});
		else if (column.rowIndex === 0) {
			if (this.opts.loop.current === false) return 0;
			newItem = this.#findNextNonDisabledItemDesc({
				start: grid.length - 1 - skipRows,
				end: column.rowIndex + 1,
				expectedColumnIndex: column.columnIndex,
				grid
			});
		} else {
			newItem = this.#findNextNonDisabledItemDesc({
				start: column.rowIndex - 1 - skipRows,
				end: 0,
				expectedColumnIndex: column.columnIndex,
				grid
			});
			if (newItem === null && this.opts.loop.current) newItem = this.#findNextNonDisabledItemDesc({
				start: grid.length - 1,
				end: column.rowIndex + 1,
				expectedColumnIndex: column.columnIndex,
				grid
			});
		}
		return this.#calculateOffset(selected, newItem);
	}
	/**
	* Attempts to find the next non-disabled column that matches the expected column.
	*
	* @remarks
	* - Skips over disabled columns
	* - When a row is shorter than the expected column it defaults to the last item in the row
	*/
	#findNextNonDisabledItemDesc({ start, end, grid, expectedColumnIndex }) {
		let newItem = null;
		for (let r = start; r >= end; r--) {
			const row = grid[r];
			if (row === void 0) continue;
			newItem = row[expectedColumnIndex]?.ref ?? null;
			if (newItem !== null && itemIsDisabled(newItem)) {
				newItem = null;
				continue;
			}
			if (newItem === null) for (let i = row.length - 1; i >= 0; i--) {
				const item = row[row.length - 1];
				if (item === void 0 || itemIsDisabled(item.ref)) continue;
				newItem = item.ref;
				break;
			}
			break;
		}
		return newItem;
	}
	/**
	* Handles previous item selection:
	* - Meta: Jump to first
	* - Alt: Previous group
	* - Default: Previous item
	*
	* @param e - Keyboard event
	*/
	#prev(e) {
		e.preventDefault();
		if (e.metaKey) this.updateSelectedToIndex(0);
		else if (e.altKey) this.updateSelectedByGroup(-1);
		else this.updateSelectedByItem(-1);
	}
	onkeydown(e) {
		const isVim = this.opts.vimBindings.current && e.ctrlKey;
		switch (e.key) {
			case "n":
			case "j":
				if (isVim) {
					if (this.isGrid) this.#down(e);
					else this.#next(e);
				}
				break;
			case "l":
				if (isVim) {
					if (this.isGrid) this.#next(e);
				}
				break;
			case ARROW_DOWN:
				if (this.isGrid) this.#down(e);
				else this.#next(e);
				break;
			case ARROW_RIGHT:
				if (!this.isGrid) break;
				this.#next(e);
				break;
			case "p":
			case "k":
				if (isVim) {
					if (this.isGrid) this.#up(e);
					else this.#prev(e);
				}
				break;
			case "h":
				if (isVim && this.isGrid) this.#prev(e);
				break;
			case ARROW_UP:
				if (this.isGrid) this.#up(e);
				else this.#prev(e);
				break;
			case ARROW_LEFT:
				if (!this.isGrid) break;
				this.#prev(e);
				break;
			case HOME:
				e.preventDefault();
				this.updateSelectedToIndex(0);
				break;
			case "End":
				e.preventDefault();
				this.#last();
				break;
			case ENTER:
 /**
			* Check if IME composition is finished before triggering the select event.
			* This prevents unwanted triggering while user is still inputting text with IME.
			* e.keyCode === 229 is for the Japanese IME && Safari as `isComposing` does not
			* work with Japanese IME and Safari in combination.
			*/
			if (!e.isComposing && e.keyCode !== 229) {
				e.preventDefault();
				const item = this.#getSelectedItem();
				if (item) item?.click();
			}
		}
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "application",
		[commandAttrs.root]: "",
		tabindex: -1,
		onkeydown: this.onkeydown,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
function itemIsDisabled(item) {
	return item.getAttribute("aria-disabled") === "true";
}
var CommandEmptyState = class CommandEmptyState {
	static create(opts) {
		return new CommandEmptyState(opts, CommandRootContext.get());
	}
	opts;
	root;
	attachment;
	#shouldRender = derived(() => {
		return this.root._commandState.filtered.count === 0 && this.#isInitialRender === false || this.opts.forceMount.current;
	});
	get shouldRender() {
		return this.#shouldRender();
	}
	set shouldRender($$value) {
		return this.#shouldRender($$value);
	}
	#isInitialRender = true;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(this.opts.ref);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "presentation",
		[commandAttrs.empty]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var CommandInputState = class CommandInputState {
	static create(opts) {
		return new CommandInputState(opts, CommandRootContext.get());
	}
	opts;
	root;
	attachment;
	#selectedItemId = derived(() => {
		const item = this.root.viewportNode?.querySelector(`${COMMAND_ITEM_SELECTOR}[${COMMAND_VALUE_ATTR}="${cssEscape(this.root.opts.value.current)}"]`);
		if (item === void 0 || item === null) return;
		return item.getAttribute("id") ?? void 0;
	});
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.root.inputValueBox = this.opts.value;
		this.attachment = attachRef$1(this.opts.ref, (v) => this.root.inputNode = v);
		watch$2(() => this.opts.ref.current, () => {
			const node = this.opts.ref.current;
			if (node && this.opts.autofocus.current) afterSleep(10, () => node.focus());
		});
		watch$2(() => this.opts.value.current, () => {
			if (this.root.commandState.search !== this.opts.value.current) this.root.setState("search", this.opts.value.current);
		});
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		type: "text",
		[commandAttrs.input]: "",
		autocomplete: "off",
		autocorrect: "off",
		spellcheck: false,
		"aria-autocomplete": "list",
		role: "combobox",
		"aria-expanded": boolToStr(true),
		"aria-controls": this.root.viewportNode?.id ?? void 0,
		"aria-labelledby": this.root.labelNode?.id ?? void 0,
		"aria-activedescendant": this.#selectedItemId(),
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var CommandItemState = class CommandItemState {
	static create(opts) {
		const group = CommandGroupContainerContext.getOr(null);
		return new CommandItemState({
			...opts,
			group
		}, CommandRootContext.get());
	}
	opts;
	root;
	attachment;
	#group = null;
	#trueForceMount = derived(() => {
		return this.opts.forceMount.current || this.#group?.opts.forceMount.current === true;
	});
	#shouldRender = derived(() => {
		this.opts.ref.current;
		if (this.#trueForceMount() || this.root.opts.shouldFilter.current === false || !this.root.commandState.search) return true;
		const currentScore = this.root.commandState.filtered.items.get(this.trueValue);
		if (currentScore === void 0) return false;
		return currentScore > 0;
	});
	get shouldRender() {
		return this.#shouldRender();
	}
	set shouldRender($$value) {
		return this.#shouldRender($$value);
	}
	#isSelected = derived(() => this.root.opts.value.current === this.trueValue && this.trueValue !== "");
	get isSelected() {
		return this.#isSelected();
	}
	set isSelected($$value) {
		return this.#isSelected($$value);
	}
	trueValue = "";
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.#group = CommandGroupContainerContext.getOr(null);
		this.trueValue = opts.value.current;
		this.attachment = attachRef$1(this.opts.ref);
		watch$2([
			() => this.trueValue,
			() => this.#group?.trueValue,
			() => this.opts.forceMount.current
		], () => {
			if (this.opts.forceMount.current || !this.trueValue) return;
			return this.root.registerItem(this.trueValue, this.#group?.trueValue);
		});
		watch$2([() => this.opts.value.current, () => this.opts.ref.current], () => {
			if (this.opts.value.current) this.trueValue = this.opts.value.current;
			else if (this.opts.ref.current?.textContent) this.trueValue = this.opts.ref.current.textContent.trim();
			if (this.trueValue) {
				this.root.registerValue(this.trueValue, opts.keywords.current.map((kw) => kw.trim()));
				this.opts.ref.current?.setAttribute(COMMAND_VALUE_ATTR, this.trueValue);
			}
		});
		this.onclick = this.onclick.bind(this);
		this.onpointermove = this.onpointermove.bind(this);
	}
	#onSelect() {
		if (this.opts.disabled.current) return;
		this.#select();
		this.opts.onSelect?.current();
	}
	#select() {
		if (this.opts.disabled.current) return;
		this.root.setValue(this.trueValue, true);
	}
	onpointermove(_) {
		if (this.opts.disabled.current || this.root.opts.disablePointerSelection.current) return;
		this.#select();
	}
	onclick(_) {
		if (this.opts.disabled.current) return;
		this.#onSelect();
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		"aria-disabled": boolToStr(this.opts.disabled.current),
		"aria-selected": boolToStr(this.isSelected),
		"data-disabled": boolToEmptyStrOrUndef(this.opts.disabled.current),
		"data-selected": boolToEmptyStrOrUndef(this.isSelected),
		"data-value": this.trueValue,
		"data-group": this.#group?.trueValue,
		[commandAttrs.item]: "",
		role: "option",
		onpointermove: this.onpointermove,
		onclick: this.onclick,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var CommandListState = class CommandListState {
	static create(opts) {
		return CommandListContext.set(new CommandListState(opts, CommandRootContext.get()));
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(this.opts.ref);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "listbox",
		"aria-label": this.opts.ariaLabel.current,
		[commandAttrs.list]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var CommandLabelState = class CommandLabelState {
	static create(opts) {
		return new CommandLabelState(opts, CommandRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(this.opts.ref, (v) => this.root.labelNode = v);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[commandAttrs["input-label"]]: "",
		for: this.opts.for?.current,
		style: srOnlyStyles$1,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/bits-ui/dist/bits/command/components/_command-label.svelte
function _command_label($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, children, $$slots, $$events, ...restProps } = $$props;
		const labelState = CommandLabelState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, labelState.props));
		$$renderer.push(`<label${attributes({ ...mergedProps() })}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></label>`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/command/components/command.svelte
function Command$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, value = "", onValueChange = noop$2, onStateChange = noop$2, loop = false, shouldFilter = true, filter = computeCommandScore, label = "", vimBindings = true, disablePointerSelection = false, disableInitialScroll = false, columns = null, children, child, $$slots, $$events, ...restProps } = $$props;
		const rootState = CommandRootState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			filter: boxWith$1(() => filter),
			shouldFilter: boxWith$1(() => shouldFilter),
			loop: boxWith$1(() => loop),
			value: boxWith$1(() => value, (v) => {
				if (value !== v) {
					value = v;
					onValueChange(v);
				}
			}),
			vimBindings: boxWith$1(() => vimBindings),
			disablePointerSelection: boxWith$1(() => disablePointerSelection),
			disableInitialScroll: boxWith$1(() => disableInitialScroll),
			onStateChange: boxWith$1(() => onStateChange),
			columns: boxWith$1(() => columns)
		});
		/**
		* Sets selection to item at specified index in valid items array.
		* If index is out of bounds, does nothing.
		*
		* @param index - Zero-based index of item to select
		* @remarks
		* Uses `getValidItems()` to get selectable items, filtering out disabled/hidden ones.
		* Access valid items directly via `getValidItems()` to check bounds before calling.
		*
		* @example
		* // get valid items length for bounds check
		* const items = getValidItems()
		* if (index < items.length) {
		*   updateSelectedToIndex(index)
		* }
		*/
		const updateSelectedToIndex = (i) => rootState.updateSelectedToIndex(i);
		/**
		* Moves selection to the first valid item in the next/previous group.
		* If no group is found, falls back to selecting the next/previous item globally.
		*
		* @param change - Direction to move: 1 for next group, -1 for previous group
		* @example
		* // move to first item in next group
		* updateSelectedByGroup(1)
		*
		* // move to first item in previous group
		* updateSelectedByGroup(-1)
		*/
		const updateSelectedByGroup = (c) => rootState.updateSelectedByGroup(c);
		/**
		* Updates selected item by moving up/down relative to current selection.
		* Handles wrapping when loop option is enabled.
		*
		* @param change - Direction to move: 1 for next item, -1 for previous item
		* @remarks
		* The loop behavior wraps:
		* - From last item to first when moving next
		* - From first item to last when moving previous
		*
		* Uses `getValidItems()` to get all selectable items, which filters out disabled/hidden items.
		* You can call `getValidItems()` directly to get the current valid items array.
		*
		* @example
		* // select next item
		* updateSelectedByItem(1)
		*
		* // get all valid items
		* const items = getValidItems()
		*/
		const updateSelectedByItem = (c) => rootState.updateSelectedByItem(c);
		/**
		* Gets all non-disabled, visible command items.
		*
		* @returns Array of valid item elements
		* @remarks Exposed for direct item access and bound checking
		*/
		const getValidItems = () => rootState.getValidItems();
		const mergedProps = derived(() => mergeProps$1(restProps, rootState.props));
		function Label($$renderer) {
			_command_label($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->${escape_html(label)}`);
				},
				$$slots: { default: true }
			});
		}
		if (child) {
			$$renderer.push("<!--[0-->");
			Label($$renderer);
			$$renderer.push(`<!----> `);
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><div${attributes({ ...mergedProps() })}>`);
			Label($$renderer);
			$$renderer.push(`<!----> `);
			children?.($$renderer);
			$$renderer.push(`<!----></div>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, {
			ref,
			value,
			updateSelectedToIndex,
			updateSelectedByGroup,
			updateSelectedByItem,
			getValidItems
		});
	});
}
// node_modules/bits-ui/dist/bits/command/components/command-empty.svelte
function Command_empty$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, children, child, forceMount = false, $$slots, $$events, ...restProps } = $$props;
		const emptyState = CommandEmptyState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			forceMount: boxWith$1(() => forceMount)
		});
		const mergedProps = derived(() => mergeProps$1(emptyState.props, restProps));
		if (emptyState.shouldRender) {
			$$renderer.push("<!--[0-->");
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
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/command/components/command-input.svelte
function Command_input$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { value = "", autofocus = false, id = createId(uid), ref = null, child, $$slots, $$events, ...restProps } = $$props;
		const inputState = CommandInputState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			value: boxWith$1(() => value, (v) => {
				value = v;
			}),
			autofocus: boxWith$1(() => autofocus ?? false)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, inputState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else $$renderer.push(`<!--[-1--><input${attributes({
			...mergedProps(),
			value
		}, void 0, void 0, void 0, 4)}/>`);
		$$renderer.push(`<!--]-->`);
		bind_props($$props, {
			value,
			ref
		});
	});
}
// node_modules/bits-ui/dist/bits/command/components/command-item.svelte
function Command_item$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, value = "", disabled = false, children, child, onSelect = noop$2, forceMount = false, keywords = [], $$slots, $$events, ...restProps } = $$props;
		const itemState = CommandItemState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			value: boxWith$1(() => value),
			disabled: boxWith$1(() => disabled),
			onSelect: boxWith$1(() => onSelect),
			forceMount: boxWith$1(() => forceMount),
			keywords: boxWith$1(() => keywords)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, itemState.props));
		$$renderer.push(`<!---->`);
		$$renderer.push(`<div style="display: contents;" data-item-wrapper=""${attr("data-value", itemState.trueValue)}>`);
		if (itemState.shouldRender) {
			$$renderer.push("<!--[0-->");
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
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		$$renderer.push(`<!---->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/command/components/command-list.svelte
function Command_list$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, child, children, "aria-label": ariaLabel, $$slots, $$events, ...restProps } = $$props;
		const listState = CommandListState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			ariaLabel: boxWith$1(() => ariaLabel ?? "Suggestions...")
		});
		const mergedProps = derived(() => mergeProps$1(restProps, listState.props));
		$$renderer.push(`<!---->`);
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
		$$renderer.push(`<!---->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/command/compute-command-score.js
var SCORE_CONTINUE_MATCH = 1;
var SCORE_SPACE_WORD_JUMP = .9;
var SCORE_NON_SPACE_WORD_JUMP = .8;
var SCORE_CHARACTER_JUMP = .17;
var SCORE_TRANSPOSITION = .1;
var PENALTY_SKIPPED = .999;
var PENALTY_CASE_MISMATCH = .9999;
var PENALTY_NOT_COMPLETE = .99;
var IS_GAP_REGEXP = /[\\/_+.#"@[({&]/;
var COUNT_GAPS_REGEXP = /[\\/_+.#"@[({&]/g;
var IS_SPACE_REGEXP = /[\s-]/;
var COUNT_SPACE_REGEXP = /[\s-]/g;
function computeCommandScoreInner(string, abbreviation, lowerString, lowerAbbreviation, stringIndex, abbreviationIndex, memoizedResults) {
	if (abbreviationIndex === abbreviation.length) {
		if (stringIndex === string.length) return SCORE_CONTINUE_MATCH;
		return PENALTY_NOT_COMPLETE;
	}
	const memoizeKey = `${stringIndex},${abbreviationIndex}`;
	if (memoizedResults[memoizeKey] !== void 0) return memoizedResults[memoizeKey];
	const abbreviationChar = lowerAbbreviation.charAt(abbreviationIndex);
	let index = lowerString.indexOf(abbreviationChar, stringIndex);
	let highScore = 0;
	let score, transposedScore, wordBreaks, spaceBreaks;
	while (index >= 0) {
		score = computeCommandScoreInner(string, abbreviation, lowerString, lowerAbbreviation, index + 1, abbreviationIndex + 1, memoizedResults);
		if (score > highScore) {
			if (index === stringIndex) score *= SCORE_CONTINUE_MATCH;
			else if (IS_GAP_REGEXP.test(string.charAt(index - 1))) {
				score *= SCORE_NON_SPACE_WORD_JUMP;
				wordBreaks = string.slice(stringIndex, index - 1).match(COUNT_GAPS_REGEXP);
				if (wordBreaks && stringIndex > 0) score *= PENALTY_SKIPPED ** wordBreaks.length;
			} else if (IS_SPACE_REGEXP.test(string.charAt(index - 1))) {
				score *= SCORE_SPACE_WORD_JUMP;
				spaceBreaks = string.slice(stringIndex, index - 1).match(COUNT_SPACE_REGEXP);
				if (spaceBreaks && stringIndex > 0) score *= PENALTY_SKIPPED ** spaceBreaks.length;
			} else {
				score *= SCORE_CHARACTER_JUMP;
				if (stringIndex > 0) score *= PENALTY_SKIPPED ** (index - stringIndex);
			}
			if (string.charAt(index) !== abbreviation.charAt(abbreviationIndex)) score *= PENALTY_CASE_MISMATCH;
		}
		if (score < SCORE_TRANSPOSITION && lowerString.charAt(index - 1) === lowerAbbreviation.charAt(abbreviationIndex + 1) || lowerAbbreviation.charAt(abbreviationIndex + 1) === lowerAbbreviation.charAt(abbreviationIndex) && lowerString.charAt(index - 1) !== lowerAbbreviation.charAt(abbreviationIndex)) {
			transposedScore = computeCommandScoreInner(string, abbreviation, lowerString, lowerAbbreviation, index + 1, abbreviationIndex + 2, memoizedResults);
			if (transposedScore * SCORE_TRANSPOSITION > score) score = transposedScore * SCORE_TRANSPOSITION;
		}
		if (score > highScore) highScore = score;
		index = lowerString.indexOf(abbreviationChar, index + 1);
	}
	memoizedResults[memoizeKey] = highScore;
	return highScore;
}
/**
*
* @param string
* @returns
*/
function formatInput(string) {
	return string.toLowerCase().replace(COUNT_SPACE_REGEXP, " ");
}
/**
* Given a command, a search query, and (optionally) a list of keywords for the command,
* computes a score between 0 and 1 that represents how well the search query matches the
* abbreviation and keywords. 1 is a perfect match, 0 is no match.
*
* The score is calculated based on the following rules:
* - The scores are arranged so that a continuous match of characters will result in a total
* score of 1. The best case, this character is a match, and either this is the start of the string
* or the previous character was also a match.
* - A new match at the start of a word scores better than a new match elsewhere as it's more likely
* that the user will type the starts of fragments.
* - Word jumps between spaces are scored slightly higher than slashes, brackets, hyphens, etc.
* - A continuous match of characters will result in a total score of 1.
* - A new match at the start of a word scores better than a new match elsewhere as it's more likely that the user will type the starts of fragments.
* - Any other match isn't ideal, but we include it for completeness.
* - If the user transposed two letters, it should be significantly penalized.
* - The goodness of a match should decay slightly with each missing character.
* - Match higher for letters closer to the beginning of the word.
*
* @param command - The value to score against the search string (e.g. a command name like "Calculator")
* @param search - The search string to score against the value/aliases
* @param commandKeywords - An optional list of aliases/keywords to score against the search string - e.g. ["math", "add", "divide", "multiply", "subtract"]
* @returns A score between 0 and 1 that represents how well the search string matches the
* command (and keywords)
*/
function computeCommandScore(command, search, commandKeywords) {
	/**
	* NOTE: We used to do lower-casing on each recursive call, but this meant that `toLowerCase()`
	* was the dominating cost in the algorithm. Passing both is a little ugly, but considerably
	* faster.
	*/
	command = commandKeywords && commandKeywords.length > 0 ? `${`${command} ${commandKeywords?.join(" ")}`}` : command;
	return computeCommandScoreInner(command, search, formatInput(command), formatInput(search), 0, 0, {});
}
// node_modules/bits-ui/dist/bits/menu/components/menu.svelte
function Menu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, dir, onOpenChange = noop$2, onOpenChangeComplete = noop$2, _internal_variant: variant = "dropdown-menu", _internal_should_skip_exit_animation: shouldSkipExitAnimation = void 0, children } = $$props;
		const root = MenuRootState.create({
			variant: boxWith$1(() => variant),
			dir: resolveDirProp(() => dir),
			onClose: () => {
				open = false;
				onOpenChange(false);
			},
			shouldSkipExitAnimation: () => shouldSkipExitAnimation?.() ?? false
		});
		MenuMenuState.create({
			open: boxWith$1(() => open, (v) => {
				open = v;
				onOpenChange(v);
			}),
			onOpenChangeComplete: boxWith$1(() => onOpenChangeComplete)
		}, root);
		Floating_layer($$renderer, {
			children: ($$renderer) => {
				children?.($$renderer);
				$$renderer.push(`<!---->`);
			},
			$$slots: { default: true }
		});
		bind_props($$props, { open });
	});
}
// node_modules/bits-ui/dist/bits/dropdown-menu/components/dropdown-menu-content.svelte
function Dropdown_menu_content$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), child, children, ref = null, loop = true, onInteractOutside = noop$2, onEscapeKeydown = noop$2, onCloseAutoFocus = noop$2, forceMount = false, trapFocus = false, style, $$slots, $$events, ...restProps } = $$props;
		const contentState = MenuContentState.create({
			id: boxWith$1(() => id),
			loop: boxWith$1(() => loop),
			ref: boxWith$1(() => ref, (v) => ref = v),
			onCloseAutoFocus: boxWith$1(() => onCloseAutoFocus)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, contentState.props));
		function handleInteractOutside(e) {
			contentState.handleInteractOutside(e);
			if (e.defaultPrevented) return;
			onInteractOutside(e);
			if (e.defaultPrevented) return;
			if (e.target && e.target instanceof Element) {
				const subContentSelector = `[${contentState.parentMenu.root.getBitsAttr("sub-content")}]`;
				if (getEventTargetClosest(e, subContentSelector)) return;
			}
			contentState.parentMenu.onClose();
		}
		function handleEscapeKeydown(e) {
			onEscapeKeydown(e);
			if (e.defaultPrevented) return;
			contentState.parentMenu.onClose();
		}
		if (forceMount) {
			$$renderer.push("<!--[0-->");
			{
				function popper($$renderer, { props, wrapperProps }) {
					const finalProps = mergeProps$1(props, { style: getFloatingContentCSSVars("dropdown-menu") }, { style });
					if (child) {
						$$renderer.push("<!--[0-->");
						child($$renderer, {
							props: finalProps,
							wrapperProps,
							...contentState.snippetProps
						});
						$$renderer.push(`<!---->`);
					} else {
						$$renderer.push(`<!--[-1--><div${attributes({ ...wrapperProps })}><div${attributes({ ...finalProps })}>`);
						children?.($$renderer);
						$$renderer.push(`<!----></div></div>`);
					}
					$$renderer.push(`<!--]-->`);
				}
				Popper_layer_force_mount($$renderer, spread_props([
					mergedProps(),
					contentState.popperProps,
					{
						ref: contentState.opts.ref,
						enabled: contentState.parentMenu.opts.open.current,
						onInteractOutside: handleInteractOutside,
						onEscapeKeydown: handleEscapeKeydown,
						trapFocus,
						loop,
						forceMount: true,
						id,
						shouldRender: contentState.shouldRender,
						popper,
						$$slots: { popper: true }
					}
				]));
			}
		} else if (!forceMount) {
			$$renderer.push("<!--[1-->");
			{
				function popper($$renderer, { props, wrapperProps }) {
					const finalProps = mergeProps$1(props, { style: getFloatingContentCSSVars("dropdown-menu") }, { style });
					if (child) {
						$$renderer.push("<!--[0-->");
						child($$renderer, {
							props: finalProps,
							wrapperProps,
							...contentState.snippetProps
						});
						$$renderer.push(`<!---->`);
					} else {
						$$renderer.push(`<!--[-1--><div${attributes({ ...wrapperProps })}><div${attributes({ ...finalProps })}>`);
						children?.($$renderer);
						$$renderer.push(`<!----></div></div>`);
					}
					$$renderer.push(`<!--]-->`);
				}
				Popper_layer($$renderer, spread_props([
					mergedProps(),
					contentState.popperProps,
					{
						ref: contentState.opts.ref,
						open: contentState.parentMenu.opts.open.current,
						onInteractOutside: handleInteractOutside,
						onEscapeKeydown: handleEscapeKeydown,
						trapFocus,
						loop,
						forceMount: false,
						id,
						shouldRender: contentState.shouldRender,
						popper,
						$$slots: { popper: true }
					}
				]));
			}
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/menu/components/menu-trigger.svelte
function Menu_trigger($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, child, children, disabled = false, type = "button", $$slots, $$events, ...restProps } = $$props;
		const triggerState = DropdownMenuTriggerState.create({
			id: boxWith$1(() => id),
			disabled: boxWith$1(() => disabled ?? false),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, triggerState.props, { type }));
		Floating_layer_anchor($$renderer, {
			id,
			ref: triggerState.opts.ref,
			children: ($$renderer) => {
				if (child) {
					$$renderer.push("<!--[0-->");
					child($$renderer, { props: mergedProps() });
					$$renderer.push(`<!---->`);
				} else {
					$$renderer.push(`<!--[-1--><button${attributes({ ...mergedProps() })}>`);
					children?.($$renderer);
					$$renderer.push(`<!----></button>`);
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/tabs/tabs.svelte.js
var tabsAttrs = createBitsAttrs({
	component: "tabs",
	parts: [
		"root",
		"list",
		"trigger",
		"content"
	]
});
var TabsRootContext = new Context$1("Tabs.Root");
var TabsRootState = class TabsRootState {
	static create(opts) {
		return TabsRootContext.set(new TabsRootState(opts));
	}
	opts;
	attachment;
	rovingFocusGroup;
	triggerIds = [];
	valueToTriggerId = new SvelteMap();
	valueToContentId = new SvelteMap();
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef$1(opts.ref);
		this.rovingFocusGroup = new RovingFocusGroup({
			candidateAttr: tabsAttrs.trigger,
			rootAttr: tabsAttrs.root,
			rootNode: this.opts.ref,
			loop: this.opts.loop,
			orientation: this.opts.orientation
		});
		registerBitAgent(this, {
			component: "tabs",
			closed: true,
			reveals: true,
			getElements: () => {
				const root = this.opts.ref.current;
				return [root?.querySelector(tabsAttrs.selector("list")), root];
			},
			isDisabled: () => this.opts.disabled.current,
			getState: () => ({ value: this.opts.value.current }),
			getItems: () => {
				const doc = this.opts.ref.current?.ownerDocument;
				if (!doc) return [];
				return [...this.valueToTriggerId.entries()].map(([value, id]) => {
					const el = doc.getElementById(id);
					return {
						value,
						element: el,
						...el?.hasAttribute("data-disabled") ? { disabled: true } : {}
					};
				});
			},
			reveal: {
				getCandidates: () => {
					const doc = this.opts.ref.current?.ownerDocument;
					if (!doc) return [];
					return [...this.valueToTriggerId.entries()].filter(([value]) => value !== this.opts.value.current).map(([value, id]) => ({
						key: value,
						element: doc.getElementById(id)
					})).filter((c) => !c.element?.hasAttribute("data-disabled"));
				},
				save: () => this.opts.value.current,
				open: (key) => {
					if (!this.opts.disabled.current) this.setValue(key);
				},
				restore: (saved) => {
					this.setValue(String(saved ?? ""));
				}
			},
			actions: { setValue: (val) => {
				if (this.opts.disabled.current) return;
				this.setValue(String(val ?? ""));
			} }
		});
	}
	registerTrigger(id, value) {
		this.triggerIds.push(id);
		this.valueToTriggerId.set(value, id);
		return () => {
			this.triggerIds = this.triggerIds.filter((triggerId) => triggerId !== id);
			this.valueToTriggerId.delete(value);
		};
	}
	registerContent(id, value) {
		this.valueToContentId.set(value, id);
		return () => {
			this.valueToContentId.delete(value);
		};
	}
	setValue(v) {
		this.opts.value.current = v;
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		"data-orientation": this.opts.orientation.current,
		[tabsAttrs.root]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var TabsListState = class TabsListState {
	static create(opts) {
		return new TabsListState(opts, TabsRootContext.get());
	}
	opts;
	root;
	attachment;
	#isDisabled = derived(() => this.root.opts.disabled.current);
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(opts.ref);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "tablist",
		"aria-orientation": this.root.opts.orientation.current,
		"data-orientation": this.root.opts.orientation.current,
		[tabsAttrs.list]: "",
		"data-disabled": boolToEmptyStrOrUndef(this.#isDisabled()),
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var TabsTriggerState = class TabsTriggerState {
	static create(opts) {
		return new TabsTriggerState(opts, TabsRootContext.get());
	}
	opts;
	root;
	attachment;
	#tabIndex = 0;
	#isActive = derived(() => this.root.opts.value.current === this.opts.value.current);
	#isDisabled = derived(() => this.opts.disabled.current || this.root.opts.disabled.current);
	#ariaControls = derived(() => this.root.valueToContentId.get(this.opts.value.current));
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(opts.ref);
		watch$2([() => this.opts.id.current, () => this.opts.value.current], ([id, value]) => {
			return this.root.registerTrigger(id, value);
		});
		this.onfocus = this.onfocus.bind(this);
		this.onclick = this.onclick.bind(this);
		this.onkeydown = this.onkeydown.bind(this);
	}
	#activate() {
		if (this.root.opts.value.current === this.opts.value.current) return;
		this.root.setValue(this.opts.value.current);
	}
	onfocus(_) {
		if (this.root.opts.activationMode.current !== "automatic" || this.#isDisabled()) return;
		this.#activate();
	}
	onclick(_) {
		if (this.#isDisabled()) return;
		this.#activate();
	}
	onkeydown(e) {
		if (this.#isDisabled()) return;
		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			this.#activate();
			return;
		}
		this.root.rovingFocusGroup.handleKeydown(this.opts.ref.current, e);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "tab",
		"data-state": getTabDataState(this.#isActive()),
		"data-value": this.opts.value.current,
		"data-orientation": this.root.opts.orientation.current,
		"data-disabled": boolToEmptyStrOrUndef(this.#isDisabled()),
		"aria-selected": boolToStr(this.#isActive()),
		"aria-controls": this.#ariaControls(),
		[tabsAttrs.trigger]: "",
		disabled: boolToTrueOrUndef(this.#isDisabled()),
		tabindex: this.#tabIndex,
		onclick: this.onclick,
		onfocus: this.onfocus,
		onkeydown: this.onkeydown,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var TabsContentState = class TabsContentState {
	static create(opts) {
		return new TabsContentState(opts, TabsRootContext.get());
	}
	opts;
	root;
	attachment;
	#isActive = derived(() => this.root.opts.value.current === this.opts.value.current);
	#ariaLabelledBy = derived(() => this.root.valueToTriggerId.get(this.opts.value.current));
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef$1(opts.ref);
		watch$2([() => this.opts.id.current, () => this.opts.value.current], ([id, value]) => {
			return this.root.registerContent(id, value);
		});
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "tabpanel",
		hidden: boolToTrueOrUndef(!this.#isActive()),
		tabindex: this.opts.tabindex.current,
		"data-value": this.opts.value.current,
		"data-state": getTabDataState(this.#isActive()),
		"aria-labelledby": this.#ariaLabelledBy(),
		"data-orientation": this.root.opts.orientation.current,
		[tabsAttrs.content]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
function getTabDataState(condition) {
	return condition ? "active" : "inactive";
}
// node_modules/bits-ui/dist/bits/tabs/components/tabs.svelte
function Tabs$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, value = "", onValueChange = noop$2, orientation = "horizontal", loop = true, activationMode = "automatic", disabled = false, children, child, $$slots, $$events, ...restProps } = $$props;
		const rootState = TabsRootState.create({
			id: boxWith$1(() => id),
			value: boxWith$1(() => value, (v) => {
				value = v;
				onValueChange(v);
			}),
			orientation: boxWith$1(() => orientation),
			loop: boxWith$1(() => loop),
			activationMode: boxWith$1(() => activationMode),
			disabled: boxWith$1(() => disabled),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, rootState.props));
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
		bind_props($$props, {
			ref,
			value
		});
	});
}
// node_modules/bits-ui/dist/bits/tabs/components/tabs-content.svelte
function Tabs_content$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, value, tabindex = 0, $$slots, $$events, ...restProps } = $$props;
		const contentState = TabsContentState.create({
			value: boxWith$1(() => value),
			tabindex: boxWith$1(() => tabindex ?? 0),
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, contentState.props));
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
// node_modules/bits-ui/dist/bits/tabs/components/tabs-list.svelte
function Tabs_list$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { child, children, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const listState = TabsListState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, listState.props));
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
// node_modules/bits-ui/dist/bits/tabs/components/tabs-trigger.svelte
function Tabs_trigger$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { child, children, disabled = false, id = createId(uid), type = "button", value, ref = null, $$slots, $$events, ...restProps } = $$props;
		const triggerState = TabsTriggerState.create({
			id: boxWith$1(() => id),
			disabled: boxWith$1(() => disabled ?? false),
			value: boxWith$1(() => value),
			ref: boxWith$1(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps$1(restProps, triggerState.props, { type }));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><button${attributes({ ...mergedProps() })}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></button>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/@lucide/svelte/dist/icons/grip-horizontal.svelte
var __iconData$80 = {
	"name": "grip-horizontal",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "9",
			"r": "1"
		}],
		["circle", {
			"cx": "19",
			"cy": "9",
			"r": "1"
		}],
		["circle", {
			"cx": "5",
			"cy": "9",
			"r": "1"
		}],
		["circle", {
			"cx": "12",
			"cy": "15",
			"r": "1"
		}],
		["circle", {
			"cx": "19",
			"cy": "15",
			"r": "1"
		}],
		["circle", {
			"cx": "5",
			"cy": "15",
			"r": "1"
		}]
	]
};
__iconData$80.node;
function Grip_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$80 }]));
}
// node_modules/@lucide/svelte/dist/icons/panel-left.svelte
var __iconData$79 = {
	"name": "panel-left",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "18",
		"x": "3",
		"y": "3",
		"rx": "2"
	}], ["path", { "d": "M9 3v18" }]],
	"aliases": ["sidebar"]
};
__iconData$79.node;
function Panel_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$79 }]));
}
// node_modules/@lucide/svelte/dist/icons/panel-top.svelte
var __iconData$78 = {
	"name": "panel-top",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "18",
		"x": "3",
		"y": "3",
		"rx": "2"
	}], ["path", { "d": "M3 9h18" }]]
};
__iconData$78.node;
function Panel_top($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$78 }]));
}
// node_modules/@lucide/svelte/dist/icons/move.svelte
var __iconData$77 = {
	"name": "move",
	"size": 24,
	"node": [
		["path", { "d": "M12 2v20" }],
		["path", { "d": "m15 19-3 3-3-3" }],
		["path", { "d": "m19 9 3 3-3 3" }],
		["path", { "d": "M2 12h20" }],
		["path", { "d": "m5 9-3 3 3 3" }],
		["path", { "d": "m9 5 3-3 3 3" }]
	]
};
__iconData$77.node;
function Move($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$77 }]));
}
// src/lib/client/tool-dock.js
/** @typedef {'left' | 'top' | 'float'} ToolDock */
/** @param {number} n */
var unit = (n) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
/** @param {string} dock @param {number} x @param {number} y
* @param {number} travelX @param {number} travelY */
function toolPosition(dock, x, y, travelX, travelY) {
	const fx = dock === "float" ? unit(x) : dock === "top" ? .5 : 0;
	const fy = dock === "float" ? unit(y) : dock === "top" ? 0 : .5;
	return {
		x: Math.round(fx * Math.max(0, travelX)),
		y: Math.round(fy * Math.max(0, travelY))
	};
}
// src/lib/components/review/QuickTools.svelte
function QuickTools($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const id = props_id($$renderer);
		let { label, horizontal = false, children, items } = $$props;
		let open = false;
		let held = false;
		let returnTo = null;
		let container = null;
		let panel = null;
		let timer;
		const side = derived(() => app.device === "narrow" ? "top" : horizontal ? "bottom" : "right");
		const stop = () => clearTimeout(timer);
		function close() {
			stop();
			open = false;
		}
		function leave(e) {
			stop();
			if (!open || e.pointerType !== "mouse") return;
			timer = setTimeout(() => {
				if (panel?.querySelector("[data-advanced], :focus-visible") || panel?.matches(":hover")) return;
				close();
			}, 215);
		}
		function keyboardFocus() {
			returnTo = null;
			(/* @__PURE__ */ tick()).then(() => {
				if (open && true) panel?.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
			});
		}
		function focusChoices(e) {
			e.preventDefault();
			keyboardFocus();
		}
		function restoreFocus(e) {
			e.preventDefault();
			if (!open && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
			returnTo = null;
		}
		function navigate(e) {
			if (e.defaultPrevented || !/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
			if (e.target.closest("[role=slider],[role=combobox],input")) return;
			const choices = Array.from(panel?.querySelectorAll("button:not(:disabled)") ?? []);
			if (!choices.length) return;
			e.stopPropagation();
			e.preventDefault();
			const at = choices.indexOf(document.activeElement);
			const direction = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1;
			choices[e.key === "Home" ? 0 : e.key === "End" ? choices.length - 1 : (at + direction + choices.length) % choices.length].focus();
		}
		onDestroy(stop);
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="tool-anchor svelte-z1hmkv" role="group"${attr("aria-label", label)}>`);
			if (Tooltip_provider) {
				$$renderer.push("<!--[-->");
				Tooltip_provider($$renderer, {
					delayDuration: 300,
					disabled: open || !!returnTo,
					children: ($$renderer) => {
						children($$renderer, held, open, id);
						$$renderer.push(`<!---->`);
					},
					$$slots: { default: true }
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
			$$renderer.push(` `);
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
						if (Popover_content) {
							$$renderer.push("<!--[-->");
							Popover_content($$renderer, {
								id,
								customAnchor: container,
								class: "pop quick-tools",
								"aria-label": label,
								"data-tool-flyout": "",
								side: side(),
								sideOffset: 8,
								align: "center",
								collisionPadding: 8,
								preventScroll: false,
								trapFocus: true,
								onOpenAutoFocus: focusChoices,
								onCloseAutoFocus: restoreFocus,
								onpointerenter: stop,
								onpointerleave: leave,
								onkeydown: navigate,
								get ref() {
									return panel;
								},
								set ref($$value) {
									panel = $$value;
									$$settled = false;
								},
								children: ($$renderer) => {
									$$renderer.push(`<div${attr_class("subtools svelte-z1hmkv", void 0, { "row": side() !== "right" })}>`);
									items($$renderer, close);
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
			$$renderer.push(`</div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/lib/client/note-index.js
/** @typedef {import('../types.js').Comment} Note */
/** @param {Note[]} notes Ordered by timeline time, independent of feed sorting. */
function indexNotes(notes) {
	/** @type {Map<number, Note[]>} */
	const versions = /* @__PURE__ */ new Map();
	const numbers = /* @__PURE__ */ new Map();
	for (const note of notes) {
		let group = versions.get(note.v);
		if (!group) versions.set(note.v, group = []);
		numbers.set(note.id, group.push(note));
	}
	return {
		versions,
		numbers
	};
}
/** @param {Note} c */
function noteText(c) {
	return [
		c.author,
		c.text,
		...c.replies.flatMap((r) => [r.author, r.text]),
		...(c.pins || []).map((p) => p.note)
	].join(" ").toLowerCase();
}
/** @param {Note[]} notes @param {number} fps */
function frameIndex(notes, fps) {
	const half = .65 / (fps || 30);
	let latest = -1e400;
	/** @type {Note[]} */
	let previous = [];
	const ends = notes.map((c) => latest = Math.max(latest, c.end || c.t + half));
	return (t) => {
		let lo = 0, hi = ends.length;
		while (lo < hi) {
			const mid = lo + hi >>> 1;
			if (ends[mid] < t) lo = mid + 1;
			else hi = mid;
		}
		const hits = [];
		for (let i = lo; i < notes.length; i++) {
			const c = notes[i];
			if (c.t > t + Math.max(half, .001)) break;
			if (c.end ? t >= c.t - .001 && t <= c.end : Math.abs(t - c.t) < half) hits.push(c);
		}
		if (hits.length === previous.length && hits.every((c, i) => previous[i] === c)) return previous;
		previous = hits;
		return hits;
	};
}
/** First row intersecting a scroll position. @param {number[]} offsets @param {number} y */
function rowAt(offsets, y) {
	let lo = 0, hi = Math.max(0, offsets.length - 2);
	while (lo < hi) {
		const mid = lo + hi >>> 1;
		if (offsets[mid + 1] <= y) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
// src/lib/references.js
/** Reference IDs are scoped to the current project. Resolve them from project
* metadata, never from arbitrary URLs passed in a review link.
* @param {import('./types.js').Asset[]} assets @param {string} current
*/
function referenceOptions(assets, current) {
	return assets.flatMap((asset) => asset.id === current ? [] : [...asset.versions].reverse().filter((v) => !v.unavailable && v.kind !== "audio").map((v) => ({
		key: asset.id + ":" + v.n,
		aid: asset.id,
		title: asset.title,
		version: v,
		video: !v.pair && v.kind !== "image"
	})));
}
/**
* Keep unavailable entries in the picker so they can be detached or restored.
* @param {import('./types.js').Asset[]} assets
* @param {import('./types.js').AttachedReference[]} entries
* @param {ReturnType<typeof referenceOptions>} options
*/
function attachmentRows(assets, entries, options) {
	const sources = new Map(options.map((item) => [item.key, item]));
	const titles = new Map(assets.map((asset) => [asset.id, asset.title]));
	return entries.map((entry) => {
		const key = entry.asset + ":" + entry.version;
		return {
			entry,
			key,
			source: sources.get(key),
			title: titles.get(entry.asset) || entry.asset
		};
	});
}
/**
* Exact links never silently show a different attachment. Plain review links use
* the most recently selected available reference. Keep paired-image note links intact.
* @param {URLSearchParams} query
* @param {ReturnType<typeof attachmentRows>} rows
*/
function initialReference(query, rows) {
	if (!query.has("ref")) {
		if (query.get("side") === "reference") return "";
		return rows.find((row) => row.source)?.key || "";
	}
	if (query.get("ref") === "off" && !query.has("rv")) return "";
	const key = query.get("ref") + ":" + query.get("rv");
	if (query.has("attachment") && !rows.some((row) => row.key === key && row.entry.id === query.get("attachment"))) return null;
	return key;
}
/**
* Reconcile a project patch without changing the current view for ordinary
* edits. An empty key closes the pane. Undefined leaves the view unchanged.
* @param {ReturnType<typeof attachmentRows>} rows
* @param {{selected:boolean,activeId?:string,lost:boolean,pending?:string,awaiting?:string}} state
*/
function referenceUpdate(rows, { selected, activeId, lost, pending, awaiting }) {
	if (selected && rows[0]?.source) return {
		pending: rows[0].key,
		awaiting: void 0
	};
	const waiting = awaiting ? rows.find((row) => row.entry.id === awaiting) : void 0;
	if (waiting?.source) return {
		pending: waiting.key,
		awaiting: void 0
	};
	const detached = activeId && !rows.some((row) => row.entry.id === activeId);
	const cancelled = pending && !rows.some((row) => row.key === pending && row.source);
	if (detached || lost || cancelled) pending = rows.find((row) => row.source)?.key ?? "";
	return {
		pending,
		awaiting: waiting?.entry.id ?? (lost && !detached ? activeId : void 0)
	};
}
/** @param {string[]} previous @param {string} key */
function rememberReference(previous, key) {
	return [key, ...previous.filter((k) => k !== key)].slice(0, 6);
}
// src/lib/version-search.js
/** Match exact version numbers, date fragments, human status labels and change metadata.
* @param {import('./types.js').Version} version
* @param {string} status
* @param {string} query
* @param {string} [date] */
function matchesVersion(version, status, query, date = "") {
	const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
	if (!words.length) return true;
	const info = [
		status,
		version.status,
		version.created?.slice(0, 10),
		date,
		version.name,
		version.summary,
		...(version.changes || []).flatMap((change) => [change.kind, change.text])
	].join(" ").toLocaleLowerCase();
	return words.every((term) => {
		const number = term.match(/^v?(\d+)$/);
		if (number && (term.startsWith("v") || words.length === 1 && term.length < 4)) return version.n === Number(number[1]);
		return info.includes(term) || term === String(version.n);
	});
}
/** Use actual surviving numbers so a removed version never produces a dead button.
* @param {number[]} ids @param {number} selected @param {number} [count] */
function nearbyVersions(ids, selected, count = 5) {
	const pos = ids.indexOf(selected);
	const start = Math.max(0, Math.min(pos - Math.floor(count / 2), ids.length - count));
	return ids.slice(start, start + count);
}
/** Find the other cut for the one-click switch. Start with the two newest,
* then remember the user's selection, skipping unavailable or trashed versions.
* @param {{n:number,unavailable?:boolean}[]} versions
* @param {number} current
* @param {number} [previous]
*/
function alternateVersion(versions, current, previous) {
	let newest;
	for (let i = versions.length - 1; i >= 0; i--) {
		const v = versions[i];
		if (v.n === current || v.unavailable) continue;
		if (v.n === previous) return v.n;
		newest ??= v.n;
	}
	return newest;
}
// src/lib/client/lettering.ts
var metrics;
function layoutLabel(base, anchor, raw, aspect) {
	metrics ??= document.createElement("canvas").getContext("2d");
	const font = base.font || 28;
	if (metrics) metrics.font = `600 ${font}px Arial, sans-serif`;
	const measure = (s) => metrics?.measureText(s).width ?? s.length * font * .65;
	const lines = [];
	for (const paragraph of raw.slice(0, 500).split("\n")) {
		let line = "";
		for (const word of paragraph.split(/(\s+)/)) {
			if (line && measure(line + word) > 990) {
				lines.push(line.trimEnd());
				line = "";
			}
			if (measure(word) <= 990) {
				line += word;
				continue;
			}
			for (const letter of word) {
				if (line && measure(line + letter) > 990) {
					lines.push(line);
					line = "";
				}
				line += letter;
			}
		}
		lines.push(line);
	}
	const text = lines.join("\n");
	const width = Math.min(1, Math.max(font * .6, ...lines.map(measure)) / 1e3 + .004);
	const height = Math.min(1, font * 1.2 * aspect * lines.length / 1e3);
	const x = Math.max(0, Math.min(anchor[0], 1 - width)), y = Math.max(0, Math.min(anchor[1], 1 - height));
	return {
		...base,
		text,
		pts: [[x, y], [x + width, y + height]]
	};
}
// src/lib/client/label-gesture.js
/** @typedef {import('../types.js').Shape} Shape */
/** @typedef {'move' | 'size' | 'turn'} LabelAction */
/** @param {number} n @param {number} min @param {number} max */
var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
/**
* Use the original shape on every move to avoid accumulating rounding or
* edge clamping. The canvas rotates in pixels around the text's centre.
* @param {Shape} base
* @param {LabelAction} action
* @param {number} dx @param {number} dy
* @param {number} w @param {number} h
* @param {boolean} [snap]
* @returns {Shape}
*/
function transformLabel(base, action, dx, dy, w, h, snap = false) {
	if (base.tool !== "text" || !base.pts?.[1] || !(w > 0 && h > 0) || !Number.isFinite(dx + dy + w + h) || !dx && !dy) return base;
	const box = bounds(base.pts);
	let width = box.right - box.left, height = box.bottom - box.top;
	let x = box.cx, y = box.cy, angle = base.angle || 0, font = base.font || 28;
	if (action === "move") {
		x += dx / w;
		y += dy / h;
	} else if (action === "turn") {
		const unit = snap ? 15 : 1;
		angle = Math.round((angle + dx) / unit) * unit % 360;
		if (angle === (base.angle || 0)) return base;
	} else {
		const glyphs = Math.max(.001, width - .004);
		const max = Math.floor(font * Math.min(.996 / glyphs, 1 / height));
		const next = clamp(Math.round(font + (dx - dy) / 2), 8, Math.min(160, max));
		if (next === font) return base;
		width = Math.min(1, glyphs * next / font + .004);
		height = Math.min(1, height * next / font);
		font = next;
	}
	const radians = angle * Math.PI / 180;
	const c = Math.abs(Math.cos(radians)), s = Math.abs(Math.sin(radians));
	const rx = Math.min(.5, Math.max(width, width * c + height * h / w * s) / 2);
	const ry = Math.min(.5, Math.max(height, height * c + width * w / h * s) / 2);
	x = clamp(x, rx, 1 - rx);
	y = clamp(y, ry, 1 - ry);
	if (action === "move" && x === box.cx && y === box.cy) return base;
	return {
		...base,
		angle,
		font,
		pts: [[Math.max(0, x - width / 2), Math.max(0, y - height / 2)], [Math.min(1, x + width / 2), Math.min(1, y + height / 2)]]
	};
}
// src/lib/client/geometry.ts
var limit = (x) => within(x, 0, 1);
var point = (x, y) => [limit(x), limit(y)];
var uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
var freehand = (s) => s.tool === "pen" || s.tool === "highlight";
var distance = (a, b, w, h) => Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);
function rotate(p, cx, cy, rad, w, h) {
	const x = (p[0] - cx) * w, y = (p[1] - cy) * h;
	return [cx + (x * Math.cos(rad) - y * Math.sin(rad)) / w, cy + (x * Math.sin(rad) + y * Math.cos(rad)) / h];
}
function boxOf(s, w, h) {
	const { left, top, right, bottom, cx, cy } = bounds(s.pts);
	const dot = tapDiameter(s, w);
	const pad = dot ? dot / 2 + 3 : 0, dx = pad / w, dy = pad / h;
	return [
		[left - dx, top - dy],
		[right + dx, top - dy],
		[right + dx, bottom + dy],
		[left - dx, bottom + dy]
	].map((p) => rotate(p, cx, cy, (s.angle || 0) * Math.PI / 180, w, h));
}
function localPoint(p, s, w, h) {
	const { cx, cy } = bounds(s.pts);
	return rotate(p, cx, cy, -(s.angle || 0) * Math.PI / 180, w, h);
}
function near(p, a, b, w, h) {
	const x = (b[0] - a[0]) * w, y = (b[1] - a[1]) * h;
	const t = limit(((p[0] - a[0]) * w * x + (p[1] - a[1]) * h * y) / (x * x + y * y || 1));
	return distance(p, [a[0] + x * t / w, a[1] + y * t / h], w, h);
}
function hit(p, s, w, h, r = 7) {
	const local = localPoint(p, s, w, h);
	const { left, top, right, bottom, cx, cy } = bounds(s.pts);
	const [x, y] = local;
	const radius = tapDiameter(s, w) / 2;
	if (radius) {
		const dx = Math.abs(x - cx) * w, dy = Math.abs(y - cy) * h;
		return s.appearance === "flat" ? Math.hypot(Math.max(0, dx - radius), Math.max(0, dy - radius)) <= r : Math.hypot(dx, dy) <= radius + r;
	}
	const pad = r + w / 1e3 * 1.2 * (s.w || 2) * (s.tool === "highlight" ? 4 : 1);
	if (x < left - pad / w || x > right + pad / w || y < top - pad / h || y > bottom + pad / h) return false;
	if (s.tool === "rect" || s.tool === "text") return true;
	if (s.tool === "ellipse") return Math.hypot((x - cx) / (right - cx + pad / w), (y - cy) / (bottom - cy + pad / h)) <= 1;
	if (s.tool === "polygon") {
		let inside = false;
		for (let i = 0; i < s.pts.length; i++) {
			const a = s.pts[i], b = s.pts[(i + 1) % s.pts.length];
			if (near(local, a, b, w, h) < pad) return true;
			if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
		}
		return inside;
	}
	return s.pts.some((q, i) => i > 0 && near(local, s.pts[i - 1], q, w, h) <= pad);
}
function findMark(p, items, pins, w, h) {
	return pins.findLast((q) => distance(p, [q.x, q.y], w, h) < 16)?.id || items.findLast((s) => hit(p, s, w, h))?.id;
}
/** Split a stroke at a circular eraser. Interpolate intersections on long segments too. */
function trim(s, p, w, h, r = 14) {
	if (!freehand(s)) return [s];
	if (isTap(s)) return hit(p, s, w, h, r) ? [] : [s];
	const q = localPoint(p, s, w, h), pieces = [];
	let pts = [], pressure = [];
	function finish() {
		if (pts.length > 1) {
			const { cx, cy } = bounds(s.pts);
			const path = s.angle ? pts.map((a) => point(...rotate(a, cx, cy, s.angle * Math.PI / 180, w, h))) : pts;
			pieces.push({
				...s,
				angle: 0,
				id: pieces.length ? uid() : s.id,
				pts: path,
				pressure: s.pressure ? pressure : void 0
			});
		}
		pts = [];
		pressure = [];
	}
	for (let i = 1; i < s.pts.length; i++) {
		const a = s.pts[i - 1], b = s.pts[i], ax = (a[0] - q[0]) * w, ay = (a[1] - q[1]) * h, dx = (b[0] - a[0]) * w, dy = (b[1] - a[1]) * h;
		const A = dx * dx + dy * dy, B = ax * dx + ay * dy, D = B * B - A * (ax * ax + ay * ay - r * r);
		const append = (t) => {
			pts.push([a[0] + t * dx / w, a[1] + t * dy / h]);
			if (s.pressure) pressure.push((s.pressure[i - 1] ?? .5) * (1 - t) + (s.pressure[i] ?? .5) * t);
		};
		if (!pts.length && Math.hypot(ax, ay) >= r) append(0);
		if (A > 0 && D > 0) {
			const enter = (-B - Math.sqrt(D)) / A, exit = (-B + Math.sqrt(D)) / A;
			if (enter >= 0 && enter <= 1) {
				append(enter);
				finish();
			}
			if (exit >= 0 && exit <= 1) append(exit);
		}
		if (Math.hypot(ax + dx, ay + dy) >= r) append(1);
	}
	finish();
	return pieces;
}
function constrain(start, to, w, h, angle) {
	const dx = (to[0] - start[0]) * w, dy = (to[1] - start[1]) * h;
	const len = angle ? Math.hypot(dx, dy) : Math.max(Math.abs(dx), Math.abs(dy));
	const theta = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
	return point(start[0] + len * (angle ? Math.cos(theta) : Math.sign(dx) || 1) / w, start[1] + len * (angle ? Math.sin(theta) : Math.sign(dy) || 1) / h);
}
function shiftShape(s, dx, dy) {
	const { left, right, top, bottom } = bounds(s.pts);
	dx = within(dx, -left, 1 - right);
	dy = within(dy, -top, 1 - bottom);
	return {
		...s,
		pts: s.pts.map((p) => point(p[0] + dx, p[1] + dy))
	};
}
function resizeShape(s, factor) {
	if (isTap(s)) return {
		...s,
		w: within((s.w || 2) * factor, .5, 24)
	};
	const { cx, cy } = bounds(s.pts);
	return {
		...s,
		pts: s.pts.map(([x, y]) => point(cx + (x - cx) * factor, cy + (y - cy) * factor)),
		...s.tool === "text" ? { font: within((s.font || 28) * factor, 8, 160) } : {}
	};
}
// src/lib/client/selection-drag.ts
var SelectionDrag = class {
	before;
	slot;
	id;
	x;
	y;
	w;
	h;
	members = /* @__PURE__ */ new Set();
	box;
	limits;
	constructor(before, selected, slot, id, x, y, w, h) {
		this.before = before;
		this.slot = slot;
		this.id = id;
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
		const ids = new Set(selected);
		const visible = [], stored = [];
		for (const shape of before.draw) {
			if (!shape.id || !ids.has(shape.id) || !shape.pts.length) continue;
			this.members.add(shape);
			visible.push(...boxOf(shape, w, h));
			const b = bounds(shape.pts);
			stored.push([b.left, b.top], [b.right, b.bottom]);
		}
		for (const pin of before.pins) {
			if (!pin.id || !ids.has(pin.id)) continue;
			this.members.add(pin);
			visible.push([pin.x, pin.y]);
		}
		this.box = bounds(visible);
		this.limits = bounds([...visible, ...stored]);
	}
	at(e, snap) {
		const b = this.box, limits = this.limits;
		const dx = (e.clientX - this.x) / this.w, dy = (e.clientY - this.y) / this.h;
		if (!this.members.size || !dx && !dy) {
			snap?.clear();
			return this.before;
		}
		const offset = (axis, delta, centre, start, end) => {
			const min = -Math.max(0, axis === "x" ? limits.left : limits.top);
			const max = Math.max(0, 1 - (axis === "x" ? limits.right : limits.bottom));
			const move = within(delta, min, max);
			if (!snap) return move;
			if (e.altKey || !move) {
				snap[axis] = null;
				return move;
			}
			const target = move + snap.align(axis, [
				centre + move,
				start + move,
				end + move
			]);
			const result = within(target, min, max);
			if (Math.abs(target - result) > 1e-7) snap[axis] = null;
			return result;
		};
		const x = offset("x", dx, b.cx, b.left, b.right);
		const y = offset("y", dy, b.cy, b.top, b.bottom);
		if (Math.abs(x) + Math.abs(y) < 1e-12) return this.before;
		return {
			...this.before,
			draw: this.before.draw.map((s) => this.members.has(s) ? shiftShape(s, x, y) : s),
			pins: this.before.pins.map((p) => this.members.has(p) ? {
				...p,
				x: limit(p.x + x),
				y: limit(p.y + y)
			} : p)
		};
	}
};
// src/lib/client/brush-sizing.js
var penWidth = {
	min: .5,
	max: 24,
	step: .5
};
var eraserWidth = {
	min: 4,
	max: 192,
	step: 2
};
/** @param {string} tool */
function hasBrushTip(tool) {
	return tool === "pen" || tool === "highlight" || tool === "trim";
}
/** Drag distance stays predictable at every zoom. Always work from the
* original value to avoid rounding drift on small back and forth movements.
* @param {string} tool @param {number} initial @param {number} dx */
function adjustedWidth(tool, initial, dx) {
	const erase = tool === "trim";
	const { min, max, step } = erase ? eraserWidth : penWidth;
	const value = initial + dx / (erase ? 1 : 10);
	return Math.min(max, Math.max(min, Math.round(value / step) * step));
}
// src/lib/client/markup.svelte.ts
var fresh = () => ({
	text: "",
	draw: [],
	pins: []
});
var Markup = class {
	aspect;
	onRestore;
	constructor(aspect, onRestore) {
		this.aspect = aspect;
		this.onRestore = onRestore;
	}
	tool = "select";
	color = COLORS[0];
	size = 2;
	trimDiameter = 28;
	#brushEnabled = derived(() => prefs.brushPreview && hasBrushTip(this.tool));
	get brushEnabled() {
		return this.#brushEnabled();
	}
	set brushEnabled($$value) {
		return this.#brushEnabled($$value);
	}
	sizing = null;
	#brushWidth = derived(() => this.sizing?.value ?? (this.tool === "trim" ? this.trimDiameter : this.size));
	get brushWidth() {
		return this.#brushWidth();
	}
	set brushWidth($$value) {
		return this.#brushWidth($$value);
	}
	stepBrush(by) {
		if (!this.brushEnabled || this.sizing || this.active || this.saving || this.inline) return;
		const erasing = this.tool === "trim";
		const { min, max, step } = erasing ? eraserWidth : penWidth;
		const next = within(this.brushWidth + step * by, min, max);
		if (erasing) this.trimDiameter = next;
		else this.size = next;
	}
	opacity = 1;
	fill = false;
	head = "end";
	font = 28;
	label = "";
	inline = null;
	selected = [];
	show = true;
	data = fresh();
	preview = null;
	polygon = [];
	active = false;
	selectionDrag = null;
	labelDrag = null;
	writing = false;
	saving = false;
	#dirty = derived(() => !!(this.data.edit || this.data.text.trim() || this.data.draw.length || this.data.pins.length || this.data.localPaths?.length));
	get dirty() {
		return this.#dirty();
	}
	set dirty($$value) {
		return this.#dirty($$value);
	}
	draftSession = 0;
	#selectedShapes = derived(() => this.data.draw.filter((s) => this.selected.includes(s.id)));
	get selectedShapes() {
		return this.#selectedShapes();
	}
	set selectedShapes($$value) {
		return this.#selectedShapes($$value);
	}
	#selectedPin = derived(() => this.data.pins.find((q) => this.selected.includes(q.id)));
	get selectedPin() {
		return this.#selectedPin();
	}
	set selectedPin($$value) {
		return this.#selectedPin($$value);
	}
	#targetTool = derived(() => this.tool === "select" ? this.selectedShapes[0]?.tool : this.tool);
	get targetTool() {
		return this.#targetTool();
	}
	set targetTool($$value) {
		return this.#targetTool($$value);
	}
	#styleOptions = derived(() => styleMenu(this.targetTool));
	get styleOptions() {
		return this.#styleOptions();
	}
	set styleOptions($$value) {
		return this.#styleOptions($$value);
	}
	#currentStyle = derived(() => {
		const menu = this.styleOptions;
		if (!menu) return;
		const value = this.tool === "select" ? this.selectedShapes[0]?.appearance : prefs.markStyles[menu.id];
		return value && menu.choices.includes(value) ? value : menu.choices[0];
	});
	get currentStyle() {
		return this.#currentStyle();
	}
	set currentStyle($$value) {
		return this.#currentStyle($$value);
	}
	undoSteps = [];
	redoSteps = [];
	replacement = null;
	#undoTarget = derived(() => this.replacement === this.data && !this.active && !this.inline && !this.sizing && !this.saving && !this.polygon.length ? this.replacement : null);
	get undoTarget() {
		return this.#undoTarget();
	}
	set undoTarget($$value) {
		return this.#undoTarget($$value);
	}
	#canUndo = derived(() => !!this.undoSteps.length || !!this.polygon.length);
	get canUndo() {
		return this.#canUndo();
	}
	set canUndo($$value) {
		return this.#canUndo($$value);
	}
	#canRedo = derived(() => !!this.redoSteps.length);
	get canRedo() {
		return this.#canRedo();
	}
	set canRedo($$value) {
		return this.#canRedo($$value);
	}
	key = "";
	step;
	get straightStroke() {
		return !!this.step?.straight;
	}
	beforeProperty;
	timer;
	failed = false;
	storeLater() {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => this.flush(), 200);
	}
	flush() {
		clearTimeout(this.timer);
		if (!this.key) return;
		try {
			if (this.dirty) localStorage.setItem(this.key, JSON.stringify(this.selectionDrag?.before ?? this.labelDrag?.before ?? this.data));
			else localStorage.removeItem(this.key);
		} catch {
			if (!this.failed) toast.error("Browser storage is full. Keep this tab open until you post.");
			this.failed = true;
		}
	}
	load(library, pid, aid, n, side) {
		const key = [
			"rr:draft",
			library,
			pid,
			aid,
			n,
			side
		].join(":");
		if (!library || key === this.key) return;
		this.finishText();
		this.cancel();
		this.flush();
		this.key = key;
		this.data = fresh();
		this.resetHistory();
		try {
			const text = localStorage.getItem(key);
			if (text) {
				const saved = JSON.parse(text);
				if (Array.isArray(saved.draw) && Array.isArray(saved.pins) && typeof saved.text === "string") this.data = saved;
			}
		} catch {}
	}
	resetComposer() {
		this.draftSession++;
		this.replacement = null;
		this.inline = null;
		this.beforeProperty = void 0;
		this.selected = [];
		this.writing = false;
		this.polygon = [];
		this.preview = null;
	}
	resetHistory() {
		this.resetComposer();
		this.undoSteps = [];
		this.redoSteps = [];
	}
	replaceDraft(next) {
		if (this.saving) return false;
		this.finishText();
		this.cancel();
		const from = this.data, writing = this.writing, dirty = this.dirty;
		this.resetComposer();
		this.data = next;
		this.writing = !!next.edit;
		if (dirty || next.edit && this.canUndo) {
			this.record(from, writing);
			if (dirty) this.replacement = next;
		} else if (next.edit) this.redoSteps = [];
		this.flush();
		return true;
	}
	discard() {
		return this.replaceDraft(fresh());
	}
	dismissUndo(target) {
		if (this.replacement === target) this.replacement = null;
	}
	clear() {
		this.cancel();
		this.data = fresh();
		this.resetHistory();
		this.flush();
		return true;
	}
	edit(c) {
		if (this.saving) return false;
		if (this.data.edit === c.id) {
			this.writing = true;
			return true;
		}
		this.replaceDraft({
			edit: c.id,
			text: c.text,
			localPaths: c.localPaths?.slice(),
			draw: c.draw.map((s) => ({
				...s,
				id: s.id || uid()
			})),
			pins: pinsOf(c).map((q) => ({
				...q,
				id: q.id || uid()
			})),
			start: c.t,
			end: c.end,
			revision: c.edited || c.created
		});
		this.choose("select");
		return true;
	}
	choose(mode) {
		if (this.inline) this.finishText();
		if (this.tool !== mode) this.cancel();
		if (mode === "text") this.label = "";
		this.tool = mode;
		if (mode !== "select") this.selected = [];
		if (mode !== "hand" && mode !== "zoom") this.show = true;
	}
	when(start, end) {
		if (this.data.start == null) this.data = {
			...this.data,
			start,
			end
		};
	}
	change(patch) {
		const from = this.data;
		this.data = {
			...from,
			...patch
		};
		if ("text" in patch || "pins" in patch) {
			if (this.undoSteps.at(-1)?.writing !== void 0) return this.record(from);
			if (this.canRedo) this.redoSteps = [];
		}
		this.storeLater();
	}
	setPaths(localPaths) {
		if (!this.saving) this.apply({ localPaths });
	}
	record(from, writing) {
		if (from === this.data) return;
		this.undoSteps = [...this.undoSteps.slice(-59), {
			data: from,
			writing
		}];
		this.redoSteps = [];
		this.replacement = null;
		this.storeLater();
	}
	apply(patch) {
		const from = this.data;
		this.data = {
			...from,
			...patch
		};
		this.record(from);
	}
	restore(item) {
		const inverse = {
			data: this.data,
			writing: item.writing === void 0 ? void 0 : this.writing
		};
		this.selected = [];
		this.data = item.data;
		if (item.writing !== void 0) {
			this.resetComposer();
			this.writing = item.writing;
			this.flush();
			if (this.dirty) this.onRestore?.();
		} else this.storeLater();
		return inverse;
	}
	undo() {
		if (this.saving || this.active || this.inline || this.sizing) return;
		if (this.polygon.length) {
			this.polygon = this.polygon.slice(0, -1);
			this.preview = this.polygon.length ? this.shape("polygon", this.polygon) : null;
			return;
		}
		const item = this.undoSteps.at(-1);
		if (item) {
			this.redoSteps = [...this.redoSteps, this.restore(item)];
			this.undoSteps = this.undoSteps.slice(0, -1);
		}
	}
	redo() {
		if (this.saving || this.active || this.inline || this.sizing) return;
		const item = this.redoSteps.at(-1);
		if (item) {
			this.undoSteps = [...this.undoSteps, this.restore(item)];
			this.redoSteps = this.redoSteps.slice(0, -1);
		}
	}
	styleShape(shape, patch) {
		const updated = {
			...shape,
			...patch
		};
		if (shape.tool !== "text" || patch.font == null && patch.text == null) return updated;
		const initial = this.beforeProperty?.draw.find((s) => s.id === shape.id) ?? shape;
		return layoutLabel(updated, initial.pts[0], patch.text ?? initial.text ?? "", this.aspect());
	}
	previewProperty(patch) {
		if (!this.beforeProperty) this.beforeProperty = this.data;
		if (patch.c) this.color = patch.c;
		if (patch.smooth != null) prefs.smooth = patch.smooth;
		if (patch.w != null) this.size = patch.w;
		if (patch.font != null) this.font = patch.font;
		if (patch.opacity != null) this.opacity = patch.opacity;
		if (this.selectedShapes.length) this.change({ draw: this.data.draw.map((s) => this.selected.includes(s.id) ? this.styleShape(s, patch) : s) });
	}
	commitProperty() {
		if (this.beforeProperty) this.record(this.beforeProperty);
		this.beforeProperty = void 0;
	}
	property(patch) {
		if (patch.c) this.color = patch.c;
		if (patch.w) this.size = patch.w;
		if (patch.opacity) this.opacity = patch.opacity;
		if (patch.head) this.head = patch.head;
		if (patch.fill != null) this.fill = patch.fill;
		if (patch.font) this.font = patch.font;
		if (patch.text != null) this.label = patch.text;
		this.each((s) => this.styleShape(s, patch));
	}
	each(fn) {
		if (!this.selectedShapes.length) return;
		this.apply({ draw: this.data.draw.map((s) => this.selected.includes(s.id) ? fn(s) : s) });
	}
	chooseStyle(value) {
		const menu = this.styleOptions;
		if (!menu?.choices.includes(value)) return;
		if (this.tool === "select") this.each((s) => styleMenu(s.tool)?.id === menu.id ? {
			...s,
			appearance: markStyle(s.tool, value).appearance
		} : s);
		else {
			prefs.markStyles[menu.id] = value;
			if (this.polygon.length) this.preview = this.shape("polygon", this.polygon);
		}
	}
	resize(f) {
		this.each((s) => resizeShape(s, f));
	}
	rotate(degrees) {
		this.each((s) => ({
			...s,
			angle: ((s.angle || 0) + degrees) % 360
		}));
	}
	select(ids) {
		this.selected = ids;
		const s = this.selectedShapes[0];
		if (s) {
			this.color = s.c;
			this.opacity = s.opacity ?? 1;
			this.size = s.w || 2;
			this.fill = !!s.fill;
			this.head = s.head || "end";
			if (s.tool === "text") {
				this.label = s.text || "";
				this.font = s.font || 28;
			}
		}
	}
	duplicate() {
		if (!this.selected.length || this.data.draw.length + this.selectedShapes.length > 200) return;
		const draw = this.selectedShapes.map((s) => ({
			...shiftShape(s, .02, .02),
			id: uid()
		}));
		const pins = this.data.pins.filter((q) => this.selected.includes(q.id)).map((q) => ({
			...q,
			x: limit(q.x + .02),
			y: limit(q.y + .02),
			id: uid()
		}));
		if (pins.length + this.data.pins.length > 20) return;
		this.apply({
			draw: [...this.data.draw, ...draw],
			pins: [...this.data.pins, ...pins]
		});
		this.select([...draw, ...pins].map((m) => m.id));
	}
	distribute(axis) {
		const items = this.selectedShapes.map((s) => ({
			s,
			v: bounds(s.pts)[axis]
		})).sort((a, b) => a.v - b.v);
		if (items.length < 3) return;
		const space = (items.at(-1).v - items[0].v) / (items.length - 1);
		this.each((s) => {
			const i = items.findIndex((q) => q.s === s), d = items[0].v + i * space - items[i].v;
			return shiftShape(s, axis === "cx" ? d : 0, axis === "cy" ? d : 0);
		});
	}
	remove(ids = this.selected) {
		if (!ids.length) return;
		this.apply({
			draw: this.data.draw.filter((s) => !ids.includes(s.id)),
			pins: this.data.pins.filter((q) => !ids.includes(q.id))
		});
		this.selected = this.selected.filter((id) => !ids.includes(id));
	}
	nudge(dx, dy) {
		const from = this.data;
		this.translate(from, dx, dy);
		this.record(from);
	}
	translate(from, dx, dy) {
		this.data = {
			...this.data,
			draw: from.draw.map((s) => this.selected.includes(s.id) ? shiftShape(s, dx, dy) : s),
			pins: from.pins.map((q) => this.selected.includes(q.id) ? {
				...q,
				x: limit(q.x + dx),
				y: limit(q.y + dy)
			} : q)
		};
	}
	shape(tool, pts) {
		return {
			id: uid(),
			tool,
			pts,
			c: this.color,
			w: this.size,
			opacity: this.opacity,
			fill: this.fill,
			head: this.head,
			...this.styleOptions ? markStyle(tool, this.currentStyle) : {},
			...tool === "text" ? {
				font: this.font,
				text: this.label
			} : {},
			smooth: prefs.smooth
		};
	}
	add(s) {
		if (this.data.draw.length >= 200) {
			toast.error("Post these 200 marks before adding more.");
			return;
		}
		this.apply({ draw: [...this.data.draw, s] });
		this.rememberColour(s.c);
	}
	rememberColour(color) {
		if (prefs.recent[0] === color || COLORS.includes(color)) return;
		prefs.recent = [color, ...prefs.recent.filter((c) => c !== color)].slice(0, 6);
	}
	finishPolygon() {
		if (this.polygon.length >= 3) this.add(this.shape("polygon", this.polygon));
		this.polygon = [];
		this.preview = null;
	}
	erase(p, w, h, partial) {
		const id = findMark(p, this.data.draw, this.data.pins, w, h);
		if (partial) {
			const radius = this.brushEnabled ? this.trimDiameter / 2 : 14;
			const draw = this.data.draw.flatMap((s) => freehand(s) && hit(p, s, w, h, radius) ? trim(s, p, w, h, radius) : [s]);
			if (draw.length <= 200 && draw.some((s, i) => s !== this.data.draw[i]) || draw.length < this.data.draw.length) this.data = {
				...this.data,
				draw
			};
		} else if (id) this.data = {
			...this.data,
			draw: this.data.draw.filter((s) => s.id !== id),
			pins: this.data.pins.filter((q) => q.id !== id)
		};
	}
	startLabel(slot, base, action, e, w, h) {
		if (this.active || this.saving || this.inline || !base.id || base.tool !== "text" || !w || !h) return;
		const direct = this.tool === "text";
		this.choose("select");
		this.select([base.id]);
		this.active = true;
		this.labelDrag = {
			slot,
			id: e.pointerId,
			action,
			x: e.clientX,
			y: e.clientY,
			w,
			h,
			base,
			before: this.data,
			direct,
			moved: false
		};
	}
	adjustLabel(e, snap) {
		const d = this.labelDrag;
		if (!d || e.pointerId !== d.id) return;
		const dx = e.clientX - d.x, dy = e.clientY - d.y;
		if (!d.moved) {
			if (Math.hypot(dx, dy) < 3) return;
			d.moved = true;
		}
		const shape = snap ? snap.label(d.base, d.action, dx, dy, d.w, d.h, e) : transformLabel(d.base, d.action, dx, dy, d.w, d.h, e.shiftKey);
		this.data = shape === d.base ? d.before : {
			...d.before,
			draw: d.before.draw.map((s) => s.id === d.base.id ? shape : s)
		};
	}
	finishLabel(e, snap) {
		const d = this.labelDrag;
		if (!d || e.pointerId !== d.id) return;
		this.adjustLabel(e, snap);
		this.labelDrag = null;
		this.active = false;
		if (!d.moved && d.direct) {
			this.startText(d.slot, d.base.pts[0], d.w, d.h, d.base);
			return;
		}
		this.select([d.base.id]);
		this.record(d.before);
	}
	stepLabel(action, dx, dy, w, h) {
		const base = this.selectedShapes[0];
		if (this.active || this.saving || this.inline || !base || this.selected.length !== 1) return;
		const next = transformLabel(base, action, dx, dy, w, h);
		if (base === next) return;
		this.each(() => next);
		this.select([next.id]);
	}
	startText(slot, p, w, h, existing) {
		if (this.saving || this.inline || w <= 0 || h <= 0) return;
		if (!existing && this.data.draw.length >= 200) {
			toast.error("Post these 200 marks before adding more.");
			return;
		}
		this.cancel();
		this.writing = false;
		this.show = true;
		const value = existing?.text ?? (this.tool === "text" ? this.label : "");
		this.selected = [];
		this.tool = "text";
		this.label = "";
		const base = existing || this.shape("text", [p, p]);
		this.font = base.font || 28;
		this.color = base.c;
		this.opacity = base.opacity ?? 1;
		const anchor = base.pts[0];
		const shape = existing?.pts[1] ? existing : layoutLabel(base, anchor, value, w / h);
		this.inline = {
			slot,
			id: base.id,
			value,
			anchor,
			aspect: w / h,
			shape,
			before: this.data,
			existing: !!existing
		};
		if (value && !existing) this.typeText(value);
	}
	typeText(value) {
		const draft = this.inline;
		if (!draft) return;
		const shape = layoutLabel(draft.shape, draft.anchor, value, draft.aspect);
		this.inline = {
			...draft,
			value,
			shape
		};
		const draw = !value.trim() ? draft.before.draw : draft.existing ? draft.before.draw.map((s) => s.id === draft.id ? shape : s) : [...draft.before.draw, shape];
		this.change({ draw });
	}
	finishText(cancel = false) {
		const draft = this.inline;
		if (!draft) return;
		this.inline = null;
		const save = !cancel && !!draft.value.trim();
		if (save) {
			if (this.data !== draft.before) this.record(draft.before);
			this.rememberColour(draft.shape.c);
		} else this.data = draft.before;
		if (save || draft.existing) {
			this.tool = "select";
			this.select([draft.id]);
		} else {
			this.tool = "text";
			this.label = "";
		}
		this.flush();
	}
	selectMark(id, shift) {
		if (!id) this.select([]);
		else if (shift) this.select(this.selected.includes(id) ? this.selected.filter((key) => key !== id) : [...this.selected, id]);
		else if (!this.selected.includes(id)) this.select([id]);
	}
	startMove(slot, hit, w, h) {
		if (this.tool !== "select" || this.active || this.saving || this.inline || !this.show || !hit.mark || !this.selected.includes(hit.mark) || !(w > 0 && h > 0)) return;
		const drag = new SelectionDrag(this.data, this.selected, slot, hit.id, hit.x, hit.y, w, h);
		if (!drag.members.size) return;
		this.active = true;
		this.selectionDrag = drag;
		return drag;
	}
	moveSelection(e, snap, finish = false) {
		const drag = this.selectionDrag;
		if (!drag || e.pointerId !== drag.id) return;
		this.data = drag.at(e, snap);
		if (!finish) return;
		this.selectionDrag = null;
		this.active = false;
		this.record(drag.before);
		this.flush();
	}
	startSizing(slot, id, at, left) {
		if (!this.brushEnabled || this.active || this.sizing || this.saving) return;
		const initial = this.brushWidth;
		this.sizing = {
			slot,
			id,
			at,
			left,
			initial,
			value: initial
		};
	}
	adjustBrush(clientX, commit = false) {
		const drag = this.sizing;
		if (!drag) return;
		const value = adjustedWidth(this.tool, drag.initial, clientX - drag.left);
		if (!commit) {
			if (value !== drag.value) this.sizing = {
				...drag,
				value
			};
			return;
		}
		this.sizing = null;
		if (!this.brushEnabled) return;
		if (this.tool === "trim") this.trimDiameter = value;
		else this.size = value;
	}
	begin(p, w, h, pressure, straight = false) {
		const mode = this.tool;
		if (this.sizing || this.saving || mode === "select" || mode === "hand" || mode === "zoom") return;
		this.show = true;
		if (mode === "polygon") {
			if (this.polygon.length >= 3 && distance(p, this.polygon[0], w, h) < 12) this.finishPolygon();
			else if (this.polygon.length < 4e3) {
				this.polygon = [...this.polygon, p];
				this.preview = this.shape(mode, this.polygon);
			}
			return;
		}
		if (mode === "text") return;
		if (mode === "pin" && this.data.pins.length >= 20) {
			toast.error("A note can have up to 20 pins.");
			return;
		}
		this.step = {
			from: this.data,
			start: p,
			mode,
			selected: this.selected,
			straight: mode === "pen" && straight
		};
		this.active = true;
		if (mode === "eraser" || mode === "trim") this.erase(p, w, h, mode === "trim");
		else if (mode === "pin") {
			const id = uid();
			this.data = {
				...this.data,
				pins: [...this.data.pins, {
					id,
					x: p[0],
					y: p[1],
					note: ""
				}]
			};
			this.selected = [id];
		} else {
			const shape = this.shape(mode, [p, p]);
			if (mode === "pen" && pressure != null && prefs.pressure) shape.pressure = [pressure, pressure];
			this.step.shape = shape;
			this.preview = shape;
		}
	}
	move(p, w, h, shift, pressure, straight = false) {
		const g = this.step;
		if (!g) return;
		if (g.mode === "pin") this.data = {
			...this.data,
			pins: this.data.pins.map((q) => q.id === this.selected[0] ? {
				...q,
				x: p[0],
				y: p[1]
			} : q)
		};
		else if (g.mode === "eraser" || g.mode === "trim") this.erase(p, w, h, g.mode === "trim");
		else if (g.shape) {
			const s = g.shape;
			if (s.tool === "pen" && straight) g.straight = true;
			if (g.straight) {
				const end = shift ? constrain(g.start, p, w, h, true) : p;
				s.pts = [g.start, distance(g.start, end, w, h) < 1 ? g.start : end];
				if (s.pressure) s.pressure = [s.pressure[0], pressure || s.pressure.at(-1) || .5];
			} else if (freehand(s)) {
				if (distance(s.pts.at(-1), p, w, h) < 1) return;
				if (s.pts.length === 4e3) {
					s.pts = s.pts.filter((_, i) => i % 2 === 0);
					s.pressure = s.pressure?.filter((_, i) => i % 2 === 0);
				}
				s.pts.push(p);
				s.pressure?.push(pressure ?? .5);
			} else s.pts[1] = shift ? constrain(g.start, p, w, h, s.tool === "line" || s.tool === "arrow") : p;
			this.preview = { ...s };
		}
	}
	end() {
		if (!this.step) return;
		const { from, shape } = this.step;
		if (shape) {
			if (freehand(shape) || distance(shape.pts[0], shape.pts[1], 1e3, 1e3) > .05) this.add(shape);
		} else if (this.data !== from) this.record(from);
		this.step = void 0;
		this.active = false;
		this.preview = null;
		this.flush();
	}
	cancel() {
		if (this.selectionDrag) {
			this.data = this.selectionDrag.before;
			this.selectionDrag = null;
			this.active = false;
			return true;
		}
		if (this.labelDrag) {
			this.data = this.labelDrag.before;
			this.labelDrag = null;
			this.active = false;
			return true;
		}
		if (this.sizing) {
			this.sizing = null;
			return true;
		}
		if (this.step) {
			this.data = this.step.from;
			this.selected = this.step.selected;
			this.step = void 0;
			this.active = false;
			this.preview = null;
			return true;
		}
		if (this.polygon.length) {
			this.polygon = [];
			this.preview = null;
			return true;
		}
		return false;
	}
};
// src/lib/client/canvas-motion.js
/** @typedef {0 | 1} Slot */
/** @typedef {{x:number,y:number,scale:number}} Camera */
/** @typedef {Camera & {width:number,height:number,w:number,h:number,dpr:number,alignPixels?:boolean}} View */
/** @typedef {{clientX:number,clientY:number,timeStamp:number}} Sample */
/** @typedef {{x:number,y:number}} Vector */
/** @typedef {{kind:'zoom',slot:Slot,scale:number,dx:number,dy:number,direction:number,last:number,requested:number}
* |{kind:'flick',slot:Slot,x:Coast,y:Coast,scale:number,requested:number}} Motion */
/** @typedef {{from:number,to:number,ms:number}} Coast */
var clock = {
	now: () => performance.now(),
	frame: (fn) => requestAnimationFrame(fn),
	cancel: (id) => cancelAnimationFrame(id)
};
/** @param {Camera} view @param {number} scale @param {number} dx @param {number} dy */
function zoomAt(view, scale, dx, dy) {
	const delta = 1 / view.scale - 1 / scale;
	return {
		x: view.x + dx * delta,
		y: view.y + dy * delta,
		scale
	};
}
/** Track screen pixels per millisecond, never distance from the initial press.
* A pause or reversal at the end of a long drag must not launch the old motion. */
var FlickSamples = class {
	/** @type {Sample[]} */
	points = [];
	/** @param {Sample} sample */
	add({ clientX, clientY, timeStamp }) {
		if (!Number.isFinite(timeStamp + clientX + clientY)) return;
		const last = this.points.at(-1);
		if (last && timeStamp < last.timeStamp) return;
		if (last?.timeStamp === timeStamp) this.points.pop();
		this.points.push({
			clientX,
			clientY,
			timeStamp
		});
		while (this.points.length > 96 || timeStamp - this.points[0].timeStamp > 76) this.points.shift();
	}
	/** @param {Sample} release */
	velocity(release) {
		const last = this.points.at(-1);
		if (!last || !Number.isFinite(release.clientX + release.clientY + release.timeStamp) || release.timeStamp < last.timeStamp || release.timeStamp - last.timeStamp > 52) return;
		this.add(release);
		const points = this.points;
		let end = points.length - 1;
		while (end && points[end - 1].clientX === release.clientX && points[end - 1].clientY === release.clientY) end--;
		const pause = release.timeStamp - points[end].timeStamp;
		const dx = release.clientX - points[0].clientX, dy = release.clientY - points[0].clientY;
		if (!end || pause >= 48 || points[end].timeStamp - points[0].timeStamp < 6 || Math.hypot(dx, dy) < 6) return;
		let vx = 0, vy = 0, total = 0;
		for (let i = 1; i <= end; i++) {
			const a = points[i - 1], b = points[i];
			const age = points[end].timeStamp - b.timeStamp, ms = b.timeStamp - a.timeStamp;
			const weight = Math.exp(-age / 24) * (1 - Math.exp(-ms / 24));
			vx += weight * (b.clientX - a.clientX) / ms;
			vy += weight * (b.clientY - a.clientY) / ms;
			total += weight;
			const rx = release.clientX - a.clientX, ry = release.clientY - a.clientY;
			if (age < 18 && Math.hypot(rx, ry) >= 2 && rx * dx + ry * dy < 0) return;
		}
		const speed = Math.hypot(vx, vy) / total;
		const damped = Math.min(2.4, speed) * Math.min(1, (48 - pause) / 36);
		if (damped < .28 || !Number.isFinite(damped)) return;
		const factor = damped / (speed * total);
		return {
			x: vx * factor,
			y: vy * factor
		};
	}
};
/** @param {number} from @param {number} limit @param {number} speed @param {number} ms
* @param {number} pixelScale @param {number} centre */
function coast(from, limit, speed, ms, pixelScale, centre) {
	let to = Math.max(0, Math.min(limit, from + speed * ms / 3));
	if (pixelScale && to > 0 && to < limit && Math.abs(to - from) * pixelScale >= 2) {
		const aligned = (centre - Math.round(centre - to * pixelScale)) / pixelScale;
		to = Math.max(0, Math.min(limit, aligned));
	}
	return {
		from,
		to,
		ms: speed ? 3 * (to - from) / speed : 0
	};
}
/** @param {Coast} axis @param {number} elapsed */
function atTime({ from, to, ms }, elapsed) {
	return elapsed >= ms ? to : to + (from - to) * (1 - elapsed / ms) ** 3;
}
/** One camera animation per workspace. Input always takes priority over momentum. */
var CanvasMotion = class {
	/** @type {Motion | undefined} */
	motion;
	/** @type {number | undefined} */
	frame;
	/** @param {(slot:Slot)=>View} read @param {(slot:Slot,camera:Camera)=>void} apply
	* @param {(kind:Motion['kind'])=>boolean} enabled @param {(active:boolean)=>void} active
	* @param {typeof clock} [timing] @param {()=>number} [glide] */
	constructor(read, apply, enabled, active, timing = clock, glide = () => 100) {
		this.glide = glide;
		this.read = read;
		this.apply = apply;
		this.enabled = enabled;
		this.active = active;
		this.timing = timing;
	}
	/** @param {Slot} [slot] */
	stop(slot) {
		if (!this.motion || slot != null && this.motion.slot !== slot) return;
		if (this.frame != null) this.timing.cancel(this.frame);
		this.frame = this.motion = void 0;
		this.active(false);
	}
	schedule() {
		if (this.frame == null) this.frame = this.timing.frame(this.tick);
	}
	/** @param {Slot} slot @param {number} factor @param {[number,number]} [at] */
	zoom(slot, factor, at) {
		if (!Number.isFinite(factor) || factor <= 0 || factor === 1) return;
		const view = this.read(slot);
		const direction = Math.sign(factor - 1);
		const old = this.motion;
		const previous = old?.kind === "zoom" && old.slot === slot && old.direction === direction ? old : null;
		const min = Math.min(view.width / view.w, view.height / view.h) * .5;
		const scale = Math.min(16 / view.dpr, Math.max(min, (previous?.scale ?? view.scale) * factor));
		const dx = at ? at[0] - view.width / 2 : 0, dy = at ? at[1] - view.height / 2 : 0;
		if (!this.enabled("zoom") || scale === view.scale) {
			this.stop();
			this.apply(slot, zoomAt(view, scale, dx, dy));
			return;
		}
		const now = this.timing.now();
		this.motion = {
			kind: "zoom",
			slot,
			scale,
			dx,
			dy,
			direction,
			requested: now,
			last: previous?.last ?? now
		};
		this.active(true);
		this.schedule();
	}
	/** @param {Slot} slot @param {Vector} velocity */
	flick(slot, velocity) {
		if (!this.enabled("flick")) return;
		this.stop();
		const { x, y, w, h, scale, width, height, dpr, alignPixels } = this.read(slot);
		const speed = Math.hypot(velocity.x, velocity.y);
		if (!speed || !Number.isFinite(speed)) return;
		const glide = Math.max(60, Math.min(140, this.glide() || 100));
		const duration = (360 + Math.min(2.4, speed) * 160) * glide / 100;
		const pixelScale = alignPixels ? scale * dpr : 0;
		const horizontal = coast(x, w, -velocity.x / scale, duration, pixelScale, width * dpr / 2);
		const vertical = coast(y, h, -velocity.y / scale, duration, pixelScale, height * dpr / 2);
		if (!horizontal.ms && !vertical.ms) return;
		this.motion = {
			kind: "flick",
			slot,
			x: horizontal,
			y: vertical,
			scale,
			requested: this.timing.now()
		};
		this.active(true);
		this.schedule();
	}
	/** @param {number} now */
	tick = (now) => {
		this.frame = void 0;
		const m = this.motion;
		if (!m) return;
		if (!this.enabled(m.kind)) return this.stop();
		const elapsed = Math.max(0, now - m.requested);
		if (m.kind === "zoom") {
			const view = this.read(m.slot);
			const dt = Math.max(0, now - m.last);
			m.last = Math.max(m.last, now);
			const remaining = Math.log(m.scale / view.scale);
			const done = elapsed >= 170 || Math.abs(remaining) < 15e-5;
			const scale = done ? m.scale : view.scale * Math.exp(remaining * (1 - Math.exp(-dt / 32)));
			this.apply(m.slot, zoomAt(view, scale, m.dx, m.dy));
			if (done) return this.stop();
		} else {
			this.apply(m.slot, {
				x: atTime(m.x, elapsed),
				y: atTime(m.y, elapsed),
				scale: m.scale
			});
			if (elapsed >= Math.max(m.x.ms, m.y.ms)) return this.stop();
		}
		this.schedule();
	};
};
// src/lib/client/navigation.js
/** @typedef {0 | 1} Slot */
/** @typedef {{x: number, y: number, scale: number}} Camera */
/** @typedef {{slot:Slot,id:number,mask:number,left:number,top:number,camera:Camera,
* samples?:FlickSamples,frame?:number,pending?:Camera}} Drag */
/** @typedef {{slot: Slot, icon: 'hand' | 'zoom-in' | 'zoom-out'}} NavigationCue */
/** @param {Drag} drag @param {PointerEvent} event */
function dragCamera(drag, event) {
	const { x, y, scale } = drag.camera;
	return {
		x: x - (event.clientX - drag.left) / scale,
		y: y - (event.clientY - drag.top) / scale,
		scale
	};
}
/** @param {string} tool @param {NavigationCue['icon'] | null} cue */
function canvasCursor(tool, cue) {
	if (cue) return cue === "hand" ? "grabbing" : cue;
	if (tool === "hand") return "grab";
	if (tool === "zoom") return "zoom-in";
	if (tool === "text") return "text";
	return tool === "select" ? "default" : "crosshair";
}
/** Temporary navigation belongs to the view, independently of the chosen drawing tool. */
var CanvasNavigation = class {
	/** @type {Drag | undefined} */
	drag;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	timer;
	/** @type {Slot | undefined} */
	zoomSlot;
	/** @param {(cue: NavigationCue | null) => void} show @param {import('./canvas-motion.js').CanvasMotion} [motion] */
	constructor(show, motion) {
		this.show = show;
		this.motion = motion;
	}
	/** @param {Slot} slot @param {PointerEvent} event @param {Camera} camera */
	start(slot, event, camera) {
		this.clear();
		const samples = event.button === 1 && this.motion?.enabled("flick") ? new FlickSamples() : void 0;
		samples?.add(event);
		this.drag = {
			samples,
			slot,
			id: event.pointerId,
			mask: event.button === 1 ? 4 : 1,
			left: event.clientX,
			top: event.clientY,
			camera
		};
		this.show({
			slot,
			icon: "hand"
		});
	}
	/** Screen deltas are independent of panel offsets and media scale changes.
	* @param {Slot} slot @param {PointerEvent} event
	*/
	move(slot, event) {
		const drag = this.drag;
		if (!drag || drag.slot !== slot || drag.id !== event.pointerId) return;
		if (!(event.buttons & drag.mask)) {
			this.clear();
			return;
		}
		const motion = this.motion;
		const camera = dragCamera(drag, event);
		if (!drag.samples || !motion) return camera;
		for (const sample of event.getCoalescedEvents?.() ?? []) drag.samples.add(sample);
		drag.samples.add(event);
		drag.pending = camera;
		if (drag.frame == null) drag.frame = motion.timing.frame(() => {
			drag.frame = void 0;
			if (this.drag === drag && drag.pending) motion.apply(slot, drag.pending);
			drag.pending = void 0;
		});
	}
	/** Only an actual middle-button release can start a glide.
	* @param {Slot} slot @param {number} pointerId @param {PointerEvent} [event] */
	end(slot, pointerId, event) {
		const drag = this.drag;
		if (drag?.slot !== slot || drag.id !== pointerId) return false;
		const release = event?.button === 1 && !event.buttons && event.type === "pointerup";
		if (release && drag.samples && (drag.samples.points.length > 1 || drag.pending || event.clientX !== drag.left || event.clientY !== drag.top)) this.motion?.apply(slot, dragCamera(drag, event));
		const velocity = release ? drag.samples?.velocity(event) : void 0;
		this.clear();
		if (velocity) this.motion?.flick(slot, velocity);
		return true;
	}
	/** @param {Slot} slot @param {number} factor */
	zoom(slot, factor) {
		if (this.drag || factor === 1) return;
		clearTimeout(this.timer);
		this.zoomSlot = slot;
		this.show({
			slot,
			icon: factor > 1 ? "zoom-in" : "zoom-out"
		});
		this.timer = setTimeout(() => this.hideZoom(slot), 180);
	}
	/** Hiding the indicator must not truncate the last wheel step. @param {Slot} slot */
	hideZoom(slot) {
		if (this.zoomSlot !== slot) return;
		clearTimeout(this.timer);
		this.timer = this.zoomSlot = void 0;
		this.show(null);
	}
	/** @param {Slot} [slot] */
	clear(slot) {
		this.motion?.stop(slot);
		if (slot != null && this.drag?.slot !== slot && this.zoomSlot !== slot) return;
		if (this.drag?.frame != null) this.motion?.timing.cancel(this.drag.frame);
		clearTimeout(this.timer);
		this.timer = void 0;
		this.zoomSlot = void 0;
		this.drag = void 0;
		this.show(null);
	}
};
// src/lib/client/frame-probe.svelte.ts
function position(e, view) {
	const box = e.currentTarget.getBoundingClientRect();
	return toSource([e.clientX - box.left, e.clientY - box.top], view);
}
/** A temporary inspection of a single frame. The result stays in source
* coordinates as the camera moves and never enters the editable mark list. */
var FrameProbe = class {
	armed = false;
	reading = null;
	get dragging() {
		return this.reading?.pointer != null;
	}
	get active() {
		return this.armed || !!this.reading;
	}
	clear() {
		this.armed = false;
		this.reading = null;
	}
	arm() {
		this.armed = !this.armed;
		this.reading = null;
	}
	start(slot, e, view) {
		const start = position(e, view);
		if (start[0] < 0 || start[1] < 0 || start[0] >= view.w || start[1] >= view.h) return;
		e.preventDefault();
		e.currentTarget.setPointerCapture(e.pointerId);
		this.armed = false;
		this.reading = {
			slot,
			start,
			end: start,
			ruler: false,
			pointer: e.pointerId
		};
	}
	update(slot, e, view, ready = true) {
		const p = this.reading;
		if (!p || p.slot !== slot || p.pointer !== e.pointerId) return false;
		const up = e.type === "pointerup";
		if (up ? e.button !== 0 || e.buttons : e.type !== "pointermove" || e.buttons !== 1) {
			this.clear();
			return true;
		}
		const [x, y] = position(e, view);
		const end = [Math.max(0, Math.min(view.w, x)), Math.max(0, Math.min(view.h, y))];
		const ruler = p.ruler || Math.hypot(end[0] - p.start[0], end[1] - p.start[1]) * view.scale >= 4;
		const color = up && !ruler && ready ? sampleColor(e.currentTarget, e.clientX, e.clientY) : void 0;
		this.reading = {
			...p,
			pointer: up ? null : p.pointer,
			end,
			ruler,
			color
		};
		return true;
	}
};
// src/lib/client/custom-guides.svelte.ts
function guidePosition(scale, fraction) {
	return scale.origin + scale.length * fraction;
}
function guideFraction(scale, at, units, snap = false) {
	if (!scale.span || at < scale.from || at > scale.to || !(scale.length > 0) || !Number.isFinite(at)) return null;
	const fraction = (at - scale.origin) / scale.length;
	if (snap) {
		const rounded = Math.round(fraction * 20) / 20;
		const position = guidePosition(scale, rounded);
		if (position >= scale.from && position <= scale.to) return rounded;
	}
	const steps = units === "px" ? scale.pixels : 1e3;
	const first = Math.ceil((scale.from - scale.origin) * steps / scale.length);
	const last = Math.floor((scale.to - scale.origin) * steps / scale.length);
	if (first > last) return fraction;
	return Math.max(first, Math.min(last, Math.round(fraction * steps))) / steps;
}
function guideLabel(value, pixels, units) {
	return units === "px" ? Math.round(value * pixels) + " px" : Math.round(value * 1e3) / 10 + "%";
}
var CustomGuides = class {
	lines = [];
	draft = null;
	key = "";
	nextId = 1;
	load(library, project, asset) {
		this.key = "rr:guides:" + JSON.stringify([
			library,
			project,
			asset
		]);
		this.lines = [];
		this.draft = null;
		try {
			const saved = JSON.parse(localStorage.getItem(this.key) || "[]");
			if (!Array.isArray(saved)) return;
			this.lines = saved.filter((item) => item && (item.axis === "x" || item.axis === "y") && Number.isFinite(item.fraction) && item.fraction >= 0 && item.fraction <= 1).map(({ axis, fraction }) => ({
				id: this.nextId++,
				axis,
				fraction
			}));
		} catch {}
	}
	get visible() {
		const preview = this.draft;
		if (!preview) return this.lines;
		if (preview.fraction < 0) return this.lines.filter((line) => line.id !== preview.id);
		if (this.lines.some((line) => line.id === preview.id)) return this.lines.map((line) => line.id === preview.id ? preview : line);
		return [...this.lines, preview];
	}
	begin(axis, existing) {
		this.draft = existing ?? {
			id: this.nextId++,
			axis,
			fraction: -1
		};
	}
	move(value) {
		if (!this.draft || value != null && (!Number.isFinite(value) || value < 0 || value > 1)) return;
		if (this.draft.fraction !== (value ?? -1)) this.draft = {
			...this.draft,
			fraction: value ?? -1
		};
	}
	commit() {
		const item = this.draft;
		const next = this.visible;
		this.draft = null;
		if (!item) return;
		const same = this.lines.find((line) => line.axis === item.axis && line.fraction === item.fraction);
		if (same) {
			if (item.id !== same.id) this.remove(item.id);
			return same.id;
		}
		this.save(next);
		return item.fraction < 0 ? void 0 : item.id;
	}
	remove(id) {
		this.save(this.lines.filter((line) => line.id !== id));
	}
	clear() {
		this.draft = null;
		this.save([]);
	}
	save(lines) {
		this.lines = lines;
		if (!this.key) return;
		try {
			if (lines.length) localStorage.setItem(this.key, JSON.stringify(lines.map(({ axis, fraction }) => ({
				axis,
				fraction
			}))));
			else localStorage.removeItem(this.key);
		} catch {}
	}
};
// src/lib/client/smart-snap.svelte.ts
var SmartSnap = class {
	scales;
	targets = {
		x: [],
		y: []
	};
	radius;
	x = null;
	y = null;
	angle = null;
	constructor(view, options) {
		this.radius = options.touch ? 9 : 5;
		const x = guideAxis(view, "x"), y = guideAxis(view, "y");
		this.scales = {
			x,
			y
		};
		if (!x.span || !y.span) return;
		const { grid, margins, settings, guides, guide, marks, omit } = options;
		const add = (axis, at, kind) => {
			const s = this.scales[axis], pixel = s.origin + at * s.length;
			if (at >= 0 && at <= 1 && pixel >= s.from - 1e-6 && pixel <= s.to + 1e-6) this.targets[axis].push({
				at,
				kind
			});
		};
		for (const line of guides) if (line.id !== guide?.id) add(line.axis, line.fraction, "guide");
		const geometry = guideGeometry(view, grid, margins, settings);
		for (const axis of ["x", "y"]) {
			const s = this.scales[axis], size = axis === "x" ? "w" : "h";
			const fraction = (n) => (n - s.origin) / s.length;
			add(axis, .5, "centre");
			add(axis, 0, "edge");
			add(axis, 1, "edge");
			if (geometry.cropPath) {
				add(axis, fraction(geometry.box[axis]), "crop");
				add(axis, fraction(geometry.box[axis] + geometry.box[size]), "crop");
			}
			for (const box of geometry.safe) {
				add(axis, fraction(box[axis]), "safe");
				add(axis, fraction(box[axis] + box[size]), "safe");
			}
			for (const p of geometry.positions) add(axis, fraction(geometry.box[axis] + geometry.box[size] * p), "grid");
			if (guide?.axis === axis) {
				const parallel = this.targets[axis].filter((t) => t.kind === "guide").sort((a, b) => a.at - b.at);
				for (const [i, line] of parallel.entries()) {
					add(axis, 1 - line.at, "mirror");
					if (i) add(axis, (parallel[i - 1].at + line.at) / 2, "midpoint");
				}
			}
		}
		if (geometry.cutout != null) add("x", (geometry.cutout - x.origin) / x.length, "safe");
		const inView = (a, b) => a * x.length + x.origin >= x.from && a * x.length + x.origin <= x.to && b * y.length + y.origin >= y.from && b * y.length + y.origin <= y.to;
		const excluded = (item) => omit && ("has" in omit ? omit.has(item) : omit === item);
		for (const p of marks?.pins ?? []) {
			if (excluded(p)) continue;
			if (inView(p.x, p.y)) {
				add("x", p.x, "mark");
				add("y", p.y, "mark");
			}
		}
		for (const shape of marks?.shapes ?? []) {
			if (excluded(shape) || !shape.pts.length || shape.opacity === 0) continue;
			const box = bounds(boxOf(shape, x.length, y.length));
			if (box.right * x.length + x.origin < x.from || box.left * x.length + x.origin > x.to || box.bottom * y.length + y.origin < y.from || box.top * y.length + y.origin > y.to) continue;
			for (const p of [
				box.left,
				box.cx,
				box.right
			]) add("x", p, "mark");
			for (const p of [
				box.top,
				box.cy,
				box.bottom
			]) add("y", p, "mark");
		}
		for (const axis of ["x", "y"]) {
			const sorted = this.targets[axis].sort((a, b) => a.at - b.at);
			this.targets[axis] = sorted.filter((t, i) => !i || t.at !== sorted[i - 1].at);
		}
	}
	clear() {
		this.x = this.y = null;
		this.angle = null;
	}
	align(axis, anchors) {
		const targets = this.targets[axis], length = this.scales[axis].length;
		const previous = this[axis];
		if (previous && Math.abs(previous.at - anchors[previous.anchor]) * length <= this.radius + 3) return previous.at - anchors[previous.anchor];
		let best = null, distance = this.radius;
		for (const [index, value] of anchors.entries()) {
			let low = 0, high = targets.length;
			while (low < high) {
				const mid = low + high >>> 1;
				if (targets[mid].at < value) low = mid + 1;
				else high = mid;
			}
			for (let i = low - 1; i <= low; i++) {
				const t = targets[i];
				if (!t) continue;
				const delta = Math.abs(t.at - value) * length;
				if (delta <= distance && (!best || delta < distance)) {
					distance = delta;
					best = {
						...t,
						anchor: index
					};
				}
			}
		}
		this[axis] = best;
		return best ? best.at - anchors[best.anchor] : 0;
	}
	point(p, bypass = false) {
		if (bypass) {
			this.clear();
			return p;
		}
		this.align("x", [p[0]]);
		this.align("y", [p[1]]);
		return [this.x?.at ?? p[0], this.y?.at ?? p[1]];
	}
	label(base, action, dx, dy, w, h, e) {
		const ordinary = transformLabel(base, action, dx, dy, w, h, e.shiftKey);
		if (e.altKey || action === "size") {
			this.clear();
			return ordinary;
		}
		if (action === "turn") {
			if (e.shiftKey) {
				this.angle = null;
				return ordinary;
			}
			const raw = (base.angle ?? 0) + dx;
			const nearest = Math.round(raw / 45) * 45;
			this.angle = Math.abs(raw - nearest) <= (this.angle === nearest ? 6 : 3) ? nearest : null;
			return this.angle == null ? ordinary : transformLabel(base, action, this.angle - (base.angle ?? 0), dy, w, h);
		}
		const b = bounds(boxOf(ordinary, w, h));
		const moveX = this.align("x", [
			b.cx,
			b.left,
			b.right
		]);
		const moveY = this.align("y", [
			b.cy,
			b.top,
			b.bottom
		]);
		if (!moveX && !moveY) return ordinary;
		const moved = transformLabel(ordinary, "move", moveX * w, moveY * h, w, h);
		const actual = bounds(moved.pts);
		if (Math.abs(actual.cx - b.cx - moveX) > 1e-7) this.x = null;
		if (Math.abs(actual.cy - b.cy - moveY) > 1e-7) this.y = null;
		return moved;
	}
};
// src/lib/client/playback.svelte.ts
var Track = class {
	el;
	duration = 0;
	peaks;
	peakError = "";
	error = "";
	waiting = false;
	buffered = [];
	captions;
	captionName = "";
	showCaptions = false;
	readBuffer() {
		const times = this.el?.buffered;
		if (!times) return;
		this.buffered = Array.from({ length: times.length }, (_, i) => [times.start(i), times.end(i)]);
	}
	async loadCaptions(file) {
		if (file.size > 5e6) {
			toast.error("Choose a caption file under 5 MB.");
			return;
		}
		const type = file.name.split(".").at(-1)?.toLowerCase();
		if (type !== "vtt" && type !== "srt") {
			toast.error("Choose a WebVTT or SRT file.");
			return;
		}
		try {
			const { parseText } = await import("./server4.js");
			const track = await parseText(await file.text(), { type });
			if (!track.cues.length) throw Error("No cues");
			this.captions = track;
			this.showCaptions = true;
			this.captionName = file.name;
		} catch {
			toast.error("No readable captions in this file.");
		}
	}
	channel = "mix";
	audio;
	source;
	splitter;
	merger;
	setChannel(value) {
		if (!this.el) return;
		try {
			if (!this.audio) {
				this.audio = new AudioContext();
				this.source = this.audio.createMediaElementSource(this.el);
				this.splitter = this.audio.createChannelSplitter(2);
				this.merger = this.audio.createChannelMerger(2);
			}
			this.audio.resume();
			this.source.disconnect();
			this.splitter.disconnect();
			this.merger.disconnect();
			if (value === "mix") this.source.connect(this.audio.destination);
			else {
				this.source.connect(this.splitter);
				const i = value === "left" ? 0 : 1;
				this.splitter.connect(this.merger, i, 0);
				this.splitter.connect(this.merger, i, 1);
				this.merger.connect(this.audio.destination);
			}
			this.channel = value;
		} catch {
			toast.error("This browser does not support channel isolation.");
		}
	}
	unload() {
		if (this.el) {
			this.el.pause();
			this.el.removeAttribute("src");
			this.el.load();
			this.el = void 0;
		}
		this.audio?.close();
		this.audio = void 0;
		this.channel = "mix";
		this.waiting = false;
		this.buffered = [];
	}
};
/** The clock uses A's coordinates for a cut map. With no map it covers both durations. */
var Playback = class {
	tracks = [new Track(), new Track()];
	versions;
	map;
	aligned = false;
	offset = 0;
	clock = 0;
	sound = 0;
	playing = false;
	loop = false;
	start = null;
	end = null;
	zoom = 1;
	origin = 0;
	dragging = false;
	rangeMode = false;
	#max = derived(() => Math.max(.01, this.tracks[0].duration, this.aligned ? 0 : this.tracks[1].duration - this.offset));
	get max() {
		return this.#max();
	}
	set max($$value) {
		return this.#max($$value);
	}
	#span = derived(() => this.max / this.zoom);
	get span() {
		return this.#span();
	}
	set span($$value) {
		return this.#span($$value);
	}
	#valid = derived(() => this.start != null && this.end != null && this.end > this.start);
	get valid() {
		return this.#valid();
	}
	set valid($$value) {
		return this.#valid($$value);
	}
	raf = 0;
	seekRaf = 0;
	markedAt = 0;
	reversed = false;
	resumeDirection = 0;
	lastMaster = 0;
	constructor(versions, a, b) {
		this.versions = [a, b];
		this.tracks[0].duration = a.dur || 0;
		if (b) {
			this.tracks[1].duration = b.dur || 0;
			this.sound = 1;
			this.map = cutMap(versions, Math.min(a.n, b.n), Math.max(a.n, b.n));
			this.aligned = !!this.map;
		} else this.map = null;
	}
	at(which, time = this.clock) {
		if (which === 0) return time;
		if (!this.aligned) return time + this.offset;
		return alignedTime(this.map, time, this.versions[0].n > this.versions[1].n);
	}
	onClock(which, time) {
		if (which === 0) return time;
		if (!this.aligned) return time - this.offset;
		return alignedTime(this.map, time, this.versions[0].n < this.versions[1].n);
	}
	gap(which, at = this.at(which)) {
		if (at == null) return "Removed in this cut";
		if (at < -1e-4) return "Not started";
		if (at > this.tracks[which].duration + 1e-4) return "End of this version";
		return "";
	}
	setAlignment(enabled, offset = 0) {
		this.pause();
		this.aligned = enabled && !!this.map;
		this.offset = this.aligned ? 0 : offset;
		this.clearRange();
		this.seek(this.clock);
		this.setZoom(this.zoom);
	}
	setZoom(factor, center = this.clock) {
		this.zoom = within(factor, 1, Math.max(1, Math.min(4096, this.max / .2)));
		this.origin = within(center - this.span / 2, 0, this.max - this.span);
	}
	clearRange() {
		this.start = null;
		this.end = null;
		this.loop = false;
	}
	range(from, to) {
		this.start = within(Math.min(from, to), 0, this.max);
		this.end = within(Math.max(from, to), 0, this.max);
	}
	mark(which) {
		if (which === "start") this.range(this.clock, this.end != null && this.end > this.clock ? this.end : this.max);
		else this.range(this.start != null && this.start < this.clock ? this.start : 0, this.clock);
	}
	mix() {
		for (const i of [0, 1]) {
			const el = this.tracks[i].el;
			if (!el) continue;
			el.volume = within(prefs.volume / 100, 0, 1);
			el.playbackRate = within(prefs.rate, .25, 4);
			el.muted = prefs.muted || this.sound !== i || this.reversed;
		}
	}
	master() {
		if (!this.versions[1]) return 0;
		const first = this.tracks[0];
		return first.el && !first.el.ended && !first.error && !this.gap(0) && this.clock < first.duration ? 0 : 1;
	}
	readTime(i) {
		const { el, error } = this.tracks[i];
		if (this.seekRaf || !el?.readyState || el.seeking || error || this.gap(i)) return null;
		return this.onClock(i, el.currentTime);
	}
	sync(force = false, only) {
		for (const i of [0, 1]) {
			if (only != null && i !== only) continue;
			const track = this.tracks[i], el = track.el;
			if (!el || !el.readyState) continue;
			const t = this.at(i);
			if (t == null || this.gap(i, t) || this.playing && t >= track.duration) {
				if (!el.paused) el.pause();
				continue;
			}
			const error = t - el.currentTime;
			if (force || !el.seeking && Math.abs(error) > .08) {
				if (Math.abs(error) > 1e-4) el.currentTime = t;
			}
			if (this.playing && !this.reversed && el.paused && !track.error) el.play().catch((e) => {
				if (this.playing && e.name !== "AbortError") {
					this.pause();
					toast.error("Playback failed. Check the source file and browser codec support.");
				}
			});
		}
	}
	/** Wait for the replacement track's metadata before seeking and resuming.
	* A second quick switch while loading inherits the original play intent. */
	continueFrom(previous) {
		this.clock = within(previous.clock, 0, this.max);
		this.resumeDirection = previous.playing ? previous.reversed ? -1 : 1 : previous.resumeDirection;
		if (previous.valid) this.range(previous.start, previous.end);
		this.loop = previous.loop && (!previous.valid || this.valid);
		this.rangeMode = previous.rangeMode;
		this.setZoom(previous.zoom);
	}
	loaded(i) {
		const t = this.tracks[i], d = t.el?.duration;
		if (d && Number.isFinite(d)) t.duration = d;
		t.waiting = false;
		t.error = "";
		const direction = this.resumeDirection;
		this.resumeDirection = 0;
		this.clock = within(this.clock, 0, this.max);
		this.sync(true, i);
		if (direction && (direction < 0 ? this.clock > 0 : this.clock < this.max - .001)) {
			this.play(direction < 0);
			return;
		}
		this.mix();
	}
	follow() {
		if (this.clock < this.origin || this.clock > this.origin + this.span) this.origin = within(this.clock - this.span * .12, 0, this.max - this.span);
	}
	seek(time, lazy = false) {
		this.clock = within(time, 0, this.max);
		this.follow();
		if (lazy) {
			if (!this.seekRaf) this.seekRaf = requestAnimationFrame(() => {
				this.seekRaf = 0;
				this.sync(true);
			});
		} else {
			cancelAnimationFrame(this.seekRaf);
			this.seekRaf = 0;
			this.sync(true);
		}
	}
	step(count, fps) {
		this.pause();
		this.seek((Math.round(this.clock * fps) + count) / fps);
	}
	update = (now) => {
		if (!this.playing) return;
		const elapsed = Math.max(0, (now - this.markedAt) / 1e3);
		this.markedAt = now;
		let next = this.clock;
		const master = this.master();
		const el = this.tracks[master].el;
		if (this.reversed) next -= elapsed * prefs.rate;
		else if (el?.ended && !this.versions[1]) next = this.max;
		else if (el && !el.ended && !this.gap(master) && !this.tracks[master].error) {
			if (this.lastMaster === master) next = this.readTime(master) ?? this.clock;
		} else next += elapsed * prefs.rate;
		this.lastMaster = master;
		const min = this.loop && this.valid ? this.start : 0, max = this.loop && this.valid ? this.end : this.max;
		if (!this.reversed && next >= max || this.reversed && next <= min) {
			if (this.loop) this.seek(this.reversed ? max : min);
			else {
				const boundary = this.reversed ? min : max;
				this.pause();
				this.seek(boundary);
				return;
			}
		} else {
			this.clock = within(next, 0, this.max);
			this.sync(this.reversed);
			this.follow();
		}
		this.raf = requestAnimationFrame(this.update);
	};
	play(reverse = false) {
		this.resumeDirection = 0;
		if (this.playing && this.reversed === reverse) return;
		if (this.playing) this.pause();
		if (!this.tracks.some((t) => t.el && !t.error)) {
			toast.error("Waiting for a playable source.");
			return;
		}
		const min = this.loop && this.valid ? this.start : 0, max = this.loop && this.valid ? this.end : this.max;
		if (!reverse && (this.clock < min || this.clock >= max - .001)) this.seek(min);
		if (reverse && (this.clock <= min || this.clock > max)) this.seek(max);
		this.reversed = reverse;
		this.markedAt = performance.now();
		this.lastMaster = this.master();
		this.playing = true;
		this.mix();
		this.sync();
		this.raf = requestAnimationFrame(this.update);
	}
	pause() {
		this.resumeDirection = 0;
		if (!this.playing) return;
		cancelAnimationFrame(this.raf);
		for (const t of this.tracks) t.el?.pause();
		const time = this.reversed ? null : this.readTime(this.lastMaster);
		if (time != null) {
			this.clock = within(time, 0, this.max);
			this.follow();
		}
		this.playing = false;
		this.reversed = false;
		this.mix();
		if (time != null && this.versions[1]) this.sync(true, this.lastMaster === 0 ? 1 : 0);
	}
	toggle() {
		if (this.playing) this.pause();
		else this.play();
	}
	dispose() {
		this.resumeDirection = 0;
		cancelAnimationFrame(this.seekRaf);
		cancelAnimationFrame(this.raf);
		this.playing = false;
		for (const track of this.tracks) track.unload();
	}
};
// src/lib/client/review.svelte.ts
var shortcuts = {
	v: "select",
	h: "hand",
	z: "zoom",
	p: "pin",
	t: "text",
	b: "pen",
	u: "highlight",
	a: "arrow",
	n: "line",
	r: "rect",
	o: "ellipse",
	g: "polygon",
	e: "eraser",
	x: "trim"
};
var toolNames = {
	select: "Select",
	hand: "Hand",
	zoom: "Zoom",
	pin: "Pin",
	text: "Text",
	pen: "Pen",
	highlight: "Highlighter",
	arrow: "Arrow",
	line: "Line",
	rect: "Rectangle",
	ellipse: "Ellipse",
	polygon: "Polygon",
	eraser: "Eraser",
	trim: "Stroke eraser"
};
var shortcut = (mode) => Object.keys(shortcuts).find((k) => shortcuts[k] === mode)?.toUpperCase();
var Review = class {
	project = null;
	aid;
	owner;
	pid;
	path;
	query;
	numbers = [0];
	previousVersion;
	comparing = false;
	#asset = derived(() => this.project.assets.find((a) => a.id === this.aid));
	get asset() {
		return this.#asset();
	}
	set asset($$value) {
		return this.#asset($$value);
	}
	#alternate = derived(() => this.comparing ? void 0 : alternateVersion(this.asset?.versions ?? [], this.numbers[0], this.previousVersion));
	get alternate() {
		return this.#alternate();
	}
	set alternate($$value) {
		return this.#alternate($$value);
	}
	#left = derived(() => this.asset?.versions.find((v) => v.n === this.numbers[0]));
	get left() {
		return this.#left();
	}
	set left($$value) {
		return this.#left($$value);
	}
	#right = derived(() => this.asset?.versions.find((v) => v.n === this.numbers[1]));
	get right() {
		return this.#right();
	}
	set right($$value) {
		return this.#right($$value);
	}
	#availableReferences = derived(() => referenceOptions(this.project.assets, this.aid));
	get availableReferences() {
		return this.#availableReferences();
	}
	set availableReferences($$value) {
		return this.#availableReferences($$value);
	}
	#attachedReferences = derived(() => {
		const entries = this.asset?.references;
		return entries?.length ? attachmentRows(this.project.assets, entries, this.availableReferences) : [];
	});
	get attachedReferences() {
		return this.#attachedReferences();
	}
	set attachedReferences($$value) {
		return this.#attachedReferences($$value);
	}
	pendingReference;
	missingAttachment = false;
	awaitingSource;
	localReferences = [];
	recentReferences = [];
	referenceKey = "";
	#external = derived(() => this.referenceKey ? this.findReference(this.referenceKey) : void 0);
	get external() {
		return this.#external();
	}
	set external($$value) {
		return this.#external($$value);
	}
	referenceSize;
	referenceOffset = 0;
	#reference = derived(() => !!this.left?.pair && !this.comparing && !this.external);
	get reference() {
		return this.#reference();
	}
	set reference($$value) {
		return this.#reference($$value);
	}
	#double = derived(() => this.reference || this.comparing || !!this.external);
	get double() {
		return this.#double();
	}
	set double($$value) {
		return this.#double($$value);
	}
	#still = derived(() => !!this.left && still(this.left));
	get still() {
		return this.#still();
	}
	set still($$value) {
		return this.#still($$value);
	}
	#audio = derived(() => this.left?.kind === "audio");
	get audio() {
		return this.#audio();
	}
	set audio($$value) {
		return this.#audio($$value);
	}
	get aids() {
		return prefs.reviewAids && !this.audio && !(this.double && this.display === "difference");
	}
	grid = "off";
	margins = false;
	rulers = false;
	customGuides = new CustomGuides();
	snapMarks = {};
	snapper(slot, e, omit, forGuide = false) {
		if (!this.aids || !prefs.guides.snap) return null;
		return new SmartSnap(this.getView(slot), {
			grid: this.grid,
			margins: this.margins,
			settings: prefs.guides,
			guides: this.rulers ? this.customGuides.lines : [],
			guide: forGuide ? this.customGuides.draft ?? void 0 : void 0,
			marks: this.snapMarks[slot]?.(),
			omit,
			touch: e.pointerType === "touch"
		});
	}
	get rulerSize() {
		return this.aids && this.rulers ? app.device === "narrow" ? 30 : 24 : 0;
	}
	get guide() {
		return this.margins ? "margins" : this.grid;
	}
	set guide(next) {
		this.margins = next === "margins";
		this.grid = next === "margins" ? "off" : next;
	}
	get guided() {
		return this.guide !== "off" || this.rulers;
	}
	toggleAid(name) {
		if (this.aids) this[name] = !this[name];
	}
	grayscale = false;
	probe = new FrameProbe();
	get probing() {
		return this.aids && (this.probe.armed || this.probe.dragging);
	}
	get inspecting() {
		return this.aids && (this.guided || this.grayscale || this.probe.active);
	}
	clearAids() {
		this.guide = "off";
		this.customGuides.draft = null;
		this.rulers = false;
		this.grayscale = false;
		this.probe.clear();
	}
	probeStart(slot, e, playing = false) {
		if (!this.aids || e.button !== 0 || e.ctrlKey || e.metaKey || this.mark.active || this.mark.sizing || this.mark.inline || this.gesturing || this.navigation.drag) return false;
		if (this.probe.dragging) return true;
		if (!this.probe.armed && !(e.altKey && this.mark.tool === "select")) {
			if (this.probe.reading) this.probe.clear();
			return false;
		}
		if (this.player.playing || playing) {
			toast.info("Pause to measure or sample a frame.");
			return true;
		}
		this.navigation.clear();
		this.cursor = null;
		this.probe.start(slot, e, this.getView(slot));
		return true;
	}
	slot = 0;
	side = "both";
	#version = derived(() => this.slot && this.right ? this.right : this.left);
	get version() {
		return this.#version();
	}
	set version($$value) {
		return this.#version($$value);
	}
	#fps = derived(() => this.audio ? 100 : this.version?.fps || this.asset?.fps || 30);
	get fps() {
		return this.#fps();
	}
	set fps($$value) {
		return this.#fps($$value);
	}
	#unavailable = derived(() => !this.left || this.comparing && !this.right);
	get unavailable() {
		return this.#unavailable();
	}
	set unavailable($$value) {
		return this.#unavailable($$value);
	}
	closed = false;
	mark = new Markup(() => (this.version?.w || 1920) / (this.version?.h || 1080), () => {
		this.focus = false;
		this.comment = "";
		this.restoreTime();
	});
	player = null;
	#notes = derived(() => this.project.comments.filter((c) => c.asset === this.aid).sort(byTime));
	get notes() {
		return this.#notes();
	}
	set notes($$value) {
		return this.#notes($$value);
	}
	#noteIndex = derived(() => indexNotes(this.notes));
	get noteIndex() {
		return this.#noteIndex();
	}
	set noteIndex($$value) {
		return this.#noteIndex($$value);
	}
	noteQuery = "";
	newestNotes = false;
	replyTarget = "";
	feedTop = 0;
	rowHeights = /* @__PURE__ */ new Map();
	comment = "";
	#selected = derived(() => this.notes.find((c) => c.id === this.comment));
	get selected() {
		return this.#selected();
	}
	set selected($$value) {
		return this.#selected($$value);
	}
	queue = false;
	queuePosition = 0;
	#queueItems = derived(() => this.project.queue || []);
	get queueItems() {
		return this.#queueItems();
	}
	set queueItems($$value) {
		return this.#queueItems($$value);
	}
	#index = derived(() => this.queueItems.findIndex((c) => c.id === this.comment));
	get index() {
		return this.#index();
	}
	set index($$value) {
		return this.#index($$value);
	}
	author = "";
	filter = "all";
	allVersions = false;
	tab = "notes";
	thread = "";
	reply = "";
	replyPaths = [];
	sendingReply = false;
	linking = "";
	linkHint = null;
	lastFocused = "";
	focusRequest = 0;
	focus = false;
	full = false;
	idle = false;
	movingTools = false;
	notesOpen = false;
	toolsOpen = false;
	stripOpen = false;
	gesturing = false;
	navigationCue = null;
	moving = false;
	reducedMotion = false;
	motion = new CanvasMotion((slot) => ({
		...this.getView(slot),
		alignPixels: slot && this.external ? !!this.external.version && !this.external.video : this.still
	}), (slot, camera) => this.pan(slot, camera.x, camera.y, camera.scale), (kind) => prefs.motion && !this.reducedMotion && !this.audio && !this.closed && !this.unavailable && !this.mark.active && !this.mark.sizing && !this.gesturing && !app.dialog && (kind === "zoom" ? prefs.smoothZoom : prefs.flickPan), (active) => this.moving = active, void 0, () => prefs.glide);
	navigation = new CanvasNavigation((cue) => this.navigationCue = cue, this.motion);
	get animatingCanvas() {
		return this.moving || this.navigationCue?.icon === "hand" && !!this.navigation.drag?.samples;
	}
	revealNote = true;
	#layout = derived(() => prefs.layout[app.device]);
	get layout() {
		return this.#layout();
	}
	set layout($$value) {
		return this.#layout($$value);
	}
	timer;
	leaving = {};
	display = "split";
	blink = 0;
	divider = 50;
	lock = true;
	#comparisonSize = derived(() => this.external ? this.external.version ?? this.referenceSize : this.right);
	get comparisonSize() {
		return this.#comparisonSize();
	}
	set comparisonSize($$value) {
		return this.#comparisonSize($$value);
	}
	#sameSize = derived(() => this.external || this.right ? !!this.comparisonSize && this.comparisonSize.w === this.left?.w && this.comparisonSize.h === this.left?.h : true);
	get sameSize() {
		return this.#sameSize();
	}
	set sameSize($$value) {
		return this.#sameSize($$value);
	}
	#canDifference = derived(() => this.still && this.sameSize && !this.external?.video);
	get canDifference() {
		return this.#canDifference();
	}
	set canDifference($$value) {
		return this.#canDifference($$value);
	}
	dpr = 1;
	width = 0;
	height = 0;
	#stacked = derived(() => this.double && this.display === "split" && this.width < 620 && this.height > this.width * .96);
	get stacked() {
		return this.#stacked();
	}
	set stacked($$value) {
		return this.#stacked($$value);
	}
	#paneWidth = derived(() => Math.max(1, (this.double && this.display === "split" && !this.stacked ? Math.floor((this.width - 2) / 2) : this.width) - this.rulerSize));
	get paneWidth() {
		return this.#paneWidth();
	}
	set paneWidth($$value) {
		return this.#paneWidth($$value);
	}
	#paneHeight = derived(() => Math.max(1, (this.stacked ? Math.floor((this.height - 2) / 2) : this.height) - this.rulerSize));
	get paneHeight() {
		return this.#paneHeight();
	}
	set paneHeight($$value) {
		return this.#paneHeight($$value);
	}
	cameras = [null, null];
	detail = -1;
	#areas = derived(() => this.version?.pair?.areas || this.version?.image?.areas || []);
	get areas() {
		return this.#areas();
	}
	set areas($$value) {
		return this.#areas($$value);
	}
	cursor = null;
	retry = 0;
	theater = false;
	#cinema = derived(() => !this.audio && !this.still && (this.theater || this.full));
	get cinema() {
		return this.#cinema();
	}
	set cinema($$value) {
		return this.#cinema($$value);
	}
	get overlay() {
		return !this.still && !this.audio && !this.comparing && (!this.external || this.cinema) && !this.mark.writing && !this.unavailable && (!prefs.wave || this.cinema);
	}
	toggleTheater() {
		this.focus = false;
		if (this.full) {
			this.theater = false;
			this.fullscreen();
		} else this.theater = !this.theater;
		if (this.theater) {
			this.notesOpen = false;
			this.toolsOpen = false;
			this.stripOpen = false;
		}
		this.wake();
	}
	constructor(project, aid, owner, query, compare) {
		this.project = project;
		this.aid = aid;
		this.owner = owner;
		this.query = query;
		this.pid = project.id;
		this.path = "/p/" + this.pid + "/a/" + aid;
		const versions = this.asset.versions, last = versions.at(-1).n;
		this.comparing = compare;
		this.numbers = compare ? [Number(query.get("l") ?? versions[0].n), Number(query.get("r") ?? last)] : [Number(query.get("v") ?? last)];
		if (!compare && !this.audio) {
			const key = initialReference(query, this.attachedReferences);
			this.missingAttachment = key === null;
			this.referenceKey = key ?? "";
			const preferred = this.attachedReferences[0];
			if (!query.has("ref") && query.get("side") !== "reference" && preferred && !preferred.source) this.awaitingSource = preferred.entry.id;
			this.referenceOffset = within(Number(query.get("refOffset")) || 0, -86400, 86400);
		}
		this.player = new Playback(versions, this.left || versions[0], this.right);
		this.slot = compare && query.get("target") !== "a" ? 1 : 0;
		this.side = this.reference && query.get("side") === "reference" ? "reference" : this.external && this.left?.pair || this.reference && query.get("side") === "render" ? "render" : "both";
		this.queue = query.has("queue");
		this.lock = this.sameSize;
		const mode = query.get("mode");
		if (this.double && mode && [
			"split",
			"blink",
			"wipe",
			"difference"
		].includes(mode)) this.display = mode === "difference" && !this.canDifference ? "split" : mode;
		this.blink = query.get("show") === "b" ? 1 : 0;
		if (this.double && query.has("wipe")) {
			this.display = "wipe";
			this.divider = within(Number(query.get("wipe")) || 50, 0, 100);
		}
		if (query.has("offset")) {
			this.player.aligned = false;
			this.player.offset = within(Number(query.get("offset")) || 0, -86400, 86400);
		}
		if (query.has("sound")) this.player.sound = this.comparing && query.get("sound") === "b" ? 1 : 0;
		if (query.has("t")) this.player.clock = within(Number(query.get("t")) || 0, 0, this.player.max);
		if (query.has("end")) this.player.range(this.player.clock, Number(query.get("end")) || 0);
		if (!this.audio && query.get("rulers") === "1") this.rulers = true;
	}
	connect() {
		const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
		const syncMotion = () => {
			this.reducedMotion = preference.matches;
			if (preference.matches) this.motion.stop();
		};
		syncMotion();
		preference.addEventListener("change", syncMotion);
		const stop = watchProject(this.pid, this.aid, () => this.project, (p) => {
			if (!p) {
				this.closed = true;
				this.player.pause();
				return;
			}
			if (this.index >= 0) this.queuePosition = this.index;
			const newest = p.assets.find((a) => a.id === this.aid)?.versions.at(-1);
			if (newest && newest.n > (this.asset?.versions.at(-1)?.n ?? 0) && !newest.unavailable) this.previousVersion = newest.n;
			const active = this.external;
			const event = this.asset?.referenceEvent;
			const attached = active && this.attachedReferences.find((row) => row.key === active.key);
			this.project = p;
			if (!this.unavailable && !this.comparing && !this.audio) {
				const lost = !!active && !this.external;
				const update = referenceUpdate(this.attachedReferences, {
					selected: event !== this.asset.referenceEvent,
					activeId: attached?.entry.id,
					lost,
					pending: this.pendingReference,
					awaiting: this.awaitingSource
				});
				this.pendingReference = update.pending;
				this.awaitingSource = update.awaiting;
				if (lost) toast.info("Reference is no longer available.");
			}
			this.closed = false;
			if (this.unavailable) this.player.pause();
		});
		const save = () => this.mark.flush();
		const interrupt = () => this.motion.stop();
		const resize = () => {
			this.dpr = window.devicePixelRatio || 1;
			this.full = !!document.fullscreenElement;
		};
		const hide = () => {
			if (document.hidden) {
				this.navigation.clear();
				this.probe.clear();
				if (this.mark.sizing) this.mark.cancel();
				save();
				this.player.pause();
			}
		};
		resize();
		window.addEventListener("pointerdown", interrupt, true);
		window.addEventListener("resize", resize);
		window.addEventListener("pagehide", save);
		document.addEventListener("visibilitychange", hide);
		document.addEventListener("fullscreenchange", resize);
		return () => {
			this.closed = true;
			this.mark.cancel();
			save();
			stop();
			this.navigation.clear();
			this.player.dispose();
			window.removeEventListener("pointerdown", interrupt, true);
			window.removeEventListener("resize", resize);
			window.removeEventListener("pagehide", save);
			document.removeEventListener("visibilitychange", hide);
			preference.removeEventListener("change", syncMotion);
			document.removeEventListener("fullscreenchange", resize);
			clearTimeout(this.timer);
			for (const t of Object.values(this.leaving)) clearTimeout(t);
		};
	}
	init() {
		if (this.unavailable) return;
		this.loadDraft();
		const query = this.query;
		if (!this.audio) this.customGuides.load(app.library, this.pid, this.aid);
		try {
			const ids = JSON.parse(localStorage.getItem(this.referenceStore) || "[]");
			if (Array.isArray(ids)) this.recentReferences = ids.filter((id) => typeof id === "string" && this.findReference(id)).slice(0, 6);
		} catch {}
		if (this.missingAttachment || this.referenceKey && !this.external) {
			this.awaitingSource = this.attachedReferences.find((row) => row.key === this.referenceKey)?.entry.id;
			this.referenceKey = "";
			toast.info("Reference is no longer available.");
		}
		const detail = query.get("detail");
		if (detail) this.detail = this.areas.findIndex((a) => a.label === detail);
		const loc = query.get("view")?.split(",").map(Number);
		if (loc?.length === 3 && loc.every(Number.isFinite) && loc[2] > 0) this.pan(this.slot, loc[0], loc[1], within(loc[2], .001, 16) / this.dpr);
		else if (this.detail < 0 && this.still && prefs.fit === "native") this.native();
		const c = this.notes.find((x) => x.id === query.get("c"));
		if (c) this.select(c, void 0, loc ? "link" : "center");
		else if (query.has("c")) toast.info("This note is no longer available.");
		else if (!query.has("t") && this.mark.dirty && this.mark.data.start != null) this.restoreTime();
	}
	loadDraft() {
		this.mark.load(app.library, this.pid, this.aid, this.version.n, this.side);
	}
	get busy() {
		return !!this.mark.inline || this.mark.active || this.movingTools || !!this.customGuides.draft || !!this.linking || !!this.mark.sizing || this.probing || this.moving || !!this.navigationCue || this.gesturing || this.mark.writing || this.player.dragging || !!app.dialog || !!this.thread;
	}
	rowMounted(panel) {
		if (this.cinema) return panel === "transport";
		const state = this.layout[panel];
		return state === "pinned" || state === "auto" && !this.focus;
	}
	get noteOnRail() {
		return this.visible("tools");
	}
	visible(panel) {
		const state = this.layout[panel];
		if (panel === "header" || panel === "transport") {
			if (!this.rowMounted(panel)) return false;
			if (state === "pinned") return true;
			const fadePaused = panel === "transport" && this.hidePaused;
			return !prefs.autoHide || !this.player.playing && !fadePaused || !this.idle || this.busy;
		}
		if (this.cinema) {
			if (panel === "notes") return this.notesOpen;
			if (panel === "tools") return this.toolsOpen;
			return false;
		}
		if (state === "pinned") return true;
		if (state === "hidden" || this.focus) return false;
		if (panel === "notes") return this.notesOpen;
		if (panel === "tools") return this.toolsOpen;
		return this.stripOpen;
	}
	get hidePaused() {
		return prefs.hidePaused && !this.still && !this.audio && this.overlay && (this.layout.transport === "auto" || this.cinema);
	}
	wake() {
		this.idle = false;
		clearTimeout(this.timer);
		if (!this.player.playing && !this.hidePaused || !prefs.autoHide) return;
		this.timer = setTimeout(() => {
			if (this.busy || document.querySelector("[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content],[data-slot=select-content],[role=alertdialog],[role=dialog], [data-chrome]:focus-within:has(:focus-visible), [data-chrome]:not([data-chrome=\"transport\"]):hover")) this.wake();
			else this.idle = true;
		}, this.player.playing ? 2e3 : 2800);
	}
	toggle(panel, open = true) {
		if (open) {
			this.focus = false;
			this.wake();
		}
		if (this.layout[panel] === "hidden" && open) this.layout[panel] = "auto";
		if (this.layout[panel] === "pinned" && !open) this.layout[panel] = "auto";
		if (panel === "notes") this.notesOpen = open;
		if (panel === "tools") this.toolsOpen = open;
		if (panel === "filmstrip") {
			if (!open && document.activeElement?.closest("#project-filmstrip")) document.querySelector("[aria-controls=\"project-filmstrip\"]")?.focus({ preventScroll: true });
			this.stripOpen = open;
		}
	}
	enter(panel) {
		clearTimeout(this.leaving[panel]);
		this.wake();
	}
	leave(panel) {
		clearTimeout(this.leaving[panel]);
		if (this.layout[panel] !== "auto" || !prefs.autoHide) return;
		this.leaving[panel] = setTimeout(() => {
			if (panel === "tools" && document.querySelector("[data-tool-flyout]")) {
				this.leave(panel);
				return;
			}
			if (this.layout[panel] !== "auto" || !prefs.autoHide || this.busy || document.querySelector("[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content],[data-slot=select-content],[role=alertdialog],[role=dialog], [data-chrome=\"" + panel + "\"]:focus-within:has(:focus-visible)")) return;
			if (panel === "notes" && (this.queue || this.tab === "transcript")) return;
			if (panel === "tools" && this.visible("filmstrip") && app.device !== "narrow") return;
			this.toggle(panel, false);
		}, 400);
	}
	open(tab = "notes") {
		this.tab = tab;
		this.toggle("notes");
	}
	get referenceStore() {
		return [
			"rr:references",
			app.library,
			this.pid,
			this.aid
		].join(":");
	}
	findReference(key) {
		return this.localReferences.find((f) => f.key === key) ?? this.availableReferences.find((f) => f.key === key);
	}
	openLocalReference(file) {
		const video = file.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(file.name);
		if (!video && !file.type.startsWith("image/") && !/\.(png|jpe?g|webp|avif|gif)$/i.test(file.name)) {
			toast.error("Choose an image or video.");
			return;
		}
		const item = {
			key: "local:" + crypto.randomUUID(),
			title: file.name,
			file,
			video
		};
		this.localReferences = [item, ...this.localReferences].slice(0, 6);
		this.setReference(item);
	}
	applyPendingReference() {
		const key = this.pendingReference;
		if (key === void 0) return;
		this.pendingReference = void 0;
		if (key && key === this.external?.key) {
			this.updateViewLink();
			return;
		}
		this.setReference(key ? this.findReference(key) : void 0, false);
	}
	setReference(source, remember = true) {
		if (this.audio || this.comparing || this.mark.saving || this.mark.active || this.unavailable) return;
		this.navigation.clear();
		this.pendingReference = void 0;
		if (remember) this.awaitingSource = void 0;
		if (remember && source?.version) {
			this.recentReferences = rememberReference(this.recentReferences, source.key);
			try {
				localStorage.setItem(this.referenceStore, JSON.stringify(this.recentReferences));
			} catch {}
		}
		if (this.referenceKey !== source?.key) this.referenceSize = void 0;
		this.referenceKey = source?.key ?? "";
		this.referenceOffset = 0;
		this.lock = this.sameSize;
		this.cameras[1] = null;
		this.blink = 0;
		this.display = "split";
		this.divider = 50;
		if (this.left.pair && this.side !== (source ? "render" : "both")) this.target(0, source ? "render" : "both");
		this.updateViewLink();
	}
	updateViewLink() {
		const url = new URL(this.link());
		if (this.queue) url.searchParams.set("queue", "1");
		goto(url, {
			shallow: true,
			replace: true,
			reset: false
		});
	}
	chooseVersion(relink, reference = false) {
		if (!this.owner || app.localRequest) return;
		app.localRequest = {
			pid: this.pid,
			project: this.project.title,
			asset: this.aid,
			relink: relink ? {
				version: relink.n,
				reference,
				connected: () => void this.retrySource()
			} : void 0
		};
	}
	async retrySource() {
		try {
			const fresh = await api("GET", "/api/projects/" + this.pid + "?asset=" + this.aid);
			if (fresh.rev >= this.project.rev) this.project = fresh;
			this.retry++;
		} catch (error) {
			toast.error(errorText(error));
		}
	}
	versionAt(which) {
		return which && this.right ? this.right : this.left;
	}
	target(which, side = "both") {
		if (this.mark.saving) return;
		this.slot = this.comparing ? which : 0;
		this.side = this.reference ? side : this.external && this.left.pair ? "render" : "both";
		if (this.display === "blink" && (!this.reference || side !== "both")) this.blink = which;
		this.loadDraft();
		this.comment = "";
	}
	accepts(which) {
		return this.reference ? this.side === "both" || this.side === (which ? "reference" : "render") : this.slot === which;
	}
	notesFor(n) {
		return this.noteIndex.versions.get(n) ?? [];
	}
	num(c) {
		return this.noteIndex.numbers.get(c.id) ?? 0;
	}
	notesAt(which) {
		const v = this.versionAt(which);
		const t = this.player.at(which);
		return this.notesFor(v.n).filter((c) => (!this.author || c.author === this.author) && (!this.mark.data.edit || c.id !== this.mark.data.edit) && (!c.side || c.side === "both" || c.side === (this.reference && which ? "reference" : "render")) && (this.still || t !== null && (c.end ? t >= c.t - .001 && t <= c.end : Math.abs(t - c.t) < .65 / (v.fps || 30))));
	}
	getView(which) {
		const v = which && this.external ? this.comparisonSize : this.versionAt(which), w = v?.w || 1920, h = v?.h || 1080;
		const width = this.paneWidth, height = this.paneHeight, dpr = this.dpr;
		const target = (this.detail >= 0 && this.sameSize ? this.areas[this.detail] : null) || {
			x: 0,
			y: 0,
			width: w,
			height: h
		};
		const fit = Math.min(width / target.width, height / target.height);
		return {
			...this.cameras[this.lock ? 0 : which] || {
				x: target.x + target.width / 2,
				y: target.y + target.height / 2,
				scale: fit
			},
			width,
			height,
			dpr,
			w,
			h
		};
	}
	pan(which, x, y, scale) {
		const { w, h } = this.getView(which);
		this.cameras[this.lock ? 0 : which] = {
			x: within(x, 0, w),
			y: within(y, 0, h),
			scale: within(scale, 1e-4, 16 / this.dpr)
		};
	}
	zoom(factor, which = this.slot, at) {
		if (this.navigation.drag || this.gesturing || this.mark.active || this.mark.sizing || this.probe.dragging || this.customGuides.draft || factor === 1) return;
		this.navigation.zoom(which, factor);
		this.motion.zoom(which, factor, at);
	}
	native() {
		this.navigation.clear();
		for (const i of this.lock ? [0] : [0, 1]) {
			const v = this.getView(i);
			this.pan(i, v.x, v.y, 1 / this.dpr);
		}
	}
	fit(index = -1) {
		this.navigation.clear();
		this.cameras = [null, null];
		this.detail = index;
	}
	center(c, pin) {
		this.motion.stop();
		const pins = pinsOf(c);
		const pts = pin != null && pins[pin] ? [[pins[pin].x, pins[pin].y]] : [...pins.map((q) => [q.x, q.y]), ...c.draw.flatMap((s) => s.pts)];
		if (!pts.length || !this.still) return;
		const { left, top, right, bottom, cx, cy } = bounds(pts);
		const { w, h, width, height } = this.getView(this.slot);
		const scale = Math.min(1 / this.dpr, width / ((right - left) * w + 220), height / ((bottom - top) * h + 220));
		this.pan(this.slot, cx * w, cy * h, scale);
	}
	pointNote(t, end, which = this.slot) {
		const p = this.player;
		p.pause();
		let from = p.onClock(which, t);
		if (from == null || from < 0 || from > p.max) {
			p.setAlignment(false);
			from = t;
			toast.info("Showing the same timestamp. This passage is outside the aligned section.");
		}
		p.clearRange();
		if (end != null) p.range(from, p.onClock(which, end) ?? from);
		p.seek(from);
	}
	restoreTime() {
		const { start, end } = this.mark.data;
		if (start != null && !this.still) this.pointNote(start, end);
	}
	select(c, pin, origin = "center") {
		if (this.mark.saving) return;
		if (this.external && c.side === "reference") this.setReference();
		if (c.v !== this.left.n && c.v !== this.right?.n || c.side === "reference" && this.comparing) {
			goto(this.path + "?v=" + c.v + "&c=" + c.id + (this.queue ? "&queue=1" : ""));
			return;
		}
		const i = this.right?.n === c.v || this.reference && c.side === "reference" ? 1 : 0;
		this.target(i, c.side || "both");
		this.mark.show = true;
		this.revealNote = origin === "center" || origin === "feed";
		this.comment = c.id;
		if (!this.still && origin !== "canvas") this.pointNote(c.t, c.end);
		if (this.revealNote) this.center(c, pin);
		if (origin !== "canvas" || !this.focus && !this.cinema) this.open();
		if (origin !== "feed") {
			this.filter = "all";
			this.author = "";
			this.noteQuery = "";
		}
		this.lastFocused = c.id;
		this.focusRequest++;
	}
	#openByVersion = derived(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const note of this.notes) if (note.status === "open") counts.set(note.v, (counts.get(note.v) || 0) + 1);
		return counts;
	});
	get openByVersion() {
		return this.#openByVersion();
	}
	set openByVersion($$value) {
		return this.#openByVersion($$value);
	}
	switchVersion(n, slot = this.slot) {
		if (this.comparing) {
			this.compare(slot ? this.left.n : n, slot ? n : this.right.n, slot);
			return;
		}
		const from = this.left, to = this.asset.versions.find((v) => v.n === n);
		if (!to || from.n === n || this.mark.saving || this.mark.active || this.player.dragging) return;
		this.navigation.clear();
		const old = this.player;
		const next = new Playback(this.asset.versions, to);
		if (!this.still && !still(to)) next.continueFrom(old);
		old.dispose();
		this.mark.finishText();
		this.previousVersion = from.n;
		this.numbers = [n];
		this.player = next;
		this.comment = "";
		this.lastFocused = "";
		if (this.external) {
			this.lock = this.sameSize;
			if (this.display === "difference" && !this.canDifference) this.display = "split";
		}
		if (!this.reference) this.side = this.external && to.pair ? "render" : "both";
		this.loadDraft();
		if (from.w !== to.w || from.h !== to.h) {
			this.cameras = [null, null];
			this.detail = -1;
		} else if (this.detail >= 0) {
			const name = (from.pair?.areas || from.image?.areas || [])[this.detail]?.label;
			this.detail = this.areas.findIndex((a) => a.label === name);
		}
		this.wake();
		this.updateViewLink();
	}
	stepVersion(dir) {
		const other = this.comparing ? this.slot ? this.left.n : this.right?.n : null;
		const versions = this.asset.versions.filter((v) => v.n !== other);
		const next = versions[versions.findIndex((v) => v.n === this.version.n) + dir];
		if (next) this.switchVersion(next.n);
	}
	navigateQueue(step) {
		const count = this.queueItems.length;
		if (!count) {
			toast.success("All notes resolved");
			return;
		}
		const index = this.index < 0 ? this.queuePosition + (step < 0 ? -1 : 0) : this.index + step;
		const item = this.queueItems[(index % count + count) % count];
		this.queue = true;
		if (this.aid === item.asset) {
			const c = this.notes.find((x) => x.id === item.id);
			if (c) {
				this.select(c);
				return;
			}
		}
		goto("/p/" + this.pid + "/a/" + item.asset + "?v=" + item.v + "&c=" + item.id + "&queue=1");
	}
	goVersion(n, t) {
		goto(this.path + "?v=" + n + (t == null ? "" : "&t=" + t));
	}
	compare(a, b, slot) {
		if (a !== b) goto(this.path + "/compare?l=" + a + "&r=" + b + "&target=" + ((slot == null ? a === this.version.n : slot === 0) ? "a" : "b") + "&t=" + this.player.clock);
	}
	stepAsset(direction) {
		const list = this.project.assets;
		const i = list.findIndex((a) => a.id === this.aid);
		if (list.length > 1) goto("/p/" + this.pid + "/a/" + list[(i + direction + list.length) % list.length].id);
	}
	link(c) {
		const url = new URL(c || !this.comparing ? this.path : this.path + "/compare", location.origin);
		const q = url.searchParams;
		if (c) {
			q.set("v", String(c.v));
			q.set("c", c.id);
			return url.href;
		}
		if (this.comparing) {
			q.set("l", String(this.left.n));
			q.set("r", String(this.right.n));
			q.set("target", this.slot ? "b" : "a");
			q.set("sound", this.player.sound ? "b" : "a");
			if (!this.player.aligned) q.set("offset", String(this.player.offset));
		} else q.set("v", String(this.left.n));
		if (this.side !== "both") q.set("side", this.side);
		if (this.external?.version) {
			q.set("ref", this.external.aid);
			q.set("rv", String(this.external.version.n));
			const row = this.attachedReferences.find((item) => item.key === this.external?.key);
			if (row) q.set("attachment", row.entry.id);
			if (this.referenceOffset) q.set("refOffset", String(this.referenceOffset));
		} else if (!this.comparing && this.attachedReferences.length) q.set("ref", "off");
		if (this.double && (!this.external || this.external.version)) {
			q.set("mode", this.display);
			if (this.display === "wipe") q.set("wipe", String(this.divider));
			if (this.display === "blink") q.set("show", this.blink ? "b" : "a");
		}
		if (!this.still) {
			q.set("t", String(this.player.valid ? this.player.start : this.player.clock));
			if (this.player.valid) q.set("end", String(this.player.end));
		}
		if (this.cameras[this.lock ? 0 : this.slot]) {
			const v = this.getView(this.slot);
			q.set("view", [
				v.x,
				v.y,
				(v.scale * v.dpr).toFixed(6)
			].join(","));
		} else if (this.areas[this.detail]) q.set("detail", this.areas[this.detail].label);
		if (this.comment) q.set("c", this.comment);
		return url.href;
	}
	async copy(text = this.link()) {
		try {
			await navigator.clipboard.writeText(text);
			toast.success(this.external && !this.external.version && text === this.link() ? "Link copied without the local reference" : "Copied to clipboard");
		} catch {
			await askText("Copy text", "Select and copy this text to your clipboard.", "Done", text, { readOnly: true });
		}
	}
	statusPending = false;
	toggleRejection() {
		const v = this.version;
		this.status(v.status === "rejected" ? v.beforeRejection ?? "needs-review" : "rejected");
	}
	async status(status, n = this.version.n, expected = this.version.status || "") {
		if (this.statusPending) return;
		this.statusPending = true;
		try {
			await api("PATCH", "/api/projects/" + this.pid + "/assets/" + this.aid + "?compact=1", {
				status: status || "none",
				v: n,
				expected
			});
			if (this.closed) return;
			const id = "status:" + this.pid + ":" + this.aid + ":" + n;
			const message = "v" + n + " · " + STATUS[status];
			if (status === "rejected") toast(message, {
				id,
				duration: 6500,
				action: {
					label: "Undo",
					onClick: () => void this.status(expected, n, "rejected")
				}
			});
			else toast.success(message, { id });
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			this.statusPending = false;
		}
	}
	lockTime() {
		const p = this.player, m = this.mark;
		if (m.saving) return false;
		if (!this.still) {
			p.pause();
			if (!m.dirty && !m.polygon.length) {
				const t = p.at(this.slot, p.valid ? p.start : p.clock);
				const end = p.valid ? p.at(this.slot, p.end) : null;
				if (t == null || p.gap(this.slot, t) || p.valid && (end == null || p.gap(this.slot, end))) {
					toast.info("Choose a moment inside the target version.");
					return false;
				}
				m.change({
					start: t,
					end: end ?? void 0
				});
			}
			const t = m.data.start;
			if (t != null && Math.abs((p.at(this.slot) ?? -1) - t) > .5 / this.fps) this.restoreTime();
		}
		this.comment = "";
		return true;
	}
	write() {
		if (!this.lockTime()) return;
		this.focus = false;
		this.thread = "";
		this.mark.writing = true;
		(/* @__PURE__ */ tick()).then(() => document.getElementById("comment-draft")?.focus());
	}
	async linkFiles(input, thread = "") {
		const m = this.mark;
		if (!this.owner || this.closed || m.saving || m.active || this.sendingReply) return;
		if (this.linking) return toast.info("Finish the previous file drop first.");
		if (thread && this.thread !== thread) return;
		if (!thread) {
			m.finishText();
			if (!this.lockTime()) return;
			this.focus = false;
			m.writing = true;
		}
		const target = thread || "note", session = m.draftSession;
		const same = () => !this.closed && (thread ? this.thread === thread : m.draftSession === session);
		const current = () => thread ? this.replyPaths : m.data.localPaths ?? [];
		this.linkHint = null;
		if (input.files.length + input.paths.length > 20) {
			this.linkHint = {
				target,
				session,
				text: "Link up to 20 files at a time."
			};
			return;
		}
		const fallback = "Couldn’t identify the original. In Explorer, use Copy as path and paste it here.";
		this.linking = target;
		try {
			const list = input.files.length ? (await api("POST", "/api/local-paths", { files: input.files })).paths : input.paths;
			if (!same()) return;
			const found = list.filter((item) => !!item);
			if (found.length !== list.length || !found.length) this.linkHint = {
				target,
				session,
				text: found.length ? "Some paths were unavailable. Paste the missing paths here." : fallback
			};
			if (!found.length) return;
			const next = localPaths([.../* @__PURE__ */ new Set([...current(), ...found])]);
			if (!next) {
				this.linkHint = {
					target,
					session,
					text: "Use up to 20 full file paths."
				};
				return;
			}
			if (next.length === current().length) return;
			if (thread) this.replyPaths = next;
			else m.setPaths(next);
		} catch {
			if (same()) this.linkHint = {
				target,
				session,
				text: fallback
			};
		} finally {
			this.linking = "";
		}
	}
	async post() {
		this.mark.finishText();
		const m = this.mark, d = m.data;
		if (!m.dirty || m.saving || this.linking === "note") return;
		const edit = d.edit;
		if (edit) {
			const existing = this.notes.find((c) => c.id === edit);
			if (!existing || (existing.edited || existing.created) !== d.revision) {
				toast.error("The note changed while you were editing. Your draft is still here.");
				return;
			}
		}
		m.saving = true;
		try {
			const note = await api(edit ? "PATCH" : "POST", "/api/projects/" + this.pid + "/comments" + (edit ? "/" + edit : ""), {
				author: prefs.reviewer.trim() || "Reviewer",
				asset: this.aid,
				v: this.version.n,
				side: this.side,
				t: d.start ?? 0,
				end: d.end,
				text: d.text.trim(),
				localPaths: this.owner ? d.localPaths ?? [] : void 0,
				draw: d.draw,
				pins: d.pins,
				revision: d.revision
			});
			m.clear();
			this.linkHint = null;
			this.comment = note.id;
			this.noteQuery = "";
			this.lastFocused = note.id;
			this.focusRequest++;
			this.filter = "all";
			this.author = "";
			if (edit) this.project = {
				...this.project,
				comments: this.project.comments.map((c) => c.id === note.id ? note : c)
			};
			else if (!this.project.comments.some((c) => c.id === note.id)) this.project = {
				...this.project,
				comments: [...this.project.comments, note]
			};
			toast.success(edit ? "Saved changes" : "Note posted");
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			m.saving = false;
		}
	}
	async sendReply(c) {
		if (this.sendingReply || this.linking || c.id !== this.thread || !this.reply.trim() && !this.replyPaths.length) return;
		this.sendingReply = true;
		try {
			await this.change(c, {
				reply: this.reply.trim(),
				replyPaths: this.owner ? this.replyPaths : void 0
			});
		} finally {
			this.sendingReply = false;
		}
	}
	deleting = [];
	async deleteNote(c) {
		if (!this.owner || this.deleting.includes(c.id)) return;
		const path = "/api/projects/" + this.pid + "/comments/" + c.id;
		this.deleting = [...this.deleting, c.id];
		try {
			const { undo } = await api("DELETE", path, {});
			if (this.index >= 0) this.queuePosition = this.index;
			this.project = {
				...this.project,
				comments: this.project.comments.filter((note) => note.id !== c.id),
				queue: this.queueItems.filter((note) => note.id !== c.id)
			};
			if (this.comment === c.id) this.comment = "";
			if (this.lastFocused === c.id) this.lastFocused = "";
			if (this.thread === c.id) this.thread = "";
			if (this.replyTarget === c.id) this.replyTarget = "";
			toast.success("Note deleted · v" + c.v, {
				duration: 12e3,
				action: {
					label: "Undo",
					onClick: async () => {
						try {
							const fresh = await api("POST", path, { undo });
							if (fresh.rev >= this.project.rev) this.project = fresh;
							toast.success("Note restored");
						} catch (e) {
							toast.error(errorText(e));
						}
					}
				}
			});
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			this.deleting = this.deleting.filter((id) => id !== c.id);
		}
	}
	async change(c, body) {
		try {
			const updated = await api("PATCH", "/api/projects/" + this.pid + "/comments/" + c.id, {
				...body,
				author: prefs.reviewer.trim() || "Reviewer"
			});
			if (body && "reply" in body) {
				if (updated?.id === c.id) this.project = {
					...this.project,
					comments: this.project.comments.map((note) => note.id === c.id ? updated : note)
				};
				this.reply = "";
				this.replyPaths = [];
				this.linkHint = null;
				this.thread = "";
				this.replyTarget = "";
				toast.success("Reply posted");
			}
			if (body?.status && updated?.id === c.id && updated.status === body.status) this.project = {
				...this.project,
				comments: this.project.comments.map((note) => note.id === c.id ? updated : note)
			};
			if (body?.status) toast.success(body.status === "resolved" ? "Resolved" : "Reopened");
		} catch (e) {
			toast.error(errorText(e));
		}
	}
	async fullscreen() {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await document.documentElement.requestFullscreen();
		} catch {
			this.focus = !this.focus;
		}
	}
	keys(e) {
		if (this.movingTools || this.customGuides.draft) return;
		if (this.idle && e.key === "Tab") this.wake();
		if (this.closed || this.unavailable || app.dialog || e.defaultPrevented || e.target instanceof Element && e.target.closest("[data-tool-flyout]") || e.key === "Escape" && document.querySelector("[data-tool-flyout]") || document.querySelector("[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content]:not([data-tool-flyout]),[data-slot=select-content],[role=alertdialog],[role=dialog]:not([data-tool-flyout]),[data-tool-flyout] [data-advanced]")) return;
		const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey, m = this.mark, p = this.player;
		if (this.probe.dragging || this.probe.active && k === "escape") {
			if (k === "escape") {
				e.preventDefault();
				this.probe.clear();
			}
			return;
		}
		if (m.sizing || m.labelDrag || m.selectionDrag) {
			if (k === "escape") {
				e.preventDefault();
				m.cancel();
			}
			return;
		}
		if (e.target?.closest("[data-slot=slider],[role=combobox],[role=separator],[role=tablist],[data-slot=toggle-group]") && /^(arrow|home|end|page)/.test(k)) return;
		if (typing(e)) {
			if (e.key === "Escape" && e.target instanceof HTMLElement && (e.target.id === "comment-draft" || e.target.closest("[data-compose]"))) {
				e.preventDefault();
				m.writing = false;
				e.target.blur();
			}
			return;
		}
		if (e.target?.closest("button,a,summary") && (k === "enter" || k === " ")) return;
		if (k === "escape") {
			if (this.navigation.drag || this.moving) {
				this.navigation.clear();
				return;
			}
			if (m.cancel()) return;
			if (this.inspecting) {
				this.clearAids();
				return;
			}
			if (m.writing) m.writing = false;
			else if (m.selected.length) m.selected = [];
			else if (this.thread) this.thread = "";
			else if (this.focus) this.focus = false;
			else if (this.theater) this.theater = false;
			else if (this.visible("filmstrip") && this.layout.filmstrip === "auto") this.toggle("filmstrip", false);
			else if (this.notesOpen && this.layout.notes !== "pinned") this.notesOpen = false;
			else if (m.tool !== "select") m.choose("select");
			else if (this.external) this.setReference();
			else if (p.valid) p.clearRange();
			return;
		}
		if (ctrl) {
			if (k === "z") {
				e.preventDefault();
				if (e.shiftKey) m.redo();
				else m.undo();
			}
			if (k === "d" && m.selected.length) {
				e.preventDefault();
				m.duplicate();
			}
			return;
		}
		if (e.altKey) {
			if (!ctrl && !this.audio && m.brushEnabled && (e.code === "BracketLeft" || e.code === "BracketRight" || k === "[" || k === "]")) {
				e.preventDefault();
				m.stepBrush((e.code === "BracketLeft" || k === "[" ? -1 : 1) * (e.shiftKey ? 5 : 1));
				this.wake();
			}
			return;
		}
		if (this.aids && !m.active && k === "q" && !e.shiftKey) {
			e.preventDefault();
			if (!e.repeat) {
				prefs.guides.snap = !prefs.guides.snap;
				toast("Smart snapping " + (prefs.guides.snap ? "on" : "off"), {
					id: "snap",
					duration: 900
				});
				this.wake();
			}
			return;
		}
		if (this.aids && e.shiftKey && (k === "g" || k === "d")) {
			e.preventDefault();
			if (e.repeat) return;
			if (k === "g") this.guide = nextGuide(this.guide);
			else this.grayscale = !this.grayscale;
			this.wake();
			return;
		}
		const dx = k === "arrowleft" ? -1 : k === "arrowright" ? 1 : 0, dy = k === "arrowup" ? -1 : k === "arrowdown" ? 1 : 0;
		if (m.selected.length && (dx || dy)) {
			const n = e.shiftKey ? 10 : 1;
			m.nudge(dx * n / (this.version.w || 1920), dy * n / (this.version.h || 1080));
		} else if (k === "delete" || k === "backspace") m.remove();
		else if (k === "enter" && m.polygon.length) m.finishPolygon();
		else if (k === "enter" && m.show && m.selected.length === 1 && m.selectedShapes[0]?.tool === "text" && !m.active && this.lockTime()) {
			const label = m.selectedShapes[0], view = this.getView(this.slot);
			m.startText(this.slot, label.pts[0], view.w * view.scale, view.h * view.scale, label);
		} else if (k === "c") this.write();
		else if (k === "f") this.fullscreen();
		else if (k === "t" && e.shiftKey && !this.still && !this.audio) this.toggleTheater();
		else if (k === "m" && e.shiftKey && !this.still) prefs.muted = !prefs.muted;
		else if (!this.still && (k === ">" || k === "<" || e.shiftKey && [
			"Period",
			"Comma",
			"KeyR"
		].includes(e.code))) {
			prefs.rate = stepRate(prefs.rate, k === "r" || e.code === "KeyR" ? 0 : k === "<" || e.code === "Comma" ? -1 : 1);
			if (this.focus || this.layout.transport === "hidden") toast(prefs.rate + "× speed", {
				id: "rate",
				duration: 1e3
			});
		} else if (k === "tab") return;
		else if (k === "\\") this.focus = !this.focus;
		else if (k === "[" || k === "]" || k === "{" || k === "}") {
			const step = k === "[" || k === "{" ? -1 : 1;
			if (this.queue || e.shiftKey) this.navigateQueue(step);
			else this.stepVersion(step);
		} else if (k === "m") m.show = !m.show;
		else if (k === "s" && !e.repeat && this.alternate != null && (!this.double || e.shiftKey)) this.switchVersion(this.alternate);
		else if (k === "s" && !e.repeat && this.double) {
			if (this.audio) p.sound = p.sound ? 0 : 1;
			else {
				this.display = "blink";
				this.blink = this.blink ? 0 : 1;
			}
		} else if (k === "0") {
			if (this.audio) p.setZoom(1);
			else this.fit();
		} else if (k === "1" && !this.audio) this.native();
		else if (k === "-" || k === "=" || k === "+") {
			const by = k === "-" ? .8 : 1.25;
			if (this.audio) p.setZoom(p.zoom * by);
			else this.zoom(by);
		} else if (this.still && dx) this.stepAsset(dx);
		else if (this.still && (k === "," || k === ".") && this.areas.length) this.fit((this.detail + 1 + (k === "," ? -1 : 1) + this.areas.length + 1) % (this.areas.length + 1) - 1);
		else if (!this.still && k === " ") {
			if (!e.repeat) p.toggle();
		} else if (!this.still && dx) p.step(dx * (e.shiftKey ? 10 : 1), this.fps);
		else if (!this.still && k === "i") p.mark("start");
		else if (!this.still && k === "o" && (e.shiftKey || this.audio || p.start != null)) p.mark("end");
		else if (!this.still && k === "k") p.pause();
		else if (!this.still && k === "j") p.play(true);
		else if (!this.still && k === "l") p.play();
		else if (!this.audio && shortcuts[k]) {
			this.theater = false;
			m.choose(shortcuts[k]);
			if (app.device === "narrow") this.toggle("tools");
		} else return;
		this.wake();
		e.preventDefault();
	}
};
// node_modules/@lucide/svelte/dist/icons/mouse-pointer-2.svelte
var __iconData$76 = {
	"name": "mouse-pointer-2",
	"size": 24,
	"node": [["path", { "d": "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z" }]]
};
__iconData$76.node;
function Mouse_pointer_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$76 }]));
}
// node_modules/@lucide/svelte/dist/icons/zoom-out.svelte
var __iconData$75 = {
	"name": "zoom-out",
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
			"x1": "8",
			"x2": "14",
			"y1": "11",
			"y2": "11"
		}]
	]
};
__iconData$75.node;
function Zoom_out($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$75 }]));
}
// node_modules/@lucide/svelte/dist/icons/map-pin.svelte
var __iconData$74 = {
	"name": "map-pin",
	"size": 24,
	"node": [["path", { "d": "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["circle", {
		"cx": "12",
		"cy": "10",
		"r": "3"
	}]]
};
__iconData$74.node;
function Map_pin($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$74 }]));
}
// node_modules/@lucide/svelte/dist/icons/type.svelte
var __iconData$73 = {
	"name": "type",
	"size": 24,
	"node": [
		["path", { "d": "M12 4v16" }],
		["path", { "d": "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }],
		["path", { "d": "M9 20h6" }]
	]
};
__iconData$73.node;
function Type($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$73 }]));
}
// node_modules/@lucide/svelte/dist/icons/pencil.svelte
var __iconData$72 = {
	"name": "pencil",
	"size": 24,
	"node": [["path", { "d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }], ["path", { "d": "m15 5 4 4" }]]
};
__iconData$72.node;
function Pencil($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$72 }]));
}
// node_modules/@lucide/svelte/dist/icons/highlighter.svelte
var __iconData$71 = {
	"name": "highlighter",
	"size": 24,
	"node": [["path", { "d": "m9 11-6 6v3h9l3-3" }], ["path", { "d": "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" }]]
};
__iconData$71.node;
function Highlighter($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$71 }]));
}
// node_modules/@lucide/svelte/dist/icons/move-up-right.svelte
var __iconData$70 = {
	"name": "move-up-right",
	"size": 24,
	"node": [["path", { "d": "M13 5h6v6" }], ["path", { "d": "M19 5 5 19" }]]
};
__iconData$70.node;
function Move_up_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$70 }]));
}
// node_modules/@lucide/svelte/dist/icons/slash.svelte
var __iconData$69 = {
	"name": "slash",
	"size": 24,
	"node": [["path", { "d": "M22 2 2 22" }]]
};
__iconData$69.node;
function Slash($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$69 }]));
}
// node_modules/@lucide/svelte/dist/icons/square.svelte
var __iconData$68 = {
	"name": "square",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "18",
		"x": "3",
		"y": "3",
		"rx": "2"
	}]]
};
__iconData$68.node;
function Square($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$68 }]));
}
// node_modules/@lucide/svelte/dist/icons/circle.svelte
var __iconData$67 = {
	"name": "circle",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}]]
};
__iconData$67.node;
function Circle($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$67 }]));
}
// node_modules/@lucide/svelte/dist/icons/pentagon.svelte
var __iconData$66 = {
	"name": "pentagon",
	"size": 24,
	"node": [["path", { "d": "M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z" }]]
};
__iconData$66.node;
function Pentagon($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$66 }]));
}
// node_modules/@lucide/svelte/dist/icons/eraser.svelte
var __iconData$65 = {
	"name": "eraser",
	"size": 24,
	"node": [["path", { "d": "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" }], ["path", { "d": "m5.082 11.09 8.828 8.828" }]]
};
__iconData$65.node;
function Eraser($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$65 }]));
}
// node_modules/@lucide/svelte/dist/icons/scissors.svelte
var __iconData$64 = {
	"name": "scissors",
	"size": 24,
	"node": [
		["circle", {
			"cx": "6",
			"cy": "6",
			"r": "3"
		}],
		["path", { "d": "M8.12 8.12 12 12" }],
		["path", { "d": "M20 4 8.12 15.88" }],
		["circle", {
			"cx": "6",
			"cy": "18",
			"r": "3"
		}],
		["path", { "d": "M14.8 14.8 20 20" }]
	]
};
__iconData$64.node;
function Scissors($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$64 }]));
}
// src/lib/client/tool-icons.ts
var symbols = {
	select: Mouse_pointer_2,
	hand: Hand,
	zoom: Zoom_in,
	pin: Map_pin,
	text: Type,
	pen: Pencil,
	highlight: Highlighter,
	arrow: Move_up_right,
	line: Slash,
	rect: Square,
	ellipse: Circle,
	polygon: Pentagon,
	eraser: Eraser,
	trim: Scissors
};
var tools = Object.keys(symbols);
function navigationIcon(icon) {
	return icon === "hand" ? Hand : icon === "zoom-in" ? Zoom_in : Zoom_out;
}
// src/lib/components/review/ToolGroup.svelte
function ToolGroup($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { family, tool, toolKey, choose, children, horizontal = false } = $$props;
		{
			function items($$renderer, close) {
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like(family.members);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let member = each_array[$$index];
					const Icon = symbols[member];
					ToolButton($$renderer, {
						label: toolNames[member],
						shortcut: toolKey(member),
						side: app.device === "narrow" ? "top" : horizontal ? "bottom" : "right",
						"aria-pressed": member === tool,
						onclick: () => {
							choose(member);
							close();
						},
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
				$$renderer.push(`<!--]-->`);
			}
			QuickTools($$renderer, {
				label: family.name,
				horizontal,
				children,
				items,
				$$slots: { items: true }
			});
		}
	});
}
// src/lib/client/tool-groups.js
/** @typedef {import('../types.js').Mode} Mode */
/** @type {{name:string, members:Mode[]}[]} */
var families = [
	{
		name: "Pen tools",
		members: [
			"pen",
			"highlight",
			"arrow",
			"line"
		]
	},
	{
		name: "Shape tools",
		members: [
			"rect",
			"ellipse",
			"polygon"
		]
	},
	{
		name: "Erasers",
		members: ["eraser", "trim"]
	}
];
/** @param {Mode} tool */
function familyOf(tool) {
	return families.find((family) => family.members.includes(tool));
}
/** The first favourite in a family positions the entire slot. A keyboard
* selection always wins over the remembered member.
* @param {Mode[]} order @param {Mode} active @param {Partial<Record<Mode,Mode>>} saved
*/
function groupedTools(order, active, saved) {
	const seen = /* @__PURE__ */ new Set();
	/** @type {{id: Mode, tool: Mode, family?: {name:string, members:Mode[]}}[]} */
	const slots = [];
	for (const tool of order) {
		if (tool === "hand" || tool === "zoom") continue;
		const family = familyOf(tool);
		const id = family?.members[0] ?? tool;
		if (seen.has(id)) continue;
		seen.add(id);
		const last = saved[id];
		const chosen = family?.members.includes(active) ? active : last && family?.members.includes(last) ? last : tool;
		slots.push({
			id,
			tool: chosen,
			family
		});
	}
	return slots;
}
// src/lib/components/review/PinToggle.svelte
function PinToggle($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { panel } = $$props;
		const fixed = derived(() => prefs.layout[app.device][panel] === "pinned");
		const label = derived(() => (fixed() ? "Unpin " : "Pin ") + panelNames[panel].toLowerCase());
		Button($$renderer, {
			size: "room",
			variant: "ghost",
			class: "icon small",
			title: fixed() ? label() + " · Allow auto-hide" : label() + " · Keep visible",
			"aria-label": label(),
			"aria-pressed": fixed(),
			onclick: () => togglePin(panel),
			children: ($$renderer) => {
				if (fixed()) {
					$$renderer.push("<!--[0-->");
					Pin_off($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Pin($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
	});
}
// node_modules/@lucide/svelte/dist/icons/gallery-horizontal.svelte
var __iconData$63 = {
	"name": "gallery-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "M2 3v18" }],
		["rect", {
			"width": "12",
			"height": "18",
			"x": "6",
			"y": "3",
			"rx": "2"
		}],
		["path", { "d": "M22 3v18" }]
	]
};
__iconData$63.node;
function Gallery_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$63 }]));
}
// node_modules/@lucide/svelte/dist/icons/redo-2.svelte
var __iconData$62 = {
	"name": "redo-2",
	"size": 24,
	"node": [["path", { "d": "m15 14 5-5-5-5" }], ["path", { "d": "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" }]]
};
__iconData$62.node;
function Redo_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$62 }]));
}
// node_modules/@lucide/svelte/dist/icons/eye.svelte
var __iconData$61 = {
	"name": "eye",
	"size": 24,
	"node": [["path", { "d": "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" }], ["circle", {
		"cx": "12",
		"cy": "12",
		"r": "3"
	}]]
};
__iconData$61.node;
function Eye($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$61 }]));
}
// node_modules/@lucide/svelte/dist/icons/eye-off.svelte
var __iconData$60 = {
	"name": "eye-off",
	"size": 24,
	"node": [
		["path", { "d": "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" }],
		["path", { "d": "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
		["path", { "d": "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" }],
		["path", { "d": "m2 2 20 20" }]
	]
};
__iconData$60.node;
function Eye_off($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$60 }]));
}
// node_modules/@lucide/svelte/dist/icons/between-vertical-start.svelte
var __iconData$59 = {
	"name": "between-vertical-start",
	"size": 24,
	"node": [
		["rect", {
			"width": "7",
			"height": "13",
			"x": "3",
			"y": "8",
			"rx": "1"
		}],
		["path", { "d": "m15 2-3 3-3-3" }],
		["rect", {
			"width": "7",
			"height": "13",
			"x": "14",
			"y": "8",
			"rx": "1"
		}]
	]
};
__iconData$59.node;
function Between_vertical_start($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$59 }]));
}
// node_modules/@lucide/svelte/dist/icons/message-square-plus.svelte
var __iconData$58 = {
	"name": "message-square-plus",
	"size": 24,
	"node": [
		["path", { "d": "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }],
		["path", { "d": "M12 8v6" }],
		["path", { "d": "M9 11h6" }]
	]
};
__iconData$58.node;
function Message_square_plus($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$58 }]));
}
// node_modules/@lucide/svelte/dist/icons/ratio.svelte
var __iconData$57 = {
	"name": "ratio",
	"size": 24,
	"node": [["rect", {
		"width": "12",
		"height": "20",
		"x": "6",
		"y": "2",
		"rx": "2"
	}], ["rect", {
		"width": "20",
		"height": "12",
		"x": "2",
		"y": "6",
		"rx": "2"
	}]]
};
__iconData$57.node;
function Ratio($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$57 }]));
}
// node_modules/@lucide/svelte/dist/icons/ruler.svelte
var __iconData$56 = {
	"name": "ruler",
	"size": 24,
	"node": [
		["path", { "d": "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" }],
		["path", { "d": "m14.5 12.5 2-2" }],
		["path", { "d": "m11.5 9.5 2-2" }],
		["path", { "d": "m8.5 6.5 2-2" }],
		["path", { "d": "m17.5 15.5 2-2" }]
	]
};
__iconData$56.node;
function Ruler($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$56 }]));
}
// node_modules/@lucide/svelte/dist/icons/magnet.svelte
var __iconData$55 = {
	"name": "magnet",
	"size": 24,
	"node": [
		["path", { "d": "m12 15 4 4" }],
		["path", { "d": "M2.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.029-6.029a1 1 0 1 1 3 3l-6.029 6.029a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.365-6.367A1 1 0 0 0 8.716 4.282z" }],
		["path", { "d": "m5 8 4 4" }]
	]
};
__iconData$55.node;
function Magnet($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$55 }]));
}
// node_modules/@lucide/svelte/dist/icons/grid-2x2.svelte
var __iconData$54 = {
	"name": "grid-2x2",
	"size": 24,
	"node": [
		["path", { "d": "M12 3v18" }],
		["path", { "d": "M3 12h18" }],
		["rect", {
			"x": "3",
			"y": "3",
			"width": "18",
			"height": "18",
			"rx": "2"
		}]
	],
	"aliases": ["grid-2-x-2"]
};
__iconData$54.node;
function Grid_2x2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$54 }]));
}
// node_modules/@lucide/svelte/dist/icons/contrast.svelte
var __iconData$53 = {
	"name": "contrast",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "M12 18a6 6 0 0 0 0-12z" }]]
};
__iconData$53.node;
function Contrast($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$53 }]));
}
// node_modules/@lucide/svelte/dist/icons/drafting-compass.svelte
var __iconData$52 = {
	"name": "drafting-compass",
	"size": 24,
	"node": [
		["path", { "d": "m12.99 6.74 1.93 3.44" }],
		["path", { "d": "M19.136 12a10 10 0 0 1-14.271 0" }],
		["path", { "d": "m21 21-2.16-3.84" }],
		["path", { "d": "m3 21 8.02-14.26" }],
		["circle", {
			"cx": "12",
			"cy": "5",
			"r": "2"
		}]
	]
};
__iconData$52.node;
function Drafting_compass($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$52 }]));
}
// node_modules/@lucide/svelte/dist/icons/link-horizontal-broken.svelte
var __iconData$51 = {
	"name": "link-horizontal-broken",
	"size": 24,
	"node": [["path", { "d": "M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2" }]],
	"aliases": ["unlink-2"]
};
__iconData$51.node;
function Link_horizontal_broken($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$51 }]));
}
// node_modules/@lucide/svelte/dist/icons/crop.svelte
var __iconData$50 = {
	"name": "crop",
	"size": 24,
	"node": [["path", { "d": "M6 2v14a2 2 0 0 0 2 2h14" }], ["path", { "d": "M18 22V8a2 2 0 0 0-2-2H2" }]]
};
__iconData$50.node;
function Crop($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$50 }]));
}
// node_modules/@lucide/svelte/dist/icons/smartphone.svelte
var __iconData$49 = {
	"name": "smartphone",
	"size": 24,
	"node": [["rect", {
		"x": "6",
		"y": "2",
		"width": "12",
		"height": "20",
		"rx": "2",
		"ry": "2"
	}], ["path", { "d": "M12 18h.01" }]]
};
__iconData$49.node;
function Smartphone($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$49 }]));
}
// node_modules/@lucide/svelte/dist/icons/chevron-left.svelte
var __iconData$48 = {
	"name": "chevron-left",
	"size": 24,
	"node": [["path", { "d": "m15 18-6-6 6-6" }]]
};
__iconData$48.node;
function Chevron_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$48 }]));
}
// node_modules/@lucide/svelte/dist/icons/percent.svelte
var __iconData$47 = {
	"name": "percent",
	"size": 24,
	"node": [
		["line", {
			"x1": "19",
			"x2": "5",
			"y1": "5",
			"y2": "19"
		}],
		["circle", {
			"cx": "6.5",
			"cy": "6.5",
			"r": "2.5"
		}],
		["circle", {
			"cx": "17.5",
			"cy": "17.5",
			"r": "2.5"
		}]
	]
};
__iconData$47.node;
function Percent($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$47 }]));
}
// node_modules/@lucide/svelte/dist/icons/scan.svelte
var __iconData$46 = {
	"name": "scan",
	"size": 24,
	"node": [
		["path", { "d": "M3 7V5a2 2 0 0 1 2-2h2" }],
		["path", { "d": "M17 3h2a2 2 0 0 1 2 2v2" }],
		["path", { "d": "M21 17v2a2 2 0 0 1-2 2h-2" }],
		["path", { "d": "M7 21H5a2 2 0 0 1-2-2v-2" }]
	]
};
__iconData$46.node;
function Scan($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$46 }]));
}
// node_modules/@lucide/svelte/dist/icons/list-x.svelte
var __iconData$45 = {
	"name": "list-x",
	"size": 24,
	"node": [
		["path", { "d": "M16 5H3" }],
		["path", { "d": "M11 12H3" }],
		["path", { "d": "M16 19H3" }],
		["path", { "d": "m15.5 9.5 5 5" }],
		["path", { "d": "m20.5 9.5-5 5" }]
	]
};
__iconData$45.node;
function List_x($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$45 }]));
}
// src/lib/components/review/InspectionTools.svelte
function InspectionTools($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, close, kind, horizontal } = $$props;
		let advanced = false;
		const side = derived(() => app.device === "narrow" ? "top" : horizontal ? "bottom" : "right");
		const options = derived(() => prefs.guides);
		const presetButtons = [
			[
				"both",
				"Both",
				"5% and 10% margins"
			],
			[
				"action",
				"Action",
				"5% action safe"
			],
			[
				"title",
				"Title",
				"10% title safe"
			],
			[
				"custom",
				"Custom",
				"Custom margins"
			]
		];
		const crops = [
			["original", "Original"],
			["9:16", "9:16"],
			["4:5", "4:5"],
			["1:1", "1:1"],
			["16:9", "16:9"]
		];
		const grids = [[
			"thirds",
			Grid_3x3,
			"Rule of thirds"
		], [
			"centre",
			Grid_2x2,
			"Centre lines"
		]];
		const percent = (n) => n + "%";
		function choose(next) {
			options().preset = next;
			r.margins = true;
		}
		function link() {
			options().linked = !options().linked;
			if (options().linked) setMargin(options(), "top", options().custom.top);
			r.margins = true;
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (kind === "rulers") {
				$$renderer.push("<!--[0-->");
				ToolButton($$renderer, {
					label: "Pixel rulers",
					side: side(),
					"aria-pressed": r.rulers && options().units === "px",
					onclick: () => {
						options().units = "px";
						r.rulers = true;
						close();
					},
					children: ($$renderer) => {
						Ruler($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Percentage rulers",
					side: side(),
					"aria-pressed": r.rulers && options().units === "%",
					onclick: () => {
						options().units = "%";
						r.rulers = true;
						close();
					},
					children: ($$renderer) => {
						Percent($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Smart snapping",
					side: side(),
					"aria-pressed": options().snap,
					shortcut: "Q",
					hint: options().snap ? "Smart snapping on · Hold Alt during a drag to bypass" : "Turn on smart snapping",
					onclick: () => {
						options().snap = !options().snap;
						close();
					},
					children: ($$renderer) => {
						Magnet($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> <!--[-->`);
				const each_array = ensure_array_like(grids);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let [key, Icon, name] = each_array[$$index];
					ToolButton($$renderer, {
						label: name,
						side: side(),
						"aria-pressed": r.grid === key,
						onclick: () => {
							r.grid = r.grid === key ? "off" : key;
							close();
						},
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
				$$renderer.push(`<!--]--> `);
				ToolButton($$renderer, {
					label: "Measure or sample colour",
					side: side(),
					shortcut: "Alt",
					hint: r.player.playing ? "Pause to inspect" : "Click to sample colour · Drag to measure",
					"aria-pressed": r.probing,
					disabled: r.player.playing,
					onclick: () => {
						r.probe.arm();
						close();
					},
					children: ($$renderer) => {
						Drafting_compass($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Grayscale",
					shortcut: "⇧ D",
					side: side(),
					"aria-pressed": r.grayscale,
					onclick: () => {
						r.grayscale = !r.grayscale;
						close();
					},
					children: ($$renderer) => {
						Contrast($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (r.customGuides.lines.length) {
					$$renderer.push("<!--[0-->");
					ToolButton($$renderer, {
						label: "Clear custom guides",
						side: side(),
						onclick: () => {
							r.customGuides.clear();
							close();
						},
						children: ($$renderer) => {
							List_x($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else if (!advanced) {
				$$renderer.push("<!--[1-->");
				ToolButton($$renderer, {
					label: "Social - Vertical posts",
					side: side(),
					"aria-pressed": r.margins && options().preset === "narratives",
					onclick: () => {
						choose("narratives");
						close();
					},
					children: ($$renderer) => {
						$$renderer.push(`<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="5" y="1.8" width="14" height="20.4" rx="3"></rect><path d="M8 5h8v6a2 2 0 0 0-2 2v4H8Z" stroke-linejoin="round" fill="currentColor" fill-opacity=".16"></path></svg>`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Social ads",
					side: side(),
					"aria-pressed": r.margins && options().preset === "instagram",
					onclick: () => {
						choose("instagram");
						close();
					},
					children: ($$renderer) => {
						Smartphone($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "5% and 10% margins",
					side: side(),
					"aria-pressed": r.margins && options().preset === "both",
					onclick: () => {
						choose("both");
						close();
					},
					children: ($$renderer) => {
						Ratio($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Custom margins",
					side: side(),
					"aria-pressed": r.margins && options().preset === "custom",
					onclick: () => {
						choose("custom");
						advanced = true;
					},
					children: ($$renderer) => {
						Scan($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Customize safe zones",
					side: side(),
					onclick: () => advanced = true,
					children: ($$renderer) => {
						Sliders_horizontal($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else {
				$$renderer.push(`<!--[-1--><div class="inspector svelte-1ojfcvi" data-advanced=""><div class="row svelte-1ojfcvi">`);
				ToolButton($$renderer, {
					label: "Back to safe zones",
					class: "small",
					onclick: () => advanced = false,
					children: ($$renderer) => {
						Chevron_left($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> <b>Safe zones</b><span class="spacer"></span> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "btn",
					onclick: close,
					children: ($$renderer) => {
						$$renderer.push(`<!---->Done`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div> <div role="group" aria-label="Safe margin presets" class="preset svelte-1ojfcvi"><!--[-->`);
				const each_array_1 = ensure_array_like(presetButtons);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let [value, title, hint] = each_array_1[$$index_1];
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						"aria-pressed": r.margins && options().preset === value,
						"aria-label": hint,
						title: hint,
						onclick: () => choose(value),
						children: ($$renderer) => {
							$$renderer.push(`<!---->${escape_html(title)}`);
						},
						$$slots: { default: true }
					});
				}
				$$renderer.push(`<!--]--></div> `);
				if (!verticalPreset(options().preset)) {
					$$renderer.push(`<!--[0--><div class="row svelte-1ojfcvi">`);
					Crop($$renderer, {});
					$$renderer.push(`<!---->Crop preview<span class="spacer"></span> `);
					Choice($$renderer, {
						label: "Crop preview",
						options: crops,
						value: options().crop,
						onchange: (value) => {
							options().crop = value;
							r.margins = true;
						}
					});
					$$renderer.push(`<!----></div> `);
					if (options().preset === "custom") {
						$$renderer.push(`<!--[0--><div class="row svelte-1ojfcvi"><span class="fine">Custom margins</span><span class="spacer"></span> `);
						ToolButton($$renderer, {
							label: options().linked ? "Unlink edges" : "Match all edges to top",
							class: "small",
							"aria-pressed": options().linked,
							onclick: link,
							children: ($$renderer) => {
								if (options().linked) {
									$$renderer.push("<!--[0-->");
									Link_horizontal($$renderer, {});
								} else {
									$$renderer.push("<!--[-1-->");
									Link_horizontal_broken($$renderer, {});
								}
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						ToolButton($$renderer, {
							label: "Reset margins to 10%",
							class: "small",
							onclick: () => {
								options().custom = guideSettings().custom;
								r.margins = true;
							},
							children: ($$renderer) => {
								Rotate_ccw($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div> <!--[-->`);
						const each_array_2 = ensure_array_like(sides);
						for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
							let side = each_array_2[$$index_2];
							$$renderer.push(`<div class="control svelte-1ojfcvi"><span class="svelte-1ojfcvi">${escape_html(side)}</span> `);
							Range($$renderer, {
								label: side + " margin",
								value: options().custom[side],
								format: percent,
								max: 49,
								compact: true,
								oninput: (value) => {
									setMargin(options(), side, value);
									r.margins = true;
								}
							});
							$$renderer.push(`<!----> <span class="mono svelte-1ojfcvi">${escape_html(options().custom[side])}%</span></div>`);
						}
						$$renderer.push(`<!--]-->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="control svelte-1ojfcvi"><span class="svelte-1ojfcvi">Shade</span> `);
				Range($$renderer, {
					label: "Outside shading",
					format: percent,
					max: 80,
					compact: true,
					oninput: () => r.margins = true,
					get value() {
						return options().dim;
					},
					set value($$value) {
						options().dim = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----> <span class="mono svelte-1ojfcvi">${escape_html(options().dim)}%</span></div></div>`);
			}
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
// src/lib/components/review/GuideTool.svelte
function GuideTool($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, horizontal = false } = $$props;
		const side = derived(() => app.device !== "narrow" && horizontal ? "left" : "top");
		const names = {
			narratives: "Social - Vertical posts",
			instagram: "Social ads",
			both: "5% and 10%",
			action: "5% action",
			title: "10% title",
			custom: "Custom"
		};
		{
			function children($$renderer, held, open, id) {
				ToolButton($$renderer, {
					class: "tool",
					label: "Safe zones",
					side: side(),
					"aria-pressed": r.margins,
					flyoutOnHover: app.device !== "narrow",
					"aria-haspopup": "dialog",
					"aria-expanded": open,
					"aria-controls": open ? id : void 0,
					hint: "Safe zones · " + names[prefs.guides.preset],
					onclick: (e) => {
						if (!held || e.detail === 0) r.toggleAid("margins");
					},
					children: ($$renderer) => {
						Ratio($$renderer, {});
					},
					$$slots: { default: true }
				});
			}
			function items($$renderer, close) {
				InspectionTools($$renderer, {
					r,
					close,
					kind: "safe",
					horizontal
				});
			}
			QuickTools($$renderer, {
				label: "Safe zone presets",
				horizontal,
				children,
				items,
				$$slots: {
					default: true,
					items: true
				}
			});
		}
		$$renderer.push(`<!----> `);
		{
			function children($$renderer, held, open, id) {
				ToolButton($$renderer, {
					class: "tool",
					label: "Rulers",
					side: side(),
					"aria-pressed": r.rulers,
					flyoutOnHover: app.device !== "narrow",
					"aria-haspopup": "dialog",
					"aria-expanded": open,
					"aria-controls": open ? id : void 0,
					hint: "Rulers · Drag from the top or left for a guide",
					onclick: (e) => {
						if (!held || e.detail === 0) r.toggleAid("rulers");
					},
					children: ($$renderer) => {
						Ruler($$renderer, {});
					},
					$$slots: { default: true }
				});
			}
			function items($$renderer, close) {
				InspectionTools($$renderer, {
					r,
					close,
					kind: "rulers",
					horizontal
				});
			}
			QuickTools($$renderer, {
				label: "Ruler and grid options",
				horizontal,
				children,
				items,
				$$slots: {
					default: true,
					items: true
				}
			});
		}
		$$renderer.push(`<!---->`);
	});
}
// src/lib/components/review/Tools.svelte
function Tools($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, horizontal = false } = $$props;
		const m = derived(() => r.mark);
		const p = derived(() => r.player);
		const film = derived(() => r.visible("filmstrip"));
		const railTools = tools.filter((t) => t !== "hand" && t !== "zoom");
		const favorite = derived(() => prefs.favoritesTools.filter((t) => railTools.includes(t)));
		const ordered = derived(() => [...favorite(), ...railTools.filter((t) => !favorite().includes(t))]);
		const showKeys = derived(() => prefs.showToolKeys);
		const slots = derived(() => groupedTools(app.device === "narrow" ? [
			m().tool,
			...favorite(),
			"select",
			"pen",
			"text",
			...railTools
		] : ordered(), m().tool, prefs.toolMembers));
		const toolKey = (t) => t === "ellipse" && !r.still && p().start != null ? void 0 : shortcut(t);
		function moveUp(i) {
			const next = [...favorite()];
			[next[i - 1], next[i]] = [next[i], next[i - 1]];
			prefs.favoritesTools = next;
		}
		function tool($$renderer, t, held = false, groupName = "", open = false, panelId = "") {
			const cue = t === "select" && m().tool === t ? r.navigationCue : null;
			const Icon = cue ? navigationIcon(cue.icon) : symbols[t];
			const key = toolKey(t);
			ToolButton($$renderer, {
				class: "tool",
				side: app.device === "narrow" || groupName ? "top" : horizontal ? "bottom" : "right",
				label: key ? toolNames[t] + " (" + key + ")" : toolNames[t],
				hint: t === "select" ? "Select · Middle-drag to pan · Scroll to zoom" : t === "pen" ? "Pen · Ctrl-drag for a straight line" + (prefs.brushPreview ? " · " + prefs.brushSizeKey + "-drag to resize" : "") : prefs.brushPreview && hasBrushTip(t) ? toolNames[t] + " · " + prefs.brushSizeKey + "-drag to resize" : groupName ? toolNames[t] + " · Hover or click for " + groupName.toLowerCase() : toolNames[t],
				shortcut: key,
				"data-tool": t,
				flyoutOnHover: !!groupName && app.device !== "narrow",
				"aria-haspopup": groupName ? "dialog" : void 0,
				"aria-expanded": groupName ? open : void 0,
				"aria-controls": open ? panelId : void 0,
				"aria-pressed": m().tool === t,
				onclick: (e) => {
					if (!held || e.detail === 0) m().choose(m().tool === t ? "select" : t);
				},
				children: ($$renderer) => {
					if (Icon) {
						$$renderer.push("<!--[-->");
						Icon($$renderer, {});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(` `);
					if (showKeys() && key) {
						$$renderer.push("<!--[0-->");
						Kbd($$renderer, {
							class: "tool-key",
							"aria-hidden": "true",
							children: ($$renderer) => {
								$$renderer.push(`<!---->${escape_html(key)}`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
		}
		$$renderer.push(`<div${attr_class("rail svelte-k9lg70", void 0, {
			"audio": r.audio,
			"horizontal": horizontal,
			"split-aids": r.aids
		})}><div class="tool-list svelte-k9lg70">`);
		if (r.audio) {
			$$renderer.push("<!--[0-->");
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				title: "Time marker",
				"aria-label": "Time marker",
				"aria-pressed": !p().rangeMode,
				onclick: () => p().rangeMode = false,
				children: ($$renderer) => {
					Mouse_pointer_2($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				title: "Select time range",
				"aria-label": "Select time range",
				"aria-pressed": p().rangeMode,
				onclick: () => p().rangeMode = true,
				children: ($$renderer) => {
					Between_vertical_start($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array = ensure_array_like(app.device === "narrow" ? slots().slice(0, 3) : slots());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let slot = each_array[$$index];
				$$renderer.push(`<div class="svelte-k9lg70">`);
				if (slot.family) {
					$$renderer.push("<!--[0-->");
					const family = slot.family;
					{
						function children($$renderer, held, open, id) {
							tool($$renderer, slot.tool, held, family.name, open, id);
						}
						ToolGroup($$renderer, {
							family,
							tool: slot.tool,
							toolKey,
							horizontal,
							choose: (t) => m().choose(t),
							children,
							$$slots: { default: true }
						});
					}
				} else {
					$$renderer.push("<!--[-1-->");
					tool($$renderer, slot.tool);
				}
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (r.noteOnRail) {
			$$renderer.push("<!--[0-->");
			ToolButton($$renderer, {
				class: "tool",
				label: "Add note",
				shortcut: "C",
				side: app.device === "narrow" ? "top" : horizontal ? "bottom" : "right",
				onclick: () => r.write(),
				children: ($$renderer) => {
					Message_square_plus($$renderer, {});
					$$renderer.push(`<!---->`);
					if (showKeys()) {
						$$renderer.push("<!--[0-->");
						Kbd($$renderer, {
							class: "tool-key",
							"aria-hidden": "true",
							children: ($$renderer) => {
								$$renderer.push(`<!---->C`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!r.audio) {
			$$renderer.push("<!--[0-->");
			if (r.aids) {
				$$renderer.push("<!--[0-->");
				GuideTool($$renderer, {
					r,
					horizontal
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			{
				function trigger($$renderer) {
					Ellipsis($$renderer, {});
				}
				function children($$renderer, close) {
					$$renderer.push(`<span class="kicker">Tools · Star to move up</span> <!--[-->`);
					const each_array_1 = ensure_array_like(ordered());
					for (let j = 0, $$length = each_array_1.length; j < $$length; j++) {
						let t = each_array_1[j];
						const Icon = symbols[t];
						const key = toolKey(t);
						$$renderer.push(`<div class="tool-item svelte-k9lg70">`);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item" + (m().tool === t ? " chosen" : ""),
							onclick: () => {
								m().choose(t);
								close();
							},
							children: ($$renderer) => {
								if (Icon) {
									$$renderer.push("<!--[-->");
									Icon($$renderer, {});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								$$renderer.push(`${escape_html(toolNames[t])}<span class="spacer"></span>`);
								if (key) {
									$$renderer.push("<!--[0-->");
									Kbd($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(key)}`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (j > 0 && favorite().includes(t)) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon small",
								"aria-label": "Move " + toolNames[t] + " up",
								onclick: () => moveUp(j),
								children: ($$renderer) => {
									Chevron_up($$renderer, {});
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon",
							"aria-label": "Favourite " + toolNames[t],
							title: "Favourite " + toolNames[t],
							"aria-pressed": favorite().includes(t),
							onclick: () => switchFavorite(prefs.favoritesTools, t),
							children: ($$renderer) => {
								Star($$renderer, { fill: favorite().includes(t) ? "currentColor" : "none" });
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div>`);
					}
					$$renderer.push(`<!--]-->`);
				}
				Menu$1($$renderer, {
					label: "All tools and favourites",
					align: "left",
					width: 262,
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
			$$renderer.push(`<!----> `);
			Separator($$renderer, { class: "separator" });
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				title: "Undo (Ctrl Z)",
				"aria-label": "Undo",
				disabled: !m().canUndo,
				onclick: () => m().undo(),
				children: ($$renderer) => {
					Undo_2($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				title: "Redo (Ctrl Shift Z)",
				"aria-label": "Redo",
				disabled: !m().canRedo,
				onclick: () => m().redo(),
				children: ($$renderer) => {
					Redo_2($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon hide",
				title: m().show ? "Hide marks (M)" : "Show marks (M)",
				"aria-label": m().show ? "Hide marks" : "Show marks",
				onclick: () => m().show = !m().show,
				children: ($$renderer) => {
					if (m().show) {
						$$renderer.push("<!--[0-->");
						Eye($$renderer, {});
					} else {
						$$renderer.push("<!--[-1-->");
						Eye_off($$renderer, {});
					}
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (r.layout.filmstrip !== "hidden" && !r.cinema) {
			$$renderer.push("<!--[0-->");
			ToolButton($$renderer, {
				class: "film-toggle",
				side: app.device === "narrow" ? "top" : "right",
				label: film() ? "Hide filmstrip" : "Show filmstrip",
				"aria-expanded": film(),
				"aria-controls": film() ? "project-filmstrip" : void 0,
				onclick: () => r.toggle("filmstrip", !film()),
				children: ($$renderer) => {
					Gallery_horizontal($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		PinToggle($$renderer, { panel: "tools" });
		$$renderer.push(`<!----> `);
		if (r.layout.tools === "auto") {
			$$renderer.push("<!--[0-->");
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small",
				title: "Close tools",
				"aria-label": "Close tools",
				onclick: () => r.toggle("tools", false),
				children: ($$renderer) => {
					X($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// src/lib/components/review/ToolDock.svelte
function ToolDock($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const options = [
			[
				"left",
				"Dock left",
				Panel_left
			],
			[
				"top",
				"Dock at top",
				Panel_top
			],
			[
				"float",
				"Float toolbar",
				Move
			]
		];
		let drag = null;
		let preview = null;
		const isRow = () => prefs.toolDock === "top" || prefs.toolDock === "float" && prefs.toolRow;
		const spanX = derived(() => 0);
		const spanY = derived(() => 0);
		const at = derived(() => preview ? toolPosition("float", preview.x, preview.y, spanX(), spanY()) : toolPosition(prefs.toolDock, prefs.toolX, prefs.toolY, spanX(), spanY()));
		function choose(dock) {
			if (dock === "float") prefs.toolRow = isRow();
			prefs.toolDock = dock;
			r.wake();
		}
		function cancel(e) {
			if (!drag || e && drag.id !== e.pointerId) return;
			const { handle, id } = drag;
			drag = null;
			preview = null;
			r.movingTools = false;
			if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
		}
		onDestroy(() => cancel());
		$$renderer.push(`<div class="reach svelte-10qm2p4">`);
		if (preview) $$renderer.push(`<!--[0--><span${attr_class("snap left svelte-10qm2p4", void 0, { "active": preview.dock === "left" })}></span> <span${attr_class("snap top svelte-10qm2p4", void 0, { "active": preview.dock === "top" })}></span>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <aside data-chrome="tools"${attr("data-dock", prefs.toolDock)} aria-label="Review tools"${attr_class("dock svelte-10qm2p4", void 0, {
			"row": isRow(),
			"dragging": !!preview
		})}${attr_style("", { transform: "translate3d(" + at().x + "px," + at().y + "px,0)" })}><div class="grip svelte-10qm2p4" role="group" aria-label="Toolbar position">`);
		{
			function trigger($$renderer) {
				Grip_horizontal($$renderer, {});
			}
			function children($$renderer, close) {
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like(options);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let [where, name, Icon] = each_array[$$index];
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "menu-item",
						"aria-pressed": prefs.toolDock === where,
						onclick: () => {
							choose(where);
							close();
						},
						children: ($$renderer) => {
							if (Icon) {
								$$renderer.push("<!--[-->");
								Icon($$renderer, {});
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
							$$renderer.push(`${escape_html(name)}`);
						},
						$$slots: { default: true }
					});
				}
				$$renderer.push(`<!--]--> <p class="fine">Hold Shift while dragging to skip snapping.</p>`);
			}
			Menu$1($$renderer, {
				label: "Move toolbar · Drag or click to dock",
				align: "left",
				width: 210,
				class: "icon dock-handle",
				trigger,
				children,
				$$slots: {
					trigger: true,
					default: true
				}
			});
		}
		$$renderer.push(`<!----></div> `);
		Tools($$renderer, {
			r,
			horizontal: isRow()
		});
		$$renderer.push(`<!----></aside></div>`);
	});
}
// src/lib/components/review/ProbeReadout.svelte
function ProbeReadout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i, view } = $$props;
		const reading = derived(() => r.probe.reading?.slot === i ? r.probe.reading : null);
		const start = derived(() => reading() && toScreen(reading().start, view));
		const end = derived(() => reading() && toScreen(reading().end, view));
		const distance = derived(() => reading()?.ruler ? measurement(reading().start, reading().end) : null);
		const value = derived(() => distance() ? distance().length + " px · " + distance().angle + "°" : reading()?.color);
		const copy = derived(() => distance() ? value() + " · " + distance().width + " × " + distance().height + " px" : value());
		const label = derived(() => distance() ? "Copy measurement" : "Copy colour before grayscale (display estimate)");
		const promptPane = derived(() => r.double && r.display === "blink" ? r.blink : r.double && r.display === "wipe" && r.divider < 50 ? 1 : 0);
		const tracking = derived(() => r.probe.dragging);
		const barTop = derived(() => r.rulerSize ? Math.max(0, view.height / 2 - view.y * view.scale) - r.rulerSize + "px" : void 0);
		if (r.probe.armed && i === promptPane()) {
			$$renderer.push(`<!--[0--><div${attr_class("probe prompt svelte-78fh4v", void 0, { "inbar": !!r.rulerSize })} role="status"${attr_style("", { top: barTop() })}>`);
			Ruler($$renderer, { size: 15 });
			$$renderer.push(`<!---->Click for colour · Drag to measure</div>`);
		} else if (reading() && start() && end()) {
			$$renderer.push(`<!--[1--><svg class="probe svelte-78fh4v" aria-hidden="true" width="100%" height="100%" fill="none"><!--[-->`);
			const each_array = ensure_array_like(["#06080cce", "#fff"]);
			for (let layer = 0, $$length = each_array.length; layer < $$length; layer++) {
				let color = each_array[layer];
				$$renderer.push(`<g${attr("stroke", color)}${attr("stroke-width", layer ? 1.25 : 3.25)}>`);
				if (distance()) $$renderer.push(`<!--[0--><line${attr("x1", start()[0])}${attr("y1", start()[1])}${attr("x2", end()[0])}${attr("y2", end()[1])}></line><circle${attr("cx", start()[0])}${attr("cy", start()[1])} r="3.5"></circle>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--><circle${attr("cx", end()[0])}${attr("cy", end()[1])} r="4.5"></circle></g>`);
			}
			$$renderer.push(`<!--]--></svg>`);
			if (distance() || !tracking()) {
				$$renderer.push(`<!--[0--><div${attr_class("probe result mono svelte-78fh4v", void 0, {
					"tracking": tracking(),
					"inbar": !!r.rulerSize
				})} role="group" aria-label="Frame inspection"${attr_style("", {
					left: r.rulerSize ? "50%" : Math.max(6, Math.min(view.width - 196, end()[0] - 92)) + "px",
					top: barTop() ?? Math.max(6, Math.min(view.height - 42, end()[1] > 62 ? end()[1] - 54 : end()[1] + 18)) + "px"
				})}>`);
				if (distance()) {
					$$renderer.push("<!--[0-->");
					Ruler($$renderer, { size: 15 });
				} else if (reading().color) $$renderer.push(`<!--[1--><span class="swatch svelte-78fh4v"${attr_style("", { background: reading().color })}></span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (value() && !tracking()) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						variant: "ghost",
						size: "room",
						class: "copy",
						"aria-label": label() + " · " + copy(),
						title: label(),
						onpointerdown: (e) => e.stopPropagation(),
						onclick: () => r.copy(copy()),
						children: ($$renderer) => {
							$$renderer.push(`<!---->${escape_html(reading().color ? "≈ " + value() : value())}`);
							Copy($$renderer, { size: 14 });
							$$renderer.push(`<!---->`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push(`<!--[-1--><span>${escape_html(value() ?? "Sample unavailable")}</span>`);
				$$renderer.push(`<!--]--> `);
				if (!tracking()) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						variant: "ghost",
						size: "room",
						class: "dismiss",
						title: "Dismiss inspection (Esc)",
						"aria-label": "Dismiss inspection",
						onpointerdown: (e) => e.stopPropagation(),
						onclick: () => r.probe.clear(),
						children: ($$renderer) => {
							X($$renderer, { size: 15 });
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/components/review/RulerOverlay.svelte
function RulerOverlay($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const hintId = props_id($$renderer);
		let { r, i } = $$props;
		const view = derived(() => r.getView(i));
		const guides = derived(() => r.customGuides);
		const units = derived(() => prefs.guides.units);
		const scales = derived(() => rulerTicks(view(), units()));
		const size = derived(() => r.rulerSize);
		const x = derived(() => scales().x);
		const y = derived(() => scales().y);
		derived(() => r.mark.tool !== "select" || r.probing || r.mark.inline);
		const lines = derived(() => guides().visible.map((line) => {
			const s = scales()[line.axis];
			const at = guidePosition(s, line.fraction) - s.from;
			return {
				...line,
				at,
				span: s.span,
				label: guideLabel(line.fraction, s.pixels, units())
			};
		}).filter((line) => line.at >= 0 && line.at <= line.span));
		const names = {
			x: "Vertical",
			y: "Horizontal"
		};
		let hover = null;
		let focus = null;
		const active = derived(() => lines().find((line) => line.id === (guides().draft?.id ?? hover ?? focus)));
		const removing = derived(() => guides().draft && guides().draft.fraction < 0 && guides().lines.some((line) => line.id === guides().draft?.id));
		const coordinate = (e, axis, box) => axis === "x" ? e.clientX - box.left : e.clientY - box.top;
		let snap = null;
		const lock = derived(() => guides().draft && snap?.[guides().draft.axis]);
		let drag = null;
		function move(e) {
			if (!drag || drag.pointer !== e.pointerId) return;
			e.stopPropagation();
			const { axis, start, offset, box, existing } = drag;
			const at = coordinate(e, axis, box);
			if (existing && at === start) {
				snap?.clear();
				guides().move(guides().lines.find((line) => line.id === guides().draft?.id)?.fraction ?? null);
				return;
			}
			const scale = scales()[axis];
			const position = at + offset;
			const fraction = guideFraction(scale, position, units(), e.shiftKey);
			if (fraction == null || e.altKey || e.shiftKey) snap?.clear();
			else snap?.align(axis, [(position - scale.origin) / scale.length]);
			guides().move(snap?.[axis]?.at ?? fraction);
		}
		function finish(e, commit = false) {
			if (!drag || e && drag.pointer !== e.pointerId) return;
			drag.pointer;
			if (commit && e) move(e);
			drag = null;
			snap = null;
			if (commit) focusHandle(guides().commit());
			else guides().draft = null;
			hover = null;
			r.wake();
		}
		function focusHandle(id) {
			if (id == null) return;
			(/* @__PURE__ */ tick()).then(() => void 0);
		}
		function addCentered(e, axis) {
			if (e.detail || guides().draft) return;
			const s = scales()[axis];
			guides().begin(axis);
			guides().move(guideFraction(s, (s.from + s.to) / 2, units()));
			focusHandle(guides().commit());
		}
		function adjust(e, line) {
			if (guides().draft) return;
			const n = line.axis === "x" ? scales().x.pixels : scales().y.pixels;
			const step = (e.shiftKey ? 10 : 1) / (units() === "px" ? n : 1e3);
			if (e.key === "Delete" || e.key === "Backspace") guides().remove(line.id);
			else if (/^Arrow(Left|Right|Down|Up)$/.test(e.key)) {
				const sign = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1;
				guides().begin(line.axis, line);
				guides().move(Math.max(0, Math.min(1, line.fraction + step * sign)));
				guides().commit();
			} else return;
			e.preventDefault();
			e.stopPropagation();
		}
		onDestroy(() => finish());
		$$renderer.push(`<div class="ruler-layer svelte-1kvthd1" role="group" aria-label="Rulers and custom guides"${attr("data-rulers", units())}${attr("data-grab", guides().draft?.axis ?? (hover && active() ? active().axis : void 0))}>`);
		if (x().span > 0 && y().span > 0) {
			$$renderer.push(`<!--[0--><div class="frame svelte-1kvthd1"${attr_style("", {
				left: x().from + "px",
				top: y().from + "px",
				width: x().span + "px",
				height: y().span + "px"
			})}><span class="sr-only"${attr("id", hintId)}>Drag to move. Arrow keys nudge. Delete or drag back to the ruler to remove.</span> `);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: removing() ? "unit removing" : "unit",
				"aria-label": removing() ? "Release to remove guide" : units() === "px" ? "Use percentage rulers" : "Use pixel rulers",
				onclick: () => prefs.guides.units = units() === "px" ? "%" : "px",
				children: ($$renderer) => {
					if (removing()) {
						$$renderer.push("<!--[0-->");
						Trash($$renderer, { size: 14 });
					} else $$renderer.push(`<!--[-1-->${escape_html(units())}`);
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: "bar top",
				"data-ruler-bar": "top",
				"data-tooltip-trigger": "inline",
				"aria-label": "Drag down to add a horizontal guide",
				onclick: (e) => addCentered(e, "y"),
				children: ($$renderer) => {
					$$renderer.push(`<svg class="size-full svelte-1kvthd1" aria-hidden="true" width="100%" height="100%"><!--[-->`);
					const each_array = ensure_array_like(x().ticks);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let tick = each_array[$$index];
						const a = tick.at - x().from;
						$$renderer.push(`<path${attr("d", "M" + a + " " + size() + (tick.label ? "v-8" : "v-4"))} class="svelte-1kvthd1"></path>`);
						if (tick.label && a < x().span - 35) $$renderer.push(`<!--[0--><text${attr("x", a + 3)}${attr("y", size() - 10)} class="svelte-1kvthd1">${escape_html(tick.label)}</text>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--></svg> `);
					if (x().span > 125 && !guides().draft) $$renderer.push(`<!--[0--><span class="hint svelte-1kvthd1">Drag ↓</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: "bar left",
				"data-ruler-bar": "left",
				"data-tooltip-trigger": "inline",
				"aria-label": "Drag right to add a vertical guide",
				onclick: (e) => addCentered(e, "x"),
				children: ($$renderer) => {
					$$renderer.push(`<svg class="size-full svelte-1kvthd1" aria-hidden="true" width="100%" height="100%"><!--[-->`);
					const each_array_1 = ensure_array_like(y().ticks);
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let tick = each_array_1[$$index_1];
						const a = tick.at - y().from;
						$$renderer.push(`<path${attr("d", "M" + size() + " " + a + (tick.label ? "h-8" : "h-4"))} class="svelte-1kvthd1"></path>`);
						if (tick.label && a > 34) $$renderer.push(`<!--[0--><text${attr("transform", "translate(" + (size() - 10) + " " + (a - 3) + ") rotate(-90)")} class="svelte-1kvthd1">${escape_html(tick.label)}</text>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--></svg> `);
					if (y().span > 125 && !guides().draft) $$renderer.push(`<!--[0--><span class="hint svelte-1kvthd1">Drag →</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <div class="guides svelte-1kvthd1" aria-hidden="true"><!--[-->`);
			const each_array_2 = ensure_array_like(lines());
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let line = each_array_2[$$index_2];
				$$renderer.push(`<span${attr_class("line svelte-1kvthd1", void 0, {
					"vertical": line.axis === "x",
					"hot": active()?.id === line.id,
					"locked": active()?.id === line.id && !!lock()
				})}${attr("data-custom-guide", line.axis)}${attr_style("", { "--at": line.at + "px" })}></span>`);
			}
			$$renderer.push(`<!--]--></div> <!--[-->`);
			const each_array_3 = ensure_array_like(lines());
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let line = each_array_3[$$index_3];
				Button($$renderer, {
					variant: "ghost",
					size: "room",
					class: ["handle", {
						vertical: line.axis === "x",
						hot: active()?.id === line.id
					}],
					style: "--at:" + line.at + "px",
					"data-guide-handle": line.id,
					"data-tooltip-trigger": "inline",
					"aria-label": names[line.axis] + " guide · " + line.label,
					"aria-describedby": hintId,
					onfocus: () => focus = line.id,
					onblur: () => focus = null,
					onkeydown: (e) => adjust(e, line),
					ondblclick: () => guides().remove(line.id)
				});
			}
			$$renderer.push(`<!--]--> `);
			if (active() && active().span > 66) {
				$$renderer.push(`<!--[0--><output${attr_class("readout svelte-1kvthd1", void 0, { "vertical": active().axis === "x" })} aria-live="off"${attr("data-snapped", lock()?.kind)}${attr_style("", { "--at": Math.max(34, Math.min(active().span - 34, active().at)) + "px" })}>`);
				if (lock()) {
					$$renderer.push("<!--[0-->");
					Magnet($$renderer, { size: 12 });
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->${escape_html(active().label)}</output>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (r.probe.active) {
			$$renderer.push("<!--[0-->");
			ProbeReadout($$renderer, {
				r,
				i,
				view: view()
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// src/lib/scrub.js
/**
* Bits UI enumerates its slider steps and snaps an invalid value through
* onValueChange. A raw media clock is rarely an exact step, so reflecting it
* directly can seek the player on every timeupdate. Keep both players on a
* fixed integer scale and convert to seconds only for user input.
* @param {number} duration
*/
function timelineScale(duration) {
	const max = 2e3;
	const span = Number.isFinite(duration) && duration > 0 ? duration : 0;
	return {
		max,
		/** @param {number} seconds */
		position(seconds) {
			if (!span || !Number.isFinite(seconds)) return 0;
			return Math.round(max * Math.min(1, Math.max(0, seconds / span)));
		},
		/** @param {number} unit */
		seconds(unit) {
			return span * Math.min(1, Math.max(0, unit / max));
		}
	};
}
// src/lib/components/review/PictureViewMenu.svelte
function PictureViewMenu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i, children } = $$props;
		const attached = derived(() => i === 1 ? r.external : void 0);
		const v = derived(() => attached() ? attached().version : r.versionAt(i));
		if (Context_menu_content) {
			$$renderer.push("<!--[-->");
			Context_menu_content($$renderer, {
				class: "pop room-context",
				preventScroll: false,
				collisionPadding: 8,
				onCloseAutoFocus: (e) => e.preventDefault(),
				children: ($$renderer) => {
					if (v()) {
						$$renderer.push("<!--[0-->");
						FileActions($$renderer, {
							pid: r.pid,
							aid: attached()?.aid ?? r.aid,
							v: v(),
							owner: r.owner,
							reference: !!i && r.reference,
							heading: true,
							time: r.still || attached() ? null : r.player.at(i),
							copyLink: () => r.copy()
						});
					} else {
						$$renderer.push("<!--[-1-->");
						if (Context_menu_label) {
							$$renderer.push("<!--[-->");
							Context_menu_label($$renderer, {
								class: "kicker",
								children: ($$renderer) => {
									$$renderer.push(`<!---->Browser-only reference`);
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
								onSelect: () => r.copy(attached()?.title),
								children: ($$renderer) => {
									Link_horizontal($$renderer, {});
									$$renderer.push(`<!---->Copy name`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					}
					$$renderer.push(`<!--]--> `);
					if (children) {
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
						children($$renderer);
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (r.cameras[r.lock ? 0 : i] || r.detail >= 0) {
						$$renderer.push("<!--[0-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.fit(),
								children: ($$renderer) => {
									Scan($$renderer, {});
									$$renderer.push(`<!---->Reset view`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->0`);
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
// src/lib/components/review/FrameGuides.svelte
function line($$renderer, d, dash) {
	if (d) $$renderer.push(`<!--[0--><g${attr("stroke-dasharray", dash)}><path${attr("d", d)} stroke="#000" stroke-opacity=".5" stroke-width="2.5"></path><path${attr("d", d)} stroke="#fff" stroke-opacity=".86" stroke-width="1"></path></g>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]-->`);
}
function FrameGuides($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { guide, view, grid, settings = guideSettings() } = $$props;
		const lines = derived(() => grid ?? (guide === "margins" ? "off" : guide));
		const geo = derived(() => guideGeometry(view, lines(), guide === "margins", settings));
		$$renderer.push(`<svg aria-hidden="true" width="100%" height="100%" fill="none"${attr("data-guide", guide)}${attr("data-preset", guide === "margins" ? settings.preset : void 0)}${attr("data-grid", lines())} class="svelte-13u4oc5">`);
		if (geo().shadePath && settings.dim) $$renderer.push(`<!--[0--><path${attr("d", geo().shadePath)} fill="black"${attr("fill-opacity", settings.dim / 100)} fill-rule="evenodd"></path>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		line($$renderer, geo().cropPath);
		$$renderer.push(`<!---->`);
		line($$renderer, geo().gridPath);
		$$renderer.push(`<!---->`);
		if (geo().marginPath && settings.preset === "narratives") $$renderer.push(`<!--[0--><path${attr("d", geo().marginPath)} stroke="#071417" stroke-opacity=".46" stroke-width="3"></path><path${attr("d", geo().marginPath)} stroke="#42e4dc" stroke-opacity=".96" stroke-width="1.5"></path>`);
		else {
			$$renderer.push("<!--[-1-->");
			line($$renderer, geo().marginPath, "6 4");
		}
		$$renderer.push(`<!--]--></svg>`);
	});
}
// src/lib/components/review/ReferencePane.svelte
function ReferencePane($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, source } = $$props;
		const view = derived(() => r.getView(1));
		const pyramid = derived(() => source.version?.image ?? source.version?.pair);
		let local = "";
		const src = derived(() => source.version ? media(r.pid, source.aid, source.version.file) : local);
		let video = void 0;
		let duration = 0;
		derived(() => timelineScale(duration));
		const cue = derived(() => r.navigationCue?.slot === 1 ? r.navigationCue.icon : null);
		const cursor = derived(() => r.probing && !cue() ? "crosshair" : canvasCursor(r.mark.tool === "hand" || r.mark.tool === "zoom" ? r.mark.tool : "select", cue()));
		function cancelInteraction() {
			r.navigation.clear(1);
			if (r.probe.reading?.slot === 1 || r.probe.armed) r.probe.clear();
		}
		onDestroy(cancelInteraction);
		if (Context_menu) {
			$$renderer.push("<!--[-->");
			Context_menu($$renderer, {
				onOpenChange: (open) => {
					if (!open) return;
					cancelInteraction();
					if (!r.still) r.player.pause();
				},
				children: ($$renderer) => {
					if (Context_menu_trigger) {
						$$renderer.push("<!--[-->");
						Context_menu_trigger($$renderer, {
							class: "absolute inset-0 block",
							children: ($$renderer) => {
								$$renderer.push(`<div class="reference-plane svelte-kpv6h4" role="group"${attr("aria-label", "Reference · " + source.title)}${attr_style("", { cursor })}>`);
								if (pyramid()) $$renderer.push(`<!--[0--><canvas data-probe-source="" class="svelte-kpv6h4"${attr_style("", { filter: r.aids && r.grayscale ? "grayscale(1)" : void 0 })}></canvas>`);
								else if (src()) {
									$$renderer.push(`<!--[1--><div class="picture svelte-kpv6h4"${attr_style("", {
										filter: r.aids && r.grayscale ? "grayscale(1)" : void 0,
										width: view().w * view().scale + "px",
										height: view().h * view().scale + "px",
										transform: "translate3d(" + (view().width / 2 - view().x * view().scale) + "px," + (view().height / 2 - view().y * view().scale) + "px,0)"
									})}>`);
									if (source.video) $$renderer.push(`<!--[0--><video data-probe-source=""${attr("src", src())} muted="" playsinline="" preload="auto" class="svelte-kpv6h4"></video>`);
									else $$renderer.push(`<!--[-1--><img data-probe-source=""${attr("src", src())}${attr("alt", source.title)} class="svelte-kpv6h4" onload="this.__e=event" onerror="this.__e=event"/>`);
									$$renderer.push(`<!--]--></div>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (r.aids && r.guide !== "off" && true) {
									$$renderer.push("<!--[0-->");
									FrameGuides($$renderer, {
										view: view(),
										guide: r.guide,
										grid: r.grid,
										settings: prefs.guides
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (r.aids && !r.rulers && r.probe.active) {
									$$renderer.push("<!--[0-->");
									ProbeReadout($$renderer, {
										r,
										i: 1,
										view: view()
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></div>`);
							},
							$$slots: { default: true }
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(` `);
					PictureViewMenu($$renderer, {
						r,
						i: 1
					});
					$$renderer.push(`<!---->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		$$renderer.push(` `);
		if (r.still && video);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/@lucide/svelte/dist/icons/arrow-left-right.svelte
var __iconData$44 = {
	"name": "arrow-left-right",
	"size": 24,
	"node": [
		["path", { "d": "M8 3 4 7l4 4" }],
		["path", { "d": "M4 7h16" }],
		["path", { "d": "m16 21 4-4-4-4" }],
		["path", { "d": "M20 17H4" }]
	]
};
__iconData$44.node;
function Arrow_left_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$44 }]));
}
// src/lib/components/review/QuickVersion.svelte
function QuickVersion($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const target = derived(() => r.alternate);
		if (target() != null) {
			$$renderer.push("<!--[0-->");
			ToolButton($$renderer, {
				label: "Switch to v" + target(),
				hint: "Switch v" + r.left.n + " ↔ v" + target(),
				side: "bottom",
				shortcut: r.double ? "⇧ S" : "S",
				class: "quick-version",
				disabled: r.mark.saving,
				onclick: () => r.switchVersion(target()),
				children: ($$renderer) => {
					Arrow_left_right($$renderer, {});
					$$renderer.push(`<!----><span>v${escape_html(target())}</span>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <span class="sr-only" aria-live="polite" aria-atomic="true">Viewing version ${escape_html(r.left.n)}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/is.js
function isFunction(value) {
	return typeof value === "function";
}
function isObject(value) {
	return value !== null && typeof value === "object";
}
var CLASS_VALUE_PRIMITIVE_TYPES = [
	"string",
	"number",
	"bigint",
	"boolean"
];
function isClassValue(value) {
	if (value === null || value === void 0) return true;
	if (CLASS_VALUE_PRIMITIVE_TYPES.includes(typeof value)) return true;
	if (Array.isArray(value)) return value.every((item) => isClassValue(item));
	if (typeof value === "object") {
		if (Object.getPrototypeOf(value) !== Object.prototype) return false;
		return true;
	}
	return false;
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/box/box.svelte.js
var BoxSymbol = Symbol("box");
var isWritableSymbol = Symbol("is-writable");
function isBox(value) {
	return isObject(value) && BoxSymbol in value;
}
/**
* @returns Whether the value is a WritableBox
*
* @see {@link https://runed.dev/docs/functions/box}
*/
function isWritableBox(value) {
	return box.isBox(value) && isWritableSymbol in value;
}
function box(initialValue) {
	let current = initialValue;
	return {
		[BoxSymbol]: true,
		[isWritableSymbol]: true,
		get current() {
			return current;
		},
		set current(v) {
			current = v;
		}
	};
}
function boxWith(getter, setter) {
	const derived$1 = derived(getter);
	if (setter) return {
		[BoxSymbol]: true,
		[isWritableSymbol]: true,
		get current() {
			return derived$1();
		},
		set current(v) {
			setter(v);
		}
	};
	return {
		[BoxSymbol]: true,
		get current() {
			return getter();
		}
	};
}
function boxFrom(value) {
	if (box.isBox(value)) return value;
	if (isFunction(value)) return box.with(value);
	return box(value);
}
/**
* Function that gets an object of boxes, and returns an object of reactive values
*
* @example
* const count = box(0)
* const flat = box.flatten({ count, double: box.with(() => count.current) })
* // type of flat is { count: number, readonly double: number }
*
* @see {@link https://runed.dev/docs/functions/box}
*/
function boxFlatten(boxes) {
	return Object.entries(boxes).reduce((acc, [key, b]) => {
		if (!box.isBox(b)) return Object.assign(acc, { [key]: b });
		if (box.isWritableBox(b)) Object.defineProperty(acc, key, {
			get() {
				return b.current;
			},
			set(v) {
				b.current = v;
			}
		});
		else Object.defineProperty(acc, key, { get() {
			return b.current;
		} });
		return acc;
	}, {});
}
/**
* Function that converts a box to a readonly box.
*
* @example
* const count = box(0) // WritableBox<number>
* const countReadonly = box.readonly(count) // ReadableBox<number>
*
* @see {@link https://runed.dev/docs/functions/box}
*/
function toReadonlyBox(b) {
	if (!box.isWritableBox(b)) return b;
	return {
		[BoxSymbol]: true,
		get current() {
			return b.current;
		}
	};
}
box.from = boxFrom;
box.with = boxWith;
box.flatten = boxFlatten;
box.readonly = toReadonlyBox;
box.isBox = isBox;
box.isWritableBox = isWritableBox;
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/compose-handlers.js
/**
* Composes event handlers into a single function that can be called with an event.
* If the previous handler cancels the event using `event.preventDefault()`, the handlers
* that follow will not be called.
*/
function composeHandlers(...handlers) {
	return function(e) {
		for (const handler of handlers) {
			if (!handler) continue;
			if (e.defaultPrevented) return;
			if (typeof handler === "function") handler.call(this, e);
			else handler.current?.call(this, e);
		}
	};
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/strings.js
var NUMBER_CHAR_RE = /\d/;
var STR_SPLITTERS = [
	"-",
	"_",
	"/",
	"."
];
function isUppercase(char = "") {
	if (NUMBER_CHAR_RE.test(char)) return void 0;
	return char !== char.toLowerCase();
}
function splitByCase(str) {
	const parts = [];
	let buff = "";
	let previousUpper;
	let previousSplitter;
	for (const char of str) {
		const isSplitter = STR_SPLITTERS.includes(char);
		if (isSplitter === true) {
			parts.push(buff);
			buff = "";
			previousUpper = void 0;
			continue;
		}
		const isUpper = isUppercase(char);
		if (previousSplitter === false) {
			if (previousUpper === false && isUpper === true) {
				parts.push(buff);
				buff = char;
				previousUpper = isUpper;
				continue;
			}
			if (previousUpper === true && isUpper === false && buff.length > 1) {
				const lastChar = buff.at(-1);
				parts.push(buff.slice(0, Math.max(0, buff.length - 1)));
				buff = lastChar + char;
				previousUpper = isUpper;
				continue;
			}
		}
		buff += char;
		previousUpper = isUpper;
		previousSplitter = isSplitter;
	}
	parts.push(buff);
	return parts;
}
function pascalCase(str) {
	if (!str) return "";
	return splitByCase(str).map((p) => upperFirst(p)).join("");
}
function camelCase(str) {
	return lowerFirst(pascalCase(str || ""));
}
function upperFirst(str) {
	return str ? str[0].toUpperCase() + str.slice(1) : "";
}
function lowerFirst(str) {
	return str ? str[0].toLowerCase() + str.slice(1) : "";
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/css-to-style-obj.js
function cssToStyleObj(css) {
	if (!css) return {};
	const styleObj = {};
	function iterator(name, value) {
		if (name.startsWith("-moz-") || name.startsWith("-webkit-") || name.startsWith("-ms-") || name.startsWith("-o-")) {
			styleObj[pascalCase(name)] = value;
			return;
		}
		if (name.startsWith("--")) {
			styleObj[name] = value;
			return;
		}
		styleObj[camelCase(name)] = value;
	}
	StyleToObject(css, iterator);
	return styleObj;
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/execute-callbacks.js
/**
* Executes an array of callback functions with the same arguments.
* @template T The types of the arguments that the callback functions take.
* @param callbacks array of callback functions to execute.
* @returns A new function that executes all of the original callback functions with the same arguments.
*/
function executeCallbacks(...callbacks) {
	return (...args) => {
		for (const callback of callbacks) if (typeof callback === "function") callback(...args);
	};
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/events.js
/**
* Adds an event listener to the specified target element(s) for the given event(s), and returns a function to remove it.
* @param target The target element(s) to add the event listener to.
* @param event The event(s) to listen for.
* @param handler The function to be called when the event is triggered.
* @param options An optional object that specifies characteristics about the event listener.
* @returns A function that removes the event listener from the target element(s).
*/
function addEventListener(target, event, handler, options) {
	const events = Array.isArray(event) ? event : [event];
	events.forEach((_event) => target.addEventListener(_event, handler, options));
	return () => {
		events.forEach((_event) => target.removeEventListener(_event, handler, options));
	};
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/style-to-css.js
function createParser(matcher, replacer) {
	const regex = RegExp(matcher, "g");
	return (str) => {
		if (typeof str !== "string") throw new TypeError(`expected an argument of type string, but got ${typeof str}`);
		if (!str.match(regex)) return str;
		return str.replace(regex, replacer);
	};
}
var camelToKebab = createParser(/[A-Z]/, (match) => `-${match.toLowerCase()}`);
function styleToCSS(styleObj) {
	if (!styleObj || typeof styleObj !== "object" || Array.isArray(styleObj)) throw new TypeError(`expected an argument of type object, but got ${typeof styleObj}`);
	return Object.keys(styleObj).map((property) => `${camelToKebab(property)}: ${styleObj[property]};`).join("\n");
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/style.js
function styleToString(style = {}) {
	return styleToCSS(style).replace("\n", " ");
}
styleToString({
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: "0",
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	borderWidth: "0",
	transform: "translateX(-100%)"
});
var EVENT_LIST_SET = /* @__PURE__ */ new Set([
	"onabort",
	"onanimationcancel",
	"onanimationend",
	"onanimationiteration",
	"onanimationstart",
	"onauxclick",
	"onbeforeinput",
	"onbeforetoggle",
	"onblur",
	"oncancel",
	"oncanplay",
	"oncanplaythrough",
	"onchange",
	"onclick",
	"onclose",
	"oncompositionend",
	"oncompositionstart",
	"oncompositionupdate",
	"oncontextlost",
	"oncontextmenu",
	"oncontextrestored",
	"oncopy",
	"oncuechange",
	"oncut",
	"ondblclick",
	"ondrag",
	"ondragend",
	"ondragenter",
	"ondragleave",
	"ondragover",
	"ondragstart",
	"ondrop",
	"ondurationchange",
	"onemptied",
	"onended",
	"onerror",
	"onfocus",
	"onfocusin",
	"onfocusout",
	"onformdata",
	"ongotpointercapture",
	"oninput",
	"oninvalid",
	"onkeydown",
	"onkeypress",
	"onkeyup",
	"onload",
	"onloadeddata",
	"onloadedmetadata",
	"onloadstart",
	"onlostpointercapture",
	"onmousedown",
	"onmouseenter",
	"onmouseleave",
	"onmousemove",
	"onmouseout",
	"onmouseover",
	"onmouseup",
	"onpaste",
	"onpause",
	"onplay",
	"onplaying",
	"onpointercancel",
	"onpointerdown",
	"onpointerenter",
	"onpointerleave",
	"onpointermove",
	"onpointerout",
	"onpointerover",
	"onpointerup",
	"onprogress",
	"onratechange",
	"onreset",
	"onresize",
	"onscroll",
	"onscrollend",
	"onsecuritypolicyviolation",
	"onseeked",
	"onseeking",
	"onselect",
	"onselectionchange",
	"onselectstart",
	"onslotchange",
	"onstalled",
	"onsubmit",
	"onsuspend",
	"ontimeupdate",
	"ontoggle",
	"ontouchcancel",
	"ontouchend",
	"ontouchmove",
	"ontouchstart",
	"ontransitioncancel",
	"ontransitionend",
	"ontransitionrun",
	"ontransitionstart",
	"onvolumechange",
	"onwaiting",
	"onwebkitanimationend",
	"onwebkitanimationiteration",
	"onwebkitanimationstart",
	"onwebkittransitionend",
	"onwheel"
]);
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/merge-props.js
/**
* Modified from https://github.com/adobe/react-spectrum/blob/main/packages/%40react-aria/utils/src/mergeProps.ts (see NOTICE.txt for source)
*/
function isEventHandler(key) {
	return EVENT_LIST_SET.has(key);
}
/**
* Given a list of prop objects, merges them into a single object.
* - Automatically composes event handlers (e.g. `onclick`, `oninput`, etc.)
* - Chains regular functions with the same name so they are called in order
* - Merges class strings with `clsx`
* - Merges style objects and converts them to strings
* - Handles a bug with Svelte where setting the `hidden` attribute to `false` doesn't remove it
* - Overrides other values with the last one
*/
function mergeProps(...args) {
	const result = { ...args[0] };
	for (let i = 1; i < args.length; i++) {
		const props = args[i];
		if (!props) continue;
		for (const key of Object.keys(props)) {
			const a = result[key];
			const b = props[key];
			const aIsFunction = typeof a === "function";
			const bIsFunction = typeof b === "function";
			if (aIsFunction && typeof bIsFunction && isEventHandler(key)) result[key] = composeHandlers(a, b);
			else if (aIsFunction && bIsFunction) result[key] = executeCallbacks(a, b);
			else if (key === "class") {
				const aIsClassValue = isClassValue(a);
				const bIsClassValue = isClassValue(b);
				if (aIsClassValue && bIsClassValue) result[key] = clsx(a, b);
				else if (aIsClassValue) result[key] = clsx(a);
				else if (bIsClassValue) result[key] = clsx(b);
			} else if (key === "style") {
				const aIsObject = typeof a === "object";
				const bIsObject = typeof b === "object";
				const aIsString = typeof a === "string";
				const bIsString = typeof b === "string";
				if (aIsObject && bIsObject) result[key] = {
					...a,
					...b
				};
				else if (aIsObject && bIsString) {
					const parsedStyle = cssToStyleObj(b);
					result[key] = {
						...a,
						...parsedStyle
					};
				} else if (aIsString && bIsObject) result[key] = {
					...cssToStyleObj(a),
					...b
				};
				else if (aIsString && bIsString) {
					const parsedStyleA = cssToStyleObj(a);
					const parsedStyleB = cssToStyleObj(b);
					result[key] = {
						...parsedStyleA,
						...parsedStyleB
					};
				} else if (aIsObject) result[key] = a;
				else if (bIsObject) result[key] = b;
				else if (aIsString) result[key] = a;
				else if (bIsString) result[key] = b;
			} else result[key] = b !== void 0 ? b : a;
		}
		for (const key of Object.getOwnPropertySymbols(props)) {
			const a = result[key];
			const b = props[key];
			result[key] = b !== void 0 ? b : a;
		}
	}
	if (typeof result.style === "object") result.style = styleToString(result.style).replaceAll("\n", " ");
	if (result.hidden !== true) {
		result.hidden = void 0;
		delete result.hidden;
	}
	if (result.disabled !== true) {
		result.disabled = void 0;
		delete result.disabled;
	}
	return result;
}
// node_modules/paneforge/node_modules/svelte-toolbelt/node_modules/runed/dist/internal/configurable-globals.js
var defaultWindow$1 = void 0;
// node_modules/paneforge/node_modules/svelte-toolbelt/node_modules/runed/dist/internal/utils/dom.js
/**
* Handles getting the active element in a document or shadow root.
* If the active element is within a shadow root, it will traverse the shadow root
* to find the active element.
* If not, it will return the active element in the document.
*
* @param document A document or shadow root to get the active element from.
* @returns The active element in the document or shadow root.
*/
function getActiveElement$2(document) {
	let activeElement = document.activeElement;
	while (activeElement?.shadowRoot) {
		const node = activeElement.shadowRoot.activeElement;
		if (node === activeElement) break;
		else activeElement = node;
	}
	return activeElement;
}
// node_modules/paneforge/node_modules/svelte-toolbelt/node_modules/runed/dist/utilities/active-element/active-element.svelte.js
var ActiveElement$1 = class {
	#document;
	#subscribe;
	constructor(options = {}) {
		const { window = defaultWindow$1, document = window?.document } = options;
		if (window === void 0) return;
		this.#document = document;
		this.#subscribe = createSubscriber((update) => {
			const cleanupFocusIn = on(window, "focusin", update);
			const cleanupFocusOut = on(window, "focusout", update);
			return () => {
				cleanupFocusIn();
				cleanupFocusOut();
			};
		});
	}
	get current() {
		this.#subscribe?.();
		if (!this.#document) return null;
		return getActiveElement$2(this.#document);
	}
};
new ActiveElement$1();
// node_modules/paneforge/node_modules/svelte-toolbelt/node_modules/runed/dist/utilities/watch/watch.svelte.js
function runWatcher$1(sources, flush, effect, options = {}) {
	const { lazy = false } = options;
}
function watch$1(sources, effect, options) {
	runWatcher$1(sources, "post", effect, options);
}
function watchPre$1(sources, effect, options) {
	runWatcher$1(sources, "pre", effect, options);
}
watch$1.pre = watchPre$1;
function watchOnce$1(source, effect) {}
function watchOncePre$1(source, effect) {}
watchOnce$1.pre = watchOncePre$1;
// node_modules/paneforge/node_modules/svelte-toolbelt/node_modules/runed/dist/utilities/resource/resource.svelte.js
function debounce$1(fn, delay) {
	let timeoutId;
	let lastResolve = null;
	return (...args) => {
		return new Promise((resolve) => {
			if (lastResolve) lastResolve(void 0);
			lastResolve = resolve;
			clearTimeout(timeoutId);
			timeoutId = setTimeout(async () => {
				const result = await fn(...args);
				if (lastResolve) {
					lastResolve(result);
					lastResolve = null;
				}
			}, delay);
		});
	};
}
function throttle(fn, delay) {
	let lastRun = 0;
	let lastPromise = null;
	return (...args) => {
		const now = Date.now();
		if (lastRun && now - lastRun < delay) return lastPromise ?? Promise.resolve(void 0);
		lastRun = now;
		lastPromise = fn(...args);
		return lastPromise;
	};
}
function runResource(source, fetcher, options = {}, effectFn) {
	const { lazy = false, once = false, initialValue, debounce: debounceTime, throttle: throttleTime } = options;
	let current = initialValue;
	let loading = false;
	let error = void 0;
	let cleanupFns = [];
	const runCleanup = () => {
		cleanupFns.forEach((fn) => fn());
		cleanupFns = [];
	};
	const onCleanup = (fn) => {
		cleanupFns = [...cleanupFns, fn];
	};
	const baseFetcher = async (value, previousValue, refetching = false) => {
		try {
			loading = true;
			error = void 0;
			runCleanup();
			const controller = new AbortController();
			onCleanup(() => controller.abort());
			const result = await fetcher(value, previousValue, {
				data: current,
				refetching,
				onCleanup,
				signal: controller.signal
			});
			current = result;
			return result;
		} catch (e) {
			if (!(e instanceof DOMException && e.name === "AbortError")) error = e;
			return;
		} finally {
			loading = false;
		}
	};
	const runFetcher = debounceTime ? debounce$1(baseFetcher, debounceTime) : throttleTime ? throttle(baseFetcher, throttleTime) : baseFetcher;
	const sources = Array.isArray(source) ? source : [source];
	let prevValues;
	effectFn((values, previousValues) => {
		if (once && prevValues) return;
		prevValues = values;
		runFetcher(Array.isArray(source) ? values : values[0], Array.isArray(source) ? previousValues : previousValues?.[0]);
	}, { lazy });
	return {
		get current() {
			return current;
		},
		get loading() {
			return loading;
		},
		get error() {
			return error;
		},
		mutate: (value) => {
			current = value;
		},
		refetch: (info) => {
			const values = sources.map((s) => s());
			return runFetcher(Array.isArray(source) ? values : values[0], Array.isArray(source) ? values : values[0], info ?? true);
		}
	};
}
function resource(source, fetcher, options) {
	return runResource(source, fetcher, options, (fn, options) => {
		const sources = Array.isArray(source) ? source : [source];
		const getters = () => sources.map((s) => s());
		watch$1(getters, (values, previousValues) => {
			fn(values, previousValues ?? []);
		}, options);
	});
}
function resourcePre(source, fetcher, options) {
	return runResource(source, fetcher, options, (fn, options) => {
		const sources = Array.isArray(source) ? source : [source];
		const getter = () => sources.map((s) => s());
		watch$1.pre(getter, (values, previousValues) => {
			fn(values, previousValues ?? []);
		}, options);
	});
}
resource.pre = resourcePre;
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/after-tick.js
function afterTick(fn) {
	(/* @__PURE__ */ tick()).then(fn);
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/dom.js
var DOCUMENT_NODE = 9;
function isDocument(node) {
	return isObject(node) && node.nodeType === DOCUMENT_NODE;
}
function isWindow(node) {
	return isObject(node) && node.constructor?.name === "VisualViewport";
}
function getDocument(node) {
	if (isDocument(node)) return node;
	if (isWindow(node)) return node.document;
	return node?.ownerDocument ?? document;
}
function getActiveElement$1(rootNode) {
	let activeElement = rootNode.activeElement;
	while (activeElement?.shadowRoot) {
		const el = activeElement.shadowRoot.activeElement;
		if (el === activeElement) break;
		else activeElement = el;
	}
	return activeElement;
}
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/dom-context.svelte.js
var DOMContext = class {
	element;
	#root = derived(() => {
		if (!this.element.current) return document;
		return this.element.current.getRootNode() ?? document;
	});
	get root() {
		return this.#root();
	}
	set root($$value) {
		return this.#root($$value);
	}
	constructor(element) {
		if (typeof element === "function") this.element = box.with(element);
		else this.element = element;
	}
	getDocument = () => {
		return getDocument(this.root);
	};
	getWindow = () => {
		return this.getDocument().defaultView ?? window;
	};
	getActiveElement = () => {
		return getActiveElement$1(this.root);
	};
	isActiveElement = (node) => {
		return node === this.getActiveElement();
	};
	getElementById(id) {
		return this.root.getElementById(id);
	}
	querySelector = (selector) => {
		if (!this.root) return null;
		return this.root.querySelector(selector);
	};
	querySelectorAll = (selector) => {
		if (!this.root) return [];
		return this.root.querySelectorAll(selector);
	};
	setTimeout = (callback, delay) => {
		return this.getWindow().setTimeout(callback, delay);
	};
	clearTimeout = (timeoutId) => {
		return this.getWindow().clearTimeout(timeoutId);
	};
};
// node_modules/paneforge/node_modules/svelte-toolbelt/dist/utils/attach-ref.js
/**
* Creates a Svelte Attachment that attaches a DOM element to a ref.
* The ref can be either a WritableBox or a callback function.
*
* @param ref - Either a WritableBox to store the element in, or a callback function that receives the element
* @param onChange - Optional callback that fires when the ref changes
* @returns An object with a spreadable attachment key that should be spread onto the element
*
* @example
* // Using with WritableBox
* const ref = box<HTMLDivElement | null>(null);
* <div {...attachRef(ref)}>Content</div>
*
* @example
* // Using with callback
* <div {...attachRef((node) => myNode = node)}>Content</div>
*
* @example
* // Using with onChange
* <div {...attachRef(ref, (node) => console.log(node))}>Content</div>
*/
function attachRef(ref, onChange) {
	return { [createAttachmentKey()]: (node) => {
		if (box.isBox(ref)) {
			ref.current = node;
			run(() => onChange?.(node));
			return () => {
				if ("isConnected" in node && node.isConnected) return;
				ref.current = null;
				onChange?.(null);
			};
		}
		ref(node);
		run(() => onChange?.(node));
		return () => {
			if ("isConnected" in node && node.isConnected) return;
			ref(null);
			onChange?.(null);
		};
	} };
}
// node_modules/paneforge/dist/internal/utils/aria.js
/**
* A utility function that calculates the `aria-valuemax`, `aria-valuemin`,
* and `aria-valuenow` values for a pane based on its layout and constraints.
*/
function calculateAriaValues({ layout, panesArray, pivotIndices }) {
	let currentMinSize = 0;
	let currentMaxSize = 100;
	let totalMinSize = 0;
	let totalMaxSize = 0;
	const firstIndex = pivotIndices[0];
	for (let i = 0; i < panesArray.length; i++) {
		const { maxSize = 100, minSize = 0 } = panesArray[i].constraints;
		if (i === firstIndex) {
			currentMinSize = minSize;
			currentMaxSize = maxSize;
		} else {
			totalMinSize += minSize;
			totalMaxSize += maxSize;
		}
	}
	return {
		valueMax: Math.min(currentMaxSize, 100 - totalMinSize),
		valueMin: Math.max(currentMinSize, 100 - totalMaxSize),
		valueNow: layout[firstIndex]
	};
}
// node_modules/paneforge/dist/internal/utils/assert.js
function assert(expectedCondition, message = "Assertion failed!") {
	if (!expectedCondition) {
		console.error(message);
		throw new Error(message);
	}
}
// node_modules/paneforge/dist/internal/utils/compare.js
/**
* Compares two numbers for equality with a given fractional precision.
*/
function areNumbersAlmostEqual(actual, expected, fractionDigits = 10) {
	return compareNumbersWithTolerance(actual, expected, fractionDigits) === 0;
}
/**
* Compares two numbers with a given tolerance.
*
* @returns `-1` if `actual` is less than `expected`, `0` if they are equal,
* and `1` if `actual` is greater than `expected`.
*/
function compareNumbersWithTolerance(actual, expected, fractionDigits = 10) {
	const roundedActual = roundTo(actual, fractionDigits);
	const roundedExpected = roundTo(expected, fractionDigits);
	return Math.sign(roundedActual - roundedExpected);
}
/**
* Compares two arrays for equality.
*/
function areArraysEqual(arrA, arrB) {
	if (arrA.length !== arrB.length) return false;
	for (let index = 0; index < arrA.length; index++) if (arrA[index] !== arrB[index]) return false;
	return true;
}
/**
* Rounds a number to a given number of decimal places.
*/
function roundTo(value, decimals) {
	return Number.parseFloat(value.toFixed(decimals));
}
// node_modules/paneforge/dist/internal/utils/is.js
var isBrowser = typeof document !== "undefined";
function isHTMLElement(element) {
	return element instanceof HTMLElement;
}
function isKeyDown(event) {
	return event.type === "keydown";
}
function isMouseEvent(event) {
	return event.type.startsWith("mouse");
}
function isTouchEvent(event) {
	return event.type.startsWith("touch");
}
// node_modules/paneforge/dist/internal/utils/resize.js
/**
* Resizes a pane based on its constraints.
*/
function resizePane({ paneConstraints: paneConstraintsArray, paneIndex, initialSize }) {
	const paneConstraints = paneConstraintsArray[paneIndex];
	assert(paneConstraints != null, "Pane constraints should not be null.");
	const { collapsedSize = 0, collapsible, maxSize = 100, minSize = 0 } = paneConstraints;
	let newSize = initialSize;
	if (compareNumbersWithTolerance(newSize, minSize) < 0) newSize = getAdjustedSizeForCollapsible(newSize, collapsible, collapsedSize, minSize);
	newSize = Math.min(maxSize, newSize);
	return Number.parseFloat(newSize.toFixed(10));
}
/**
* Adjusts the size of a pane based on its collapsible state.
*
* If the pane is collapsible, the size will be snapped to the collapsed size
* or the minimum size based on the halfway point.
*/
function getAdjustedSizeForCollapsible(size, collapsible, collapsedSize, minSize) {
	if (!collapsible) return minSize;
	return compareNumbersWithTolerance(size, (collapsedSize + minSize) / 2) < 0 ? collapsedSize : minSize;
}
// node_modules/paneforge/dist/internal/helpers.js
function noop() {}
function updateResizeHandleAriaValues({ groupId, layout, panesArray, domContext }) {
	const resizeHandleElements = getResizeHandleElementsForGroup(groupId, domContext);
	for (let index = 0; index < panesArray.length - 1; index++) {
		const { valueMax, valueMin, valueNow } = calculateAriaValues({
			layout,
			panesArray,
			pivotIndices: [index, index + 1]
		});
		const resizeHandleEl = resizeHandleElements[index];
		if (isHTMLElement(resizeHandleEl)) {
			const paneData = panesArray[index];
			resizeHandleEl.setAttribute("aria-controls", paneData.opts.id.current);
			resizeHandleEl.setAttribute("aria-valuemax", `${Math.round(valueMax)}`);
			resizeHandleEl.setAttribute("aria-valuemin", `${Math.round(valueMin)}`);
			resizeHandleEl.setAttribute("aria-valuenow", valueNow != null ? `${Math.round(valueNow)}` : "");
		}
	}
	return () => {
		for (const el of resizeHandleElements) {
			el.removeAttribute("aria-controls");
			el.removeAttribute("aria-valuemax");
			el.removeAttribute("aria-valuemin");
			el.removeAttribute("aria-valuenow");
		}
	};
}
function getResizeHandleElementsForGroup(groupId, domContext) {
	if (!isBrowser) return [];
	return Array.from(domContext.querySelectorAll(`[data-pane-resizer-id][data-pane-group-id="${groupId}"]`));
}
function getResizeHandleElementIndex({ groupId, id, domContext }) {
	if (!isBrowser) return null;
	return getResizeHandleElementsForGroup(groupId, domContext).findIndex((handle) => handle.getAttribute("data-pane-resizer-id") === id) ?? null;
}
function getPivotIndices({ groupId, dragHandleId, domContext }) {
	const index = getResizeHandleElementIndex({
		groupId,
		id: dragHandleId,
		domContext
	});
	return index != null ? [index, index + 1] : [-1, -1];
}
function paneDataHelper(panesArray, pane, layout) {
	const paneConstraintsArray = panesArray.map((paneData) => paneData.constraints);
	const paneIndex = findPaneDataIndex(panesArray, pane);
	const paneConstraints = paneConstraintsArray[paneIndex];
	const pivotIndices = paneIndex === panesArray.length - 1 ? [paneIndex - 1, paneIndex] : [paneIndex, paneIndex + 1];
	const paneSize = layout[paneIndex];
	return {
		...paneConstraints,
		paneSize,
		pivotIndices
	};
}
function findPaneDataIndex(panesArray, pane) {
	return panesArray.findIndex((prevPaneData) => prevPaneData.opts.id.current === pane.opts.id.current);
}
function callPaneCallbacks(panesArray, layout, paneIdToLastNotifiedSizeMap) {
	for (let index = 0; index < layout.length; index++) {
		const size = layout[index];
		const paneData = panesArray[index];
		assert(paneData);
		const { collapsedSize = 0, collapsible } = paneData.constraints;
		const lastNotifiedSize = paneIdToLastNotifiedSizeMap[paneData.opts.id.current];
		if (!(lastNotifiedSize == null || size !== lastNotifiedSize)) continue;
		paneIdToLastNotifiedSizeMap[paneData.opts.id.current] = size;
		const { onCollapse, onExpand, onResize } = paneData.callbacks;
		onResize?.(size, lastNotifiedSize);
		if (collapsible && (onCollapse || onExpand)) {
			if (onExpand && (lastNotifiedSize == null || lastNotifiedSize === collapsedSize) && size !== collapsedSize) onExpand();
			if (onCollapse && (lastNotifiedSize == null || lastNotifiedSize !== collapsedSize) && size === collapsedSize) onCollapse();
		}
	}
}
function getUnsafeDefaultLayout({ panesArray }) {
	const layout = Array(panesArray.length);
	const paneConstraintsArray = panesArray.map((paneData) => paneData.constraints);
	let numPanesWithSizes = 0;
	let remainingSize = 100;
	for (let index = 0; index < panesArray.length; index++) {
		const paneConstraints = paneConstraintsArray[index];
		assert(paneConstraints);
		const { defaultSize } = paneConstraints;
		if (defaultSize != null) {
			numPanesWithSizes++;
			layout[index] = defaultSize;
			remainingSize -= defaultSize;
		}
	}
	for (let index = 0; index < panesArray.length; index++) {
		const paneConstraints = paneConstraintsArray[index];
		assert(paneConstraints);
		const { defaultSize } = paneConstraints;
		if (defaultSize != null) continue;
		const numRemainingPanes = panesArray.length - numPanesWithSizes;
		const size = remainingSize / numRemainingPanes;
		numPanesWithSizes++;
		layout[index] = size;
		remainingSize -= size;
	}
	return layout;
}
function validatePaneGroupLayout({ layout: prevLayout, paneConstraints }) {
	const nextLayout = [...prevLayout];
	const nextLayoutTotalSize = nextLayout.reduce((accumulated, current) => accumulated + current, 0);
	if (nextLayout.length !== paneConstraints.length) throw new Error(`Invalid ${paneConstraints.length} pane layout: ${nextLayout.map((size) => `${size}%`).join(", ")}`);
	else if (!areNumbersAlmostEqual(nextLayoutTotalSize, 100)) for (let index = 0; index < paneConstraints.length; index++) {
		const unsafeSize = nextLayout[index];
		assert(unsafeSize != null);
		const safeSize = 100 / nextLayoutTotalSize * unsafeSize;
		nextLayout[index] = safeSize;
	}
	let remainingSize = 0;
	for (let index = 0; index < paneConstraints.length; index++) {
		const unsafeSize = nextLayout[index];
		assert(unsafeSize != null);
		const safeSize = resizePane({
			paneConstraints,
			paneIndex: index,
			initialSize: unsafeSize
		});
		if (unsafeSize !== safeSize) {
			remainingSize += unsafeSize - safeSize;
			nextLayout[index] = safeSize;
		}
	}
	if (!areNumbersAlmostEqual(remainingSize, 0)) for (let index = 0; index < paneConstraints.length; index++) {
		const prevSize = nextLayout[index];
		assert(prevSize != null);
		const unsafeSize = prevSize + remainingSize;
		const safeSize = resizePane({
			paneConstraints,
			paneIndex: index,
			initialSize: unsafeSize
		});
		if (prevSize !== safeSize) {
			remainingSize -= safeSize - prevSize;
			nextLayout[index] = safeSize;
			if (areNumbersAlmostEqual(remainingSize, 0)) break;
		}
	}
	return nextLayout;
}
function getPaneGroupElement(id, domContext) {
	if (!isBrowser) return null;
	const element = domContext.querySelector(`[data-pane-group][data-pane-group-id="${id}"]`);
	if (element) return element;
	return null;
}
function getResizeHandleElement(id, domContext) {
	if (!isBrowser) return null;
	const element = domContext.querySelector(`[data-pane-resizer-id="${id}"]`);
	if (element) return element;
	return null;
}
function getDragOffsetPercentage({ event, dragHandleId, dir, initialDragState, domContext }) {
	const isHorizontal = dir === "horizontal";
	const handleElement = getResizeHandleElement(dragHandleId, domContext);
	assert(handleElement);
	const groupId = handleElement.getAttribute("data-pane-group-id");
	assert(groupId);
	const { initialCursorPosition } = initialDragState;
	const cursorPosition = getResizeEventCursorPosition(dir, event);
	const groupElement = getPaneGroupElement(groupId, domContext);
	assert(groupElement);
	const groupRect = groupElement.getBoundingClientRect();
	const groupSizeInPixels = isHorizontal ? groupRect.width : groupRect.height;
	return (cursorPosition - initialCursorPosition) / groupSizeInPixels * 100;
}
function getDeltaPercentage({ event, dragHandleId, dir, initialDragState, keyboardResizeBy, domContext }) {
	if (isKeyDown(event)) {
		const isHorizontal = dir === "horizontal";
		let delta = 0;
		if (event.shiftKey) delta = 100;
		else if (keyboardResizeBy != null) delta = keyboardResizeBy;
		else delta = 10;
		let movement = 0;
		switch (event.key) {
			case "ArrowDown":
				movement = isHorizontal ? 0 : delta;
				break;
			case "ArrowLeft":
				movement = isHorizontal ? -delta : 0;
				break;
			case "ArrowRight":
				movement = isHorizontal ? delta : 0;
				break;
			case "ArrowUp":
				movement = isHorizontal ? 0 : -delta;
				break;
			case "End":
				movement = 100;
				break;
			case "Home": movement = -100;
		}
		return movement;
	} else {
		if (initialDragState == null) return 0;
		return getDragOffsetPercentage({
			event,
			dragHandleId,
			dir,
			initialDragState,
			domContext
		});
	}
}
function getResizeEventCursorPosition(dir, e) {
	const isHorizontal = dir === "horizontal";
	if (isMouseEvent(e)) return isHorizontal ? e.clientX : e.clientY;
	else if (isTouchEvent(e)) {
		const firstTouch = e.touches[0];
		assert(firstTouch);
		return isHorizontal ? firstTouch.screenX : firstTouch.screenY;
	} else throw new Error(`Unsupported event type "${e.type}"`);
}
function getResizeHandlePaneIds({ groupId, handleId, panesArray, domContext }) {
	const handle = getResizeHandleElement(handleId, domContext);
	const handles = getResizeHandleElementsForGroup(groupId, domContext);
	const index = handle ? handles.indexOf(handle) : -1;
	return [panesArray[index]?.opts.id.current ?? null, panesArray[index + 1]?.opts.id.current ?? null];
}
// node_modules/paneforge/node_modules/runed/dist/internal/configurable-globals.js
var defaultWindow = void 0;
// node_modules/paneforge/node_modules/runed/dist/internal/utils/dom.js
/**
* Handles getting the active element in a document or shadow root.
* If the active element is within a shadow root, it will traverse the shadow root
* to find the active element.
* If not, it will return the active element in the document.
*
* @param document A document or shadow root to get the active element from.
* @returns The active element in the document or shadow root.
*/
function getActiveElement(document) {
	let activeElement = document.activeElement;
	while (activeElement?.shadowRoot) {
		const node = activeElement.shadowRoot.activeElement;
		if (node === activeElement) break;
		else activeElement = node;
	}
	return activeElement;
}
// node_modules/paneforge/node_modules/runed/dist/utilities/active-element/active-element.svelte.js
var ActiveElement = class {
	#document;
	#subscribe;
	constructor(options = {}) {
		const { window = defaultWindow, document = window?.document } = options;
		if (window === void 0) return;
		this.#document = document;
		this.#subscribe = createSubscriber((update) => {
			const cleanupFocusIn = on(window, "focusin", update);
			const cleanupFocusOut = on(window, "focusout", update);
			return () => {
				cleanupFocusIn();
				cleanupFocusOut();
			};
		});
	}
	get current() {
		this.#subscribe?.();
		if (!this.#document) return null;
		return getActiveElement(this.#document);
	}
};
new ActiveElement();
// node_modules/paneforge/node_modules/runed/dist/utilities/watch/watch.svelte.js
function runWatcher(sources, flush, effect, options = {}) {
	const { lazy = false } = options;
}
function watch(sources, effect, options) {
	runWatcher(sources, "post", effect, options);
}
function watchPre(sources, effect, options) {
	runWatcher(sources, "pre", effect, options);
}
watch.pre = watchPre;
function watchOnce(source, effect) {}
function watchOncePre(source, effect) {}
watchOnce.pre = watchOncePre;
// node_modules/paneforge/node_modules/runed/dist/utilities/context/context.js
var Context = class {
	#name;
	#key;
	/**
	* @param name The name of the context.
	* This is used for generating the context key and error messages.
	*/
	constructor(name) {
		this.#name = name;
		this.#key = Symbol(name);
	}
	/**
	* The key used to get and set the context.
	*
	* It is not recommended to use this value directly.
	* Instead, use the methods provided by this class.
	*/
	get key() {
		return this.#key;
	}
	/**
	* Checks whether this has been set in the context of a parent component.
	*
	* Must be called during component initialisation.
	*/
	exists() {
		return hasContext(this.#key);
	}
	/**
	* Retrieves the context that belongs to the closest parent component.
	*
	* Must be called during component initialisation.
	*
	* @throws An error if the context does not exist.
	*/
	get() {
		const context = getContext(this.#key);
		if (context === void 0) throw new Error(`Context "${this.#name}" not found`);
		return context;
	}
	/**
	* Retrieves the context that belongs to the closest parent component,
	* or the given fallback value if the context does not exist.
	*
	* Must be called during component initialisation.
	*/
	getOr(fallback) {
		const context = getContext(this.#key);
		if (context === void 0) return fallback;
		return context;
	}
	/**
	* Associates the given value with the current component and returns it.
	*
	* Must be called during component initialisation.
	*/
	set(context) {
		return setContext(this.#key, context);
	}
};
// node_modules/paneforge/dist/internal/utils/adjust-layout.js
/**
* Adjusts the layout of panes based on the delta of the resize handle.
* All units must be in percentages; pixel values should be pre-converted.
*
* Credit: https://github.com/bvaughn/react-resizable-panels
*/
function adjustLayoutByDelta({ delta, layout: prevLayout, paneConstraints: paneConstraintsArray, pivotIndices, trigger }) {
	if (areNumbersAlmostEqual(delta, 0)) return prevLayout;
	const nextLayout = [...prevLayout];
	const [firstPivotIndex, secondPivotIndex] = pivotIndices;
	let deltaApplied = 0;
	if (trigger === "keyboard") {
		{
			const index = delta < 0 ? secondPivotIndex : firstPivotIndex;
			const paneConstraints = paneConstraintsArray[index];
			assert(paneConstraints);
			if (paneConstraints.collapsible) {
				const prevSize = prevLayout[index];
				assert(prevSize != null);
				const paneConstraints = paneConstraintsArray[index];
				assert(paneConstraints);
				const { collapsedSize = 0, minSize = 0 } = paneConstraints;
				if (areNumbersAlmostEqual(prevSize, collapsedSize)) {
					const localDelta = minSize - prevSize;
					if (compareNumbersWithTolerance(localDelta, Math.abs(delta)) > 0) delta = delta < 0 ? 0 - localDelta : localDelta;
				}
			}
		}
		{
			const index = delta < 0 ? firstPivotIndex : secondPivotIndex;
			const paneConstraints = paneConstraintsArray[index];
			assert(paneConstraints);
			const { collapsible } = paneConstraints;
			if (collapsible) {
				const prevSize = prevLayout[index];
				assert(prevSize != null);
				const paneConstraints = paneConstraintsArray[index];
				assert(paneConstraints);
				const { collapsedSize = 0, minSize = 0 } = paneConstraints;
				if (areNumbersAlmostEqual(prevSize, minSize)) {
					const localDelta = prevSize - collapsedSize;
					if (compareNumbersWithTolerance(localDelta, Math.abs(delta)) > 0) delta = delta < 0 ? 0 - localDelta : localDelta;
				}
			}
		}
	}
	{
		const increment = delta < 0 ? 1 : -1;
		let index = delta < 0 ? secondPivotIndex : firstPivotIndex;
		let maxAvailableDelta = 0;
		while (true) {
			const prevSize = prevLayout[index];
			assert(prevSize != null);
			const delta = resizePane({
				paneConstraints: paneConstraintsArray,
				paneIndex: index,
				initialSize: 100
			}) - prevSize;
			maxAvailableDelta += delta;
			index += increment;
			if (index < 0 || index >= paneConstraintsArray.length) break;
		}
		const minAbsDelta = Math.min(Math.abs(delta), Math.abs(maxAvailableDelta));
		delta = delta < 0 ? 0 - minAbsDelta : minAbsDelta;
	}
	{
		let index = delta < 0 ? firstPivotIndex : secondPivotIndex;
		while (index >= 0 && index < paneConstraintsArray.length) {
			const deltaRemaining = Math.abs(delta) - Math.abs(deltaApplied);
			const prevSize = prevLayout[index];
			assert(prevSize != null);
			const unsafeSize = prevSize - deltaRemaining;
			const safeSize = resizePane({
				paneConstraints: paneConstraintsArray,
				paneIndex: index,
				initialSize: unsafeSize
			});
			if (!areNumbersAlmostEqual(prevSize, safeSize)) {
				deltaApplied += prevSize - safeSize;
				nextLayout[index] = safeSize;
				if (deltaApplied.toPrecision(3).localeCompare(Math.abs(delta).toPrecision(3), void 0, { numeric: true }) >= 0) break;
			}
			if (delta < 0) index--;
			else index++;
		}
	}
	if (areNumbersAlmostEqual(deltaApplied, 0)) return prevLayout;
	{
		const pivotIndex = delta < 0 ? secondPivotIndex : firstPivotIndex;
		const prevSize = prevLayout[pivotIndex];
		assert(prevSize != null);
		const unsafeSize = prevSize + deltaApplied;
		const safeSize = resizePane({
			paneConstraints: paneConstraintsArray,
			paneIndex: pivotIndex,
			initialSize: unsafeSize
		});
		nextLayout[pivotIndex] = safeSize;
		if (!areNumbersAlmostEqual(safeSize, unsafeSize)) {
			let deltaRemaining = unsafeSize - safeSize;
			let index = delta < 0 ? secondPivotIndex : firstPivotIndex;
			while (index >= 0 && index < paneConstraintsArray.length) {
				const prevSize = nextLayout[index];
				assert(prevSize != null);
				const unsafeSize = prevSize + deltaRemaining;
				const safeSize = resizePane({
					paneConstraints: paneConstraintsArray,
					paneIndex: index,
					initialSize: unsafeSize
				});
				if (!areNumbersAlmostEqual(prevSize, safeSize)) {
					deltaRemaining -= safeSize - prevSize;
					nextLayout[index] = safeSize;
				}
				if (areNumbersAlmostEqual(deltaRemaining, 0)) break;
				delta > 0 ? index-- : index++;
			}
		}
	}
	if (!areNumbersAlmostEqual(nextLayout.reduce((total, size) => size + total, 0), 100)) return prevLayout;
	return nextLayout;
}
// node_modules/paneforge/dist/internal/utils/style.js
var currentState = null;
var element = null;
/**
* Returns the cursor style for a given cursor state.
*/
function getCursorStyle(state) {
	switch (state) {
		case "horizontal": return "ew-resize";
		case "horizontal-max": return "w-resize";
		case "horizontal-min": return "e-resize";
		case "vertical": return "ns-resize";
		case "vertical-max": return "n-resize";
		case "vertical-min": return "s-resize";
	}
}
/**
* Resets the global cursor style to the default.
*/
function resetGlobalCursorStyle() {
	if (element === null) return;
	document.head.removeChild(element);
	currentState = null;
	element = null;
}
/**
* Sets the global cursor style to the given state.
*/
function setGlobalCursorStyle(state, doc) {
	if (currentState === state) return;
	currentState = state;
	const style = getCursorStyle(state);
	if (element === null) {
		element = doc.createElement("style");
		doc.head.appendChild(element);
	}
	element.innerHTML = `*{cursor: ${style}!important;}`;
}
/**
* Computes the flexbox style for a pane given its layout and drag state.
*/
function computePaneFlexBoxStyle({ defaultSize, dragState, layout, panesArray, paneIndex, precision = 3 }) {
	const size = layout[paneIndex];
	let flexGrow;
	if (size == null) flexGrow = defaultSize ?? "1";
	else if (panesArray.length === 1) flexGrow = "1";
	else flexGrow = size.toPrecision(precision);
	return {
		flexBasis: 0,
		flexGrow,
		flexShrink: 1,
		overflow: "hidden",
		pointerEvents: dragState !== null ? "none" : void 0
	};
}
// node_modules/paneforge/dist/internal/utils/storage.js
/**
* Initializes the storage object with the appropriate getItem
*  and setItem functions depending on the environment (browser or not).
*/
function initializeStorage(storageObject) {
	try {
		if (typeof localStorage === "undefined") throw new TypeError("localStorage is not supported in this environment");
		storageObject.getItem = (name) => localStorage.getItem(name);
		storageObject.setItem = (name, value) => localStorage.setItem(name, value);
	} catch (err) {
		console.error(err);
		storageObject.getItem = () => null;
		storageObject.setItem = () => {};
	}
}
/**
* Returns the key to use for storing the pane group state in local storage.
*/
function getPaneGroupKey(autoSaveId) {
	return `paneforge:${autoSaveId}`;
}
/**
* Returns a key to use for storing the pane state in local storage.
* The key is based on the pane order and constraints.
*/
function getPaneKey(panes) {
	return panes.map((pane) => {
		return pane.opts.order.current ? `${pane.opts.order.current}:${JSON.stringify(pane.constraints)}` : JSON.stringify(pane.constraints);
	}).sort().join(",");
}
/**
* Loads the serialized pane group state from local storage.
* If the state is not found, returns null.
*/
function loadSerializedPaneGroupState(autoSaveId, storage) {
	try {
		const paneGroupKey = getPaneGroupKey(autoSaveId);
		const serialized = storage.getItem(paneGroupKey);
		const parsed = JSON.parse(serialized || "");
		if (typeof parsed === "object" && parsed !== null) return parsed;
	} catch {}
	return null;
}
/**
* Loads the pane group state from local storage.
* If the state is not found, returns null.
*/
function loadPaneGroupState(autoSaveId, panesArray, storage) {
	return (loadSerializedPaneGroupState(autoSaveId, storage) || {})[getPaneKey(panesArray)] || null;
}
/**
* Saves the pane group state to local storage.
*/
function savePaneGroupState(autoSaveId, panesArray, paneSizesBeforeCollapse, sizes, storage) {
	const paneGroupKey = getPaneGroupKey(autoSaveId);
	const paneKey = getPaneKey(panesArray);
	const state = loadSerializedPaneGroupState(autoSaveId, storage) || {};
	state[paneKey] = {
		expandToSizes: Object.fromEntries(paneSizesBeforeCollapse.entries()),
		layout: sizes
	};
	try {
		storage.setItem(paneGroupKey, JSON.stringify(state));
	} catch (error) {
		console.error(error);
	}
}
var debounceMap = {};
/**
* Returns a debounced version of the given function.
*/
function debounce(callback, durationMs = 10) {
	let timeoutId = null;
	const callable = (...args) => {
		if (timeoutId !== null) clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			callback(...args);
		}, durationMs);
	};
	return callable;
}
/**
* Updates the values in local storage based on the current state of
* the pane group.
* This function is debounced to limit the frequency of local storage writes.
*/
function updateStorageValues({ autoSaveId, layout, storage, panesArray, paneSizeBeforeCollapse }) {
	if (layout.length === 0 || layout.length !== panesArray.length) return;
	let debouncedSave = debounceMap[autoSaveId];
	if (debouncedSave == null) {
		debouncedSave = debounce(savePaneGroupState, 100);
		debounceMap[autoSaveId] = debouncedSave;
	}
	const clonedPanesArray = [...panesArray];
	const clonedPaneSizesBeforeCollapse = new Map(paneSizeBeforeCollapse);
	debouncedSave(autoSaveId, clonedPanesArray, clonedPaneSizesBeforeCollapse, layout, storage);
}
// node_modules/paneforge/dist/paneforge.svelte.js
var defaultStorage = {
	getItem: (name) => {
		initializeStorage(defaultStorage);
		return defaultStorage.getItem(name);
	},
	setItem: (name, value) => {
		initializeStorage(defaultStorage);
		defaultStorage.setItem(name, value);
	}
};
var PaneGroupContext = new Context("PaneGroup");
var PaneGroupState = class PaneGroupState {
	static create(opts) {
		return PaneGroupContext.set(new PaneGroupState(opts));
	}
	opts;
	attachment;
	domContext;
	dragState = null;
	layout = [];
	panesArray = [];
	panesArrayChanged = false;
	paneIdToLastNotifiedSizeMap = {};
	paneSizeBeforeCollapseMap = /* @__PURE__ */ new Map();
	prevDelta = 0;
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef(this.opts.ref);
		this.domContext = new DOMContext(this.opts.ref);
		watch([
			() => this.opts.id.current,
			() => this.layout,
			() => this.panesArray
		], () => {
			return updateResizeHandleAriaValues({
				groupId: this.opts.id.current,
				layout: this.layout,
				panesArray: this.panesArray,
				domContext: this.domContext
			});
		});
		watch([
			() => this.opts.autoSaveId.current,
			() => this.layout,
			() => this.opts.storage.current
		], () => {
			if (!this.opts.autoSaveId.current) return;
			updateStorageValues({
				autoSaveId: this.opts.autoSaveId.current,
				layout: this.layout,
				storage: this.opts.storage.current,
				panesArray: this.panesArray,
				paneSizeBeforeCollapse: this.paneSizeBeforeCollapseMap
			});
		});
		watch(() => this.panesArrayChanged, () => {
			if (!this.panesArrayChanged) return;
			this.panesArrayChanged = false;
			const prevLayout = this.layout;
			let unsafeLayout = null;
			if (this.opts.autoSaveId.current) {
				const state = loadPaneGroupState(this.opts.autoSaveId.current, this.panesArray, this.opts.storage.current);
				if (state) {
					this.paneSizeBeforeCollapseMap = new Map(Object.entries(state.expandToSizes));
					unsafeLayout = state.layout;
				}
			}
			if (unsafeLayout == null) unsafeLayout = getUnsafeDefaultLayout({ panesArray: this.panesArray });
			const nextLayout = validatePaneGroupLayout({
				layout: unsafeLayout,
				paneConstraints: this.panesArray.map((paneData) => paneData.constraints)
			});
			if (areArraysEqual(prevLayout, nextLayout)) return;
			this.layout = nextLayout;
			this.opts.onLayout.current?.(nextLayout);
			callPaneCallbacks(this.panesArray, nextLayout, this.paneIdToLastNotifiedSizeMap);
		});
	}
	setLayout = (newLayout) => {
		this.layout = newLayout;
	};
	registerResizeHandle = (dragHandleId) => {
		return (event) => {
			event.preventDefault();
			const direction = this.opts.direction.current;
			const dragState = this.dragState;
			const groupId = this.opts.id.current;
			const keyboardResizeBy = this.opts.keyboardResizeBy.current;
			const prevLayout = this.layout;
			const paneDataArray = this.panesArray;
			const { initialLayout } = dragState ?? {};
			const doc = this.domContext.getDocument();
			const pivotIndices = getPivotIndices({
				groupId,
				dragHandleId,
				domContext: this.domContext
			});
			let delta = getDeltaPercentage({
				event,
				dragHandleId,
				dir: direction,
				initialDragState: dragState,
				keyboardResizeBy,
				domContext: this.domContext
			});
			if (delta === 0) return;
			const isHorizontal = direction === "horizontal";
			if (doc.dir === "rtl" && isHorizontal) delta = -delta;
			const paneConstraints = paneDataArray.map((paneData) => paneData.constraints);
			const nextLayout = adjustLayoutByDelta({
				delta,
				layout: initialLayout ?? prevLayout,
				paneConstraints,
				pivotIndices,
				trigger: isKeyDown(event) ? "keyboard" : "mouse-or-touch"
			});
			const layoutChanged = !areArraysEqual(prevLayout, nextLayout);
			if (isMouseEvent(event) || isTouchEvent(event)) {
				if (this.prevDelta !== delta) {
					this.prevDelta = delta;
					if (!layoutChanged) {
						if (isHorizontal) setGlobalCursorStyle(delta < 0 ? "horizontal-min" : "horizontal-max", doc);
						else setGlobalCursorStyle(delta < 0 ? "vertical-min" : "vertical-max", doc);
					} else setGlobalCursorStyle(isHorizontal ? "horizontal" : "vertical", doc);
				}
			}
			if (layoutChanged) {
				this.setLayout(nextLayout);
				this.opts.onLayout.current?.(nextLayout);
				callPaneCallbacks(paneDataArray, nextLayout, this.paneIdToLastNotifiedSizeMap);
			}
		};
	};
	resizePane = (paneState, unsafePaneSize) => {
		const prevLayout = this.layout;
		const panesArray = this.panesArray;
		const paneConstraintsArr = panesArray.map((paneData) => paneData.constraints);
		const { paneSize, pivotIndices } = paneDataHelper(panesArray, paneState, prevLayout);
		assert(paneSize != null);
		const nextLayout = adjustLayoutByDelta({
			delta: findPaneDataIndex(panesArray, paneState) === panesArray.length - 1 ? paneSize - unsafePaneSize : unsafePaneSize - paneSize,
			layout: prevLayout,
			paneConstraints: paneConstraintsArr,
			pivotIndices,
			trigger: "imperative-api"
		});
		if (areArraysEqual(prevLayout, nextLayout)) return;
		this.setLayout(nextLayout);
		this.opts.onLayout.current?.(nextLayout);
		callPaneCallbacks(panesArray, nextLayout, this.paneIdToLastNotifiedSizeMap);
	};
	startDragging = (dragHandleId, e) => {
		const direction = this.opts.direction.current;
		const layout = this.layout;
		const handleElement = getResizeHandleElement(dragHandleId, this.domContext);
		assert(handleElement);
		const initialCursorPosition = getResizeEventCursorPosition(direction, e);
		this.dragState = {
			dragHandleId,
			dragHandleRect: handleElement.getBoundingClientRect(),
			initialCursorPosition,
			initialLayout: layout
		};
	};
	stopDragging = () => {
		resetGlobalCursorStyle();
		this.dragState = null;
	};
	isPaneCollapsed = (pane) => {
		const { collapsedSize = 0, collapsible, paneSize } = paneDataHelper(this.panesArray, pane, this.layout);
		if (typeof paneSize !== "number" || typeof collapsedSize !== "number") return false;
		return collapsible === true && areNumbersAlmostEqual(paneSize, collapsedSize);
	};
	expandPane = (pane) => {
		const prevLayout = this.layout;
		const paneDataArray = this.panesArray;
		if (!pane.constraints.collapsible) return;
		const paneConstraintsArray = paneDataArray.map((paneData) => paneData.constraints);
		const { collapsedSize = 0, paneSize, minSize = 0, pivotIndices } = paneDataHelper(paneDataArray, pane, prevLayout);
		if (paneSize !== collapsedSize) return;
		const prevPaneSize = this.paneSizeBeforeCollapseMap.get(pane.opts.id.current);
		const baseSize = prevPaneSize != null && prevPaneSize >= minSize ? prevPaneSize : minSize;
		const nextLayout = adjustLayoutByDelta({
			delta: findPaneDataIndex(paneDataArray, pane) === paneDataArray.length - 1 ? paneSize - baseSize : baseSize - paneSize,
			layout: prevLayout,
			paneConstraints: paneConstraintsArray,
			pivotIndices,
			trigger: "imperative-api"
		});
		if (areArraysEqual(prevLayout, nextLayout)) return;
		this.setLayout(nextLayout);
		this.opts.onLayout.current?.(nextLayout);
		callPaneCallbacks(paneDataArray, nextLayout, this.paneIdToLastNotifiedSizeMap);
	};
	collapsePane = (pane) => {
		const prevLayout = this.layout;
		const paneDataArray = this.panesArray;
		if (!pane.constraints.collapsible) return;
		const paneConstraintsArray = paneDataArray.map((paneData) => paneData.constraints);
		const { collapsedSize = 0, paneSize, pivotIndices } = paneDataHelper(paneDataArray, pane, prevLayout);
		assert(paneSize != null);
		if (paneSize === collapsedSize) return;
		this.paneSizeBeforeCollapseMap.set(pane.opts.id.current, paneSize);
		const nextLayout = adjustLayoutByDelta({
			delta: findPaneDataIndex(paneDataArray, pane) === paneDataArray.length - 1 ? paneSize - collapsedSize : collapsedSize - paneSize,
			layout: prevLayout,
			paneConstraints: paneConstraintsArray,
			pivotIndices,
			trigger: "imperative-api"
		});
		if (areArraysEqual(prevLayout, nextLayout)) return;
		this.layout = nextLayout;
		this.opts.onLayout.current?.(nextLayout);
		callPaneCallbacks(paneDataArray, nextLayout, this.paneIdToLastNotifiedSizeMap);
	};
	getPaneSize = (pane) => {
		return paneDataHelper(this.panesArray, pane, this.layout).paneSize;
	};
	getPaneStyle = (pane, defaultSize) => {
		const paneDataArray = this.panesArray;
		const layout = this.layout;
		return computePaneFlexBoxStyle({
			defaultSize,
			dragState: this.dragState,
			layout,
			panesArray: paneDataArray,
			paneIndex: findPaneDataIndex(paneDataArray, pane)
		});
	};
	isPaneExpanded = (pane) => {
		const { collapsedSize = 0, collapsible, paneSize } = paneDataHelper(this.panesArray, pane, this.layout);
		return !collapsible || paneSize > collapsedSize;
	};
	registerPane = (pane) => {
		const newPaneDataArray = [...this.panesArray, pane];
		newPaneDataArray.sort((paneA, paneB) => {
			const orderA = paneA.opts.order.current;
			const orderB = paneB.opts.order.current;
			if (orderA == null && orderB == null) return 0;
			else if (orderA == null) return -1;
			else if (orderB == null) return 1;
			else return orderA - orderB;
		});
		this.panesArray = newPaneDataArray;
		this.panesArrayChanged = true;
		return () => {
			const paneDataArray = [...this.panesArray];
			const index = findPaneDataIndex(this.panesArray, pane);
			if (index < 0) return;
			paneDataArray.splice(index, 1);
			this.panesArray = paneDataArray;
			delete this.paneIdToLastNotifiedSizeMap[pane.opts.id.current];
			this.panesArrayChanged = true;
		};
	};
	#setResizeHandlerEventListeners = () => {
		const groupId = this.opts.id.current;
		const handles = getResizeHandleElementsForGroup(groupId, this.domContext);
		const paneDataArray = this.panesArray;
		const unsubHandlers = handles.map((handle) => {
			const handleId = handle.getAttribute("data-pane-resizer-id");
			if (!handleId) return noop;
			const [idBefore, idAfter] = getResizeHandlePaneIds({
				groupId,
				handleId,
				panesArray: paneDataArray,
				domContext: this.domContext
			});
			if (idBefore == null || idAfter == null) return noop;
			const onKeydown = (e) => {
				if (e.defaultPrevented || e.key !== "Enter") return;
				e.preventDefault();
				const paneDataArray = this.panesArray;
				const index = paneDataArray.findIndex((paneData) => paneData.opts.id.current === idBefore);
				if (index < 0) return;
				const paneData = paneDataArray[index];
				assert(paneData);
				const layout = this.layout;
				const size = layout[index];
				const { collapsedSize = 0, collapsible, minSize = 0 } = paneData.constraints;
				if (!(size != null && collapsible)) return;
				const nextLayout = adjustLayoutByDelta({
					delta: areNumbersAlmostEqual(size, collapsedSize) ? minSize - size : collapsedSize - size,
					layout,
					paneConstraints: paneDataArray.map((paneData) => paneData.constraints),
					pivotIndices: getPivotIndices({
						groupId,
						dragHandleId: handleId,
						domContext: this.domContext
					}),
					trigger: "keyboard"
				});
				if (layout !== nextLayout) this.layout = nextLayout;
			};
			const unsubListener = addEventListener(handle, "keydown", onKeydown);
			return () => {
				unsubListener();
			};
		});
		return () => {
			for (const unsub of unsubHandlers) unsub();
		};
	};
	#props = derived(() => ({
		id: this.opts.id.current,
		"data-pane-group": "",
		"data-direction": this.opts.direction.current,
		"data-pane-group-id": this.opts.id.current,
		style: {
			display: "flex",
			flexDirection: this.opts.direction.current === "horizontal" ? "row" : "column",
			height: "100%",
			overflow: "hidden",
			width: "100%"
		},
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var resizeKeys = [
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"End",
	"Home"
];
var PaneResizerState = class PaneResizerState {
	static create(opts) {
		return new PaneResizerState(opts, PaneGroupContext.get());
	}
	opts;
	#group;
	attachment;
	domContext;
	#isDragging = derived(() => this.#group.dragState?.dragHandleId === this.opts.id.current);
	#isFocused = false;
	resizeHandler = null;
	constructor(opts, group) {
		this.opts = opts;
		this.#group = group;
		this.attachment = attachRef(this.opts.ref);
		this.domContext = new DOMContext(this.opts.ref);
	}
	#startDragging = (e) => {
		e.preventDefault();
		if (this.opts.disabled.current) return;
		this.#group.startDragging(this.opts.id.current, e);
		this.opts.onDraggingChange.current(true);
	};
	#stopDraggingAndBlur = () => {
		const node = this.opts.ref.current;
		if (!node) return;
		node.blur();
		this.#group.stopDragging();
		this.opts.onDraggingChange.current(false);
	};
	#onkeydown = (e) => {
		if (this.opts.disabled.current || !this.resizeHandler || e.defaultPrevented) return;
		if (resizeKeys.includes(e.key)) {
			e.preventDefault();
			this.resizeHandler(e);
			return;
		}
		if (e.key !== "F6") return;
		e.preventDefault();
		const handles = getResizeHandleElementsForGroup(this.#group.opts.id.current, this.domContext);
		const index = getResizeHandleElementIndex({
			groupId: this.#group.opts.id.current,
			id: this.opts.id.current,
			domContext: this.domContext
		});
		if (index === null) return;
		let nextIndex = 0;
		if (e.shiftKey) {
			if (index > 0) nextIndex = index - 1;
			else nextIndex = handles.length - 1;
		} else if (index + 1 < handles.length) nextIndex = index + 1;
		else nextIndex = 0;
		handles[nextIndex].focus();
	};
	#onblur = () => {
		this.#isFocused = false;
	};
	#onfocus = () => {
		this.#isFocused = true;
	};
	#onmousedown = (e) => {
		this.#startDragging(e);
	};
	#onmouseup = () => {
		this.#stopDraggingAndBlur();
	};
	#ontouchcancel = () => {
		this.#stopDraggingAndBlur();
	};
	#ontouchend = () => {
		this.#stopDraggingAndBlur();
	};
	#ontouchstart = (e) => {
		this.#startDragging(e);
	};
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "separator",
		"data-direction": this.#group.opts.direction.current,
		"data-pane-group-id": this.#group.opts.id.current,
		"data-active": this.#isDragging() ? "pointer" : this.#isFocused ? "keyboard" : void 0,
		"data-enabled": !this.opts.disabled.current,
		"data-pane-resizer-id": this.opts.id.current,
		"data-pane-resizer": "",
		tabIndex: this.opts.tabIndex.current,
		style: {
			cursor: getCursorStyle(this.#group.opts.direction.current),
			touchAction: "none",
			userSelect: "none",
			"-webkit-user-select": "none",
			"-webkit-touch-callout": "none"
		},
		onkeydown: this.#onkeydown,
		onblur: this.#onblur,
		onfocus: this.#onfocus,
		onmousedown: this.#onmousedown,
		onmouseup: this.#onmouseup,
		ontouchcancel: this.#ontouchcancel,
		ontouchend: this.#ontouchend,
		ontouchstart: this.#ontouchstart,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var PaneState = class PaneState {
	static create(opts) {
		return new PaneState(opts, PaneGroupContext.get());
	}
	opts;
	group;
	attachment;
	domContext;
	#paneTransitionState = "";
	#callbacks = derived(() => ({
		onCollapse: this.opts.onCollapse.current,
		onExpand: this.opts.onExpand.current,
		onResize: this.opts.onResize.current
	}));
	get callbacks() {
		return this.#callbacks();
	}
	set callbacks($$value) {
		return this.#callbacks($$value);
	}
	#constraints = derived(() => ({
		collapsedSize: this.opts.collapsedSize.current,
		collapsible: this.opts.collapsible.current,
		defaultSize: this.opts.defaultSize.current,
		maxSize: this.opts.maxSize.current,
		minSize: this.opts.minSize.current
	}));
	get constraints() {
		return this.#constraints();
	}
	set constraints($$value) {
		return this.#constraints($$value);
	}
	#handleTransition = (state) => {
		this.#paneTransitionState = state;
		afterTick(() => {
			if (this.opts.ref.current) {
				const element = this.opts.ref.current;
				if (!(getComputedStyle(element).transitionDuration !== "0s")) {
					this.#paneTransitionState = "";
					return;
				}
				const handleTransitionEnd = (event) => {
					if (event.propertyName === "flex-grow") {
						this.#paneTransitionState = "";
						element.removeEventListener("transitionend", handleTransitionEnd);
					}
				};
				element.addEventListener("transitionend", handleTransitionEnd);
			} else this.#paneTransitionState = "";
		});
	};
	pane = {
		collapse: () => {
			this.#handleTransition("collapsing");
			this.group.collapsePane(this);
		},
		expand: () => {
			this.#handleTransition("expanding");
			this.group.expandPane(this);
		},
		getSize: () => this.group.getPaneSize(this),
		isCollapsed: () => this.group.isPaneCollapsed(this),
		isExpanded: () => this.group.isPaneExpanded(this),
		resize: (size) => this.group.resizePane(this, size),
		getId: () => this.opts.id.current
	};
	constructor(opts, group) {
		this.opts = opts;
		this.group = group;
		this.attachment = attachRef(this.opts.ref);
		this.domContext = new DOMContext(this.opts.ref);
		watch(() => snapshot(this.constraints), () => {
			this.group.panesArrayChanged = true;
		});
	}
	#isCollapsed = derived(() => this.group.isPaneCollapsed(this));
	#paneState = derived(() => this.#paneTransitionState !== "" ? this.#paneTransitionState : this.#isCollapsed() ? "collapsed" : "expanded");
	#props = derived(() => ({
		id: this.opts.id.current,
		style: this.group.getPaneStyle(this, this.opts.defaultSize.current),
		"data-pane": "",
		"data-pane-id": this.opts.id.current,
		"data-pane-group-id": this.group.opts.id.current,
		"data-collapsed": this.#isCollapsed() ? "" : void 0,
		"data-expanded": this.#isCollapsed() ? void 0 : "",
		"data-pane-state": this.#paneState(),
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/paneforge/dist/components/pane-group.svelte
function Pane_group($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { autoSaveId = null, direction, id = uid, keyboardResizeBy = null, onLayoutChange = noop, storage = defaultStorage, ref = null, child, children, $$slots, $$events, ...restProps } = $$props;
		const paneGroupState = PaneGroupState.create({
			id: box.with(() => id ?? uid),
			ref: box.with(() => ref, (v) => ref = v),
			autoSaveId: box.with(() => autoSaveId),
			direction: box.with(() => direction),
			keyboardResizeBy: box.with(() => keyboardResizeBy),
			onLayout: box.with(() => onLayoutChange),
			storage: box.with(() => storage)
		});
		const getLayout = () => paneGroupState.layout;
		const setLayout = paneGroupState.setLayout;
		const getId = () => paneGroupState.opts.id.current;
		const mergedProps = derived(() => mergeProps(restProps, paneGroupState.props));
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
		bind_props($$props, {
			ref,
			getLayout,
			setLayout,
			getId
		});
	});
}
// node_modules/paneforge/dist/components/pane.svelte
function Pane($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = uid, ref = null, collapsedSize, collapsible, defaultSize, maxSize, minSize, onCollapse = noop, onExpand = noop, onResize = noop, order, child, children, $$slots, $$events, ...restProps } = $$props;
		const paneState = PaneState.create({
			id: box.with(() => id),
			ref: box.with(() => ref, (v) => ref = v),
			collapsedSize: box.with(() => collapsedSize),
			collapsible: box.with(() => collapsible),
			defaultSize: box.with(() => defaultSize),
			maxSize: box.with(() => maxSize),
			minSize: box.with(() => minSize),
			onCollapse: box.with(() => onCollapse),
			onExpand: box.with(() => onExpand),
			onResize: box.with(() => onResize),
			order: box.with(() => order)
		});
		const collapse = paneState.pane.collapse;
		const expand = paneState.pane.expand;
		const getSize = paneState.pane.getSize;
		const isCollapsed = paneState.pane.isCollapsed;
		const isExpanded = paneState.pane.isExpanded;
		const resize = paneState.pane.resize;
		const getId = paneState.pane.getId;
		const mergedProps = derived(() => mergeProps(restProps, paneState.props));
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
		bind_props($$props, {
			ref,
			collapse,
			expand,
			getSize,
			isCollapsed,
			isExpanded,
			resize,
			getId
		});
	});
}
// node_modules/paneforge/dist/components/pane-resizer.svelte
function Pane_resizer($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = uid, ref = null, disabled = false, onDraggingChange = noop, tabindex = 0, child, children, $$slots, $$events, ...restProps } = $$props;
		const resizerState = PaneResizerState.create({
			id: box.with(() => id),
			ref: box.with(() => ref, (v) => ref = v),
			disabled: box.with(() => disabled),
			onDraggingChange: box.with(() => onDraggingChange),
			tabIndex: box.with(() => tabindex)
		});
		const mergedProps = derived(() => mergeProps(restProps, resizerState.props));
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
// src/lib/components/ui/resizable/resizable-handle.svelte
function Resizable_handle($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, withHandle = false, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Pane_resizer) {
				$$renderer.push("<!--[-->");
				Pane_resizer($$renderer, spread_props([
					{
						"data-slot": "resizable-handle",
						class: cn("relative flex w-px items-center justify-center bg-border after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-hidden data-[direction=vertical]:h-px data-[direction=vertical]:w-full data-[direction=vertical]:after:left-0 data-[direction=vertical]:after:h-1 data-[direction=vertical]:after:w-full data-[direction=vertical]:after:translate-x-0 data-[direction=vertical]:after:-translate-y-1/2 [&[data-direction=vertical]>div]:rotate-90", className)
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
							if (withHandle) $$renderer.push(`<!--[0--><div class="bg-border h-6 w-1 rounded-lg z-10 flex shrink-0"></div>`);
							else $$renderer.push("<!--[-1-->");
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
// src/lib/components/ui/resizable/resizable-pane-group.svelte
function Resizable_pane_group($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, this: paneGroup = void 0, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Pane_group) {
				$$renderer.push("<!--[-->");
				Pane_group($$renderer, spread_props([
					{
						"data-slot": "resizable-pane-group",
						class: cn("flex h-full w-full data-[direction=vertical]:flex-col", className)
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
		bind_props($$props, {
			ref,
			this: paneGroup
		});
	});
}
// node_modules/@lucide/svelte/dist/icons/circle-x.svelte
var __iconData$43 = {
	"name": "circle-x",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "10"
		}],
		["path", { "d": "m15 9-6 6" }],
		["path", { "d": "m9 9 6 6" }]
	],
	"aliases": ["x-circle"]
};
__iconData$43.node;
function Circle_x($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$43 }]));
}
// node_modules/@lucide/svelte/dist/icons/gallery-horizontal-end.svelte
var __iconData$42 = {
	"name": "gallery-horizontal-end",
	"size": 24,
	"node": [
		["path", { "d": "M2 7v10" }],
		["path", { "d": "M6 5v14" }],
		["rect", {
			"width": "12",
			"height": "18",
			"x": "10",
			"y": "3",
			"rx": "2"
		}]
	]
};
__iconData$42.node;
function Gallery_horizontal_end($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$42 }]));
}
// node_modules/@lucide/svelte/dist/icons/panel-right-close.svelte
var __iconData$41 = {
	"name": "panel-right-close",
	"size": 24,
	"node": [
		["rect", {
			"width": "18",
			"height": "18",
			"x": "3",
			"y": "3",
			"rx": "2"
		}],
		["path", { "d": "M15 3v18" }],
		["path", { "d": "m8 9 3 3-3 3" }]
	]
};
__iconData$41.node;
function Panel_right_close($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$41 }]));
}
// src/lib/components/review/ReferencePicker.svelte
function ReferencePicker($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		let file = null;
		let search = "";
		let saving = false;
		const results = derived(() => {
			const attached = new Set(r.attachedReferences.map((row) => row.key));
			const recent = new Set(r.recentReferences);
			const rows = r.attachedReferences.map((row) => ({
				...row,
				group: "Attached references"
			}));
			const add = (source, group) => rows.push({
				key: source.key,
				title: source.title,
				source,
				group
			});
			for (const source of r.localReferences) add(source, "Recent references");
			for (const key of recent) {
				const source = r.findReference(key);
				if (source && !attached.has(key)) add(source, "Recent references");
			}
			for (const source of r.availableReferences) if (!attached.has(source.key) && !recent.has(source.key)) add(source, "This project");
			const terms = search.trim().toLowerCase().split(/\s+/);
			return rows.filter(({ title, source, entry, group }) => {
				const version = entry?.version ?? source?.version?.n;
				const text = [
					title,
					source?.version?.name,
					group,
					source ? source.video ? "video" : source.version?.pair ? "image pair" : "image" : "unavailable",
					version ? "v" + version : "local"
				].join(" ").toLowerCase();
				return terms.every((term) => text.includes(term));
			});
		});
		async function toggle(row, close) {
			if (!r.owner || saving) return;
			const { source, entry } = row;
			if (!entry && !source?.version) return;
			saving = true;
			try {
				const path = "/api/projects/" + r.pid + "/assets/" + r.aid + "/references";
				if (entry) {
					await api("DELETE", path, { reference_id: entry.id });
					toast.success("Reference detached. Source kept.");
				} else if (source?.version) {
					await api("POST", path, {
						reference_asset: source.aid,
						reference_version: source.version.n
					});
					search = "";
					close();
					toast.success("Reference attached to all versions");
				}
			} catch (error) {
				toast.error(error instanceof Error ? error.message : "Could not update the reference.");
			} finally {
				saving = false;
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			Input($$renderer, {
				type: "file",
				class: "hidden",
				"aria-label": "Choose reference file",
				accept: "image/*,video/*",
				onchange: (e) => {
					const f = e.currentTarget.files?.[0];
					if (f) r.openLocalReference(f);
					e.currentTarget.value = "";
				},
				get ref() {
					return file;
				},
				set ref($$value) {
					file = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			{
				function trigger($$renderer) {
					Gallery_horizontal_end($$renderer, {});
					$$renderer.push(`<!---->`);
					if (r.attachedReferences.length) $$renderer.push(`<!--[0--><span class="count svelte-mtv7p0" aria-hidden="true">${escape_html(r.attachedReferences.length > 9 ? "9+" : r.attachedReferences.length)}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				}
				function children($$renderer, close) {
					$$renderer.push(`<div class="reference-list svelte-mtv7p0"><div class="row svelte-mtv7p0"><strong>Compare with reference</strong> `);
					if (r.external) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon small",
							title: "Close reference",
							"aria-label": "Close reference",
							onclick: () => {
								r.setReference();
								close();
							},
							children: ($$renderer) => {
								Panel_right_close($$renderer, {});
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "menu-item local-ref",
						onclick: () => {
							file?.click();
							close();
						},
						children: ($$renderer) => {
							File_plus_corner($$renderer, {});
							$$renderer.push(`<!---->Open image or video`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> <p class="fine svelte-mtv7p0">Local files stay in this review tab. No upload or copy.</p> `);
					if (r.owner) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								close();
								app.localRequest = {
									pid: r.pid,
									project: r.project.title,
									referenceFor: r.aid
								};
							},
							children: ($$renderer) => {
								Pin($$renderer, {});
								$$renderer.push(`<!---->Pin original across versions`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Separator($$renderer, { class: "hr" });
					$$renderer.push(`<!----> `);
					if (r.left.pair) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								r.setReference();
								close();
							},
							children: ($$renderer) => {
								MediaIcon($$renderer, {
									kind: "pair",
									small: true
								});
								$$renderer.push(`<!---->Paired reference<span class="spacer"></span>`);
								if (r.reference) {
									$$renderer.push("<!--[0-->");
									Check($$renderer, {});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Input($$renderer, {
						class: "field",
						type: "search",
						placeholder: "Search references or project files",
						"aria-label": "Search references",
						get value() {
							return search;
						},
						set value($$value) {
							search = $$value;
							$$settled = false;
						}
					});
					$$renderer.push(`<!----> <div class="results svelte-mtv7p0">`);
					const each_array = ensure_array_like(results());
					if (each_array.length !== 0) {
						$$renderer.push("<!--[-->");
						for (let i = 0, $$length = each_array.length; i < $$length; i++) {
							let row = each_array[i];
							const item = row.source;
							const n = row.entry?.version ?? item?.version?.n;
							if (row.group !== results()[i - 1]?.group) $$renderer.push(`<!--[0--><div class="kicker">${escape_html(row.group)}</div>`);
							else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> <div class="source-row svelte-mtv7p0">`);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item source" + (r.external?.key === row.key ? " chosen" : ""),
								"aria-pressed": r.external?.key === row.key,
								disabled: !item,
								onclick: () => {
									if (!item) return;
									r.setReference(item);
									search = "";
									close();
								},
								children: ($$renderer) => {
									if (item?.version?.poster) $$renderer.push(`<!--[0--><img loading="lazy" alt=""${attr("src", media(r.pid, item.aid, item.version.poster))} class="svelte-mtv7p0"/>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <span class="info svelte-mtv7p0"><span class="cut">${escape_html(row.title)}</span> <span class="meta svelte-mtv7p0">`);
									if (!item) {
										$$renderer.push("<!--[0-->");
										File_question_mark($$renderer, {});
										$$renderer.push(`<!---->v${escape_html(n)} · Unavailable`);
									} else {
										$$renderer.push("<!--[-1-->");
										MediaIcon($$renderer, {
											kind: item.video ? "video" : item.version?.pair ? "pair" : "image",
											filename: item.version?.name,
											small: true
										});
										$$renderer.push(`<!----> `);
										if (item.version) $$renderer.push(`<!--[0-->v${escape_html(n)}<span class="cut"${attr("title", item.version.name)}>${escape_html(item.version.name)}</span>`);
										else $$renderer.push(`<!--[-1-->Local file`);
										$$renderer.push(`<!--]-->`);
									}
									$$renderer.push(`<!--]--></span></span> `);
									if (r.external?.key === row.key) {
										$$renderer.push("<!--[0-->");
										Check($$renderer, {});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]-->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							if (r.owner && n) {
								$$renderer.push("<!--[0-->");
								const label = (row.entry ? "Detach " : "Attach ") + row.title + " v" + n;
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon small",
									disabled: saving,
									"aria-label": label,
									title: row.entry ? "Detach reference and keep source" : "Attach to all versions",
									onclick: () => toggle(row, close),
									children: ($$renderer) => {
										if (row.entry) {
											$$renderer.push("<!--[0-->");
											Pin_off($$renderer, {});
										} else {
											$$renderer.push("<!--[-1-->");
											Pin($$renderer, {});
										}
										$$renderer.push(`<!--]-->`);
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--></div>`);
						}
					} else $$renderer.push(`<!--[!--><p class="fine svelte-mtv7p0">${escape_html(search ? "No matching references" : "No other images or videos in this project.")}</p>`);
					$$renderer.push(`<!--]--></div></div>`);
				}
				Menu$1($$renderer, {
					label: "Reference",
					class: "icon reference-picker",
					active: !!r.external,
					width: 350,
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
			$$renderer.push(`<!---->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/lib/components/ui/command/command.svelte
function Command($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { api = null, ref = null, value = "", class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Command$1) {
				$$renderer.push("<!--[-->");
				Command$1($$renderer, spread_props([
					{
						"data-slot": "command",
						class: cn("bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden", className)
					},
					restProps,
					{
						get value() {
							return value;
						},
						set value($$value) {
							value = $$value;
							$$settled = false;
						},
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
		bind_props($$props, {
			api,
			ref,
			value
		});
	});
}
// src/lib/components/ui/command/command-empty.svelte
function Command_empty($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Command_empty$1) {
				$$renderer.push("<!--[-->");
				Command_empty$1($$renderer, spread_props([
					{
						"data-slot": "command-empty",
						class: cn("py-6 text-center text-sm", className)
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
// src/lib/components/ui/input-group/input-group-addon.svelte
var inputGroupAddonVariants = tv({
	base: "text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)_-_5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none",
	variants: { align: {
		"inline-start": "pl-2 has-[>button]:-ml-1 has-[>kbd]:ml-[-0.15rem] order-first",
		"inline-end": "pr-2 has-[>button]:-mr-1 has-[>kbd]:mr-[-0.15rem] order-last",
		"block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
		"block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start"
	} },
	defaultVariants: { align: "inline-start" }
});
function Input_group_addon($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, align = "inline-start", $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			role: "group",
			"data-slot": "input-group-addon",
			"data-align": align,
			class: clsx$1(cn(inputGroupAddonVariants({ align }), className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
tv({
	base: "gap-2 text-sm flex items-center shadow-none",
	variants: { size: {
		xs: "h-6 gap-1 rounded-[calc(var(--radius)_-_5px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
		sm: "",
		"icon-xs": "size-6 rounded-[calc(var(--radius)_-_5px)] p-0 has-[>svg]:p-0",
		"icon-sm": "size-8 p-0 has-[>svg]:p-0"
	} },
	defaultVariants: { size: "xs" }
});
// src/lib/components/ui/input-group/input-group-input.svelte
function Input_group_input($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, value = void 0, class: className, $$slots, $$events, ...props } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			Input($$renderer, spread_props([
				{
					"data-slot": "input-group-control",
					class: cn("rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent flex-1", className)
				},
				props,
				{
					get ref() {
						return ref;
					},
					set ref($$value) {
						ref = $$value;
						$$settled = false;
					},
					get value() {
						return value;
					},
					set value($$value) {
						value = $$value;
						$$settled = false;
					}
				}
			]));
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, {
			ref,
			value
		});
	});
}
// src/lib/components/ui/input-group/input-group.svelte
function Input_group($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...props } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "input-group",
			role: "group",
			class: clsx$1(cn("group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 h-9 rounded-md border shadow-xs transition-[color,box-shadow] in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", className)),
			...props
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/command/command-input.svelte
function Command_input($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, value = "", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div data-slot="command-input-wrapper" class="p-1 pb-0">`);
			if (Input_group) {
				$$renderer.push("<!--[-->");
				Input_group($$renderer, {
					class: "bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!",
					children: ($$renderer) => {
						{
							function child($$renderer, { props }) {
								if (Input_group_input) {
									$$renderer.push("<!--[-->");
									Input_group_input($$renderer, spread_props([props, {
										get value() {
											return value;
										},
										set value($$value) {
											value = $$value;
											$$settled = false;
										},
										get ref() {
											return ref;
										},
										set ref($$value) {
											ref = $$value;
											$$settled = false;
										}
									}]));
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
							}
							if (Command_input$1) {
								$$renderer.push("<!--[-->");
								Command_input$1($$renderer, spread_props([
									{
										value,
										"data-slot": "command-input",
										class: cn("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", className)
									},
									restProps,
									{
										child,
										$$slots: { child: true }
									}
								]));
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
						}
						$$renderer.push(` `);
						if (Input_group_addon) {
							$$renderer.push("<!--[-->");
							Input_group_addon($$renderer, {
								children: ($$renderer) => {
									Search($$renderer, { class: "size-4 shrink-0 opacity-50" });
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
			$$renderer.push(`</div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, {
			ref,
			value
		});
	});
}
// src/lib/components/ui/command/command-item.svelte
function Command_item($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Command_item$1) {
				$$renderer.push("<!--[-->");
				Command_item$1($$renderer, spread_props([
					{
						"data-slot": "command-item",
						class: cn("data-selected:bg-muted data-selected:text-foreground data-selected:**:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item [&_svg]:pointer-events-none [&_svg]:shrink-0", "data-disabled:pointer-events-none data-disabled:opacity-50", className)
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
							children?.($$renderer);
							$$renderer.push(`<!----> `);
							Check($$renderer, { class: "ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" });
							$$renderer.push(`<!---->`);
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
// src/lib/components/ui/command/command-list.svelte
function Command_list($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Command_list$1) {
				$$renderer.push("<!--[-->");
				Command_list$1($$renderer, spread_props([
					{
						"data-slot": "command-list",
						class: cn("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", className)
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
// src/lib/components/review/VersionResults.svelte
function VersionResults($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, current, exclude, select } = $$props;
		let input = null;
		function focus() {
			input?.focus({ preventScroll: true });
		}
		let onlyOpen = false;
		const choices = derived(() => [...r.asset.versions].reverse().filter((v) => v.n !== exclude && (!onlyOpen || r.openByVersion.has(v.n))));
		const lookup = derived(() => new Map(choices().map((v) => ["v" + v.n, v])));
		function filter(value, search) {
			const v = lookup().get(value);
			return v && matchesVersion(v, STATUS[v.status], search, stamp(Date.parse(v.created))) ? 1 : 0;
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Command) {
				$$renderer.push("<!--[-->");
				Command($$renderer, {
					class: "version-command",
					label: "Search versions",
					filter,
					loop: true,
					children: ($$renderer) => {
						if (Command_input) {
							$$renderer.push("<!--[-->");
							Command_input($$renderer, {
								"aria-label": "Search versions",
								placeholder: "Version, status, date or filename",
								get ref() {
									return input;
								},
								set ref($$value) {
									input = $$value;
									$$settled = false;
								}
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` `);
						Label($$renderer, {
							class: "open-only",
							children: ($$renderer) => {
								Checkbox($$renderer, {
									"aria-label": "Only versions with open comments",
									get checked() {
										return onlyOpen;
									},
									set checked($$value) {
										onlyOpen = $$value;
										$$settled = false;
									}
								});
								$$renderer.push(`<!----> Open comments only`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (Command_list) {
							$$renderer.push("<!--[-->");
							Command_list($$renderer, {
								class: "version-options",
								children: ($$renderer) => {
									if (Command_empty) {
										$$renderer.push("<!--[-->");
										Command_empty($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->No matching versions`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` <!--[-->`);
									const each_array = ensure_array_like(choices());
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let version = each_array[$$index];
										const count = r.openByVersion.get(version.n) || 0;
										if (Command_item) {
											$$renderer.push("<!--[-->");
											Command_item($$renderer, {
												value: "v" + version.n,
												class: "version-option" + (version.n === current ? " active" : ""),
												onSelect: () => select(version.n),
												title: version.name,
												"aria-label": "v" + version.n + " · " + STATUS[version.status] + " · " + version.name + (count ? " · " + count + " open" : ""),
												children: ($$renderer) => {
													MediaIcon($$renderer, {
														kind: kindOf(version),
														filename: version.name,
														format: true
													});
													$$renderer.push(`<!----> <b class="svelte-1wr41r7">v${escape_html(version.n)}</b> <span class="info svelte-1wr41r7"><span class="cut">${escape_html(version.summary || version.name)}</span> <span class="meta svelte-1wr41r7"><i class="status-dot"${attr("data-status", version.status)}></i>${escape_html(STATUS[version.status])} · ${escape_html(stamp(Date.parse(version.created)))}</span></span> `);
													if (count) {
														$$renderer.push(`<!--[0--><span class="open-count svelte-1wr41r7"${attr("title", count + " open comments")}>`);
														Message_square($$renderer, {});
														$$renderer.push(`<!---->${escape_html(count)}</span>`);
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													if (current === version.n) {
														$$renderer.push(`<!--[0--><span class="check svelte-1wr41r7">`);
														Check($$renderer, {});
														$$renderer.push(`<!----></span>`);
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
		bind_props($$props, { focus });
	});
}
// node_modules/@lucide/svelte/dist/icons/rotate-ccw-clock.svelte
var __iconData$40 = {
	"name": "rotate-ccw-clock",
	"size": 24,
	"node": [
		["path", { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
		["path", { "d": "M3 3v5h5" }],
		["path", { "d": "M12 7v5l4 2" }]
	],
	"aliases": ["history"]
};
__iconData$40.node;
function Rotate_ccw_clock($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$40 }]));
}
// node_modules/@lucide/svelte/dist/icons/chevrons-right.svelte
var __iconData$39 = {
	"name": "chevrons-right",
	"size": 24,
	"node": [["path", { "d": "m6 17 5-5-5-5" }], ["path", { "d": "m13 17 5-5-5-5" }]]
};
__iconData$39.node;
function Chevrons_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$39 }]));
}
// src/lib/components/review/VersionPicker.svelte
function VersionPicker($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, slot } = $$props;
		let open = false;
		const v = derived(() => r.versionAt(slot));
		const other = derived(() => r.comparing ? slot ? r.left.n : r.right.n : void 0);
		const ids = derived(() => r.asset.versions.map((item) => item.n).filter((n) => n !== other()));
		const nearby = derived(() => nearbyVersions(ids(), v().n));
		const current = derived(() => ids().indexOf(v().n));
		const latest = derived(() => ids().at(-1));
		const title = derived(() => "Change version" + (r.comparing ? slot ? " B" : " A" : ""));
		function pick(n) {
			open = false;
			if (n !== v().n) r.switchVersion(n, slot);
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
									class: "btn mini version-toggle",
									variant: "secondary",
									"aria-label": title(),
									title: title() + " · Search history",
									children: ($$renderer) => {
										if (r.comparing) {
											$$renderer.push("<!--[0-->");
											MediaIcon($$renderer, {
												kind: kindOf(v()),
												filename: v().name,
												small: true
											});
											$$renderer.push(`<!---->${escape_html(slot ? "B · " : "A · ")}`);
										} else {
											$$renderer.push("<!--[-1-->");
											Rotate_ccw_clock($$renderer, {});
										}
										$$renderer.push(`<!--]--><span>v${escape_html(v().n)}</span>`);
										Chevron_down($$renderer, {});
										$$renderer.push(`<!---->`);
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
								class: "pop version-picker",
								"aria-label": "Version history",
								align: "start",
								sideOffset: 7,
								collisionPadding: 9,
								onOpenAutoFocus: (e) => {
									e.preventDefault();
									(/* @__PURE__ */ tick()).then(() => void 0);
								},
								children: ($$renderer) => {
									if (ids().length > 1) {
										$$renderer.push(`<!--[0--><div class="nearby svelte-9sh31v" role="group" aria-label="Nearby versions">`);
										ToolButton($$renderer, {
											class: "small",
											label: "Previous version",
											shortcut: "[",
											disabled: current() < 1,
											onclick: () => pick(ids()[current() - 1]),
											children: ($$renderer) => {
												Chevron_left($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> <!--[-->`);
										const each_array = ensure_array_like(nearby());
										for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
											let n = each_array[$$index];
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "jump",
												"aria-pressed": n === v().n,
												"aria-label": "Version " + n,
												title: "v" + n + (n === latest() ? " · Latest" : "") + (r.openByVersion.has(n) ? " · " + r.openByVersion.get(n) + " open" : ""),
												onclick: () => pick(n),
												children: ($$renderer) => {
													$$renderer.push(`<!---->v${escape_html(n)}`);
													if (r.openByVersion.has(n)) $$renderer.push(`<!--[0--><i class="svelte-9sh31v"></i>`);
													else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]-->`);
												},
												$$slots: { default: true }
											});
										}
										$$renderer.push(`<!--]--> `);
										ToolButton($$renderer, {
											class: "small",
											label: "Next version",
											shortcut: "]",
											disabled: current() === ids().length - 1,
											onclick: () => pick(ids()[current() + 1]),
											children: ($$renderer) => {
												Chevron_right($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										ToolButton($$renderer, {
											class: "small",
											label: "Jump to latest version",
											disabled: latest() === v().n,
											onclick: () => pick(latest()),
											children: ($$renderer) => {
												Chevrons_right($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									VersionResults($$renderer, {
										r,
										current: v().n,
										exclude: other(),
										select: pick
									});
									$$renderer.push(`<!----> `);
									Separator($$renderer, { class: "hr" });
									$$renderer.push(`<!----> <div class="actions svelte-9sh31v">`);
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "menu-item",
										onclick: () => {
											open = false;
											r.open("changes");
										},
										children: ($$renderer) => {
											Rotate_ccw_clock($$renderer, {});
											$$renderer.push(`<!---->View change history`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									if (r.owner) {
										$$renderer.push("<!--[0-->");
										ToolButton($$renderer, {
											label: "Move v" + v().n + " to Trash",
											class: "danger",
											onclick: () => {
												open = false;
												settings("storage", {
													pid: r.pid,
													aid: r.aid,
													v: v().n
												});
											},
											children: ($$renderer) => {
												Trash($$renderer, {});
											},
											$$slots: { default: true }
										});
									} else $$renderer.push("<!--[-1-->");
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
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/lib/components/ui/dropdown-menu/dropdown-menu-portal.svelte
function Dropdown_menu_portal($$renderer, $$props) {
	let { $$slots, $$events, ...restProps } = $$props;
	if (Portal) {
		$$renderer.push("<!--[-->");
		Portal($$renderer, spread_props([restProps]));
		$$renderer.push("<!--]-->");
	} else {
		$$renderer.push("<!--[!-->");
		$$renderer.push("<!--]-->");
	}
}
// src/lib/components/ui/dropdown-menu/dropdown-menu-content.svelte
function Dropdown_menu_content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, sideOffset = 4, align = "start", portalProps, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			Dropdown_menu_portal($$renderer, spread_props([portalProps, {
				children: ($$renderer) => {
					if (Dropdown_menu_content$1) {
						$$renderer.push("<!--[-->");
						Dropdown_menu_content$1($$renderer, spread_props([
							{
								"data-slot": "dropdown-menu-content",
								sideOffset,
								align,
								class: cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-32 rounded-md p-1 shadow-md ring-1 duration-100 z-50 max-h-(--bits-dropdown-menu-content-available-height) w-(--bits-dropdown-menu-anchor-width) origin-(--bits-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto data-closed:overflow-hidden", className)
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
				},
				$$slots: { default: true }
			}]));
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
// src/lib/components/ui/dropdown-menu/dropdown-menu-item.svelte
function Dropdown_menu_item($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, inset, variant = "default", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Menu_item) {
				$$renderer.push("<!--[-->");
				Menu_item($$renderer, spread_props([
					{
						"data-slot": "dropdown-menu-item",
						"data-inset": inset,
						"data-variant": variant,
						class: cn("focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm px-2 py-1.5 text-sm data-inset:pl-8 [&_svg:not([class*='size-'])]:size-4 group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", className)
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
// src/lib/components/ui/dropdown-menu/dropdown-menu-label.svelte
function Dropdown_menu_label($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, inset, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "dropdown-menu-label",
			"data-inset": inset,
			class: clsx$1(cn("text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/dropdown-menu/dropdown-menu-trigger.svelte
function Dropdown_menu_trigger($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			{
				function render($$renderer, attributes) {
					if (Menu_trigger) {
						$$renderer.push("<!--[-->");
						Menu_trigger($$renderer, spread_props([
							{ "data-slot": "dropdown-menu-trigger" },
							attributes,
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
				Control_hint($$renderer, {
					attributes: restProps,
					render,
					$$slots: { render: true }
				});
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
// src/lib/components/ui/dropdown-menu/dropdown-menu.svelte
function Dropdown_menu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Menu) {
				$$renderer.push("<!--[-->");
				Menu($$renderer, spread_props([restProps, {
					get open() {
						return open;
					},
					set open($$value) {
						open = $$value;
						$$settled = false;
					}
				}]));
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
		bind_props($$props, { open });
	});
}
// node_modules/@lucide/svelte/dist/icons/panels-top-left.svelte
var __iconData$38 = {
	"name": "panels-top-left",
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
		["path", { "d": "M9 21V9" }]
	],
	"aliases": ["layout"]
};
__iconData$38.node;
function Panels_top_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$38 }]));
}
// node_modules/@lucide/svelte/dist/icons/keyboard.svelte
var __iconData$37 = {
	"name": "keyboard",
	"size": 24,
	"node": [
		["path", { "d": "M10 8h.01" }],
		["path", { "d": "M12 12h.01" }],
		["path", { "d": "M14 8h.01" }],
		["path", { "d": "M16 12h.01" }],
		["path", { "d": "M18 8h.01" }],
		["path", { "d": "M6 8h.01" }],
		["path", { "d": "M7 16h10" }],
		["path", { "d": "M8 12h.01" }],
		["rect", {
			"width": "20",
			"height": "16",
			"x": "2",
			"y": "4",
			"rx": "2"
		}]
	]
};
__iconData$37.node;
function Keyboard($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$37 }]));
}
// src/lib/components/review/ViewMenu.svelte
function ViewMenu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		let keys = false;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			{
				function trigger($$renderer) {
					Panels_top_left($$renderer, {});
				}
				function children($$renderer, close) {
					if (keys) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => keys = false,
							children: ($$renderer) => {
								X($$renderer, {});
								$$renderer.push(`<!---->Keyboard shortcuts`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (!r.audio) {
							$$renderer.push(`<!--[0--><div class="line svelte-1vemm5j">Pan / zoom tool`);
							Kbd($$renderer, {
								children: ($$renderer) => {
									$$renderer.push(`<!---->H / Z`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Straight pen stroke`);
							Kbd($$renderer, {
								children: ($$renderer) => {
									$$renderer.push(`<!---->Ctrl + drag`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div> `);
							if (prefs.brushPreview) {
								$$renderer.push(`<!--[0--><div class="line svelte-1vemm5j">Brush size`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(prefs.brushSizeKey)} + drag`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Step brush size`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->Alt + [ / ]`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (r.aids) {
								$$renderer.push(`<!--[0--><div class="line svelte-1vemm5j">Smart snapping`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->Q`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Bypass while dragging`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->Alt`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Cycle guides`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->⇧ G`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Grayscale`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->⇧ D`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Colour in Select`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->Alt + click`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> <div class="line svelte-1vemm5j">Measure in Select`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->Alt + drag`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <!--[-->`);
						const each_array = ensure_array_like(Object.entries({
							"Write a note": "C",
							"Previous / next version": "[   ]",
							"Previous / next open note": "Shift + [ / ]",
							"Play / pause": "Space",
							"Reverse / pause / play": "J K L",
							"Step or nudge": "← → ↑ ↓",
							"Range in / out": "I / O",
							"Fit / 100%": "0 / 1",
							Zoom: "− / +",
							"Quick A/B": "S",
							"Show marks": "M",
							"Undo / redo": "⌘/Ctrl (⇧) Z",
							"Mute / unmute": "⇧ M",
							"Theater mode": "⇧ T",
							Fullscreen: "F",
							"Focus mode": "\\",
							"Cancel gesture": "Esc"
						}));
						for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
							let [label, key] = each_array[$$index];
							$$renderer.push(`<div class="line svelte-1vemm5j">${escape_html(label)}`);
							Kbd($$renderer, {
								children: ($$renderer) => {
									$$renderer.push(`<!---->${escape_html(key)}`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div>`);
						}
						$$renderer.push(`<!--]-->`);
					} else {
						$$renderer.push("<!--[-1-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								close();
								r.focus = !r.focus;
							},
							children: ($$renderer) => {
								Scan($$renderer, {});
								$$renderer.push(`<!---->${escape_html(r.focus ? "Exit focus" : "Focus mode")}<span class="spacer"></span>`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->\\`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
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
								r.fullscreen();
							},
							children: ($$renderer) => {
								Maximize($$renderer, {});
								$$renderer.push(`<!---->${escape_html(r.full ? "Exit fullscreen" : "Fullscreen")}<span class="spacer"></span>`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->F`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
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
								r.copy();
							},
							children: ($$renderer) => {
								Link_horizontal($$renderer, {});
								$$renderer.push(`<!---->Copy view link`);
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
								r.open("details");
							},
							children: ($$renderer) => {
								Info($$renderer, {});
								$$renderer.push(`<!---->Details &amp; downloads`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (r.queueItems.length) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => {
									close();
									r.navigateQueue(1);
								},
								children: ($$renderer) => {
									Message_square($$renderer, {});
									$$renderer.push(`<!---->Next open note<span class="spacer"></span>${escape_html(r.queueItems.length)}`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (r.aids && !r.visible("tools")) {
							$$renderer.push("<!--[0-->");
							Separator($$renderer, { class: "hr" });
							$$renderer.push(`<!----> <div class="line svelte-1vemm5j">`);
							GuideTool($$renderer, {
								r,
								horizontal: true
							});
							$$renderer.push(`<!----></div>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (r.inspecting) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => {
									r.clearAids();
									close();
								},
								children: ($$renderer) => {
									Eye_off($$renderer, {});
									$$renderer.push(`<!---->Clear review aids<span class="spacer"></span>`);
									Kbd($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->Esc`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						Separator($$renderer, { class: "hr" });
						$$renderer.push(`<!----><span class="kicker">Panels</span> <!--[-->`);
						const each_array_1 = ensure_array_like(panels);
						for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
							let panel = each_array_1[$$index_1];
							Label($$renderer, {
								class: "line",
								children: ($$renderer) => {
									$$renderer.push(`<!---->${escape_html(panelNames[panel])} `);
									Choice($$renderer, {
										label: panelNames[panel] + " visibility",
										options: panelOptions(panel),
										get value() {
											return r.layout[panel];
										},
										set value($$value) {
											r.layout[panel] = $$value;
											$$settled = false;
										}
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
						}
						$$renderer.push(`<!--]--> `);
						Label($$renderer, {
							class: "menu-item",
							children: ($$renderer) => {
								Checkbox($$renderer, {
									get checked() {
										return prefs.autoHide;
									},
									set checked($$value) {
										prefs.autoHide = $$value;
										$$settled = false;
									}
								});
								$$renderer.push(`<!---->Auto-hide controls`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								resetLayout();
								r.focus = false;
								close();
							},
							children: ($$renderer) => {
								Rotate_ccw($$renderer, {});
								$$renderer.push(`<!---->Reset layout`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Separator($$renderer, { class: "hr" });
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => keys = true,
							children: ($$renderer) => {
								Keyboard($$renderer, {});
								$$renderer.push(`<!---->Keyboard shortcuts`);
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
								settings();
							},
							children: ($$renderer) => {
								Settings_2($$renderer, {});
								$$renderer.push(`<!---->Settings`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					}
					$$renderer.push(`<!--]-->`);
				}
				Menu$1($$renderer, {
					label: "View and settings",
					class: "icon",
					width: 304,
					active: r.inspecting && !r.visible("tools"),
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// node_modules/@lucide/svelte/dist/icons/columns-2.svelte
var __iconData$36 = {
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
__iconData$36.node;
function Columns_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$36 }]));
}
// src/lib/components/review/Header.svelte
function Header($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const rejected = derived(() => r.version.status === "rejected");
		const total = derived(() => r.project.assets.length);
		const position = derived(() => r.project.assets.indexOf(r.asset) + 1);
		const versions = derived(() => [...r.asset.versions].reverse());
		const count = derived(() => r.notes.filter((c) => c.status === "open" && (c.v === r.left.n || c.v === r.right?.n)).length);
		function fileType($$renderer) {
			MediaIcon($$renderer, {
				kind: kindOf(r.version),
				filename: r.version.name,
				tile: true
			});
		}
		$$renderer.push(`<header class="svelte-u72rig"><div class="logo svelte-u72rig">`);
		Brand($$renderer, { compact: true });
		$$renderer.push(`<!----></div> `);
		Button($$renderer, {
			variant: "ghost",
			size: "room",
			class: "icon back",
			href: "/p/" + r.pid,
			title: "Back to " + r.project.title,
			"aria-label": "Back to project",
			children: ($$renderer) => {
				Arrow_left($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <nav class="assets svelte-u72rig" aria-label="Project files">`);
		ToolButton($$renderer, {
			class: "small",
			side: "bottom",
			label: "Previous asset",
			shortcut: r.still ? "←" : void 0,
			disabled: total() <= 1 || r.mark.saving,
			onclick: () => r.stepAsset(-1),
			children: ($$renderer) => {
				Chevron_left($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <span class="fine mono svelte-u72rig" aria-live="polite" aria-atomic="true">${escape_html(position())} / ${escape_html(total())}</span> `);
		ToolButton($$renderer, {
			class: "small",
			side: "bottom",
			label: "Next asset",
			shortcut: r.still ? "→" : void 0,
			disabled: total() <= 1 || r.mark.saving,
			onclick: () => r.stepAsset(1),
			children: ($$renderer) => {
				Chevron_right($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></nav> `);
		if (app.device !== "wide") {
			$$renderer.push("<!--[0-->");
			NoticeIndicator($$renderer, {
				children: ($$renderer) => {
					fileType($$renderer);
				},
				$$slots: { default: true }
			});
		} else {
			$$renderer.push("<!--[-1-->");
			fileType($$renderer);
		}
		$$renderer.push(`<!--]--> <div class="title svelte-u72rig"><a class="cut project svelte-u72rig"${attr("href", "/p/" + r.pid)}>${escape_html(r.project.title)}</a> `);
		if (Dropdown_menu) {
			$$renderer.push("<!--[-->");
			Dropdown_menu($$renderer, {
				children: ($$renderer) => {
					{
						function child($$renderer, { props }) {
							Button($$renderer, spread_props([props, {
								size: "room",
								variant: "ghost",
								class: "asset-name",
								"aria-label": "Switch asset",
								children: ($$renderer) => {
									$$renderer.push(`<span class="cut">${escape_html(r.asset.title)}</span>`);
									Chevron_down($$renderer, {});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							}]));
						}
						if (Dropdown_menu_trigger) {
							$$renderer.push("<!--[-->");
							Dropdown_menu_trigger($$renderer, {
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
					if (Dropdown_menu_content) {
						$$renderer.push("<!--[-->");
						Dropdown_menu_content($$renderer, {
							align: "start",
							class: "pop versions-list",
							sideOffset: 6,
							collisionPadding: 9,
							children: ($$renderer) => {
								if (Dropdown_menu_label) {
									$$renderer.push("<!--[-->");
									Dropdown_menu_label($$renderer, {
										class: "kicker cut",
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(r.project.title)}`);
										},
										$$slots: { default: true }
									});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								$$renderer.push(` <!--[-->`);
								const each_array = ensure_array_like(r.project.assets);
								for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
									let a = each_array[$$index];
									if (Dropdown_menu_item) {
										$$renderer.push("<!--[-->");
										Dropdown_menu_item($$renderer, {
											class: "menu-item" + (a.id === r.aid ? " chosen" : ""),
											onSelect: () => goto("/p/" + r.pid + "/a/" + a.id),
											children: ($$renderer) => {
												MediaIcon($$renderer, {
													kind: kindOf(a.versions.at(-1)),
													filename: a.versions.at(-1).name,
													small: true
												});
												$$renderer.push(`<!----><span class="cut">${escape_html(a.title)}</span><span class="spacer"></span> `);
												if (a.id === r.aid) {
													$$renderer.push("<!--[0-->");
													Check($$renderer, {});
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
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		$$renderer.push(`</div> <div class="versions svelte-u72rig">`);
		VersionPicker($$renderer, {
			r,
			slot: 0
		});
		$$renderer.push(`<!----> `);
		if (r.comparing) {
			$$renderer.push("<!--[0-->");
			VersionPicker($$renderer, {
				r,
				slot: 1
			});
		} else {
			$$renderer.push("<!--[-1-->");
			QuickVersion($$renderer, { r });
		}
		$$renderer.push(`<!--]--></div> <div class="status svelte-u72rig">`);
		Choice($$renderer, {
			label: "Status for v" + r.version.n + " · " + STATUS[r.version.status],
			value: r.version.status,
			options: statusOptions,
			status: true,
			onchange: (v) => r.status(v)
		});
		$$renderer.push(`<!----></div> `);
		ToolButton($$renderer, {
			label: (rejected() ? "Undo rejection of v" : "Reject v") + r.version.n,
			side: "bottom",
			class: "reject" + (rejected() ? " rejected" : ""),
			disabled: r.statusPending,
			onclick: () => r.toggleRejection(),
			children: ($$renderer) => {
				if (rejected()) {
					$$renderer.push("<!--[0-->");
					Undo_2($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Circle_x($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <span class="spacer svelte-u72rig"></span> `);
		if (app.device === "wide") {
			$$renderer.push("<!--[0-->");
			NoticeIndicator($$renderer, {});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (r.queue) {
			$$renderer.push(`<!--[0--><div class="queue svelte-u72rig">`);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small",
				"aria-label": "Previous open note",
				disabled: !r.queueItems.length,
				onclick: () => r.navigateQueue(-1),
				children: ($$renderer) => {
					Chevron_left($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "fine mono",
				title: "Exit review queue",
				onclick: () => r.queue = false,
				children: ($$renderer) => {
					$$renderer.push(`<!---->${escape_html(r.queueItems.length ? (r.index >= 0 ? r.index + 1 : Math.min(r.queuePosition + 1, r.queueItems.length)) + " / " + r.queueItems.length : "Done")}`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small",
				"aria-label": "Next open note",
				disabled: !r.queueItems.length,
				onclick: () => r.navigateQueue(1),
				children: ($$renderer) => {
					Chevron_right($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!r.audio && !r.comparing) {
			$$renderer.push("<!--[0-->");
			ReferencePicker($$renderer, { r });
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (r.comparing || r.reference || versions().length > 1) {
			$$renderer.push("<!--[0-->");
			{
				function trigger($$renderer) {
					Columns_2($$renderer, {});
				}
				function children($$renderer, close) {
					if (r.comparing) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								r.goVersion(r.version.n, r.player.at(r.slot) ?? 0);
								close();
							},
							children: ($$renderer) => {
								Panel_left_close($$renderer, {});
								$$renderer.push(`<!---->Exit comparison · v${escape_html(r.version.n)}`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
						Separator($$renderer, { class: "hr" });
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (r.version.pair) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item" + (r.reference ? " chosen" : ""),
							onclick: () => {
								if (r.external) r.setReference();
								else r.goVersion(r.version.n);
								close();
							},
							children: ($$renderer) => {
								Columns_2($$renderer, {});
								$$renderer.push(`<!---->Against reference`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (r.reference) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => {
									r.display = "blink";
									r.blink = 0;
									close();
								},
								children: ($$renderer) => {
									$$renderer.push(`<!---->Show ${escape_html(r.left.pair?.left)} only`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => {
									r.display = "blink";
									r.blink = 1;
									close();
								},
								children: ($$renderer) => {
									$$renderer.push(`<!---->Show ${escape_html(r.left.pair?.right)} only`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!---->`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (versions().length > 1) {
						$$renderer.push(`<!--[0--><span class="kicker">Compare v${escape_html(r.version.n)} against version</span> `);
						VersionResults($$renderer, {
							r,
							exclude: r.version.n,
							select: (n) => {
								close();
								r.compare(Math.min(n, r.version.n), Math.max(n, r.version.n));
							}
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				}
				Menu$1($$renderer, {
					label: "Compare",
					class: "icon compare",
					active: r.comparing || r.reference,
					width: 356,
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
		ToolButton($$renderer, {
			side: "bottom",
			class: "comments",
			hint: "Notes",
			label: "Notes · " + count() + " open",
			"aria-pressed": r.visible("notes"),
			onclick: () => r.visible("notes") ? r.toggle("notes", false) : r.open(),
			children: ($$renderer) => {
				Message_square($$renderer, {});
				$$renderer.push(`<!---->`);
				if (count()) $$renderer.push(`<!--[0--><span class="amount svelte-u72rig">${escape_html(count())}</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Button($$renderer, {
			size: "room",
			variant: "ghost",
			class: "icon link",
			title: "Copy view link",
			"aria-label": "Copy view link",
			onclick: () => r.copy(),
			children: ($$renderer) => {
				Link_horizontal($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Button($$renderer, {
			size: "room",
			variant: "ghost",
			class: "icon gear",
			title: "Settings",
			"aria-label": "Settings",
			onpointerenter: prepareSettings,
			onfocus: prepareSettings,
			onclick: () => settings(),
			children: ($$renderer) => {
				Settings($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		ViewMenu($$renderer, { r });
		$$renderer.push(`<!----> `);
		ToolButton($$renderer, {
			label: "Video guide",
			shortcut: "?",
			side: "bottom",
			class: "guide-button",
			"aria-haspopup": "dialog",
			onclick: () => settings("help"),
			children: ($$renderer) => {
				Circle_question_mark($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <div class="pin svelte-u72rig">`);
		PinToggle($$renderer, { panel: "header" });
		$$renderer.push(`<!----></div></header>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/square-axis-vertical.svelte
var __iconData$35 = {
	"name": "square-axis-vertical",
	"size": 24,
	"node": [
		["path", { "d": "M12 2v20" }],
		["path", { "d": "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" }],
		["path", { "d": "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3" }]
	],
	"aliases": ["square-split-horizontal", "split-square-horizontal"]
};
__iconData$35.node;
function Square_axis_vertical($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$35 }]));
}
// node_modules/@lucide/svelte/dist/icons/carets-to-axis-dashed-horizontal.svelte
var __iconData$34 = {
	"name": "carets-to-axis-dashed-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "M10 12H8" }],
		["path", { "d": "M16 12h-2" }],
		["path", { "d": "M22 12h-2" }],
		["path", { "d": "M4 12H2" }],
		["path", { "d": "M7.298 20.288A1 1 0 0 0 8 22h8a1 1 0 0 0 .703-1.712l-3.991-3.99a1 1 0 0 0-1.424-.001z" }],
		["path", { "d": "M7.298 3.712A1 1 0 0 1 8 2h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z" }]
	],
	"aliases": ["flip-horizontal-2", "triangles-centerline-dashed-horizontal"]
};
__iconData$34.node;
function Carets_to_axis_dashed_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$34 }]));
}
// node_modules/@lucide/svelte/dist/icons/blend.svelte
var __iconData$33 = {
	"name": "blend",
	"size": 24,
	"node": [["circle", {
		"cx": "15",
		"cy": "9",
		"r": "7"
	}], ["circle", {
		"cx": "9",
		"cy": "15",
		"r": "7"
	}]]
};
__iconData$33.node;
function Blend($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$33 }]));
}
// node_modules/@lucide/svelte/dist/icons/volume-2.svelte
var __iconData$32 = {
	"name": "volume-2",
	"size": 24,
	"node": [
		["path", { "d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }],
		["path", { "d": "M16 9a5 5 0 0 1 0 6" }],
		["path", { "d": "M19.364 18.364a9 9 0 0 0 0-12.728" }]
	]
};
__iconData$32.node;
function Volume_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$32 }]));
}
// src/lib/components/review/CompareBar.svelte
function CompareBar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const p = derived(() => r.player);
		const views = [
			[
				"split",
				"Side by side",
				Columns_2
			],
			[
				"wipe",
				"Wipe",
				Square_axis_vertical
			],
			[
				"blink",
				"Blink",
				Carets_to_axis_dashed_horizontal
			],
			[
				"difference",
				"Difference",
				Blend
			]
		];
		function content($$renderer) {
			$$renderer.push(`<div${attr_class("bar svelte-gfwe5l", void 0, { "compact": app.device === "narrow" })}>`);
			if (!r.audio) {
				$$renderer.push("<!--[0-->");
				Segments($$renderer, {
					label: "Compare view",
					value: r.display,
					onchange: (mode) => r.display = mode,
					children: ($$renderer) => {
						$$renderer.push(`<!--[-->`);
						const each_array = ensure_array_like(views);
						for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
							let [mode, label, Icon] = each_array[$$index];
							if (mode !== "difference" || r.canDifference) {
								$$renderer.push("<!--[0-->");
								Toggle_group_item($$renderer, {
									value: mode,
									"aria-label": label,
									title: label,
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
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						$$renderer.push(`<!--]-->`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (r.display === "blink") {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "secondary",
						class: "btn mini",
						title: "Swap visible side (S)",
						onclick: () => r.blink = r.blink ? 0 : 1,
						children: ($$renderer) => {
							$$renderer.push(`<!---->Show ${escape_html(r.blink ? "A" : "B")}`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.sameSize) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "icon small",
						title: r.lock ? "Unlock pan and zoom" : "Link pan and zoom",
						"aria-label": "Link pan and zoom",
						"aria-pressed": r.lock,
						onclick: () => {
							r.navigation.clear();
							if (r.lock) r.cameras[1] = r.cameras[0];
							else r.cameras[0] = r.cameras[r.slot];
							r.lock = !r.lock;
						},
						children: ($$renderer) => {
							if (r.lock) {
								$$renderer.push("<!--[0-->");
								Link_horizontal($$renderer, {});
							} else {
								$$renderer.push("<!--[-1-->");
								Link_horizontal_broken($$renderer, {});
							}
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push(`<!--[-1--><span class="fine">Independent zoom</span>`);
				$$renderer.push(`<!--]--> `);
				Separator($$renderer, {
					orientation: "vertical",
					class: "vr"
				});
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (r.external) {
				$$renderer.push("<!--[0-->");
				if (!r.still && r.external.video) {
					$$renderer.push("<!--[0-->");
					{
						function trigger($$renderer) {
							Timer($$renderer, {});
							$$renderer.push(`<!---->${escape_html(r.referenceOffset ? r.referenceOffset + "s" : "Synced")}`);
						}
						function children($$renderer) {
							Label($$renderer, {
								class: "fine offset-label",
								children: ($$renderer) => {
									$$renderer.push(`<!---->Reference offset in seconds `);
									Input($$renderer, {
										type: "number",
										class: "field",
										step: ".1",
										"aria-label": "Reference offset in seconds",
										value: r.referenceOffset,
										onchange: (e) => r.referenceOffset = within(e.currentTarget.valueAsNumber || 0, -86400, 86400)
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => r.referenceOffset = 0,
								children: ($$renderer) => {
									$$renderer.push(`<!---->Reset offset`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!---->`);
						}
						Menu$1($$renderer, {
							label: "Reference timing",
							class: "btn mini",
							width: 235,
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="fine">Reference</span> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon small",
					"aria-label": "Exit reference comparison",
					title: "Exit reference comparison",
					onclick: () => r.setReference(),
					children: ($$renderer) => {
						X($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else {
				$$renderer.push(`<!--[-1--><div class="target svelte-gfwe5l" title="Annotation target">`);
				Map_pin($$renderer, { size: 16 });
				$$renderer.push(`<!----></div> `);
				Segments($$renderer, {
					label: "Mark on",
					value: r.reference ? r.side : r.slot ? "reference" : "render",
					onchange: (side) => r.target(side === "reference" ? 1 : 0, side),
					children: ($$renderer) => {
						Toggle_group_item($$renderer, {
							value: "render",
							title: "Mark A",
							"aria-label": "Mark A",
							children: ($$renderer) => {
								$$renderer.push(`<!---->A${escape_html(r.comparing ? " · v" + r.left.n : "")}`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Toggle_group_item($$renderer, {
							value: "reference",
							title: "Mark B",
							"aria-label": "Mark B",
							children: ($$renderer) => {
								$$renderer.push(`<!---->B${escape_html(r.comparing ? " · v" + r.right.n : "")}`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (r.reference) {
							$$renderer.push("<!--[0-->");
							Toggle_group_item($$renderer, {
								value: "both",
								title: "Mark both",
								children: ($$renderer) => {
									$$renderer.push(`<!---->Both`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (!r.still) {
					$$renderer.push("<!--[0-->");
					Separator($$renderer, {
						orientation: "vertical",
						class: "vr"
					});
					$$renderer.push(`<!----> `);
					if (!r.audio) {
						$$renderer.push(`<!--[0--><div class="target svelte-gfwe5l" title="Monitor audio">`);
						Volume_2($$renderer, { size: 16 });
						$$renderer.push(`<!----></div> `);
						Segments($$renderer, {
							label: "Monitor audio",
							value: String(p().sound),
							onchange: (v) => p().sound = v === "1" ? 1 : 0,
							children: ($$renderer) => {
								Toggle_group_item($$renderer, {
									value: "0",
									title: "Sound from v" + r.left.n,
									"aria-label": "Sound A",
									children: ($$renderer) => {
										$$renderer.push(`<!---->A`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Toggle_group_item($$renderer, {
									value: "1",
									title: "Sound from v" + r.right.n,
									"aria-label": "Sound B",
									children: ($$renderer) => {
										$$renderer.push(`<!---->B`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!---->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					{
						function trigger($$renderer) {
							Timer($$renderer, {});
							$$renderer.push(`<!---->${escape_html(p().aligned ? "Cut list" : p().offset ? "B " + (p().offset > 0 ? "+" : "") + p().offset + "s" : "Same time")}`);
						}
						function children($$renderer, close) {
							$$renderer.push(`<span class="kicker">Comparison clock</span> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item" + (!p().aligned && !p().offset ? " chosen" : ""),
								onclick: () => {
									p().setAlignment(false);
									close();
								},
								children: ($$renderer) => {
									$$renderer.push(`<!---->Same time`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item" + (p().aligned ? " chosen" : ""),
								disabled: !p().map,
								onclick: () => {
									p().setAlignment(true);
									close();
								},
								children: ($$renderer) => {
									$$renderer.push(`<!---->Align using cuts`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							if (!p().map) $$renderer.push(`<!--[0--><p class="fine svelte-gfwe5l">No cut map supplied for these versions.</p>`);
							else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Separator($$renderer, { class: "hr" });
							$$renderer.push(`<!----> `);
							Label($$renderer, {
								class: "fine offset-label",
								children: ($$renderer) => {
									$$renderer.push(`<!---->Offset B in seconds`);
									Input($$renderer, {
										type: "number",
										"aria-label": "Manual offset in seconds",
										class: "field",
										step: ".01",
										value: p().offset,
										onchange: (e) => p().setAlignment(false, within(e.currentTarget.valueAsNumber || 0, -p().tracks[0].duration, p().tracks[1].duration))
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!---->`);
						}
						Menu$1($$renderer, {
							label: "Time alignment",
							class: "btn mini",
							width: 264,
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!---->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		if (app.device === "narrow") {
			$$renderer.push(`<!--[0--><div class="compact-switcher svelte-gfwe5l">`);
			{
				function trigger($$renderer) {
					Columns_2($$renderer, {});
					$$renderer.push(`<!---->${escape_html(r.audio ? "A/B" : r.display)}<span class="compact-target svelte-gfwe5l">${escape_html(r.reference ? r.side === "both" ? "Both" : r.side === "render" ? "A" : "B" : r.slot ? "B" : "A")}</span>`);
				}
				function children($$renderer) {
					content($$renderer);
				}
				Menu$1($$renderer, {
					label: "Comparison options",
					class: "btn mini",
					align: "left",
					width: 342,
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
			$$renderer.push(`<!----> `);
			if (!r.audio && r.display === "blink") {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon",
					title: "Switch A/B",
					"aria-label": "Switch A/B",
					onclick: () => r.blink = r.blink ? 0 : 1,
					children: ($$renderer) => {
						$$renderer.push(`<!---->${escape_html(r.blink ? "B" : "A")}`);
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			content($$renderer);
		}
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/@lucide/svelte/dist/icons/plus.svelte
var __iconData$31 = {
	"name": "plus",
	"size": 24,
	"node": [["path", { "d": "M5 12h14" }], ["path", { "d": "M12 5v14" }]]
};
__iconData$31.node;
function Plus($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$31 }]));
}
// node_modules/@lucide/svelte/dist/icons/rotate-cw.svelte
var __iconData$30 = {
	"name": "rotate-cw",
	"size": 24,
	"node": [["path", { "d": "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }], ["path", { "d": "M21 3v5h-5" }]]
};
__iconData$30.node;
function Rotate_cw($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$30 }]));
}
// node_modules/@lucide/svelte/dist/icons/align-horizontal-distribute-center.svelte
var __iconData$29 = {
	"name": "align-horizontal-distribute-center",
	"size": 24,
	"node": [
		["rect", {
			"width": "6",
			"height": "14",
			"x": "4",
			"y": "5",
			"rx": "2"
		}],
		["rect", {
			"width": "6",
			"height": "10",
			"x": "14",
			"y": "7",
			"rx": "2"
		}],
		["path", { "d": "M17 22v-5" }],
		["path", { "d": "M17 7V2" }],
		["path", { "d": "M7 22v-3" }],
		["path", { "d": "M7 5V2" }]
	]
};
__iconData$29.node;
function Align_horizontal_distribute_center($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$29 }]));
}
// node_modules/@lucide/svelte/dist/icons/align-vertical-distribute-center.svelte
var __iconData$28 = {
	"name": "align-vertical-distribute-center",
	"size": 24,
	"node": [
		["path", { "d": "M22 17h-3" }],
		["path", { "d": "M22 7h-5" }],
		["path", { "d": "M5 17H2" }],
		["path", { "d": "M7 7H2" }],
		["rect", {
			"x": "5",
			"y": "14",
			"width": "14",
			"height": "6",
			"rx": "2"
		}],
		["rect", {
			"x": "7",
			"y": "4",
			"width": "10",
			"height": "6",
			"rx": "2"
		}]
	]
};
__iconData$28.node;
function Align_vertical_distribute_center($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$28 }]));
}
// node_modules/@lucide/svelte/dist/icons/stamp.svelte
var __iconData$27 = {
	"name": "stamp",
	"size": 24,
	"node": [
		["path", { "d": "M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13" }],
		["path", { "d": "M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z" }],
		["path", { "d": "M5 22h14" }]
	]
};
__iconData$27.node;
function Stamp($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$27 }]));
}
// node_modules/@lucide/svelte/dist/icons/swatch-book.svelte
var __iconData$26 = {
	"name": "swatch-book",
	"size": 24,
	"node": [
		["path", { "d": "M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z" }],
		["path", { "d": "M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7" }],
		["path", { "d": "M7 17h.01" }],
		["path", { "d": "m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8" }]
	]
};
__iconData$26.node;
function Swatch_book($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$26 }]));
}
// src/lib/components/review/Properties.svelte
function Properties($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const m = derived(() => r.mark);
		const tool = derived(() => m().targetTool);
		const Symbol = derived(() => symbols[tool() || "select"]);
		const drawable = derived(() => !!tool() && TOOLS.includes(tool()));
		const colors = COLORS;
		const recent = derived(() => prefs.recent.filter((c) => /^#[a-f0-9]{6}$/i.test(c) && !colors.includes(c.toLowerCase())));
		const fillable = derived(() => tool() === "ellipse" || tool() === "rect" || tool() === "polygon");
		let stamp = "";
		function save() {
			if (!tool()) return;
			prefs.presets = [{
				tool: tool(),
				color: m().color,
				size: m().size,
				opacity: m().opacity,
				fill: m().fill,
				font: m().font
			}, ...prefs.presets].slice(0, 16);
		}
		function content($$renderer) {
			$$renderer.push(`<div${attr_class("props svelte-ca9nqg", void 0, { "wrap": app.device === "narrow" })}>`);
			if (m().selected.length && m().tool === "select") {
				$$renderer.push(`<!--[0--><span class="prop-tool svelte-ca9nqg"${attr("title", toolNames[tool() || "select"])}>`);
				if (Symbol()) {
					$$renderer.push("<!--[-->");
					Symbol()($$renderer, {});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
				$$renderer.push(`</span> `);
				Separator($$renderer, {
					orientation: "vertical",
					class: "vr"
				});
				$$renderer.push(`<!----> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon small",
					title: "Duplicate (Ctrl D)",
					"aria-label": "Duplicate",
					onclick: () => m().duplicate(),
					children: ($$renderer) => {
						Copy($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (m().selectedShapes.length && !(tool() === "text" && m().selected.length === 1)) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "icon small",
						title: "Shrink",
						"aria-label": "Shrink",
						onclick: () => m().resize(.9),
						children: ($$renderer) => {
							Minus($$renderer, {});
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "icon small",
						title: "Enlarge",
						"aria-label": "Enlarge",
						onclick: () => m().resize(1.1),
						children: ($$renderer) => {
							Plus($$renderer, {});
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "icon small",
						title: "Rotate 15° · Shift to reverse",
						"aria-label": "Rotate 15 degrees",
						onclick: (e) => m().rotate(e.shiftKey ? -15 : 15),
						children: ($$renderer) => {
							Rotate_cw($$renderer, {});
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					if (m().selectedShapes.length > 2) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon small",
							title: "Distribute horizontally",
							"aria-label": "Distribute horizontally",
							onclick: () => m().distribute("cx"),
							children: ($$renderer) => {
								Align_horizontal_distribute_center($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon small",
							title: "Distribute vertically",
							"aria-label": "Distribute vertically",
							onclick: () => m().distribute("cy"),
							children: ($$renderer) => {
								Align_vertical_distribute_center($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon small danger",
					title: "Delete selection",
					"aria-label": "Delete selection",
					onclick: () => m().remove(),
					children: ($$renderer) => {
						Trash($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (m().tool === "polygon") {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					"aria-label": "Close shape",
					title: "Close shape",
					class: "icon small",
					disabled: m().polygon.length < 3,
					onclick: () => m().finishPolygon(),
					children: ($$renderer) => {
						Check($$renderer, {});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (m().brushEnabled && tool() === "trim") {
				$$renderer.push("<!--[0-->");
				{
					function trigger($$renderer) {
						Sliders_horizontal($$renderer, {});
					}
					function children($$renderer) {
						$$renderer.push(`<div class="brush svelte-ca9nqg"><div class="setting svelte-ca9nqg">Diameter `);
						Range($$renderer, spread_props([
							{ label: "Stroke eraser diameter" },
							eraserWidth,
							{
								value: m().trimDiameter,
								format: (n) => n + " px",
								oninput: (n) => m().trimDiameter = n
							}
						]));
						$$renderer.push(`<!----></div></div>`);
					}
					Menu$1($$renderer, {
						label: "Stroke eraser size",
						class: "icon small",
						align: "left",
						width: 270,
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
			if (drawable()) {
				$$renderer.push("<!--[0-->");
				if (m().tool === "select" || m().tool === "polygon") {
					$$renderer.push("<!--[0-->");
					Separator($$renderer, {
						orientation: "vertical",
						class: "vr"
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (tool() === "text") {
					$$renderer.push("<!--[0-->");
					if (m().tool === "select" && m().selectedShapes.length === 1) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon small",
							title: "Edit on picture",
							"aria-label": "Edit text on picture",
							onclick: () => {
								const label = m().selectedShapes[0], view = r.getView(r.slot);
								m().startText(r.reference && r.side === "reference" ? 1 : r.slot, label.pts[0], view.w * view.scale, view.h * view.scale, label);
							},
							children: ($$renderer) => {
								Type($$renderer, {});
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					{
						function trigger($$renderer) {
							Stamp($$renderer, {});
						}
						function children($$renderer, close) {
							$$renderer.push(`<span class="kicker">Reusable stamps</span> <!--[-->`);
							const each_array = ensure_array_like(prefs.stamps);
							for (let j = 0, $$length = each_array.length; j < $$length; j++) {
								let s = each_array[j];
								$$renderer.push(`<div class="row svelte-ca9nqg">`);
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "menu-item",
									onclick: () => {
										m().property({ text: s });
										close();
									},
									children: ($$renderer) => {
										$$renderer.push(`<span class="cut">${escape_html(s)}</span>`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon small danger",
									"aria-label": "Remove " + s,
									onclick: () => prefs.stamps.splice(j, 1),
									children: ($$renderer) => {
										Trash($$renderer, {});
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div>`);
							}
							$$renderer.push(`<!--]--> <form class="row svelte-ca9nqg">`);
							Input($$renderer, {
								class: "field",
								type: "text",
								"aria-label": "New stamp",
								maxlength: 80,
								placeholder: "Add stamp",
								get value() {
									return stamp;
								},
								set value($$value) {
									stamp = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								type: "submit",
								class: "icon",
								"aria-label": "Save stamp",
								children: ($$renderer) => {
									Plus($$renderer, {});
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></form>`);
						}
						Menu$1($$renderer, {
							label: "Saved stamps",
							class: "icon small",
							align: "left",
							trigger,
							children,
							$$slots: {
								trigger: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!---->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <!--[-->`);
				const each_array_1 = ensure_array_like(colors);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let c = each_array_1[$$index_1];
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "color",
						title: c,
						"aria-label": "Colour " + c,
						"aria-pressed": m().color === c,
						style: `--color:${c}`,
						onclick: () => m().property({ c }),
						children: ($$renderer) => {
							if (m().color === c) {
								$$renderer.push("<!--[0-->");
								Check($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					});
				}
				$$renderer.push(`<!--]--> `);
				ColorPicker($$renderer, {
					label: "Custom colour",
					recent: recent(),
					value: m().color,
					onpreview: (c) => m().previewProperty({ c }),
					oncommit: () => m().commitProperty()
				});
				$$renderer.push(`<!----> `);
				Separator($$renderer, {
					orientation: "vertical",
					class: "vr"
				});
				$$renderer.push(`<!----> `);
				{
					function trigger($$renderer) {
						Sliders_horizontal($$renderer, {});
					}
					function children($$renderer) {
						$$renderer.push(`<div class="brush svelte-ca9nqg">`);
						if (tool() === "text") {
							$$renderer.push(`<!--[0--><div class="setting svelte-ca9nqg">Text size `);
							Range($$renderer, {
								label: "Text size",
								min: 8,
								max: 160,
								value: m().font,
								oninput: (n) => m().previewProperty({ font: n }),
								oncommit: () => m().commitProperty()
							});
							$$renderer.push(`<!----></div>`);
						} else {
							$$renderer.push(`<!--[-1--><div class="setting svelte-ca9nqg">Width `);
							Range($$renderer, spread_props([
								{ label: "Width" },
								penWidth,
								{
									value: m().size,
									oninput: (n) => m().previewProperty({ w: n }),
									oncommit: () => m().commitProperty()
								}
							]));
							$$renderer.push(`<!----></div>`);
						}
						$$renderer.push(`<!--]--> <div class="setting svelte-ca9nqg">Opacity `);
						Range($$renderer, {
							label: "Opacity",
							min: .05,
							max: 1,
							step: .05,
							value: m().opacity,
							format: percent,
							oninput: (n) => m().previewProperty({ opacity: n }),
							oncommit: () => m().commitProperty()
						});
						$$renderer.push(`<!----></div> `);
						if (tool() === "pen" || tool() === "highlight") {
							$$renderer.push("<!--[0-->");
							if (m().brushEnabled) {
								$$renderer.push(`<!--[0--><p class="fine">`);
								Kbd($$renderer, {
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(prefs.brushSizeKey)}`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> + drag on the picture to resize</p>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> <div class="setting svelte-ca9nqg">Smoothing `);
							Range($$renderer, {
								label: "Smoothing",
								max: 1,
								step: .05,
								value: prefs.smooth,
								format: percent,
								oninput: (n) => m().previewProperty({ smooth: n }),
								oncommit: () => m().commitProperty()
							});
							$$renderer.push(`<!----></div> `);
							if (tool() === "pen") {
								$$renderer.push("<!--[0-->");
								Label($$renderer, {
									children: ($$renderer) => {
										Checkbox($$renderer, {
											get checked() {
												return prefs.pressure;
											},
											set checked($$value) {
												prefs.pressure = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!----> Stylus pressure`);
									},
									$$slots: { default: true }
								});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></div>`);
					}
					Menu$1($$renderer, {
						label: "Brush and appearance",
						class: "icon small",
						align: "left",
						width: 270,
						trigger,
						children,
						$$slots: {
							trigger: true,
							default: true
						}
					});
				}
				$$renderer.push(`<!----> `);
				if (fillable()) {
					$$renderer.push("<!--[0-->");
					Label($$renderer, {
						class: "toggler",
						children: ($$renderer) => {
							Checkbox($$renderer, {
								checked: m().fill,
								onCheckedChange: (e) => m().property({ fill: e })
							});
							$$renderer.push(`<!---->Fill`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (tool() === "arrow") {
					$$renderer.push("<!--[0-->");
					Choice($$renderer, {
						label: "Arrowheads",
						value: m().head || "end",
						options: [
							["end", "End"],
							["both", "Both ends"],
							["start", "Start"]
						],
						onchange: (head) => m().property({ head })
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				{
					function trigger($$renderer) {
						Swatch_book($$renderer, {});
					}
					function children($$renderer, close) {
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								save();
								close();
							},
							children: ($$renderer) => {
								Plus($$renderer, {});
								$$renderer.push(`<!---->Save as preset`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> <!--[-->`);
						const each_array_2 = ensure_array_like(prefs.presets);
						for (let j = 0, $$length = each_array_2.length; j < $$length; j++) {
							let p = each_array_2[j];
							$$renderer.push(`<div class="row svelte-ca9nqg">`);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "menu-item",
								onclick: () => {
									m().choose(p.tool);
									m().property({
										c: p.color,
										w: p.size,
										opacity: p.opacity,
										fill: p.fill,
										font: p.font
									});
									close();
								},
								children: ($$renderer) => {
									$$renderer.push(`<span class="sample svelte-ca9nqg"${attr_style("", { background: p.color })}></span>${escape_html(toolNames[p.tool])} · ${escape_html(p.size)}`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon small danger",
								"aria-label": "Remove preset",
								onclick: () => prefs.presets.splice(j, 1),
								children: ($$renderer) => {
									Trash($$renderer, {});
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div>`);
						}
						$$renderer.push(`<!--]-->`);
					}
					Menu$1($$renderer, {
						label: "Tool presets",
						class: "icon small",
						trigger,
						children,
						$$slots: {
							trigger: true,
							default: true
						}
					});
				}
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (app.device === "narrow") {
				$$renderer.push(`<!--[0--><div class="mobile svelte-ca9nqg">`);
				{
					function trigger($$renderer) {
						if (Symbol()) {
							$$renderer.push("<!--[-->");
							Symbol()($$renderer, {});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						if (drawable()) $$renderer.push(`<!--[0--><span class="sample svelte-ca9nqg"${attr_style("", { background: m().color })}></span>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
						Sliders_horizontal($$renderer, {});
						$$renderer.push(`<!---->`);
					}
					function children($$renderer) {
						content($$renderer);
					}
					Menu$1($$renderer, {
						label: "Active tool options",
						class: "btn mini",
						width: 336,
						align: "left",
						trigger,
						children,
						$$slots: {
							trigger: true,
							default: true
						}
					});
				}
				$$renderer.push(`<!----></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				content($$renderer);
			}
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
// src/lib/components/review/CanvasText.svelte
function CanvasText($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const hintId = props_id($$renderer);
		let { m, x0, y0, W, H, paneWidth, paneHeight } = $$props;
		let input = null;
		const edit = derived(() => m.inline);
		const font = derived(() => Math.max(1, (edit().shape.font || 28) * W / 1e3));
		const a = derived(() => edit().shape.pts[0]);
		const b = derived(() => edit().shape.pts[1]);
		const left = derived(() => x0 + a()[0] * W);
		const top = derived(() => y0 + a()[1] * H);
		const width = derived(() => Math.min(Math.max(40, W), Math.max(edit().value ? 30 : Math.min(font() * 5.6, 132), (b()[0] - a()[0]) * W + 4)));
		const height = derived(() => Math.max(font() * 1.2, (b()[1] - a()[1]) * H));
		const buttonsX = derived(() => Math.max(4, Math.min(paneWidth - 84, left() + width() - 40)));
		const buttonsY = derived(() => Math.max(4, Math.min(paneHeight - 44, top() > 48 ? top() - 44 : top() + height() + 9)));
		function key(e) {
			e.stopPropagation();
			if (e.isComposing) return;
			if (e.key === "Escape" || e.key === "Enter" && !e.shiftKey) {
				e.preventDefault();
				m.finishText(e.key === "Escape");
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="on-picture svelte-1tdtcfu" role="group" aria-label="Edit text on picture"><span class="sr-only"${attr("id", hintId)}>Enter to finish. Shift Enter for a new line. Escape to cancel.</span> <div${attr_class("label-box svelte-1tdtcfu", void 0, {
				"filled": edit().shape.appearance === "label",
				"plain": edit().shape.appearance === "plain"
			})}${attr_style("", {
				left: left() + "px",
				top: top() + "px",
				width: width() + "px",
				height: height() + "px",
				"--size": font() + "px",
				"--ink-color": edit().shape.c,
				transform: "rotate(" + (edit().shape.angle || 0) + "deg)"
			})}>`);
			Textarea($$renderer, {
				value: edit().value,
				"aria-label": "Text on picture",
				"aria-describedby": hintId,
				placeholder: "Type here",
				class: "inline-lettering",
				rows: 1,
				maxlength: 500,
				spellcheck: false,
				oninput: (e) => m.typeText(e.currentTarget.value),
				onkeydown: key,
				onblur: (e) => {
					if (!e.relatedTarget?.closest?.("[data-label-action]")) m.finishText();
				},
				get ref() {
					return input;
				},
				set ref($$value) {
					input = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <div class="text-actions svelte-1tdtcfu"${attr_style("", {
				top: buttonsY() + "px",
				left: buttonsX() + "px"
			})}>`);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: "icon",
				"data-label-action": true,
				"aria-label": "Cancel text",
				title: "Cancel · Esc",
				onpointerdown: (e) => e.preventDefault(),
				onclick: () => m.finishText(true),
				children: ($$renderer) => {
					X($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				variant: "ghost",
				size: "room",
				class: "icon accept",
				"data-label-action": true,
				"aria-label": "Finish text",
				title: "Finish · Enter",
				onpointerdown: (e) => e.preventDefault(),
				onclick: () => m.finishText(),
				children: ($$renderer) => {
					Check($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// node_modules/@lucide/svelte/dist/icons/scaling.svelte
var __iconData$25 = {
	"name": "scaling",
	"size": 24,
	"node": [
		["path", { "d": "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
		["path", { "d": "M14 15H9v-5" }],
		["path", { "d": "M16 3h5v5" }],
		["path", { "d": "M21 3 9 15" }]
	]
};
__iconData$25.node;
function Scaling($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$25 }]));
}
// src/lib/components/review/LabelGrips.svelte
function LabelGrips($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { m, label, W, H, x0, y0, paneWidth, paneHeight, edit, aligned = false } = $$props;
		const actions = [
			{
				id: "move",
				icon: Move,
				title: "Move text",
				hint: "Drag or use arrow keys"
			},
			{
				id: "size",
				icon: Scaling,
				title: "Resize text",
				hint: "Drag right to enlarge or use arrow keys"
			},
			{
				id: "turn",
				icon: Rotate_cw,
				title: "Rotate text",
				hint: "Drag left or right · Shift snaps to 15°"
			}
		];
		const drag = derived(() => m.labelDrag);
		const corners = derived(() => boxOf(drag()?.base ?? label, W, H));
		const cx = derived(() => x0 + (corners()[0][0] + corners()[2][0]) * W / 2);
		const above = derived(() => y0 + Math.min(...corners().map((p) => p[1])) * H - 48);
		const below = derived(() => y0 + Math.max(...corners().map((p) => p[1])) * H + 10);
		const left = derived(() => Math.max(4, Math.min(cx() - 56, paneWidth - 116)));
		const top = derived(() => Math.max(4, Math.min(above() >= 4 ? above() : below(), paneHeight - 44)));
		function key(e, action) {
			if (e.ctrlKey || e.metaKey || e.altKey || m.active) return;
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				edit();
				return;
			}
			const step = e.shiftKey ? action === "turn" ? 15 : 10 : 1;
			const x = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
			const y = e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
			if (!x && !y) return;
			e.preventDefault();
			e.stopPropagation();
			if (action === "move") m.stepLabel(action, x, y, W, H);
			else m.stepLabel(action, (x - y) * (action === "size" ? 2 : 1), 0, W, H);
		}
		$$renderer.push(`<div class="grips svelte-1ojb9xe" role="group" aria-label="Position text"${attr_style("", { transform: "translate3d(" + Math.round(left()) + "px," + Math.round(top()) + "px,0)" })}><!--[-->`);
		const each_array = ensure_array_like(actions);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let action = each_array[$$index];
			const Icon = action.icon;
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon grip",
				"data-label-grip": action.id,
				"aria-label": action.title,
				title: action.title + " · " + action.hint,
				"data-held": drag()?.action === action.id || void 0,
				onkeydown: (e) => key(e, action.id),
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
		$$renderer.push(`<!--]--> `);
		if (drag() && drag().action !== "move") $$renderer.push(`<!--[0--><span${attr_class("mono svelte-1ojb9xe", void 0, {
			"aligned": aligned,
			"under": top() < 30
		})}>${escape_html(drag().action === "size" ? label.font : (label.angle ?? 0) + "°")}</span>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/move-horizontal.svelte
var __iconData$24 = {
	"name": "move-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "m18 8 4 4-4 4" }],
		["path", { "d": "M2 12h20" }],
		["path", { "d": "m6 8-4 4 4 4" }]
	]
};
__iconData$24.node;
function Move_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$24 }]));
}
// src/lib/components/review/BrushCursor.svelte
function BrushCursor($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { at, diameter, tip, color, size, paneWidth, paneHeight, erase = false } = $$props;
		const radius = derived(() => diameter / 2);
		const flat = derived(() => tip === "flat");
		const left = derived(() => Math.max(5, Math.min(at[0] - 39, paneWidth - 83)));
		const top = derived(() => Math.max(5, Math.min(paneHeight - 33, at[1] > 88 ? at[1] - 78 : at[1] + 50)));
		$$renderer.push(`<div class="tip svelte-msv967" aria-hidden="true"${attr("data-tip", erase ? "trim" : tip ?? "round")}><svg width="1" height="1" fill="none" overflow="visible"${attr_class("svelte-msv967", void 0, { "small": diameter < 384 })}${attr_style("", { transform: "translate3d(" + at[0] + "px," + at[1] + "px,0)" })}><g><!--[-->`);
		const each_array = ensure_array_like(["#08090dde", "white"]);
		for (let index = 0, $$length = each_array.length; index < $$length; index++) {
			let contrast = each_array[index];
			$$renderer.push(`<g${attr("stroke", contrast)}${attr("stroke-width", index ? 1 : 3)}>`);
			if (flat()) $$renderer.push(`<!--[0--><rect${attr("x", -radius())}${attr("y", -radius())}${attr("width", diameter)}${attr("height", diameter)}${attr("fill", color)}${attr("fill-opacity", size && index ? .18 : 0)}></rect>`);
			else $$renderer.push(`<!--[-1--><circle${attr("r", radius())}${attr("stroke-dasharray", tip === "dotted" && diameter > 10 ? "3 2" : void 0)}${attr("fill", color)}${attr("fill-opacity", size && index && !erase ? .18 : 0)}></circle>`);
			$$renderer.push(`<!--]-->`);
			if (size != null) $$renderer.push(`<!--[0--><path d="M-3 0h6 M0 -3v6"></path>`);
			else if (diameter < 9) $$renderer.push(`<!--[1--><path d="M-10 0h4 M6 0h4 M0 -10v4 M0 6v4"></path>`);
			else if (diameter > 19) $$renderer.push(`<!--[2--><path d="M-4 0h8 M0 -4v8"></path>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></g>`);
		}
		$$renderer.push(`<!--]--></g></svg> `);
		if (size != null) {
			$$renderer.push(`<!--[0--><span class="readout mono svelte-msv967"${attr_style("", {
				left: left() + "px",
				top: top() + "px"
			})}>`);
			Move_horizontal($$renderer, { size: 15 });
			$$renderer.push(`<!----><span class="svelte-msv967">${escape_html(size)}${escape_html(erase ? " px" : "")}</span></span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// src/lib/components/review/SnapHints.svelte
function SnapHints($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { snap, view } = $$props;
		const x = derived(() => guideAxis(view, "x"));
		const y = derived(() => guideAxis(view, "y"));
		const a = derived(() => snap.x && x().origin + snap.x.at * x().length);
		const b = derived(() => snap.y && y().origin + snap.y.at * y().length);
		if (a() != null || b() != null) {
			$$renderer.push(`<!--[0--><svg width="100%" height="100%" aria-hidden="true" data-snap-hints=""${attr("data-snap-x", snap.x?.kind)}${attr("data-snap-y", snap.y?.kind)} class="svelte-nt75xb"><!--[-->`);
			const each_array = ensure_array_like(["#1c160c99", "#ffcf67"]);
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let stroke = each_array[i];
				$$renderer.push(`<g${attr("stroke", stroke)}${attr("stroke-width", i ? 1.25 : 2.5)} stroke-dasharray="5 3">`);
				if (a() != null) $$renderer.push(`<!--[0--><line${attr("x1", a())}${attr("x2", a())}${attr("y1", y().from)}${attr("y2", y().to)}></line>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (b() != null) $$renderer.push(`<!--[0--><line${attr("x1", x().from)}${attr("x2", x().to)}${attr("y1", b())}${attr("y2", b())}></line>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></g>`);
			}
			$$renderer.push(`<!--]-->`);
			if (a() != null && b() != null) $$renderer.push(`<!--[0--><circle${attr("cx", a())}${attr("cy", b())} r="3.5" fill="#ffcf67" stroke="#382b10"></circle>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></svg>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/components/review/StyleSample.svelte
function StyleSample($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { kind, value } = $$props;
		$$renderer.push(`<canvas width="104" height="50" aria-hidden="true" class="svelte-1lhv9tk"></canvas>`);
	});
}
// src/lib/components/review/PictureMenu.svelte
function PictureMenu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i, at, W, H, drafting } = $$props;
		const m = derived(() => r.mark);
		const styles = derived(() => m().tool === "select" && !drafting ? void 0 : m().styleOptions);
		const StyleIcon = derived(() => symbols[m().targetTool || "select"]);
		const label = derived(() => drafting && m().selected.length === 1 && m().selectedShapes[0]?.tool === "text" ? m().selectedShapes[0] : void 0);
		function target() {
			if (!r.accepts(i)) {
				if (m().dirty || m().polygon.length) {
					toast.info("Finish the current draft before marking another side.");
					return false;
				}
				r.target(i, r.reference ? i ? "reference" : "render" : "both");
			}
			return r.lockTime();
		}
		async function editText() {
			if (!target()) return;
			const existing = label();
			await /* @__PURE__ */ tick();
			m().startText(i, at, W, H, existing);
		}
		PictureViewMenu($$renderer, {
			r,
			i,
			children: ($$renderer) => {
				if (styles()) {
					$$renderer.push("<!--[0-->");
					if (Context_menu_sub) {
						$$renderer.push("<!--[-->");
						Context_menu_sub($$renderer, {
							children: ($$renderer) => {
								if (Context_menu_sub_trigger) {
									$$renderer.push("<!--[-->");
									Context_menu_sub_trigger($$renderer, {
										children: ($$renderer) => {
											if (StyleIcon()) {
												$$renderer.push("<!--[-->");
												StyleIcon()($$renderer, {});
												$$renderer.push("<!--]-->");
											} else {
												$$renderer.push("<!--[!-->");
												$$renderer.push("<!--]-->");
											}
											$$renderer.push(`${escape_html(styles().title)} `);
											if (m().currentStyle) {
												$$renderer.push("<!--[0-->");
												StyleSample($$renderer, {
													kind: styles().id,
													value: m().currentStyle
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
								$$renderer.push(` `);
								if (Context_menu_sub_content) {
									$$renderer.push("<!--[-->");
									Context_menu_sub_content($$renderer, {
										class: "pop room-context",
										collisionPadding: 8,
										children: ($$renderer) => {
											if (Context_menu_radio_group) {
												$$renderer.push("<!--[-->");
												Context_menu_radio_group($$renderer, {
													value: m().currentStyle,
													children: ($$renderer) => {
														$$renderer.push(`<!--[-->`);
														const each_array = ensure_array_like(styles().choices);
														for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
															let choice = each_array[$$index];
															if (Context_menu_radio_item) {
																$$renderer.push("<!--[-->");
																Context_menu_radio_item($$renderer, {
																	value: choice,
																	closeOnSelect: true,
																	onSelect: () => m().chooseStyle(choice),
																	children: ($$renderer) => {
																		StyleSample($$renderer, {
																			kind: styles().id,
																			value: choice
																		});
																		$$renderer.push(`<!----> ${escape_html(choice[0].toUpperCase() + choice.slice(1))}`);
																	},
																	$$slots: { default: true }
																});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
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
				if (drafting && m().selected.length) {
					$$renderer.push("<!--[0-->");
					if (label()) {
						$$renderer.push("<!--[0-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: editText,
								children: ($$renderer) => {
									Type($$renderer, {});
									$$renderer.push(`<!---->Edit text`);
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
							onSelect: () => m().duplicate(),
							children: ($$renderer) => {
								Copy($$renderer, {});
								$$renderer.push(`<!---->Duplicate`);
								if (Context_menu_shortcut) {
									$$renderer.push("<!--[-->");
									Context_menu_shortcut($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->Ctrl D`);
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
					$$renderer.push(` `);
					if (Context_menu_item) {
						$$renderer.push("<!--[-->");
						Context_menu_item($$renderer, {
							onSelect: () => m().remove(),
							variant: "destructive",
							children: ($$renderer) => {
								Trash($$renderer, {});
								$$renderer.push(`<!---->Delete mark`);
								if (Context_menu_shortcut) {
									$$renderer.push("<!--[-->");
									Context_menu_shortcut($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->Del`);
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
				} else {
					$$renderer.push("<!--[-1-->");
					if (Context_menu_item) {
						$$renderer.push("<!--[-->");
						Context_menu_item($$renderer, {
							onSelect: () => {
								if (target()) r.write();
							},
							children: ($$renderer) => {
								Message_square_plus($$renderer, {});
								$$renderer.push(`<!---->Add note`);
								if (Context_menu_shortcut) {
									$$renderer.push("<!--[-->");
									Context_menu_shortcut($$renderer, {
										children: ($$renderer) => {
											$$renderer.push(`<!---->C`);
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
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
	});
}
// src/lib/components/review/SourceRecovery.svelte
function SourceRecovery($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i } = $$props;
		const v = derived(() => r.versionAt(i));
		$$renderer.push(`<div class="source-actions svelte-17z9v3r">`);
		if (r.owner && v().linked) {
			$$renderer.push("<!--[0-->");
			Button($$renderer, {
				size: "room",
				variant: "secondary",
				class: "btn",
				disabled: !!app.localRequest,
				onclick: () => r.chooseVersion(v(), !!(i && r.reference)),
				children: ($$renderer) => {
					Link_horizontal($$renderer, {});
					$$renderer.push(`<!---->${escape_html(v().pair ? i && r.reference ? "Relink reference" : "Relink render" : "Relink original")}`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "secondary",
				class: "btn",
				disabled: !!app.localRequest,
				onclick: () => r.chooseVersion(),
				children: ($$renderer) => {
					$$renderer.push(`<!---->Add version`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push("<!--[-1-->");
			Button($$renderer, {
				size: "room",
				variant: "secondary",
				class: "btn",
				onclick: () => r.open("details"),
				children: ($$renderer) => {
					$$renderer.push(`<!---->Details`);
				},
				$$slots: { default: true }
			});
		}
		$$renderer.push(`<!--]--> `);
		Button($$renderer, {
			size: "room",
			variant: "secondary",
			class: "btn",
			onclick: () => r.retrySource(),
			children: ($$renderer) => {
				$$renderer.push(`<!---->Retry`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div>`);
	});
}
// src/lib/components/review/Player.svelte
function Player($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i } = $$props;
		const p = derived(() => r.player);
		const track = derived(() => p().tracks[i]);
		const v = derived(() => r.versionAt(i));
		derived(() => v().unavailable ? void 0 : media(r.pid, r.aid, v().file));
		derived(() => media(r.pid, r.aid, v().peaks || "v" + v().n + ".peaks.json"));
		const poster = derived(() => !v().unavailable && v().poster ? media(r.pid, r.aid, v().poster) : void 0);
		if (r.audio) $$renderer.push(`<!--[0--><audio preload="auto" class="svelte-1yib8gw"></audio>`);
		else {
			$$renderer.push(`<!--[-1--><video data-probe-source="" playsinline="" preload="auto"${attr("poster", poster())} class="svelte-1yib8gw"${attr_style("", { filter: r.aids && r.grayscale ? "grayscale(1)" : void 0 })}></video> `);
			if (track().showCaptions && track().captions) {
				$$renderer.push("<!--[0-->");
				await_block($$renderer, import("./Captions.js"), () => {}, ({ default: Captions }) => {
					if (Captions) {
						$$renderer.push("<!--[-->");
						Captions($$renderer, {
							data: track().captions,
							time: p().at(i) ?? 0,
							raised: r.overlay && r.visible("transport")
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				});
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/components/review/Surface.svelte
function Surface($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i } = $$props;
		const v = derived(() => r.versionAt(i));
		const m = derived(() => r.mark);
		const view = derived(() => r.getView(i));
		const track = derived(() => r.player.tracks[i]);
		derived(() => media(r.pid, r.aid, i && r.reference ? v().pair.reference : v().file).replace(/\.[^.]+$/, ""));
		derived(() => v().pair || v().image);
		const W = derived(() => view().w * view().scale);
		const H = derived(() => view().h * view().scale);
		const x0 = derived(() => view().width / 2 - view().x * view().scale);
		const y0 = derived(() => view().height / 2 - view().y * view().scale);
		const gap = derived(() => !r.still ? r.player.gap(i) : "");
		const relevant = derived(() => r.accepts(i));
		const eligible = derived(() => r.notesFor(v().n).filter((c) => (!r.author || c.author === r.author) && (c.status === r.filter || r.filter === "all" || r.comment === c.id) && c.id !== m().data.edit && (!c.side || c.side === "both" || c.side === (r.reference && i ? "reference" : "render"))));
		const atFrame = derived(() => frameIndex(eligible(), v().fps || 30));
		derived(() => {
			if (r.still) return eligible();
			const t = r.player.at(i);
			return t == null ? [] : atFrame()(t);
		});
		const drafting = derived(() => relevant() && (r.still || m().data.start == null || Math.abs((r.player.at(i) ?? -1) - m().data.start) < .65 / (v().fps || 30)));
		const mode = derived(() => m().tool);
		let snap = null;
		const cue = derived(() => r.navigationCue?.slot === i ? r.navigationCue.icon : null);
		let hover = null;
		let menuOpen = false;
		let contextAt = [.5, .5];
		const Icon = derived(() => cue() ? navigationIcon(cue()) : symbols[mode()]);
		const editing = derived(() => m().inline?.slot === i);
		const canDraw = derived(() => !gap() && !v().unavailable && !track().error && !m().saving);
		const picked = derived(() => canDraw() && drafting() && m().show && !m().inline && mode() === "select" && m().selected.length === 1 && m().selectedShapes[0]?.tool === "text" && !r.player.playing && !r.probing && !menuOpen && !app.dialog && !r.gesturing && !cue() && (!m().labelDrag || m().labelDrag.slot === i) ? m().selectedShapes[0] : null);
		const sizing = derived(() => m().sizing?.slot === i ? m().sizing : null);
		const onPicture = derived(() => hover && hover.at[0] >= x0() && hover.at[0] <= x0() + W() && hover.at[1] >= y0() && hover.at[1] <= y0() + H() && hover.at[0] >= 0 && hover.at[0] < view().width && hover.at[1] >= 0 && hover.at[1] < view().height ? hover.at : null);
		const tipAt = derived(() => m().brushEnabled && !r.probing && !cue() && !menuOpen && !app.dialog && canDraw() && !r.animatingCanvas && !r.gesturing && !m().inline && (!r.idle || !r.player.playing) ? sizing()?.at ?? onPicture() : null);
		const diameter = derived(() => !tipAt() ? 0 : mode() === "trim" ? m().brushWidth : strokeWidth(W(), m().brushWidth, mode(), m().active && prefs.pressure ? hover?.pressure : void 0));
		const canMove = derived(() => mode() === "select" && canDraw() && drafting() && m().show && !m().inline && !r.player.playing && !r.probing && !menuOpen && !app.dialog && !r.gesturing && !cue());
		const movable = derived(() => canMove() && !m().active && m().selected.length > 0 && onPicture() && m().selected.includes(draftMark(norm(onPicture())) ?? ""));
		const cursor = derived(() => m().selectionDrag?.slot === i ? "grabbing" : m().labelDrag ? m().labelDrag.action === "move" ? "grabbing" : "ew-resize" : movable() ? "move" : tipAt() ? "none" : r.probing && !cue() ? "crosshair" : canvasCursor(mode(), cue()));
		const badgeTransform = derived(() => {
			if (!onPicture() || tipAt()) return "";
			const [x, y] = onPicture();
			const gap = 13;
			const dx = x + gap + 28 > view().width ? -37 : gap;
			const dy = y + gap + 28 > view().height ? -37 : gap;
			return "translate3d(" + Math.round(x + dx) + "px," + Math.round(y + dy) + "px,0)";
		});
		const fingers = /* @__PURE__ */ new Map();
		let pinch = null;
		function norm([x, y]) {
			return point((x - x0()) / W(), (y - y0()) / H());
		}
		function draftMark(p) {
			return drafting() && m().show ? findMark(p, m().data.draw, m().data.pins, W(), H()) : void 0;
		}
		function editLabel() {
			if (!picked() || m().active || !r.lockTime()) return;
			m().startText(i, picked().pts[0], W(), H(), picked());
		}
		function cancelInteraction(slot) {
			snap = null;
			r.navigation.clear(slot);
			if (r.probe.reading?.slot === slot || r.probe.armed) r.probe.clear();
			hover = null;
			if (m().sizing?.slot === slot) m().cancel();
			if (pinch) r.gesturing = false;
			if (fingers.size && m().active) m().cancel();
			fingers.clear();
			pinch = null;
		}
		function menuChanged(open) {
			menuOpen = open;
			if (!open) return;
			cancelInteraction(i);
			if (!r.still) r.player.pause();
			const id = draftMark(contextAt);
			if (id && !m().selected.includes(id)) {
				m().choose("select");
				m().select([id]);
			} else if (!id && drafting() && m().tool === "select") m().select([]);
		}
		if (Context_menu) {
			$$renderer.push("<!--[-->");
			Context_menu($$renderer, {
				open: menuOpen,
				onOpenChange: menuChanged,
				children: ($$renderer) => {
					if (Context_menu_trigger) {
						$$renderer.push("<!--[-->");
						Context_menu_trigger($$renderer, {
							disabled: !canDraw() || editing(),
							class: "artwork-context",
							children: ($$renderer) => {
								$$renderer.push(`<div class="surface svelte-1j6aw68"${attr("data-picture-ready", r.still ? String(false) : void 0)} role="group"${attr("aria-label", i && r.reference ? v().pair?.name || v().name : v().name)}${attr_style("", { cursor })}>`);
								if (r.still) $$renderer.push(`<!--[0--><canvas data-probe-source="" class="svelte-1j6aw68"${attr_style("", { filter: r.aids && r.grayscale ? "grayscale(1)" : void 0 })}></canvas>`);
								else {
									$$renderer.push(`<!--[-1--><div class="video svelte-1j6aw68"${attr_style("", {
										transform: "translate3d(" + x0() + "px," + y0() + "px,0)",
										width: W() + "px",
										height: H() + "px"
									})}>`);
									Player($$renderer, {
										r,
										i
									});
									$$renderer.push(`<!----></div>`);
								}
								$$renderer.push(`<!--]--> `);
								if (r.aids && r.guide !== "off" && !gap() && !v().unavailable && !track().error) {
									$$renderer.push("<!--[0-->");
									FrameGuides($$renderer, {
										view: view(),
										guide: r.guide,
										grid: r.grid,
										settings: prefs.guides
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> <canvas class="svelte-1j6aw68"></canvas> <canvas class="svelte-1j6aw68"></canvas> `);
								if (snap && m().active && r.aids) {
									$$renderer.push("<!--[0-->");
									SnapHints($$renderer, {
										snap,
										view: view()
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (r.aids && !r.rulers && r.probe.active) {
									$$renderer.push("<!--[0-->");
									ProbeReadout($$renderer, {
										r,
										i,
										view: view()
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (picked()) {
									$$renderer.push("<!--[0-->");
									LabelGrips($$renderer, {
										m: m(),
										label: picked(),
										x0: x0(),
										y0: y0(),
										W: W(),
										H: H(),
										aligned: snap?.angle != null,
										paneWidth: view().width,
										paneHeight: view().height,
										edit: editLabel
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (editing() && drafting() && m().inline) {
									$$renderer.push("<!--[0-->");
									CanvasText($$renderer, {
										m: m(),
										x0: x0(),
										y0: y0(),
										W: W(),
										H: H(),
										paneWidth: view().width,
										paneHeight: view().height
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (tipAt()) {
									$$renderer.push("<!--[0-->");
									BrushCursor($$renderer, {
										at: tipAt(),
										diameter: diameter(),
										tip: m().currentStyle,
										color: m().color,
										size: sizing()?.value,
										erase: mode() === "trim",
										paneWidth: view().width,
										paneHeight: view().height
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> <span${attr_class("tool-pointer svelte-1j6aw68", void 0, { "quiet": !canDraw() || menuOpen || r.probing || !!m().sizing || !!m().labelDrag || !!m().selectionDrag || !!movable() || !cue() && (!!m().inline || r.player.playing || r.gesturing) })}${attr("hidden", !!tipAt() || !onPicture())} aria-hidden="true"${attr("data-cursor", cue() ?? mode())}${attr_style("", {
									transform: badgeTransform(),
									"--chosen": m().color
								})}>`);
								if (Icon()) {
									$$renderer.push("<!--[-->");
									Icon()($$renderer, {});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								if (!cue() && ![
									"hand",
									"select",
									"zoom",
									"eraser",
									"trim"
								].includes(mode())) $$renderer.push(`<!--[0--><i class="svelte-1j6aw68"></i>`);
								else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></span> `);
								if (gap()) $$renderer.push(`<!--[0--><div class="gap svelte-1j6aw68">${escape_html(gap())}</div>`);
								else if (v().unavailable || track().error || r.still && false) {
									$$renderer.push(`<!--[1--><div class="gap problem svelte-1j6aw68" role="group" aria-label="Media error"><strong>${escape_html(v().unavailable ? "Source missing or changed" : track().error || "Could not load this area")}</strong> `);
									SourceRecovery($$renderer, {
										r,
										i
									});
									$$renderer.push(`<!----></div>`);
								} else if (r.still ? true : track().waiting) {
									$$renderer.push(`<!--[2--><div class="loading svelte-1j6aw68">`);
									TaskProgress($$renderer, {
										label: r.still ? "Loading detail" : "Loading video",
										delay: 250
									});
									$$renderer.push(`<!----></div>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></div>`);
							},
							$$slots: { default: true }
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(` `);
					PictureMenu($$renderer, {
						r,
						i,
						at: contextAt,
						W: W(),
						H: H(),
						drafting: drafting()
					});
					$$renderer.push(`<!---->`);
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
// node_modules/@lucide/svelte/dist/icons/locate.svelte
var __iconData$23 = {
	"name": "locate",
	"size": 24,
	"node": [
		["line", {
			"x1": "2",
			"x2": "5",
			"y1": "12",
			"y2": "12"
		}],
		["line", {
			"x1": "19",
			"x2": "22",
			"y1": "12",
			"y2": "12"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "2",
			"y2": "5"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "19",
			"y2": "22"
		}],
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "7"
		}]
	]
};
__iconData$23.node;
function Locate($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$23 }]));
}
// node_modules/@lucide/svelte/dist/icons/panel-right.svelte
var __iconData$22 = {
	"name": "panel-right",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "18",
		"x": "3",
		"y": "3",
		"rx": "2"
	}], ["path", { "d": "M15 3v18" }]]
};
__iconData$22.node;
function Panel_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$22 }]));
}
// node_modules/@lucide/svelte/dist/icons/repeat.svelte
var __iconData$21 = {
	"name": "repeat",
	"size": 24,
	"node": [
		["path", { "d": "m17 2 4 4-4 4" }],
		["path", { "d": "M3 11v-1a4 4 0 0 1 4-4h14" }],
		["path", { "d": "m7 22-4-4 4-4" }],
		["path", { "d": "M21 13v1a4 4 0 0 1-4 4H3" }]
	]
};
__iconData$21.node;
function Repeat($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$21 }]));
}
tv({
	base: "h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
	variants: { variant: {
		default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
		secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
		destructive: "bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20",
		outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
		ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
		link: "text-primary underline-offset-4 hover:underline"
	} },
	defaultVariants: { variant: "default" }
});
// src/lib/components/review/Timeline.svelte
function Timeline($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, i, large = false } = $$props;
		const p = derived(() => r.player);
		const v = derived(() => r.versionAt(i));
		const track = derived(() => p().tracks[i]);
		let focus = false;
		const slim = derived(() => !large && (!prefs.wave || r.cinema));
		const scale = derived(() => timelineScale(p().max));
		const buffer = derived(() => track().buffered.flatMap(([a, b]) => {
			const from = p().onClock(i, a), to = p().onClock(i, b);
			if (from == null || to == null || to < from) return [];
			const start = within(pct(from), 0, 100);
			return [{
				start,
				size: within(pct(to), 0, 100) - start
			}];
		}));
		const pct = (t) => 100 * (t - p().origin) / p().span;
		const ticks = derived(() => {
			const ideal = p().span / Math.max(2, 0), base = 10 ** Math.floor(Math.log10(ideal));
			const step = ([
				1,
				2,
				5,
				10
			].find((x) => x * base >= ideal) || 10) * base;
			const from = Math.ceil(p().origin / step) * step;
			return Array.from({ length: Math.min(200, Math.max(0, Math.ceil((p().origin + p().span - from) / step))) }, (_, j) => from + j * step);
		});
		const points = derived(() => r.notesFor(v().n).map((c, j) => ({
			c,
			n: j + 1,
			t: p().onClock(i, c.t)
		})).filter(({ c, t }) => t != null && t >= p().origin && t <= p().origin + p().span));
		const matches = (c) => (!r.author || r.author === c.author) && (r.filter === "all" || r.filter === c.status);
		const end = derived(() => p().onClock(i, track().duration));
		derived(() => !slim());
		const playPos = derived(() => pct(p().clock));
		let contextTime = 0;
		let menuOpen = false;
		function jumpToContext() {
			p().pause();
			p().seek(contextTime);
		}
		function noteAtContext() {
			if (!r.accepts(i)) r.target(i);
			p().clearRange();
			jumpToContext();
			r.write();
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Context_menu) {
				$$renderer.push("<!--[-->");
				Context_menu($$renderer, {
					get open() {
						return menuOpen;
					},
					set open($$value) {
						menuOpen = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						if (Context_menu_trigger) {
							$$renderer.push("<!--[-->");
							Context_menu_trigger($$renderer, {
								class: "time-context",
								children: ($$renderer) => {
									$$renderer.push(`<div${attr_class("timeline svelte-1szo85y", void 0, {
										"large": large,
										"slim": slim(),
										"focus": focus,
										"dragging": p().dragging,
										"marked": points().some(({ c }) => matches(c))
									})}${attr("data-filter", r.filter)} role="group"${attr("aria-label", "v" + v().n + " timeline")}><div class="clip svelte-1szo85y">`);
									if (!slim()) $$renderer.push(`<!--[0--><canvas class="svelte-1szo85y"></canvas>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									if (large) {
										$$renderer.push(`<!--[0--><!--[-->`);
										const each_array = ensure_array_like(ticks());
										for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
											let t = each_array[$$index];
											$$renderer.push(`<span class="tick svelte-1szo85y"${attr_style("", { left: pct(t) + "%" })}>${escape_html(clock$1(t, p().span < 4))}</span>`);
										}
										$$renderer.push(`<!--]--> `);
										if (track().peaks?.bands.length === 2) $$renderer.push(`<!--[0--><b class="channel l svelte-1szo85y">L</b><b class="channel r svelte-1szo85y">R</b>`);
										else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										if (!track().peaks) {
											$$renderer.push(`<!--[0--><div class="state svelte-1szo85y">`);
											if (track().peakError) $$renderer.push(`<!--[0-->${escape_html(track().peakError)}`);
											else {
												$$renderer.push("<!--[-1-->");
												TaskProgress($$renderer, {
													label: "Building waveform",
													delay: 220
												});
											}
											$$renderer.push(`<!--]--></div>`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									if (end() != null && end() < p().origin + p().span - .001) $$renderer.push(`<!--[0--><div class="after svelte-1szo85y"${attr_style("", { left: Math.max(0, pct(end())) + "%" })}><span class="svelte-1szo85y">End · ${escape_html(clock$1(track().duration))}</span></div>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="rail svelte-1szo85y">`);
									if (!slim()) {
										$$renderer.push(`<!--[0--><!--[-->`);
										const each_array_1 = ensure_array_like(buffer());
										for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
											let b = each_array_1[$$index_1];
											$$renderer.push(`<span class="buffer svelte-1szo85y"${attr_style("", {
												left: b.start + "%",
												width: b.size + "%"
											})}></span>`);
										}
										$$renderer.push(`<!--]--> `);
										$$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div> <div class="viewport svelte-1szo85y"${attr_style("", {
										width: 100 * p().zoom + "%",
										left: pct(0) + "%",
										"--played": 100 * p().clock / p().max + "%"
									})}>`);
									Slider($$renderer, {
										type: "single",
										class: "playhead",
										thumbPositioning: "exact",
										min: 0,
										max: scale().max,
										value: scale().position(p().clock),
										thumbLabel: "Seek v" + v().n,
										thumbValueText: clock$1(p().clock, true) + " of " + clock$1(p().max, true),
										onValueChange: (unit) => {
											if (!p().dragging) p().seek(scale().seconds(unit));
										}
									});
									$$renderer.push(`<!----> `);
									if (p().start != null && p().end != null) {
										$$renderer.push("<!--[0-->");
										Slider($$renderer, {
											type: "multiple",
											class: "bounds",
											thumbPositioning: "exact",
											min: 0,
											max: scale().max,
											value: [scale().position(p().start), scale().position(p().end)],
											thumbLabel: ["Range start v" + v().n, "Range end v" + v().n],
											thumbValueText: [clock$1(p().start, true), clock$1(p().end, true)],
											onValueChange: (values) => {
												if (!p().dragging) p().range(scale().seconds(values[0]), scale().seconds(values[1]));
											}
										});
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div> <!--[-->`);
									const each_array_2 = ensure_array_like(points());
									for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
										let { c, t, n } = each_array_2[$$index_2];
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "marker" + (r.comment === c.id ? " active" : "") + (c.status === "resolved" ? " resolved" : ""),
											"aria-label": "Note " + n + " at " + clock$1(c.t, true),
											title: c.author + " · " + clock$1(c.t, true) + " " + c.text,
											style: `${r.author && r.author !== c.author ? "display:none;" : ""}left:${within(pct(t), .6, 99.4) + "%"};--author:${userColor(c.author)}`,
											onclick: () => r.select(c),
											children: ($$renderer) => {
												$$renderer.push(`<!---->${escape_html(n)}`);
											},
											$$slots: { default: true }
										});
									}
									$$renderer.push(`<!--]--></div> `);
									if (slim()) $$renderer.push(`<!--[0--><span class="dot svelte-1szo85y"${attr_style("", { left: within(playPos(), 0, 100) + "%" })}></span>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div>`);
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
									if (Context_menu_label) {
										$$renderer.push("<!--[-->");
										Context_menu_label($$renderer, {
											class: "kicker mono",
											children: ($$renderer) => {
												$$renderer.push(`<!---->${escape_html(clock$1(contextTime, true))} · v${escape_html(v().n)}`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` `);
									if (large) {
										$$renderer.push("<!--[0-->");
										FileActions($$renderer, {
											pid: r.pid,
											aid: r.aid,
											v: v(),
											owner: r.owner,
											time: p().at(i, contextTime),
											copyLink: () => r.copy()
										});
										$$renderer.push(`<!----> `);
										if (Context_menu_separator) {
											$$renderer.push("<!--[-->");
											Context_menu_separator($$renderer, {});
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
											onSelect: jumpToContext,
											children: ($$renderer) => {
												Locate($$renderer, {});
												$$renderer.push(`<!---->Seek here`);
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
											onSelect: () => {
												jumpToContext();
												p().play();
											},
											children: ($$renderer) => {
												Play($$renderer, {});
												$$renderer.push(`<!---->Play from here`);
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
											onSelect: noteAtContext,
											disabled: !!p().gap(i, p().at(i, contextTime)),
											children: ($$renderer) => {
												Message_square_plus($$renderer, {});
												$$renderer.push(`<!---->Add note here`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` `);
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
											onSelect: () => {
												jumpToContext();
												p().mark("start");
											},
											children: ($$renderer) => {
												Panel_left($$renderer, {});
												$$renderer.push(`<!---->Set range start`);
												if (Context_menu_shortcut) {
													$$renderer.push("<!--[-->");
													Context_menu_shortcut($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->I`);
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
									$$renderer.push(` `);
									if (Context_menu_item) {
										$$renderer.push("<!--[-->");
										Context_menu_item($$renderer, {
											onSelect: () => {
												jumpToContext();
												p().mark("end");
											},
											children: ($$renderer) => {
												Panel_right($$renderer, {});
												$$renderer.push(`<!---->Set range end`);
												if (Context_menu_shortcut) {
													$$renderer.push("<!--[-->");
													Context_menu_shortcut($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->O`);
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
									$$renderer.push(` `);
									if (p().valid) {
										$$renderer.push("<!--[0-->");
										if (Context_menu_item) {
											$$renderer.push("<!--[-->");
											Context_menu_item($$renderer, {
												onSelect: () => p().loop = !p().loop,
												children: ($$renderer) => {
													Repeat($$renderer, {});
													$$renderer.push(`<!---->${escape_html(p().loop ? "Stop looping" : "Loop range")}`);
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
												onSelect: () => p().clearRange(),
												children: ($$renderer) => {
													X($$renderer, {});
													$$renderer.push(`<!---->Clear range`);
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
											onSelect: () => {
												jumpToContext();
												p().setZoom(p().zoom * 2);
											},
											children: ($$renderer) => {
												Zoom_in($$renderer, {});
												$$renderer.push(`<!---->Zoom in here`);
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
											onSelect: () => p().setZoom(1),
											children: ($$renderer) => {
												Scan($$renderer, {});
												$$renderer.push(`<!---->Show full timeline`);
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
	});
}
// node_modules/@lucide/svelte/dist/icons/headphones.svelte
var __iconData$20 = {
	"name": "headphones",
	"size": 24,
	"node": [["path", { "d": "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" }]]
};
__iconData$20.node;
function Headphones($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$20 }]));
}
// src/lib/components/review/AudioStage.svelte
function AudioStage($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const p = derived(() => r.player);
		const separateClocks = derived(() => !r.rowMounted("transport") || r.comparing && (p().aligned || p().offset !== 0 || Math.abs(p().tracks[0].duration - p().tracks[1].duration) >= .001));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div${attr_class("sound svelte-civzh9", void 0, { "double": r.double })}><!--[-->`);
			const each_array = ensure_array_like([0, 1]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let index = each_array[$$index];
				if (!index || r.comparing) {
					$$renderer.push("<!--[0-->");
					const i = index;
					const track = p().tracks[i];
					const v = r.versionAt(i);
					const gap = p().gap(i);
					$$renderer.push(`<section${attr_class("svelte-civzh9", void 0, { "audible": p().sound === i })}><!---->`);
					Player($$renderer, {
						r,
						i
					});
					$$renderer.push(`<!----> <div class="row svelte-civzh9">`);
					if (r.comparing) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "secondary",
							class: "btn mini",
							"aria-pressed": i === p().sound,
							"aria-label": "Listen to v" + v.n,
							onclick: () => p().sound = i,
							children: ($$renderer) => {
								Headphones($$renderer, {});
								$$renderer.push(`<!---->${escape_html(i ? "B" : "A")}`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (r.comparing || !r.rowMounted("header")) $$renderer.push(`<!--[0--><strong>v${escape_html(v.n)}</strong>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <span class="cut name svelte-civzh9">${escape_html(v.name)}</span> <span class="spacer"></span> `);
					if (separateClocks() || gap) $$renderer.push(`<!--[0--><span class="mono time svelte-civzh9">${escape_html(gap || clock$1(p().at(i) ?? 0, true))} / ${escape_html(clock$1(track.duration))}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (track.peaks) $$renderer.push(`<!--[0--><span class="fine loud svelte-civzh9" title="Mean square level of the waveform preview, not integrated LUFS">${escape_html(track.peaks.rms)} dBFS RMS</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (v.channels === 2) {
						$$renderer.push("<!--[0-->");
						Choice($$renderer, {
							label: "Listen to channels for v" + v.n,
							value: track.channel,
							options: [
								["mix", "Stereo"],
								["left", "Left"],
								["right", "Right"]
							],
							onchange: (n) => track.setChannel(n)
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					if (v.unavailable || track.error) {
						$$renderer.push(`<!--[0--><div class="error svelte-civzh9"><p class="svelte-civzh9">${escape_html(v.unavailable ? "Source missing or changed" : track.error)}</p> `);
						SourceRecovery($$renderer, {
							r,
							i
						});
						$$renderer.push(`<!----></div>`);
					} else {
						$$renderer.push("<!--[-1-->");
						Timeline($$renderer, {
							r,
							i,
							large: true
						});
						$$renderer.push(`<!----> `);
						if (track.peakError) {
							$$renderer.push("<!--[0-->");
							Button($$renderer, {
								size: "room",
								variant: "secondary",
								class: "btn mini",
								onclick: () => r.retry++,
								children: ($$renderer) => {
									$$renderer.push(`<!---->Retry waveform`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--></section>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--> <div class="foot fine svelte-civzh9"><span>${escape_html(p().rangeMode ? "Drag to select a range" : "Click to seek · Shift-drag for a range")}</span> `);
			if (p().zoom > 1) {
				$$renderer.push("<!--[0-->");
				Range($$renderer, {
					label: "Scroll waveform",
					max: p().max - p().span,
					step: .001,
					format: (n) => clock$1(n, true),
					compact: true,
					get value() {
						return p().origin;
					},
					set value($$value) {
						p().origin = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----> <span class="wave-zoom svelte-civzh9" title="Waveform zoom">`);
				Zoom_in($$renderer, { size: 13 });
				$$renderer.push(`<!---->${escape_html(Number(p().zoom.toFixed(2)))}×</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/lib/components/review/LocalFiles.svelte
function LocalFiles($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { paths = [], remove } = $$props;
		function media(file) {
			if (/\.(avif|jpg|jpeg|png|gif|webp|tiff?|heic|heif|psd|dng|exr|svg|bmp)$/i.test(file)) return "image";
			if (/\.(mp4|mov|m4v|avi|mkv|webm|mxf|mts|wmv|flv|r3d|braw)$/i.test(file)) return "video";
			if (/\.(mp3|m4a|mp2|aac|flac|ogg|opus|weba|wav|wma|aiff?|aif)$/i.test(file)) return "audio";
			return "";
		}
		async function copy(file) {
			try {
				await navigator.clipboard.writeText(file);
				toast.success("File path copied");
			} catch {
				toast.error("Clipboard unavailable. Select and copy the path.");
			}
		}
		if (paths.length) {
			$$renderer.push(`<!--[0--><div class="local-files svelte-4shu2z" role="group" aria-label="Local file references"><!--[-->`);
			const each_array = ensure_array_like(paths);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let path = each_array[$$index];
				const name = pathName(path);
				const kind = media(name);
				$$renderer.push(`<div class="link-row svelte-4shu2z">`);
				if (kind) {
					$$renderer.push("<!--[0-->");
					MediaIcon($$renderer, {
						kind,
						filename: name,
						small: true
					});
				} else {
					$$renderer.push("<!--[-1-->");
					File$1($$renderer, { size: 15 });
				}
				$$renderer.push(`<!--]--> <span class="path svelte-4shu2z"${attr("title", path)}><span class="svelte-4shu2z">${escape_html(path.slice(0, -name.length))}</span><b class="svelte-4shu2z">${escape_html(name)}</b></span> `);
				Button($$renderer, {
					type: "button",
					size: "room",
					variant: "ghost",
					class: "icon small",
					"aria-label": "Copy path to " + name,
					title: "Copy path · " + path,
					onclick: () => copy(path),
					children: ($$renderer) => {
						Copy($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (remove) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						type: "button",
						size: "room",
						variant: "ghost",
						class: "icon small",
						"aria-label": "Unlink " + name,
						title: "Remove reference from this draft",
						onclick: () => remove?.(path),
						children: ($$renderer) => {
							X($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/@lucide/svelte/dist/icons/paperclip.svelte
var __iconData$19 = {
	"name": "paperclip",
	"size": 24,
	"node": [["path", { "d": "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" }]]
};
__iconData$19.node;
function Paperclip($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$19 }]));
}
// src/lib/components/review/LinkFile.svelte
function LinkFile($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { add } = $$props;
		let text = "";
		const paths = derived(() => copiedPaths(text));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			{
				function trigger($$renderer) {
					Paperclip($$renderer, {});
				}
				function children($$renderer, close) {
					$$renderer.push(`<div class="path-menu svelte-1iqryn"><b>Link local files</b> <p class="fine">Drop files into a note or use Copy as path in Explorer and paste below.</p> `);
					Textarea($$renderer, {
						"aria-label": "Full file paths",
						rows: 3,
						placeholder: "One full path per line",
						spellcheck: false,
						get value() {
							return text;
						},
						set value($$value) {
							text = $$value;
							$$settled = false;
						}
					});
					$$renderer.push(`<!----> `);
					if (text.trim() && !paths()?.length) $$renderer.push(`<!--[0--><p class="fine" role="status">Use up to ${escape_html(20)} full paths. Relative paths and web links won’t work.</p>`);
					else $$renderer.push(`<!--[-1--><p class="fine">Only the paths are saved. Guests can’t see them.</p>`);
					$$renderer.push(`<!--]--> `);
					Button($$renderer, {
						type: "button",
						size: "room",
						variant: "default",
						disabled: !paths()?.length,
						onclick: () => {
							if (paths()?.length) {
								add({
									paths: paths(),
									files: []
								});
								text = "";
								close();
							}
						},
						children: ($$renderer) => {
							$$renderer.push(`<!---->Link ${escape_html(paths()?.length || "")} ${escape_html(paths()?.length === 1 ? "file" : "files")}`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div>`);
				}
				Menu$1($$renderer, {
					label: "Link local files",
					class: "icon small",
					width: 298,
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// node_modules/@lucide/svelte/dist/icons/arrow-up.svelte
var __iconData$18 = {
	"name": "arrow-up",
	"size": 24,
	"node": [["path", { "d": "m5 12 7-7 7 7" }], ["path", { "d": "M12 19V5" }]]
};
__iconData$18.node;
function Arrow_up($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$18 }]));
}
// src/lib/components/review/Draft.svelte
function Draft($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, docked = false, visible = true } = $$props;
		const m = derived(() => r.mark);
		const d = derived(() => m().data);
		const count = derived(() => d().draw.length + d().pins.length);
		const canPost = derived(() => !!(d().text.trim() || count() || d().localPaths?.length) && !m().saving && !m().active && r.linking !== "note");
		function note(i, value) {
			m().change({ pins: d().pins.map((q, j) => j === i ? {
				...q,
				note: value
			} : q) });
		}
		if (visible && (m().dirty || m().writing) && !m().active && !m().inline) {
			$$renderer.push(`<!--[0--><div${attr_class("draft svelte-19ltl2g", void 0, {
				"docked": docked,
				"expanded": m().writing
			})} data-compose="" data-chrome="draft">`);
			if (m().writing) {
				$$renderer.push(`<!--[0--><div class="top svelte-19ltl2g"><b class="svelte-19ltl2g">${escape_html(d().edit ? "Edit note" : "New note")} · v${escape_html(r.version.n)}${escape_html(r.reference ? " · " + (r.side === "both" ? "Both" : r.side === "render" ? "A" : "B") : "")}</b> `);
				if (!r.still) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "fine mono",
						title: "Go to note time",
						onclick: () => r.restoreTime(),
						children: ($$renderer) => {
							$$renderer.push(`<!---->${escape_html(clock$1(d().start ?? 0, true))}${escape_html(d().end ? " – " + clock$1(d().end, true) : "")}`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="spacer"></span> `);
				if (r.owner) {
					$$renderer.push("<!--[0-->");
					LinkFile($$renderer, { add: (input) => r.linkFiles(input) });
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon small",
					title: "Minimise draft",
					"aria-label": "Minimise draft",
					onclick: () => m().writing = false,
					children: ($$renderer) => {
						Minus($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div> `);
				Textarea($$renderer, {
					id: "comment-draft",
					rows: docked ? 2 : 3,
					class: "field",
					"aria-label": "Note",
					placeholder: r.owner ? "Leave feedback or drop files to link…" : "Leave feedback…",
					maxlength: 5e3,
					disabled: m().saving,
					value: d().text,
					oninput: (e) => m().change({ text: e.currentTarget.value }),
					onkeydown: (e) => {
						if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && canPost()) {
							e.preventDefault();
							r.post();
						}
					}
				});
				$$renderer.push(`<!----> `);
				if (r.owner) {
					$$renderer.push("<!--[0-->");
					if (r.linking === "note") {
						$$renderer.push("<!--[0-->");
						TaskProgress($$renderer, {
							label: "Finding local paths…",
							delay: 200
						});
					} else if (r.linkHint?.target === "note" && r.linkHint.session === m().draftSession) $$renderer.push(`<!--[1--><p class="fine" role="status">${escape_html(r.linkHint.text)}</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					LocalFiles($$renderer, {
						paths: d().localPaths,
						remove: (file) => m().setPaths((d().localPaths ?? []).filter((p) => p !== file))
					});
					$$renderer.push(`<!---->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <!--[-->`);
				const each_array = ensure_array_like(d().pins);
				for (let j = 0, $$length = each_array.length; j < $$length; j++) {
					let pin = each_array[j];
					Label($$renderer, {
						class: "pin",
						children: ($$renderer) => {
							$$renderer.push(`<b>${escape_html(String.fromCharCode(97 + j))}</b> `);
							Input($$renderer, {
								class: "field",
								type: "text",
								placeholder: "Pin " + String.fromCharCode(97 + j) + " · Optional detail",
								maxlength: 500,
								value: pin.note,
								"aria-label": "Pin " + String.fromCharCode(97 + j) + " note",
								oninput: (e) => note(j, e.currentTarget.value)
							});
							$$renderer.push(`<!----> `);
							Button($$renderer, {
								size: "room",
								variant: "ghost",
								class: "icon small",
								"aria-label": "Remove pin",
								onclick: () => m().remove([pin.id]),
								children: ($$renderer) => {
									X($$renderer, {});
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!---->`);
						},
						$$slots: { default: true }
					});
				}
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="bottom svelte-19ltl2g">`);
			if (!m().writing) {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					size: "room",
					variant: "secondary",
					class: "btn mini",
					onclick: () => r.write(),
					title: "Open draft",
					"aria-label": "Open draft" + (count() ? " · " + count() + (count() === 1 ? " mark" : " marks") : ""),
					children: ($$renderer) => {
						Message_square_plus($$renderer, {});
						$$renderer.push(`<!----><span class="draft-label svelte-19ltl2g">${escape_html(d().text || d().edit || d().localPaths?.length ? "Draft" : "Add note")}</span>${escape_html(count() ? " · " + count() : "")}`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (!r.still && d().start != null) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "fine mono",
						title: "Go to note time",
						onclick: () => r.restoreTime(),
						children: ($$renderer) => {
							$$renderer.push(`<!---->${escape_html(clock$1(d().start, true))}`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push(`<!--[-1--><span class="fine">${escape_html(count() ? count() + (count() === 1 ? " mark" : " marks") : "Ctrl / ⌘ + Enter")}</span>`);
			$$renderer.push(`<!--]--> <span class="spacer"></span> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small danger",
				disabled: m().saving || r.linking === "note",
				title: "Discard draft",
				"aria-label": "Discard draft",
				onclick: () => m().discard(),
				children: ($$renderer) => {
					Trash($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "default",
				class: "action mini",
				disabled: !canPost(),
				onclick: () => r.post(),
				children: ($$renderer) => {
					Arrow_up($$renderer, {});
					$$renderer.push(`<!---->${escape_html(m().saving ? "Saving…" : d().edit ? "Save" : "Post")}`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/@lucide/svelte/dist/icons/arrow-down-wide-narrow.svelte
var __iconData$17 = {
	"name": "arrow-down-wide-narrow",
	"size": 24,
	"node": [
		["path", { "d": "m3 16 4 4 4-4" }],
		["path", { "d": "M7 20V4" }],
		["path", { "d": "M11 4h10" }],
		["path", { "d": "M11 8h7" }],
		["path", { "d": "M11 12h4" }]
	],
	"aliases": ["sort-desc"]
};
__iconData$17.node;
function Arrow_down_wide_narrow($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$17 }]));
}
// node_modules/@lucide/svelte/dist/icons/reply.svelte
var __iconData$16 = {
	"name": "reply",
	"size": 24,
	"node": [["path", { "d": "M20 18v-2a4 4 0 0 0-4-4H4" }], ["path", { "d": "m9 17-5-5 5-5" }]]
};
__iconData$16.node;
function Reply($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$16 }]));
}
// node_modules/@lucide/svelte/dist/icons/file-text.svelte
var __iconData$15 = {
	"name": "file-text",
	"size": 24,
	"node": [
		["path", { "d": "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
		["path", { "d": "M14 2v5a1 1 0 0 0 1 1h5" }],
		["path", { "d": "M10 9H8" }],
		["path", { "d": "M16 13H8" }],
		["path", { "d": "M16 17H8" }]
	]
};
__iconData$15.node;
function File_text($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$15 }]));
}
// node_modules/@lucide/svelte/dist/icons/download.svelte
var __iconData$14 = {
	"name": "download",
	"size": 24,
	"node": [
		["path", { "d": "M12 15V3" }],
		["path", { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
		["path", { "d": "m7 10 5 5 5-5" }]
	]
};
__iconData$14.node;
function Download($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$14 }]));
}
// node_modules/@lucide/svelte/dist/icons/captions.svelte
var __iconData$13 = {
	"name": "captions",
	"size": 24,
	"node": [["rect", {
		"width": "18",
		"height": "14",
		"x": "3",
		"y": "5",
		"rx": "2",
		"ry": "2"
	}], ["path", { "d": "M7 15h4m4 0h2M7 11h2m4 0h4" }]],
	"aliases": ["subtitles"]
};
__iconData$13.node;
function Captions($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$13 }]));
}
({
	"name": "key-round",
	"size": 24,
	"node": [["path", { "d": "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" }], ["circle", {
		"cx": "16.5",
		"cy": "7.5",
		"r": ".5",
		"fill": "currentColor"
	}]]
}).node;
// src/lib/transcript.js
/** @typedef {{start:number, end:number, text:string, speaker?:string}} Line */
/** @param {number} seconds @param {boolean} srt */
function mark(seconds, srt) {
	const ms = Math.max(0, Math.round(seconds * 1e3));
	return [
		Math.floor(ms / 36e5),
		Math.floor(ms / 6e4) % 60,
		Math.floor(ms / 1e3) % 60
	].map((n) => String(n).padStart(2, "0")).join(":") + (srt ? "," : ".") + String(ms % 1e3).padStart(3, "0");
}
/** @param {Line[]} lines @param {'txt'|'srt'|'vtt'} format */
function transcriptText(lines, format) {
	const srt = format === "srt";
	const cues = lines.map((line, index) => {
		const text = (line.speaker ? line.speaker + " · " : "") + line.text;
		if (format === "txt") return text;
		const end = Math.max(line.end, line.start + .001);
		return (srt ? index + 1 + "\n" : "") + mark(line.start, srt) + " --> " + mark(end, srt) + "\n" + text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
	});
	return (format === "vtt" ? "WEBVTT\n\n" : "") + cues.join(format === "txt" ? "\n" : "\n\n") + "\n";
}
/** Binary search keeps a long recording cheap on every playback tick.
* @param {Line[]} lines @param {number|null|undefined} time */
function currentLine(lines, time) {
	if (time == null) return;
	let lo = 0, hi = lines.length;
	while (lo < hi) {
		const mid = lo + hi >>> 1;
		if (lines[mid].start <= time) lo = mid + 1;
		else hi = mid;
	}
	const line = lines[lo - 1];
	if (line && time < line.end) return line;
}
// src/lib/components/review/Transcript.svelte
var sessionKey = "";
function Transcript($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const names = {
			elevenlabs: "ElevenLabs",
			local: "Scribe · Offline",
			deepgram: "Deepgram",
			gemini: "Gemini"
		};
		const stages = {
			downloading: "Downloading Scribe",
			installing: "Installing Scribe",
			verifying: "Verifying files",
			preparing: "Preparing audio",
			saving: "Saving transcript"
		};
		let { r } = $$props;
		const v = derived(() => r.version);
		const endpoint = derived(() => "/api/projects/" + r.pid + "/assets/" + r.aid + "/transcript");
		let error = "";
		let query = "";
		let setup = false;
		let busy = false;
		let model = "scribe_v2";
		let language = "";
		let speakers = false;
		let key = sessionKey;
		let provider = "elevenlabs";
		let localModel = "fast";
		let localLanguage = "en";
		const offer = derived(() => void 0);
		const local = derived(() => false);
		const apiProvider = derived(() => true);
		const install = derived(() => local() && !!offer()?.installable);
		const downloadLabel = derived(() => Math.ceil((offer()?.downloadBytes || 0) / 1e6) + " MB");
		derived(() => {
			const items = [];
			if (offer()?.fast || offer()?.accurate || offer()?.installable) items.push(["local", names.local]);
			items.push(["elevenlabs", "ElevenLabs API"]);
			if (offer()?.installed) items.push(["deepgram", "Scribe · Deepgram"], ["gemini", "Scribe · Gemini"]);
			return items;
		});
		let timer;
		let elapsed = 0;
		const saved = derived(() => void 0);
		const job = derived(() => null);
		const needsKey = derived(() => apiProvider() && true);
		const lines = derived(() => saved()?.lines || []);
		const search = derived(() => query.trim().toLowerCase());
		derived(() => search() ? lines().filter((line) => ((line.speaker || "") + " " + line.text).toLowerCase().includes(search())) : lines());
		derived(() => currentLine(lines(), r.player.at(r.slot)));
		derived(() => v().unavailable || v().channels === 0 || !v().dur);
		const filename = derived(() => v().name.replace(/\.[^.]+$/, "") + "-v" + v().n);
		async function refresh() {
			if (busy) return;
			clearTimeout(timer);
			error = "";
			try {
				await api("GET", endpoint() + "?v=" + v().n);
			} catch (e) {
				error = errorText(e);
			}
		}
		async function submit(cancel = false) {
			if (busy) return;
			const version = v().n;
			if (!cancel && install()) {
				if (!await confirmAction("Install Scribe and transcribe v" + version + "?", "Download " + downloadLabel() + " from GitHub and npm for this Windows account. Setup needs 435 MB free and keeps " + Math.ceil((offer()?.installedBytes ?? 0) / 1e6) + " MB. After verification, Canary will transcribe this version offline." + (saved() ? " This replaces the saved transcript only on success." : ""), "Install and generate", "primary") || true) return;
			}
			clearTimeout(timer);
			error = "";
			busy = true;
			try {
				const data = cancel ? {
					action: "cancel",
					v: v().n,
					id: job()?.id
				} : {
					action: install() ? "install-and-generate" : "generate",
					v: version,
					consent: true,
					replace: !!saved(),
					install: install() || void 0,
					provider,
					model: local() ? localModel : apiProvider() ? model : void 0,
					speakers: apiProvider() ? speakers : void 0,
					language: local() ? localLanguage : language.trim().toLowerCase(),
					apiKey: needsKey() ? key.trim() : void 0
				};
				await api("POST", endpoint(), data);
				if (!cancel && needsKey()) sessionKey = key.trim();
				setup = false;
			} catch (e) {
				error = errorText(e);
			} finally {
				busy = false;
			}
		}
		function file(type) {
			return new File([transcriptText(lines(), type)], filename() + "." + type, { type: type === "vtt" ? "text/vtt" : "text/plain;charset=utf-8" });
		}
		function download(format) {
			const link = document.createElement("a");
			const output = file(format);
			link.download = output.name;
			link.href = URL.createObjectURL(output);
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 3e4);
		}
		async function copyText() {
			try {
				await navigator.clipboard.writeText(transcriptText(lines(), "txt"));
				toast.success("Transcript copied");
			} catch {
				toast.error("Could not copy. Download the text file instead.");
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="transcript svelte-irm9yz"><div class="bar svelte-irm9yz"><strong class="svelte-irm9yz">v${escape_html(v().n)}</strong> <span class="fine cut">${escape_html(saved() && !setup ? names[saved().provider ?? "elevenlabs"] + (saved().language ? " · " + saved().language : "") : "Transcript")}</span> <span class="spacer"></span> `);
			if (saved() && !setup) {
				$$renderer.push("<!--[0-->");
				if (!r.audio) {
					$$renderer.push("<!--[0-->");
					ToolButton($$renderer, {
						label: "Use transcript as captions",
						onclick: () => void r.player.tracks[r.slot].loadCaptions(file("vtt")),
						children: ($$renderer) => {
							Captions($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				ToolButton($$renderer, {
					label: "Copy transcript",
					onclick: copyText,
					children: ($$renderer) => {
						Copy($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				{
					function trigger($$renderer) {
						Download($$renderer, {});
					}
					function children($$renderer, close) {
						$$renderer.push(`<!--[-->`);
						const each_array = ensure_array_like([
							"txt",
							"srt",
							"vtt"
						]);
						for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
							let format = each_array[$$index];
							Button($$renderer, {
								variant: "ghost",
								size: "room",
								class: "menu-item",
								onclick: () => {
									download(format);
									close();
								},
								children: ($$renderer) => {
									Download($$renderer, {});
									$$renderer.push(`<!---->${escape_html(format === "txt" ? "Text" : "Subtitles")} · ${escape_html(format.toUpperCase())}`);
								},
								$$slots: { default: true }
							});
						}
						$$renderer.push(`<!--]-->`);
					}
					Menu$1($$renderer, {
						label: "Download transcript",
						width: 182,
						trigger,
						children,
						$$slots: {
							trigger: true,
							default: true
						}
					});
				}
				$$renderer.push(`<!----> `);
				ToolButton($$renderer, {
					label: "Regenerate transcript",
					onclick: () => {
						setup = true;
					},
					children: ($$renderer) => {
						Refresh_cw($$renderer, {});
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else if (saved() && setup) {
				$$renderer.push("<!--[1-->");
				ToolButton($$renderer, {
					label: "Back to transcript",
					onclick: () => {
						setup = false;
					},
					children: ($$renderer) => {
						X($$renderer, {});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (error || void 0) {
				$$renderer.push(`<!--[0--><div role="alert" class="failure svelte-irm9yz"><span>${escape_html(error || void 0)}</span> `);
				if (error) {
					$$renderer.push("<!--[0-->");
					ToolButton($$renderer, {
						label: "Refresh transcript status",
						onclick: refresh,
						children: ($$renderer) => {
							Refresh_cw($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (job()) {
				$$renderer.push(`<!--[0--><div class="work svelte-irm9yz">`);
				TaskProgress($$renderer, {
					label: stages[job().stage] ?? (job().provider === "local" ? "Transcribing offline" : "Transcribing with " + names[job().provider ?? "elevenlabs"]),
					percent: job().percent
				});
				$$renderer.push(`<!----> <div class="bar svelte-irm9yz"><span class="fine mono">${escape_html(clock$1(Math.floor(elapsed)))}</span><span class="spacer"></span> `);
				Button($$renderer, {
					size: "sm",
					variant: "outline",
					disabled: busy,
					onclick: () => submit(true),
					children: ($$renderer) => {
						$$renderer.push(`<!---->Cancel`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div> <p class="fine">You can close this panel while Scribe works.
				${escape_html(job().provider === "local" ? "Audio stays on this PC." : "Cancelling may still use credits.")}</p></div>`);
			} else {
				$$renderer.push("<!--[1-->");
				if (!error) {
					$$renderer.push(`<!--[0--><div class="work svelte-irm9yz">`);
					TaskProgress($$renderer, {
						label: "Checking transcript",
						delay: 240
					});
					$$renderer.push(`<!----></div>`);
				} else $$renderer.push("<!--[-1-->");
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
// node_modules/@lucide/svelte/dist/icons/arrow-up-right.svelte
var __iconData$11 = {
	"name": "arrow-up-right",
	"size": 24,
	"node": [["path", { "d": "M7 7h10v10" }], ["path", { "d": "M7 17 17 7" }]]
};
__iconData$11.node;
function Arrow_up_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$11 }]));
}
// src/lib/components/ui/tabs/tabs-content.svelte
function Tabs_content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Tabs_content$1) {
				$$renderer.push("<!--[-->");
				Tabs_content$1($$renderer, spread_props([
					{
						"data-slot": "tabs-content",
						class: cn("text-sm flex-1 outline-none", className)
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
// src/lib/components/ui/tabs/tabs-trigger.svelte
function Tabs_trigger($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			{
				function render($$renderer, attributes) {
					if (Tabs_trigger$1) {
						$$renderer.push("<!--[-->");
						Tabs_trigger$1($$renderer, spread_props([
							{
								"data-slot": "tabs-trigger",
								class: cn("gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg:not([class*='size-'])]:size-4 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 relative inline-flex h-[calc(100%_-_1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0", "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent", "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground", "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100", className)
							},
							attributes,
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
				Control_hint($$renderer, {
					attributes: restProps,
					render,
					$$slots: { render: true }
				});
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
// src/lib/components/ui/tabs/tabs.svelte
function Tabs($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, value = "", class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Tabs$1) {
				$$renderer.push("<!--[-->");
				Tabs$1($$renderer, spread_props([
					{
						"data-slot": "tabs",
						class: cn("gap-2 group/tabs flex data-horizontal:flex-col", className)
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
						get value() {
							return value;
						},
						set value($$value) {
							value = $$value;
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
		bind_props($$props, {
			ref,
			value
		});
	});
}
// src/lib/components/ui/tabs/tabs-list.svelte
var tabsListVariants = tv({
	base: "rounded-lg p-[3px] group-data-horizontal/tabs:h-9 data-[variant=line]:rounded-none group/tabs-list inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
	variants: { variant: {
		default: "bg-muted",
		line: "gap-1 bg-transparent"
	} },
	defaultVariants: { variant: "default" }
});
function Tabs_list($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, variant = "default", class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Tabs_list$1) {
				$$renderer.push("<!--[-->");
				Tabs_list$1($$renderer, spread_props([
					{
						"data-slot": "tabs-list",
						"data-variant": variant,
						class: cn(tabsListVariants({ variant }), className)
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
// src/lib/components/ui/avatar/avatar-fallback.svelte
function Avatar_fallback($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Avatar_fallback$1) {
				$$renderer.push("<!--[-->");
				Avatar_fallback$1($$renderer, spread_props([
					{
						"data-slot": "avatar-fallback",
						class: cn("bg-muted text-muted-foreground rounded-full flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs", className)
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
// src/lib/components/ui/avatar/avatar.svelte
function Avatar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, loadingStatus = "loading", size = "default", class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Avatar$1) {
				$$renderer.push("<!--[-->");
				Avatar$1($$renderer, spread_props([
					{
						"data-slot": "avatar",
						"data-size": size,
						class: cn("size-8 rounded-full after:rounded-full data-[size=lg]:size-10 data-[size=sm]:size-6 group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten", className)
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
						get loadingStatus() {
							return loadingStatus;
						},
						set loadingStatus($$value) {
							loadingStatus = $$value;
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
		bind_props($$props, {
			ref,
			loadingStatus
		});
	});
}
// node_modules/@lucide/svelte/dist/icons/circle-check.svelte
var __iconData$10 = {
	"name": "circle-check",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "m16 9-5.5 5.5L8 12" }]],
	"aliases": ["check-circle-2"]
};
__iconData$10.node;
function Circle_check($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$10 }]));
}
// node_modules/@lucide/svelte/dist/icons/list-filter.svelte
var __iconData$9 = {
	"name": "list-filter",
	"size": 24,
	"node": [
		["path", { "d": "M2 5h20" }],
		["path", { "d": "M6 12h12" }],
		["path", { "d": "M9 19h6" }]
	]
};
__iconData$9.node;
function List_filter($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$9 }]));
}
// src/lib/components/review/CommentsPanel.svelte
function CommentsPanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		run(() => new Set(r.notes.flatMap((c) => [c.id, ...(c.replies || []).map((reply) => reply.id)])));
		const list = derived(() => r.notes.filter((c) => (r.allVersions || c.v === r.left.n || c.v === r.right?.n) && (!r.author || c.author === r.author)));
		const authors = derived(() => [...new Set(r.notes.map((c) => c.author))]);
		const versions = derived(() => [...r.asset.versions].reverse());
		const v = derived(() => r.version);
		const target = derived(() => ({
			pid: r.pid,
			aid: r.aid,
			v: v().n
		}));
		const size = derived(() => v().w ? v().w + " × " + v().h : "");
		const canEdit = (c) => r.owner || c.author === (prefs.reviewer.trim() || "Reviewer");
		const speech = derived(() => r.owner && !r.still);
		const tabs = derived(() => speech() ? [
			"notes",
			"changes",
			"transcript",
			"details"
		] : [
			"notes",
			"changes",
			"details"
		]);
		const tabIcon = {
			notes: Message_square,
			changes: Rotate_ccw_clock,
			transcript: File_text,
			details: Info
		};
		const tabLabel = {
			notes: "Notes",
			changes: "Change history",
			transcript: "Transcript · Scribe",
			details: "Details"
		};
		let historyQuery = "";
		let onlyOpen = false;
		const historyResults = derived(() => versions().filter((ver) => (!onlyOpen || r.openByVersion.has(ver.n)) && matchesVersion(ver, STATUS[ver.status], historyQuery, stamp(Date.parse(ver.created)))));
		let top = run(() => r.feedTop);
		let height = 600;
		let searching = run(() => !!r.noteQuery);
		const term = derived(() => r.noteQuery.trim().toLowerCase());
		const text = derived(() => new Map(r.notes.map((c) => [c.id, noteText(c)])));
		const shown = derived(() => {
			const rows = list().filter((c) => (r.filter === "all" || r.filter === c.status) && (!term() || text().get(c.id)?.includes(term())));
			if (r.newestNotes) rows.sort((a, b) => b.created.localeCompare(a.created));
			return rows;
		});
		const parent = derived(() => r.thread ? r.notes.find((c) => c.id === r.thread) : void 0);
		const writing = derived(() => r.mark.writing || r.mark.dirty);
		const offsets = derived(() => {
			const result = [0];
			for (const c of shown()) result.push(result[result.length - 1] + (r.rowHeights.get(c.id) ?? 158));
			return result;
		});
		const first = derived(() => Math.max(0, rowAt(offsets(), top) - 3));
		const limit = derived(() => Math.min(shown().length, rowAt(offsets(), top + height) + 5));
		const rows = derived(() => {
			const indices = Array.from({ length: limit() - first() }, (_, i) => i + first());
			if (-1 >= limit() && false);
			return indices.map((i, j) => ({
				c: shown()[i],
				i,
				gap: offsets()[i] - offsets()[j ? indices[j - 1] + 1 : 0]
			}));
		});
		function search() {
			searching = !searching;
			if (searching) (/* @__PURE__ */ tick()).then(() => document.getElementById("find-notes")?.focus());
			else {
				r.noteQuery = "";
				document.getElementById("search-notes")?.focus();
			}
		}
		run(() => [
			r.filter,
			r.author,
			r.allVersions,
			r.newestNotes,
			term()
		].join("|"));
		function collapseReply(c) {
			r.thread = "";
			(/* @__PURE__ */ tick()).then(() => void 0);
		}
		function edit(c) {
			if (c.v !== r.left.n && c.v !== r.right?.n || r.comparing && c.side === "reference") {
				r.select(c);
				return;
			}
			r.select(c);
			if (r.mark.edit(c)) compose();
		}
		function compose() {
			r.write();
		}
		async function protection() {
			try {
				await protect(target(), !v().keep);
				toast.success(v().keep ? "Protection removed" : "Version protected");
			} catch (e) {
				toast.error(errorText(e));
			}
		}
		async function reply(c) {
			if (r.sendingReply || r.linking) return;
			if (r.thread === c.id) {
				collapseReply(c);
				return;
			}
			if ((r.reply || r.replyPaths.length) && r.replyTarget !== c.id && !await confirmAction("Discard reply?", "Your unsent reply will be lost when you switch notes.", "Discard")) return;
			if (r.replyTarget !== c.id) {
				r.reply = "";
				r.replyPaths = [];
				r.linkHint = null;
			}
			r.mark.writing = false;
			r.replyTarget = c.id;
			r.thread = c.id;
			(/* @__PURE__ */ tick()).then(() => document.getElementById("reply")?.focus());
		}
		async function dropReply(c, data) {
			if (r.thread !== c.id) await reply(c);
			if (r.thread === c.id) await r.linkFiles(data, c.id);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="notes-panel svelte-1l6iy95">`);
			if (Tabs) {
				$$renderer.push("<!--[-->");
				Tabs($$renderer, {
					class: "review-tabs",
					value: r.tab,
					onValueChange: (v) => r.tab = v,
					children: ($$renderer) => {
						$$renderer.push(`<div${attr_class("tabs svelte-1l6iy95", void 0, { "speech": speech() })}>`);
						if (Tabs_list) {
							$$renderer.push("<!--[-->");
							Tabs_list($$renderer, {
								variant: "line",
								"aria-label": "Review panel",
								children: ($$renderer) => {
									$$renderer.push(`<!--[-->`);
									const each_array = ensure_array_like(tabs());
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let tab = each_array[$$index];
										const Icon = tabIcon[tab];
										if (Tabs_trigger) {
											$$renderer.push("<!--[-->");
											Tabs_trigger($$renderer, {
												class: "tab",
												value: tab,
												"aria-label": tab,
												title: tabLabel[tab],
												children: ($$renderer) => {
													if (Icon) {
														$$renderer.push("<!--[-->");
														Icon($$renderer, {});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													if (tab === r.tab) $$renderer.push(`<!--[0--><span>${escape_html(tab)}</span>`);
													else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]-->`);
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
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
						$$renderer.push(` <span class="spacer"></span> `);
						PinToggle($$renderer, { panel: "notes" });
						$$renderer.push(`<!----> `);
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon small",
							"aria-label": "Close panel",
							title: "Close panel",
							onclick: () => r.toggle("notes", false),
							children: ($$renderer) => {
								X($$renderer, {});
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div> `);
						if (Tabs_content) {
							$$renderer.push("<!--[-->");
							Tabs_content($$renderer, {
								class: "review-tab",
								value: "notes",
								children: ($$renderer) => {
									$$renderer.push(`<div class="filters svelte-1l6iy95">`);
									Segments($$renderer, {
										label: "Filter notes",
										value: r.filter,
										onchange: (v) => r.filter = v,
										children: ($$renderer) => {
											Toggle_group_item($$renderer, {
												value: "all",
												children: ($$renderer) => {
													$$renderer.push(`<!---->All ${escape_html(list().length)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Toggle_group_item($$renderer, {
												value: "open",
												children: ($$renderer) => {
													$$renderer.push(`<!---->Open ${escape_html(list().filter((c) => c.status === "open").length)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Toggle_group_item($$renderer, {
												value: "resolved",
												children: ($$renderer) => {
													$$renderer.push(`<!---->Resolved`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!---->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> <span class="spacer"></span> `);
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "icon small",
										id: "search-notes",
										"aria-label": "Search notes",
										"aria-expanded": searching,
										"aria-pressed": !!term(),
										onclick: search,
										children: ($$renderer) => {
											Search($$renderer, {});
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									{
										function trigger($$renderer) {
											List_filter($$renderer, {});
										}
										function children($$renderer, close) {
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "menu-item",
												"aria-pressed": r.newestNotes,
												onclick: () => {
													r.newestNotes = !r.newestNotes;
													close();
												},
												children: ($$renderer) => {
													Arrow_down_wide_narrow($$renderer, {});
													$$renderer.push(`<!---->${escape_html(r.newestNotes ? "Sort by timecode" : "Newest first")}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Label($$renderer, {
												class: "menu-item",
												children: ($$renderer) => {
													Checkbox($$renderer, {
														get checked() {
															return r.allVersions;
														},
														set checked($$value) {
															r.allVersions = $$value;
															$$settled = false;
														}
													});
													$$renderer.push(`<!---->All versions`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Separator($$renderer, { class: "hr" });
											$$renderer.push(`<!----> <span class="kicker">Notes and marks by</span> <!--[-->`);
											const each_array_1 = ensure_array_like(["", ...authors()]);
											for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
												let author = each_array_1[$$index_1];
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "menu-item" + (r.author === author ? " chosen" : ""),
													onclick: () => {
														r.author = author;
														close();
													},
													children: ($$renderer) => {
														$$renderer.push(`<!---->${escape_html(author || "Everyone")}`);
													},
													$$slots: { default: true }
												});
											}
											$$renderer.push(`<!--]-->`);
										}
										Menu$1($$renderer, {
											label: "Filter notes and marks",
											active: !!(r.author || r.allVersions || r.newestNotes),
											class: "icon small",
											trigger,
											children,
											$$slots: {
												trigger: true,
												default: true
											}
										});
									}
									$$renderer.push(`<!----></div> `);
									if (searching) {
										$$renderer.push(`<!--[0--><div class="find svelte-1l6iy95">`);
										Input($$renderer, {
											class: "field",
											id: "find-notes",
											"aria-label": "Search feedback",
											placeholder: "Find notes, replies or pins",
											onkeydown: (e) => {
												if (e.key === "Escape") search();
											},
											get value() {
												return r.noteQuery;
											},
											set value($$value) {
												r.noteQuery = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!----> <span class="fine mono" role="status">${escape_html(shown().length)}</span> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "icon small",
											"aria-label": "Close search",
											onclick: search,
											children: ($$renderer) => {
												X($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									if (r.queue || r.queueItems.length) {
										$$renderer.push("<!--[0-->");
										const queueLabel = r.queueItems.length ? "Project queue · " + (r.index >= 0 ? r.index + 1 + " of " + r.queueItems.length : r.queueItems.length + " open") : "All notes resolved";
										$$renderer.push(`<div${attr_class("queue svelte-1l6iy95", void 0, { "in-header": r.queue && r.rowMounted("header") })}>`);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "icon small",
											"aria-label": "Previous open note",
											disabled: !r.queueItems.length,
											onclick: () => r.navigateQueue(-1),
											children: ($$renderer) => {
												Chevron_left($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										if (r.queue) {
											$$renderer.push("<!--[0-->");
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "queue-name",
												title: "Exit review queue",
												"aria-label": "Exit review queue",
												onclick: () => r.queue = false,
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(queueLabel)}`);
													X($$renderer, {});
													$$renderer.push(`<!---->`);
												},
												$$slots: { default: true }
											});
										} else $$renderer.push(`<!--[-1--><span class="queue-name">${escape_html(queueLabel)}</span>`);
										$$renderer.push(`<!--]--> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "icon small",
											"aria-label": "Next open note",
											disabled: !r.queueItems.length,
											onclick: () => r.navigateQueue(1),
											children: ($$renderer) => {
												Chevron_right($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="scroll svelte-1l6iy95" role="feed" aria-label="Feedback">`);
									const each_array_2 = ensure_array_like(rows());
									if (each_array_2.length !== 0) {
										$$renderer.push("<!--[-->");
										for (let $$index_6 = 0, $$length = each_array_2.length; $$index_6 < $$length; $$index_6++) {
											let { c, i, gap } = each_array_2[$$index_6];
											const n = r.num(c);
											const pins = pinsOf(c);
											const fixes = versions().filter((v) => v.addresses?.includes(c.id));
											if (gap) $$renderer.push(`<!--[0--><div aria-hidden="true"${attr_style("", { height: gap + "px" })}></div>`);
											else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->  <article${attr("data-comment", c.id)}${attr("aria-posinset", i + 1)}${attr("aria-setsize", shown().length)}${attr("aria-label", "Note " + n + " by " + c.author)}${attr_class("svelte-1l6iy95", void 0, {
												"resolved": c.status === "resolved",
												"responding": r.thread === c.id,
												"active": r.comment === c.id
											})}><div class="who svelte-1l6iy95">`);
											if (Avatar) {
												$$renderer.push("<!--[-->");
												Avatar($$renderer, {
													class: "avatar",
													children: ($$renderer) => {
														if (Avatar_fallback) {
															$$renderer.push("<!--[-->");
															Avatar_fallback($$renderer, {
																style: "background:" + userColor(c.author),
																children: ($$renderer) => {
																	$$renderer.push(`<!---->${escape_html(c.author.slice(0, 1).toUpperCase())}`);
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
											$$renderer.push(` <b class="cut svelte-1l6iy95">${escape_html(c.author)}</b><time${attr("title", c.created)} class="svelte-1l6iy95">${escape_html(ago(c.created))}</time> <span class="spacer"></span> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon small" + (c.status === "resolved" ? " done" : ""),
												"aria-label": c.status === "open" ? "Resolve" : "Reopen",
												title: c.status === "open" ? "Resolve" : "Reopen",
												onclick: () => r.change(c, { status: c.status === "open" ? "resolved" : "open" }),
												children: ($$renderer) => {
													Circle_check($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											if (r.owner) {
												$$renderer.push("<!--[0-->");
												const busy = r.mark.data.edit === c.id || r.replyTarget === c.id && (r.reply.trim() || r.replyPaths.length || r.sendingReply || r.linking === c.id);
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon small delete-note",
													"aria-label": "Delete note " + n,
													title: busy ? "Finish editing or replying first" : "Delete note and replies",
													disabled: !!busy || r.deleting.includes(c.id),
													onclick: () => void r.deleteNote(c),
													children: ($$renderer) => {
														Trash($$renderer, {});
													},
													$$slots: { default: true }
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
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
															r.copy(r.link(c));
															close();
														},
														children: ($$renderer) => {
															Link_horizontal($$renderer, {});
															$$renderer.push(`<!---->Copy note link`);
														},
														$$slots: { default: true }
													});
													$$renderer.push(`<!----> `);
													if (canEdit(c)) {
														$$renderer.push("<!--[0-->");
														Button($$renderer, {
															size: "room",
															variant: "ghost",
															class: "menu-item",
															onclick: () => {
																close();
																edit(c);
															},
															children: ($$renderer) => {
																Pencil($$renderer, {});
																$$renderer.push(`<!---->Edit note and marks`);
															},
															$$slots: { default: true }
														});
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]-->`);
												}
												Menu$1($$renderer, {
													label: "Actions for note " + n,
													class: "icon small",
													trigger,
													children,
													$$slots: {
														trigger: true,
														default: true
													}
												});
											}
											$$renderer.push(`<!----></div> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "body",
												onclick: () => r.select(c, void 0, "feed"),
												children: ($$renderer) => {
													$$renderer.push(`<span class="meta mono stamp svelte-1l6iy95">#${escape_html(n)} · v${escape_html(c.v)}${escape_html(r.still ? "" : " · " + clock$1(c.t, true) + (c.end ? " – " + clock$1(c.end, true) : ""))}${escape_html(c.side && c.side !== "both" ? " · " + c.side : "")}</span> `);
													if (c.text) $$renderer.push(`<!--[0--><span>${escape_html(c.text)}</span>`);
													else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													if (c.draw.length) $$renderer.push(`<!--[0--><span class="fine">${escape_html(c.draw.length)}
									${escape_html(c.draw.length === 1 ? "drawing" : "drawings")}</span>`);
													else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]-->`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											if (r.owner) {
												$$renderer.push("<!--[0-->");
												LocalFiles($$renderer, { paths: c.localPaths });
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> <!--[-->`);
											const each_array_3 = ensure_array_like(pins);
											for (let j = 0, $$length = each_array_3.length; j < $$length; j++) {
												let pin = each_array_3[j];
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "pin",
													onclick: () => r.select(c, j, "feed"),
													children: ($$renderer) => {
														$$renderer.push(`<b>${escape_html(pinLabel(n, j, pins.length))}</b>${escape_html(pin.note || "Show pin")}`);
													},
													$$slots: { default: true }
												});
											}
											$$renderer.push(`<!--]--> <!--[-->`);
											const each_array_4 = ensure_array_like(fixes);
											for (let $$index_3 = 0, $$length = each_array_4.length; $$index_3 < $$length; $$index_3++) {
												let fix = each_array_4[$$index_3];
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "fix",
													onclick: () => r.goVersion(fix.n, c.t),
													children: ($$renderer) => {
														$$renderer.push(`<!---->Check proposed fix · v${escape_html(fix.n)}`);
														Chevron_right($$renderer, {});
														$$renderer.push(`<!---->`);
													},
													$$slots: { default: true }
												});
											}
											$$renderer.push(`<!--]--> `);
											if (c.history?.length) {
												$$renderer.push("<!--[0-->");
												{
													function title($$renderer) {
														$$renderer.push(`<!---->Edited · ${escape_html(c.history?.length)} earlier ${escape_html(c.history?.length === 1 ? "entry" : "entries")}`);
													}
													Disclosure($$renderer, {
														class: "edits",
														title,
														children: ($$renderer) => {
															$$renderer.push(`<!--[-->`);
															const each_array_5 = ensure_array_like([...c.history].reverse());
															for (let $$index_4 = 0, $$length = each_array_5.length; $$index_4 < $$length; $$index_4++) {
																let h = each_array_5[$$index_4];
																$$renderer.push(`<p class="fine svelte-1l6iy95">${escape_html(h.text || "No text")} · ${escape_html(h.pins?.length || 0)} pins · ${escape_html(h.draw?.length || 0)} drawings</p>`);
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
											$$renderer.push(`<!--]--> <!--[-->`);
											const each_array_6 = ensure_array_like(c.replies);
											for (let $$index_5 = 0, $$length = each_array_6.length; $$index_5 < $$length; $$index_5++) {
												let rep = each_array_6[$$index_5];
												$$renderer.push(`<div class="reply svelte-1l6iy95"><b class="svelte-1l6iy95">${escape_html(rep.author)}</b> <time class="svelte-1l6iy95">${escape_html(ago(rep.created))}</time> `);
												if (rep.text) $$renderer.push(`<!--[0--><p class="svelte-1l6iy95">${escape_html(rep.text)}</p>`);
												else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]--> `);
												if (r.owner) {
													$$renderer.push("<!--[0-->");
													LocalFiles($$renderer, { paths: rep.localPaths });
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]--></div>`);
											}
											$$renderer.push(`<!--]--> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "reply-link",
												"aria-expanded": r.thread === c.id,
												onclick: () => reply(c),
												children: ($$renderer) => {
													Reply($$renderer, {});
													$$renderer.push(`<!---->${escape_html(r.replyTarget === c.id && (r.reply || r.replyPaths.length) ? "Continue reply" : "Reply")}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----></article>`);
										}
									} else {
										$$renderer.push(`<!--[!--><div class="empty svelte-1l6iy95">`);
										Message_square_plus($$renderer, {});
										$$renderer.push(`<!----><b>${escape_html(list().length ? "No matching notes" : "No notes here yet")}</b> <span class="fine">${escape_html(list().length ? "Check your filters." : r.owner ? "Press C or drop files to link them." : "Press C to leave feedback.")}</span></div>`);
									}
									$$renderer.push(`<!--]--> `);
									if (rows().length) $$renderer.push(`<!--[0--><div aria-hidden="true"${attr_style("", { height: offsets()[shown().length] - offsets()[rows()[rows().length - 1].i + 1] + "px" })}></div>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div> <div class="foot svelte-1l6iy95">`);
									if (parent() && !r.mark.writing) {
										$$renderer.push("<!--[0-->");
										const c = parent();
										$$renderer.push(`<div class="reply-to svelte-1l6iy95">`);
										Reply($$renderer, {});
										$$renderer.push(`<!----><b class="cut">Reply to ${escape_html(c.author)} · #${escape_html(r.num(c))}</b><span class="spacer"></span> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "icon small",
											"aria-label": "Minimise reply",
											disabled: r.sendingReply || !!r.linking,
											onclick: () => collapseReply(c),
											children: ($$renderer) => {
												X($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> <form class="svelte-1l6iy95">`);
										Input($$renderer, {
											class: "field",
											id: "reply",
											onkeydown: (e) => {
												if (e.key === "Escape" && !r.sendingReply && !r.linking) collapseReply(c);
											},
											type: "text",
											disabled: r.sendingReply,
											maxlength: 5e3,
											"aria-label": "Reply",
											placeholder: r.owner ? "Reply or drop files…" : "Write a reply…",
											get value() {
												return r.reply;
											},
											set value($$value) {
												r.reply = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!----> `);
										if (r.owner) {
											$$renderer.push("<!--[0-->");
											LinkFile($$renderer, { add: (input) => dropReply(c, input) });
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										Button($$renderer, {
											size: "room",
											variant: "default",
											type: "submit",
											class: "action mini",
											"aria-label": "Post reply",
											disabled: r.sendingReply || !!r.linking || !r.reply.trim() && !r.replyPaths.length,
											children: ($$renderer) => {
												Arrow_up($$renderer, {});
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></form> `);
										if (r.owner) {
											$$renderer.push("<!--[0-->");
											if (r.linking === c.id) {
												$$renderer.push("<!--[0-->");
												TaskProgress($$renderer, {
													label: "Finding local paths…",
													delay: 200
												});
											} else if (r.linkHint?.target === c.id) $$renderer.push(`<!--[1--><p class="fine" role="status">${escape_html(r.linkHint.text)}</p>`);
											else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											LocalFiles($$renderer, {
												paths: r.replyPaths,
												remove: r.sendingReply ? void 0 : (file) => {
													r.replyPaths = r.replyPaths.filter((path) => path !== file);
												}
											});
											$$renderer.push(`<!---->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									} else if (writing() && !r.mark.active && !r.mark.inline) {
										$$renderer.push("<!--[1-->");
										Draft($$renderer, {
											r,
											docked: true
										});
									} else {
										$$renderer.push("<!--[-1-->");
										Button($$renderer, {
											size: "room",
											variant: "secondary",
											class: "btn compose",
											onclick: compose,
											children: ($$renderer) => {
												Message_square_plus($$renderer, {});
												$$renderer.push(`<!---->Add note<span class="spacer"></span> `);
												if (!r.still) $$renderer.push(`<!--[0--><span class="mono">${escape_html(clock$1(r.player.clock))}</span>`);
												else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]-->`);
												Kbd($$renderer, {
													children: ($$renderer) => {
														$$renderer.push(`<!---->C`);
													},
													$$slots: { default: true }
												});
												$$renderer.push(`<!---->`);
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
						$$renderer.push(` `);
						if (Tabs_content) {
							$$renderer.push("<!--[-->");
							Tabs_content($$renderer, {
								class: "review-tab",
								value: "changes",
								children: ($$renderer) => {
									$$renderer.push(`<div class="history-filters svelte-1l6iy95">`);
									Label($$renderer, {
										class: "field history-query",
										children: ($$renderer) => {
											Search($$renderer, { class: "symbol" });
											$$renderer.push(`<!---->`);
											Input($$renderer, {
												"aria-label": "Search change history",
												type: "search",
												placeholder: "Search versions",
												get value() {
													return historyQuery;
												},
												set value($$value) {
													historyQuery = $$value;
													$$settled = false;
												}
											});
											$$renderer.push(`<!---->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									Button($$renderer, {
										variant: "ghost",
										size: "room",
										class: "icon",
										title: "Only versions with open comments",
										"aria-label": "Only versions with open comments",
										"aria-pressed": onlyOpen,
										onclick: () => onlyOpen = !onlyOpen,
										children: ($$renderer) => {
											List_filter($$renderer, {});
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div> <div class="scroll svelte-1l6iy95">`);
									const each_array_7 = ensure_array_like(historyResults());
									if (each_array_7.length !== 0) {
										$$renderer.push("<!--[-->");
										for (let $$index_9 = 0, $$length = each_array_7.length; $$index_9 < $$length; $$index_9++) {
											let ver = each_array_7[$$index_9];
											$$renderer.push(`<article${attr_class("svelte-1l6iy95", void 0, { "active": v().n === ver.n })}><div class="who svelte-1l6iy95">`);
											MediaIcon($$renderer, {
												kind: kindOf(ver),
												filename: ver.name,
												small: true
											});
											$$renderer.push(`<!----><b class="svelte-1l6iy95">v${escape_html(ver.n)}</b><span class="status-dot"${attr("title", STATUS[ver.status])}${attr("data-status", ver.status)}></span><time${attr("title", stamp(Date.parse(ver.created)))} class="svelte-1l6iy95">${escape_html(ago(ver.created))}</time> `);
											if (r.openByVersion.has(ver.n)) {
												$$renderer.push("<!--[0-->");
												Message_square($$renderer, { size: 13 });
												$$renderer.push(`<!---->${escape_html(r.openByVersion.get(ver.n))}`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--><span class="spacer"></span> `);
											Button($$renderer, {
												size: "room",
												variant: "secondary",
												class: "icon small",
												title: "Open v" + ver.n,
												"aria-label": "Open v" + ver.n,
												onclick: () => r.goVersion(ver.n),
												children: ($$renderer) => {
													Arrow_up_right($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----></div> <p class="svelte-1l6iy95">${escape_html(ver.summary || ver.name)}</p> <!--[-->`);
											const each_array_8 = ensure_array_like(ver.changes || []);
											for (let $$index_7 = 0, $$length = each_array_8.length; $$index_7 < $$length; $$index_7++) {
												let change = each_array_8[$$index_7];
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "item",
													onclick: () => {
														if (ver.n !== v().n) {
															r.goVersion(ver.n, change.from);
															return;
														}
														r.pointNote(change.from, change.to);
														if (change.to) r.player.loop = true;
													},
													children: ($$renderer) => {
														$$renderer.push(`<span class="meta mono svelte-1l6iy95">${escape_html(change.kind)} · ${escape_html(clock$1(change.from, true))}${escape_html(change.removed ? " · −" + change.removed + "s" : "")}</span>${escape_html(change.text)}`);
													},
													$$slots: { default: true }
												});
											}
											$$renderer.push(`<!--]--> <!--[-->`);
											const each_array_9 = ensure_array_like(ver.addresses || []);
											for (let $$index_8 = 0, $$length = each_array_9.length; $$index_8 < $$length; $$index_8++) {
												let id = each_array_9[$$index_8];
												const c = r.notes.find((n) => n.id === id);
												if (c) {
													$$renderer.push("<!--[0-->");
													Button($$renderer, {
														size: "room",
														variant: "ghost",
														class: "item",
														onclick: () => r.select(c),
														children: ($$renderer) => {
															$$renderer.push(`<span class="meta svelte-1l6iy95">Original note · v${escape_html(c.v)}</span>${escape_html(c.text || "View annotation")}`);
														},
														$$slots: { default: true }
													});
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]-->`);
											}
											$$renderer.push(`<!--]--> `);
											if (v().n !== ver.n) {
												$$renderer.push("<!--[0-->");
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "fix",
													onclick: () => r.compare(Math.min(v().n, ver.n), Math.max(v().n, ver.n)),
													children: ($$renderer) => {
														$$renderer.push(`<!---->Compare with v${escape_html(v().n)}`);
														Chevron_right($$renderer, {});
														$$renderer.push(`<!---->`);
													},
													$$slots: { default: true }
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--></article>`);
										}
									} else $$renderer.push(`<!--[!--><p class="fine">No matching versions</p>`);
									$$renderer.push(`<!--]--></div>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` `);
						if (speech()) {
							$$renderer.push("<!--[0-->");
							if (Tabs_content) {
								$$renderer.push("<!--[-->");
								Tabs_content($$renderer, {
									class: "review-tab",
									value: "transcript",
									children: ($$renderer) => {
										if (r.tab === "transcript") {
											$$renderer.push(`<!--[0--><!---->`);
											Transcript($$renderer, { r });
											$$renderer.push(`<!---->`);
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
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (Tabs_content) {
							$$renderer.push("<!--[-->");
							Tabs_content($$renderer, {
								class: "review-tab",
								value: "details",
								children: ($$renderer) => {
									$$renderer.push(`<div class="scroll detail svelte-1l6iy95"><span class="kicker">`);
									MediaIcon($$renderer, {
										kind: kindOf(v()),
										filename: v().name,
										small: true
									});
									$$renderer.push(`<!----> ${escape_html(kinds[kindOf(v())])} · v${escape_html(v().n)}</span> <h3 class="svelte-1l6iy95">${escape_html(v().name)}</h3> `);
									if (v().unavailable) $$renderer.push(`<!--[0--><p class="danger">The original moved or changed. Relink an identical file to keep these notes in place.</p>`);
									else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									Label($$renderer, {
										class: "line",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Status `);
											Choice($$renderer, {
												label: "Status",
												value: v().status,
												options: statusOptions,
												status: true,
												onchange: (s) => r.status(s)
											});
											$$renderer.push(`<!---->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> <!--[-->`);
									const each_array_10 = ensure_array_like(Object.entries({
										Storage: v().linked ? v().recoveryCopy ? "Original · backup kept" : "Original · read-only link" : "Snapshot",
										Size: bytes(v().size),
										Dimensions: size(),
										Duration: !r.still && v().dur ? clock$1(v().dur, true) : "",
										Codec: v().codec?.toUpperCase(),
										Rate: !r.still && v().fps ? v().fps + " fps" : "",
										Audio: v().rate ? v().rate / 1e3 + " kHz · " + v().channels + " ch" : "",
										Added: ago(v().created)
									}));
									for (let $$index_10 = 0, $$length = each_array_10.length; $$index_10 < $$length; $$index_10++) {
										let [name, value] = each_array_10[$$index_10];
										if (value) $$renderer.push(`<!--[0--><div class="line svelte-1l6iy95"><span>${escape_html(name)}</span><strong class="svelte-1l6iy95">${escape_html(value)}</strong></div>`);
										else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									}
									$$renderer.push(`<!--]--> `);
									if (!v().unavailable) {
										$$renderer.push("<!--[0-->");
										Button($$renderer, {
											variant: "ghost",
											size: "room",
											class: "menu-item",
											href: media(r.pid, r.aid, v().file),
											download: v().name,
											children: ($$renderer) => {
												Download($$renderer, {});
												$$renderer.push(`<!---->${escape_html(v().linked ? "Download original" : "Download snapshot")}`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										if (v().pair) {
											$$renderer.push("<!--[0-->");
											Button($$renderer, {
												variant: "ghost",
												size: "room",
												class: "menu-item",
												href: media(r.pid, r.aid, v().pair.reference),
												download: v().pair.name,
												children: ($$renderer) => {
													Download($$renderer, {});
													$$renderer.push(`<!---->Download reference`);
												},
												$$slots: { default: true }
											});
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "menu-item",
										onclick: () => r.copy(),
										children: ($$renderer) => {
											Link_horizontal($$renderer, {});
											$$renderer.push(`<!---->Copy view link`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									if (r.owner) {
										$$renderer.push("<!--[0-->");
										Separator($$renderer, { class: "hr" });
										$$renderer.push(`<!----> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "menu-item",
											onclick: () => r.chooseVersion(),
											children: ($$renderer) => {
												File_plus_corner($$renderer, {});
												$$renderer.push(`<!---->Add version`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										if (v().linked) {
											$$renderer.push("<!--[0-->");
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "menu-item",
												onclick: () => r.chooseVersion(v()),
												children: ($$renderer) => {
													Link_horizontal($$renderer, {});
													$$renderer.push(`<!---->${escape_html(v().pair ? "Relink render" : "Relink original")}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											if (v().pair) {
												$$renderer.push("<!--[0-->");
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "menu-item",
													onclick: () => r.chooseVersion(v(), true),
													children: ($$renderer) => {
														Link_horizontal($$renderer, {});
														$$renderer.push(`<!---->Relink reference`);
													},
													$$slots: { default: true }
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "menu-item",
											disabled: !!(r.asset.keep || r.project.keep),
											onclick: protection,
											children: ($$renderer) => {
												Shield_check($$renderer, {});
												$$renderer.push(`<!---->${escape_html(r.asset.keep || r.project.keep ? "Protected by parent" : v().keep ? "Remove protection" : "Protect version")}`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> `);
										Button($$renderer, {
											size: "room",
											variant: "ghost",
											class: "menu-item",
											onclick: () => settings("storage", target()),
											children: ($$renderer) => {
												Hard_drive($$renderer, {});
												$$renderer.push(`<!---->Storage details`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
									} else $$renderer.push("<!--[-1-->");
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
			$$renderer.push(`</div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/lib/components/review/SpeedControl.svelte
function SpeedControl($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const label = derived(() => prefs.rate + "×");
		const next = derived(() => stepRate(prefs.rate, 1, true));
		$$renderer.push(`<div${attr_class("rate svelte-19lvs3l", void 0, { "changed": prefs.rate !== 1 })} role="group" aria-label="Playback speed"><div class="steps svelte-19lvs3l">`);
		ToolButton($$renderer, {
			class: "slow",
			label: "Decrease playback speed",
			shortcut: "<",
			disabled: prefs.rate <= rates[0],
			onclick: () => prefs.rate = stepRate(prefs.rate, -1),
			children: ($$renderer) => {
				Minus($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		ToolButton($$renderer, {
			class: "factor",
			label: "Playback speed " + label() + " · Reset to 1×",
			hint: "Reset speed",
			shortcut: "⇧ R",
			onclick: () => prefs.rate = 1,
			children: ($$renderer) => {
				$$renderer.push(`<!---->${escape_html(label())}`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		ToolButton($$renderer, {
			class: "fast",
			label: "Increase playback speed",
			shortcut: ">",
			disabled: prefs.rate >= rates[rates.length - 1],
			onclick: () => prefs.rate = stepRate(prefs.rate, 1),
			children: ($$renderer) => {
				Plus($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div> <div class="compact svelte-19lvs3l">`);
		ToolButton($$renderer, {
			class: "factor",
			label: "Playback speed " + label() + " · Change to " + next() + "×",
			hint: "Change speed to " + next() + "×",
			shortcut: ">",
			onclick: () => prefs.rate = next(),
			children: ($$renderer) => {
				$$renderer.push(`<!---->${escape_html(label())}`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div> <span class="sr-only" aria-live="polite" aria-atomic="true">${escape_html(label())} speed</span></div>`);
	});
}
// node_modules/@lucide/svelte/dist/icons/volume-x.svelte
var __iconData$8 = {
	"name": "volume-x",
	"size": 24,
	"node": [
		["path", { "d": "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" }],
		["path", { "d": "m16.5 14.5 5-5" }],
		["path", { "d": "m16.5 9.5 5 5" }]
	]
};
__iconData$8.node;
function Volume_x($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$8 }]));
}
// node_modules/@lucide/svelte/dist/icons/gauge.svelte
var __iconData$7 = {
	"name": "gauge",
	"size": 24,
	"node": [["path", { "d": "m12 14 4-4" }], ["path", { "d": "M3.34 19a10 10 0 1 1 17.32 0" }]]
};
__iconData$7.node;
function Gauge($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$7 }]));
}
// node_modules/@lucide/svelte/dist/icons/scan-search.svelte
var __iconData$6 = {
	"name": "scan-search",
	"size": 24,
	"node": [
		["path", { "d": "M3 7V5a2 2 0 0 1 2-2h2" }],
		["path", { "d": "M17 3h2a2 2 0 0 1 2 2v2" }],
		["path", { "d": "M21 17v2a2 2 0 0 1-2 2h-2" }],
		["path", { "d": "M7 21H5a2 2 0 0 1-2-2v-2" }],
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "3"
		}],
		["path", { "d": "m16 16-1.9-1.9" }]
	]
};
__iconData$6.node;
function Scan_search($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// node_modules/@lucide/svelte/dist/icons/scan-eye.svelte
var __iconData$5 = {
	"name": "scan-eye",
	"size": 24,
	"node": [
		["path", { "d": "M3 7V5a2 2 0 0 1 2-2h2" }],
		["path", { "d": "M17 3h2a2 2 0 0 1 2 2v2" }],
		["path", { "d": "M21 17v2a2 2 0 0 1-2 2h-2" }],
		["path", { "d": "M7 21H5a2 2 0 0 1-2-2v-2" }],
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "1"
		}],
		["path", { "d": "M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0" }]
	]
};
__iconData$5.node;
function Scan_eye($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// src/lib/components/review/TransportMenu.svelte
function TransportMenu($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const p = derived(() => r.player);
		const pin = derived(() => r.layout.transport === "pinned");
		const muted = derived(() => prefs.muted || !prefs.volume);
		if (Context_menu_content) {
			$$renderer.push("<!--[-->");
			Context_menu_content($$renderer, {
				class: "pop room-context",
				preventScroll: false,
				collisionPadding: 8,
				children: ($$renderer) => {
					if (r.still) {
						$$renderer.push("<!--[0-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.fit(),
								children: ($$renderer) => {
									Scan($$renderer, {});
									$$renderer.push(`<!---->Fit to window`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->0`);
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
						$$renderer.push(` `);
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.native(),
								children: ($$renderer) => {
									Scan_search($$renderer, {});
									$$renderer.push(`<!---->Actual size`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->1`);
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
					} else {
						$$renderer.push("<!--[-1-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => p().toggle(),
								children: ($$renderer) => {
									if (p().playing) {
										$$renderer.push("<!--[0-->");
										Pause($$renderer, {});
										$$renderer.push(`<!---->Pause`);
									} else {
										$$renderer.push("<!--[-1-->");
										Play($$renderer, {});
										$$renderer.push(`<!---->Play`);
									}
									$$renderer.push(`<!--]-->`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->Space`);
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
						$$renderer.push(` `);
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => {
									prefs.muted = !muted();
									if (!prefs.volume) prefs.volume = 60;
								},
								children: ($$renderer) => {
									if (muted()) {
										$$renderer.push("<!--[0-->");
										Volume_2($$renderer, {});
										$$renderer.push(`<!---->Unmute`);
									} else {
										$$renderer.push("<!--[-1-->");
										Volume_x($$renderer, {});
										$$renderer.push(`<!---->Mute`);
									}
									$$renderer.push(`<!--]-->`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->⇧ M`);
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
						$$renderer.push(` `);
						if (Context_menu_sub) {
							$$renderer.push("<!--[-->");
							Context_menu_sub($$renderer, {
								children: ($$renderer) => {
									if (Context_menu_sub_trigger) {
										$$renderer.push("<!--[-->");
										Context_menu_sub_trigger($$renderer, {
											children: ($$renderer) => {
												Gauge($$renderer, {});
												$$renderer.push(`<!---->Playback speed`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` `);
									if (Context_menu_sub_content) {
										$$renderer.push("<!--[-->");
										Context_menu_sub_content($$renderer, {
											class: "pop room-context speeds",
											children: ($$renderer) => {
												$$renderer.push(`<!--[-->`);
												const each_array = ensure_array_like(speedOptions);
												for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
													let [speed, name] = each_array[$$index];
													if (Context_menu_item) {
														$$renderer.push("<!--[-->");
														Context_menu_item($$renderer, {
															onSelect: () => prefs.rate = speed,
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(name)}`);
																if (prefs.rate === speed) {
																	$$renderer.push("<!--[0-->");
																	Check($$renderer, {});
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
								onSelect: () => p().loop = !p().loop,
								children: ($$renderer) => {
									Repeat($$renderer, {});
									$$renderer.push(`<!---->${escape_html(p().loop ? "Stop looping" : p().valid ? "Loop selection" : "Loop track")}`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(` `);
						if (!r.audio && !r.cinema) {
							$$renderer.push("<!--[0-->");
							if (Context_menu_item) {
								$$renderer.push("<!--[-->");
								Context_menu_item($$renderer, {
									onSelect: () => prefs.wave = !prefs.wave,
									children: ($$renderer) => {
										Audio_lines($$renderer, {});
										$$renderer.push(`<!---->${escape_html(prefs.wave ? "Hide waveform" : "Show waveform")}`);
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
					}
					$$renderer.push(`<!--]--> `);
					if (Context_menu_separator) {
						$$renderer.push("<!--[-->");
						Context_menu_separator($$renderer, {});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(` `);
					if (!r.noteOnRail) {
						$$renderer.push("<!--[0-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.write(),
								children: ($$renderer) => {
									Message_square_plus($$renderer, {});
									$$renderer.push(`<!---->Add note`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->C`);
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
					if (!r.cinema) {
						$$renderer.push("<!--[0-->");
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.toggle("filmstrip", !r.visible("filmstrip")),
								children: ($$renderer) => {
									Gallery_horizontal($$renderer, {});
									$$renderer.push(`<!---->${escape_html(r.visible("filmstrip") ? "Hide filmstrip" : "Show filmstrip")}`);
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
								onSelect: () => togglePin("transport"),
								children: ($$renderer) => {
									if (pin()) {
										$$renderer.push("<!--[0-->");
										Pin_off($$renderer, {});
										$$renderer.push(`<!---->Unpin controls`);
									} else {
										$$renderer.push("<!--[-1-->");
										Pin($$renderer, {});
										$$renderer.push(`<!---->Pin controls`);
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
						if (Context_menu_item) {
							$$renderer.push("<!--[-->");
							Context_menu_item($$renderer, {
								onSelect: () => r.focus = !r.focus,
								children: ($$renderer) => {
									Scan_eye($$renderer, {});
									$$renderer.push(`<!---->${escape_html(r.focus ? "Exit focus" : "Focus mode")}`);
									if (Context_menu_shortcut) {
										$$renderer.push("<!--[-->");
										Context_menu_shortcut($$renderer, {
											children: ($$renderer) => {
												$$renderer.push(`<!---->\\`);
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
							onSelect: () => r.open("details"),
							children: ($$renderer) => {
								Info($$renderer, {});
								$$renderer.push(`<!---->Details`);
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
							onSelect: () => settings("playback"),
							children: ($$renderer) => {
								Settings($$renderer, {});
								$$renderer.push(`<!---->Review preferences`);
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
// node_modules/@lucide/svelte/dist/icons/pencil-ruler.svelte
var __iconData$4 = {
	"name": "pencil-ruler",
	"size": 24,
	"node": [
		["path", { "d": "M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" }],
		["path", { "d": "m8 6 2-2" }],
		["path", { "d": "m18 16 2-2" }],
		["path", { "d": "m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" }],
		["path", { "d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }],
		["path", { "d": "m15 5 4 4" }]
	]
};
__iconData$4.node;
function Pencil_ruler($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/step-back.svelte
var __iconData$3 = {
	"name": "step-back",
	"size": 24,
	"node": [["path", { "d": "M13.971 4.285A2 2 0 0 1 17 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }], ["path", { "d": "M21 20V4" }]]
};
__iconData$3.node;
function Step_back($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/step-forward.svelte
var __iconData$2 = {
	"name": "step-forward",
	"size": 24,
	"node": [["path", { "d": "M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }], ["path", { "d": "M3 4v16" }]]
};
__iconData$2.node;
function Step_forward($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/minimize.svelte
var __iconData$1 = {
	"name": "minimize",
	"size": 24,
	"node": [
		["path", { "d": "M8 3v3a2 2 0 0 1-2 2H3" }],
		["path", { "d": "M21 8h-3a2 2 0 0 1-2-2V3" }],
		["path", { "d": "M3 16h3a2 2 0 0 1 2 2v3" }],
		["path", { "d": "M16 21v-3a2 2 0 0 1 2-2h3" }]
	]
};
__iconData$1.node;
function Minimize($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/rectangle-horizontal.svelte
var __iconData = {
	"name": "rectangle-horizontal",
	"size": 24,
	"node": [["rect", {
		"x": "2",
		"y": "5",
		"width": "20",
		"height": "14",
		"rx": "2"
	}]]
};
__iconData.node;
function Rectangle_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/review/WatchControls.svelte
function WatchControls($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r, seek, options, transcript, range, openCaptions } = $$props;
		const p = derived(() => r.player);
		const track = derived(() => p().tracks[r.slot]);
		const muted = derived(() => prefs.muted || !prefs.volume);
		const atEnd = derived(() => !p().playing && p().clock >= p().max - .001);
		function toggleMute() {
			prefs.muted = !muted();
			if (!prefs.volume) prefs.volume = 60;
		}
		$$renderer.push(`<div class="watch svelte-i3s6me"><div class="cluster playback svelte-i3s6me">`);
		ToolButton($$renderer, {
			label: p().playing ? "Pause" : atEnd() ? "Replay" : "Play",
			shortcut: "Space",
			class: "round primary",
			onclick: () => p().toggle(),
			children: ($$renderer) => {
				if (p().playing) {
					$$renderer.push("<!--[0-->");
					Pause($$renderer, { fill: "currentColor" });
				} else if (atEnd()) {
					$$renderer.push("<!--[1-->");
					Rotate_ccw($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Play($$renderer, { fill: "currentColor" });
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <div class="volume-wrap svelte-i3s6me">`);
		ToolButton($$renderer, {
			label: muted() ? "Unmute" : "Mute",
			shortcut: "⇧ M",
			class: "round",
			onclick: toggleMute,
			children: ($$renderer) => {
				if (muted()) {
					$$renderer.push("<!--[0-->");
					Volume_x($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Volume_2($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> <div class="level svelte-i3s6me">`);
		Range($$renderer, {
			label: "Volume",
			value: muted() ? 0 : prefs.volume,
			oninput: (n) => {
				prefs.volume = n;
				prefs.muted = n === 0;
			},
			format: volumeLabel,
			compact: true
		});
		$$renderer.push(`<!----></div></div> `);
		Button($$renderer, {
			class: "timestamp mono",
			variant: "ghost",
			size: "room",
			"aria-label": "Go to time",
			onclick: seek,
			title: "Go to time · " + tcode(p().clock, r.fps),
			children: ($$renderer) => {
				$$renderer.push(`<!---->${escape_html(prefs.frameClock ? tcode(p().clock, r.fps) : clock$1(p().clock))} <span class="length svelte-i3s6me">/ ${escape_html(clock$1(p().max))}</span>`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		SpeedControl($$renderer, {});
		$$renderer.push(`<!----></div> <div class="spacer"></div> <div class="review cluster svelte-i3s6me"><div class="steps svelte-i3s6me">`);
		ToolButton($$renderer, {
			label: "Step back",
			shortcut: "←",
			hint: "Previous frame",
			onclick: () => p().step(-1, r.fps),
			children: ($$renderer) => {
				Step_back($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		ToolButton($$renderer, {
			label: "Step forward",
			shortcut: "→",
			hint: "Next frame",
			onclick: () => p().step(1, r.fps),
			children: ($$renderer) => {
				Step_forward($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Separator($$renderer, {
			orientation: "vertical",
			class: "vr"
		});
		$$renderer.push(`<!----></div> <div class="span-controls svelte-i3s6me">`);
		range($$renderer);
		$$renderer.push(`<!----></div> `);
		if (!r.noteOnRail) {
			$$renderer.push("<!--[0-->");
			ToolButton($$renderer, {
				label: "Add note",
				class: "video-note",
				shortcut: "C",
				onclick: () => r.write(),
				children: ($$renderer) => {
					Message_square_plus($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="pin-control svelte-i3s6me">`);
		PinToggle($$renderer, { panel: "transport" });
		$$renderer.push(`<!----></div></div> <div class="cluster screen svelte-i3s6me">`);
		transcript($$renderer);
		$$renderer.push(`<!----> <div class="caption-toggle svelte-i3s6me">`);
		ToolButton($$renderer, {
			label: "Captions",
			class: "cc",
			"aria-pressed": track().showCaptions,
			hint: track().captions ? track().showCaptions ? "Hide captions" : "Show captions" : "Load captions · VTT or SRT",
			onclick: () => {
				if (track().captions) track().showCaptions = !track().showCaptions;
				else openCaptions();
			},
			children: ($$renderer) => {
				Captions($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div> `);
		options($$renderer);
		$$renderer.push(`<!----> <div class="theater svelte-i3s6me">`);
		ToolButton($$renderer, {
			label: r.theater ? "Exit theater mode" : "Theater mode",
			shortcut: "⇧ T",
			"aria-pressed": r.theater,
			onclick: () => r.toggleTheater(),
			children: ($$renderer) => {
				if (r.theater) {
					$$renderer.push("<!--[0-->");
					Panels_top_left($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Rectangle_horizontal($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div> `);
		ToolButton($$renderer, {
			label: r.full ? "Exit fullscreen" : "Fullscreen",
			shortcut: "F",
			onclick: () => r.fullscreen(),
			children: ($$renderer) => {
				if (r.full) {
					$$renderer.push("<!--[0-->");
					Minimize($$renderer, {});
				} else {
					$$renderer.push("<!--[-1-->");
					Maximize($$renderer, {});
				}
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div></div>`);
	});
}
// src/lib/components/review/Transport.svelte
function Transport($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		const p = derived(() => r.player);
		const view = derived(() => r.getView(r.slot));
		const resolution = derived(() => {
			if (!r.still) return "";
			const source = r.slot && r.external ? r.comparisonSize : r.versionAt(r.slot);
			return imageResolution(source?.w, source?.h);
		});
		const percent = derived(() => Math.round(view().dpr * view().scale * 1e3) / 10);
		const captionTrack = derived(() => p().tracks[r.slot]);
		const directTranscript = derived(() => r.owner && !r.still && (r.audio ? false : r.width >= 880));
		const transcriptOpen = derived(() => r.visible("notes") && r.tab === "transcript");
		let captionInput = null;
		const step = (n) => p().step(n, r.fps);
		async function seek() {
			const raw = await askText("Go to time", "Enter seconds, mm:ss or hh:mm:ss.", "Go", clock$1(p().clock, true), { limit: 18 });
			if (raw == null || !raw.trim()) return;
			const value = raw.split(":").map(Number).reduce((a, b) => a * 60 + b, 0);
			if (/^\d+(?::\d{1,2}){0,2}(?:\.\d+)?$/.test(raw.trim()) && Number.isFinite(value)) {
				p().pause();
				p().seek(value);
			} else toast.error("Enter a time such as 01:23.500.");
		}
		function zoom($$renderer) {
			$$renderer.push(`<div class="group svelte-9d36ry">`);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small z-step",
				"aria-label": "Zoom out",
				title: "Zoom out (−)",
				onclick: () => r.zoom(.8),
				children: ($$renderer) => {
					Minus($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "scale mono",
				title: "Actual pixels · 100% (1)",
				"aria-label": "Zoom " + percent() + "% · Reset to 100%",
				"aria-keyshortcuts": "1",
				onclick: () => r.native(),
				children: ($$renderer) => {
					$$renderer.push(`<!---->${escape_html(percent())}%`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon small z-step",
				"aria-label": "Zoom in",
				title: "Zoom in (+)",
				onclick: () => r.zoom(1.25),
				children: ($$renderer) => {
					Plus($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				"aria-label": "Fit to window",
				title: "Fit (0)",
				onclick: () => r.fit(),
				children: ($$renderer) => {
					Scan($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		}
		function range($$renderer, withMode = true) {
			if (withMode) {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon",
					title: "Drag to select a range",
					"aria-label": "Range mode",
					"aria-pressed": p().rangeMode,
					onclick: () => p().rangeMode = !p().rangeMode,
					children: ($$renderer) => {
						Between_vertical_start($$renderer, {});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				"aria-label": "Loop",
				title: p().valid ? "Loop selection" : "Loop track",
				"aria-pressed": p().loop,
				onclick: () => p().loop = !p().loop,
				children: ($$renderer) => {
					Repeat($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		}
		function transcript($$renderer) {
			if (directTranscript()) {
				$$renderer.push("<!--[0-->");
				ToolButton($$renderer, {
					label: "Transcript",
					hint: transcriptOpen() ? "Back to notes" : "Transcript · Scribe or API",
					"aria-pressed": transcriptOpen(),
					onclick: () => r.open(transcriptOpen() ? "notes" : "transcript"),
					children: ($$renderer) => {
						File_text($$renderer, {});
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		function options($$renderer) {
			{
				function trigger($$renderer) {
					if (r.audio) {
						$$renderer.push("<!--[0-->");
						Ellipsis($$renderer, {});
					} else {
						$$renderer.push("<!--[-1-->");
						Settings($$renderer, {});
					}
					$$renderer.push(`<!--]-->`);
				}
				function children($$renderer, close) {
					$$renderer.push(`<div class="playback-menu svelte-9d36ry">`);
					Label($$renderer, {
						class: "menu-item",
						children: ($$renderer) => {
							Timer($$renderer, {});
							$$renderer.push(`<!---->Speed `);
							Choice($$renderer, {
								label: "Speed",
								options: speedOptions,
								get value() {
									return prefs.rate;
								},
								set value($$value) {
									prefs.rate = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!---->`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					if (r.owner && !directTranscript()) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								close();
								r.open("transcript");
							},
							children: ($$renderer) => {
								File_text($$renderer, {});
								$$renderer.push(`<!---->Transcript<span class="spacer svelte-9d36ry"></span><span class="fine svelte-9d36ry">Scribe</span>`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (!r.audio) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "menu-item",
							onclick: () => {
								close();
								captionInput?.click();
							},
							children: ($$renderer) => {
								Captions($$renderer, {});
								$$renderer.push(`<!---->${escape_html(captionTrack().captions ? "Replace captions" : "Load captions")}<span class="spacer svelte-9d36ry"></span><span class="fine svelte-9d36ry">VTT / SRT</span>`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----> `);
						if (captionTrack().captionName) {
							$$renderer.push("<!--[0-->");
							Label($$renderer, {
								class: "menu-item",
								children: ($$renderer) => {
									$$renderer.push(`<span class="cut svelte-9d36ry">${escape_html(captionTrack().captionName)}</span><span class="spacer svelte-9d36ry"></span>`);
									Switch($$renderer, {
										"aria-label": "Show captions",
										get checked() {
											return captionTrack().showCaptions;
										},
										set checked($$value) {
											captionTrack().showCaptions = $$value;
											$$settled = false;
										}
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: { default: true }
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						Label($$renderer, {
							class: "menu-item",
							children: ($$renderer) => {
								Audio_lines($$renderer, {});
								$$renderer.push(`<!---->Waveform<span class="spacer svelte-9d36ry"></span>`);
								Switch($$renderer, {
									get checked() {
										return prefs.wave;
									},
									set checked($$value) {
										prefs.wave = $$value;
										$$settled = false;
									}
								});
								$$renderer.push(`<!---->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <div class="menu-volume svelte-9d36ry">`);
					Button($$renderer, {
						variant: "ghost",
						size: "room",
						class: "icon",
						"aria-label": prefs.muted ? "Restore sound" : "Mute sound",
						onclick: () => prefs.muted = !prefs.muted,
						children: ($$renderer) => {
							if (prefs.muted) {
								$$renderer.push("<!--[0-->");
								Volume_x($$renderer, {});
							} else {
								$$renderer.push("<!--[-1-->");
								Volume_2($$renderer, {});
							}
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----> `);
					Range($$renderer, {
						label: "Volume level",
						value: prefs.muted ? 0 : prefs.volume,
						oninput: (n) => {
							prefs.volume = n;
							prefs.muted = n === 0;
						},
						format: volumeLabel
					});
					$$renderer.push(`<!----></div> `);
					Separator($$renderer, { class: "hr" });
					$$renderer.push(`<!----> `);
					{
						function title($$renderer) {
							Pencil_ruler($$renderer, {});
							$$renderer.push(`<!---->Range and zoom`);
						}
						Disclosure($$renderer, {
							title,
							children: ($$renderer) => {
								$$renderer.push(`<div class="buttons svelte-9d36ry">`);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn mini",
									onclick: () => p().mark("start"),
									children: ($$renderer) => {
										$$renderer.push(`<!---->In · I`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn mini",
									onclick: () => p().mark("end"),
									children: ($$renderer) => {
										$$renderer.push(`<!---->Out · O`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								range($$renderer);
								$$renderer.push(`<!----></div> <span class="kicker svelte-9d36ry">Timeline zoom</span> <div class="buttons svelte-9d36ry">`);
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon",
									title: "Zoom out timeline",
									"aria-label": "Zoom out timeline",
									onclick: () => p().setZoom(p().zoom / 2),
									children: ($$renderer) => {
										Minus($$renderer, {});
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn mini",
									onclick: () => p().setZoom(1),
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(Number(p().zoom.toFixed(1)))}× · Reset`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----> `);
								Button($$renderer, {
									size: "room",
									variant: "ghost",
									class: "icon",
									title: "Zoom in timeline",
									"aria-label": "Zoom in timeline",
									onclick: () => p().setZoom(p().zoom * 2),
									children: ($$renderer) => {
										Plus($$renderer, {});
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div> `);
								if (p().zoom > 1) {
									$$renderer.push("<!--[0-->");
									Range($$renderer, {
										label: "Pan timeline",
										max: p().max - p().span,
										step: .001,
										format: (n) => clock$1(n, true),
										get value() {
											return p().origin;
										},
										set value($$value) {
											p().origin = $$value;
											$$settled = false;
										}
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (!r.audio) {
									$$renderer.push(`<!--[0--><span class="kicker svelte-9d36ry">Picture zoom</span> <div class="buttons svelte-9d36ry">`);
									zoom($$renderer);
									$$renderer.push(`<!----></div>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: {
								title: true,
								default: true
							}
						});
					}
					$$renderer.push(`<!----> `);
					if (!r.audio) {
						$$renderer.push("<!--[0-->");
						{
							function title($$renderer) {
								Sliders_horizontal($$renderer, {});
								$$renderer.push(`<!---->Display options`);
							}
							Disclosure($$renderer, {
								title,
								children: ($$renderer) => {
									Label($$renderer, {
										class: "menu-item",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Frame timecode<span class="spacer svelte-9d36ry"></span>`);
											Switch($$renderer, {
												get checked() {
													return prefs.frameClock;
												},
												set checked($$value) {
													prefs.frameClock = $$value;
													$$settled = false;
												}
											});
											$$renderer.push(`<!---->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----> `);
									Label($$renderer, {
										class: "menu-item",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Seek previews<span class="spacer svelte-9d36ry"></span>`);
											Switch($$renderer, {
												get checked() {
													return prefs.preview;
												},
												set checked($$value) {
													prefs.preview = $$value;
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
										variant: "ghost",
										class: "menu-item",
										onclick: () => {
											close();
											r.toggleTheater();
										},
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html(r.cinema ? "Exit theater" : "Theater mode")}`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!---->`);
								},
								$$slots: {
									title: true,
									default: true
								}
							});
						}
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "menu-item",
						onclick: () => {
							r.open("details");
							close();
						},
						children: ($$renderer) => {
							Info($$renderer, {});
							$$renderer.push(`<!---->Playback details`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div>`);
				}
				Menu$1($$renderer, {
					label: "Playback options",
					width: 296,
					trigger,
					children,
					$$slots: {
						trigger: true,
						default: true
					}
				});
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Context_menu) {
				$$renderer.push("<!--[-->");
				Context_menu($$renderer, {
					children: ($$renderer) => {
						if (Context_menu_trigger) {
							$$renderer.push("<!--[-->");
							Context_menu_trigger($$renderer, {
								class: "transport-context",
								children: ($$renderer) => {
									$$renderer.push(`<div${attr_class("transport svelte-9d36ry", void 0, {
										"video": !r.audio && !r.still,
										"watch-overlay": r.overlay
									})}>`);
									if (!r.still) {
										$$renderer.push("<!--[0-->");
										if (p().valid) {
											$$renderer.push(`<!--[0--><div${attr_class("selection mono svelte-9d36ry", void 0, { "dragging": p().dragging })}>`);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												title: "Jump to selection",
												onclick: () => p().seek(p().start),
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(clock$1(p().start, true))} – ${escape_html(clock$1(p().end, true))}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> <span class="svelte-9d36ry">(${escape_html((p().end - p().start).toFixed(2))}s)</span> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon small",
												title: "Clear range",
												"aria-label": "Clear range",
												onclick: () => p().clearRange(),
												children: ($$renderer) => {
													X($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----></div>`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										if (!r.audio) {
											$$renderer.push(`<!--[0--><!--[-->`);
											const each_array = ensure_array_like([0, 1]);
											for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
												let i = each_array[$$index];
												if (!i || r.comparing) {
													$$renderer.push(`<!--[0--><div class="lane svelte-9d36ry">`);
													if (r.comparing) {
														$$renderer.push("<!--[0-->");
														Button($$renderer, {
															size: "room",
															variant: "ghost",
															"aria-label": "Note on v" + r.versionAt(i).n,
															class: "side mono",
															"aria-pressed": r.slot === i,
															onclick: () => r.target(i),
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(i ? "B" : "A")}`);
															},
															$$slots: { default: true }
														});
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													Timeline($$renderer, {
														r,
														i
													});
													$$renderer.push(`<!----></div>`);
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]-->`);
											}
											$$renderer.push(`<!--]-->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> `);
									if (!r.audio && !r.still) {
										$$renderer.push("<!--[0-->");
										Input($$renderer, {
											type: "file",
											class: "hidden",
											"aria-label": "Choose captions",
											accept: ".vtt,.srt",
											onchange: (e) => {
												const file = e.currentTarget.files?.[0];
												if (file) captionTrack().loadCaptions(file);
												e.currentTarget.value = "";
											},
											get ref() {
												return captionInput;
											},
											set ref($$value) {
												captionInput = $$value;
												$$settled = false;
											}
										});
										$$renderer.push(`<!----> `);
										WatchControls($$renderer, {
											r,
											seek,
											range,
											options,
											transcript,
											openCaptions: () => captionInput?.click()
										});
										$$renderer.push(`<!---->`);
									} else {
										$$renderer.push(`<!--[-1--><div class="row svelte-9d36ry">`);
										if (r.still) {
											$$renderer.push("<!--[0-->");
											if (r.areas.length) {
												$$renderer.push("<!--[0-->");
												Choice($$renderer, {
													class: "details",
													label: "Saved detail",
													value: r.detail,
													options: [[-1, "Full frame"], ...r.areas.map((a, i) => [i, a.label])],
													onchange: (n) => r.fit(n)
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> <div class="spacer resolution mono svelte-9d36ry"${attr("title", resolution() || void 0)}>${escape_html(resolution())}</div> `);
											zoom($$renderer);
											$$renderer.push(`<!----> <div class="spacer"></div> `);
											if (r.reference && r.display === "split") {
												$$renderer.push(`<!--[0--><span class="fine mono coords svelte-9d36ry">`);
												if (r.cursor) $$renderer.push(`<!--[0-->${escape_html(Math.round(r.cursor[0] * view().w))}, ${escape_html(Math.round(r.cursor[1] * view().h))}`);
												else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]--></span>`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											{
												function trigger($$renderer) {
													Palette($$renderer, {});
													$$renderer.push(`<!----><span class="tint-dot svelte-9d36ry"${attr_style("", { background: prefs.background })}></span>`);
												}
												function children($$renderer, close) {
													$$renderer.push(`<span class="kicker svelte-9d36ry">Viewing background</span> <!--[-->`);
													const each_array_1 = ensure_array_like(Object.entries({
														Pearl: "#e6e5e3",
														White: "#ffffff",
														Grey: "#989898",
														Charcoal: "#262629",
														Black: "#000000"
													}));
													for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
														let [name, c] = each_array_1[$$index_1];
														Button($$renderer, {
															size: "room",
															variant: "ghost",
															class: "menu-item" + (prefs.background === c ? " chosen" : ""),
															onclick: () => {
																prefs.background = c;
																close();
															},
															children: ($$renderer) => {
																$$renderer.push(`<span class="swatch svelte-9d36ry"${attr_style("", { background: c })}></span>${escape_html(name)}`);
															},
															$$slots: { default: true }
														});
													}
													$$renderer.push(`<!--]--> `);
													Label($$renderer, {
														class: "menu-item",
														children: ($$renderer) => {
															$$renderer.push(`<!---->Custom `);
															ColorPicker($$renderer, {
																label: "Image backdrop",
																get value() {
																	return prefs.background;
																},
																set value($$value) {
																	prefs.background = $$value;
																	$$settled = false;
																}
															});
															$$renderer.push(`<!---->`);
														},
														$$slots: { default: true }
													});
													$$renderer.push(`<!---->`);
												}
												Menu$1($$renderer, {
													label: "Canvas background",
													class: "icon backdrop",
													trigger,
													children,
													$$slots: {
														trigger: true,
														default: true
													}
												});
											}
											$$renderer.push(`<!---->`);
										} else {
											$$renderer.push(`<!--[-1--><div class="group controls svelte-9d36ry">`);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon",
												title: r.audio ? "Back 10 ms" : "Previous frame",
												"aria-label": "Step back",
												onclick: () => step(-1),
												children: ($$renderer) => {
													Step_back($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon play",
												title: "Play / Pause (Space)",
												"aria-label": p().playing ? "Pause" : "Play",
												onclick: () => p().toggle(),
												children: ($$renderer) => {
													if (p().playing) {
														$$renderer.push("<!--[0-->");
														Pause($$renderer, { fill: "currentColor" });
													} else {
														$$renderer.push("<!--[-1-->");
														Play($$renderer, { fill: "currentColor" });
													}
													$$renderer.push(`<!--]-->`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon",
												title: r.audio ? "Forward 10 ms" : "Next frame",
												"aria-label": "Step forward",
												onclick: () => step(1),
												children: ($$renderer) => {
													Step_forward($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----></div> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "code mono",
												"aria-label": "Go to time",
												title: "Go to time · " + clock$1(p().clock, true) + " / " + clock$1(p().max),
												onclick: seek,
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(r.audio ? clock$1(p().clock, true) : tcode(p().clock, r.fps))} <span class="muted total svelte-9d36ry">/ ${escape_html(clock$1(p().max))}</span>`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											SpeedControl($$renderer, {});
											$$renderer.push(`<!----> <span class="spacer"></span> <div class="group extras svelte-9d36ry">`);
											range($$renderer, !r.visible("tools"));
											$$renderer.push(`<!----> `);
											Separator($$renderer, {
												orientation: "vertical",
												class: "vr"
											});
											$$renderer.push(`<!----> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon",
												"aria-label": prefs.muted ? "Unmute" : "Mute",
												title: prefs.muted ? "Unmute" : "Mute",
												onclick: () => prefs.muted = !prefs.muted,
												children: ($$renderer) => {
													if (prefs.muted || !prefs.volume) {
														$$renderer.push("<!--[0-->");
														Volume_x($$renderer, {});
													} else {
														$$renderer.push("<!--[-1-->");
														Volume_2($$renderer, {});
													}
													$$renderer.push(`<!--]-->`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!----> `);
											Range($$renderer, {
												class: "volume",
												label: "Volume",
												oninput: () => prefs.muted = false,
												format: volumeLabel,
												compact: true,
												get value() {
													return prefs.volume;
												},
												set value($$value) {
													prefs.volume = $$value;
													$$settled = false;
												}
											});
											$$renderer.push(`<!----></div> `);
											transcript($$renderer);
											$$renderer.push(`<!----> `);
											options($$renderer);
											$$renderer.push(`<!---->`);
										}
										$$renderer.push(`<!--]--> `);
										if (!r.noteOnRail) {
											$$renderer.push("<!--[0-->");
											ToolButton($$renderer, {
												label: "Add note",
												class: "add",
												shortcut: "C",
												onclick: () => r.write(),
												children: ($$renderer) => {
													Message_square_plus($$renderer, {});
												},
												$$slots: { default: true }
											});
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										PinToggle($$renderer, { panel: "transport" });
										$$renderer.push(`<!----></div>`);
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
						$$renderer.push(` `);
						TransportMenu($$renderer, { r });
						$$renderer.push(`<!---->`);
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
	});
}
// src/lib/components/review/Filmstrip.svelte
function Filmstrip($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { r } = $$props;
		$$renderer.push(`<div class="rack svelte-1sybw29"><div class="actions svelte-1sybw29"><strong class="svelte-1sybw29">Filmstrip</strong> <span class="fine mono svelte-1sybw29">${escape_html(r.project.assets.length)}</span> `);
		PinToggle($$renderer, { panel: "filmstrip" });
		$$renderer.push(`<!----> `);
		Button($$renderer, {
			size: "room",
			variant: "ghost",
			class: "icon small",
			title: "Close filmstrip",
			"aria-label": "Close filmstrip",
			onclick: () => r.toggle("filmstrip", false),
			children: ($$renderer) => {
				X($$renderer, {});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div> <div class="strip svelte-1sybw29"><!--[-->`);
		const each_array = ensure_array_like(r.project.assets);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let a = each_array[$$index];
			const v = a.id === r.aid ? r.version : a.versions.at(-1);
			const duration = !still(v) && v.dur ? " · " + clock$1(v.dur) : "";
			if (Context_menu) {
				$$renderer.push("<!--[-->");
				Context_menu($$renderer, {
					children: ($$renderer) => {
						if (Context_menu_trigger) {
							$$renderer.push("<!--[-->");
							Context_menu_trigger($$renderer, {
								class: "contents",
								children: ($$renderer) => {
									{
										function render($$renderer, attributes$1) {
											$$renderer.push(`<a${attributes({
												"aria-current": a.id === r.aid ? "page" : void 0,
												href: "/p/" + r.pid + "/a/" + a.id + "?v=" + v.n,
												...attributes$1,
												"aria-label": a.title + " v" + v.n + duration
											}, "svelte-1sybw29")}><span class="thumb svelte-1sybw29">`);
											if (v.poster && !v.unavailable) $$renderer.push(`<!--[0--><img loading="lazy" decoding="async"${attr("src", media(r.pid, a.id, v.poster))} alt="" class="svelte-1sybw29"/>`);
											else if (v.kind === "audio") {
												$$renderer.push("<!--[1-->");
												Audio_lines($$renderer, {});
											} else if (still(v)) {
												$$renderer.push("<!--[2-->");
												Image$1($$renderer, {});
											} else {
												$$renderer.push("<!--[-1-->");
												Film($$renderer, {});
											}
											$$renderer.push(`<!--]--></span> <span class="text svelte-1sybw29"><strong class="cut svelte-1sybw29">${escape_html(a.title)}</strong> <span class="fine mono svelte-1sybw29">`);
											MediaIcon($$renderer, {
												kind: kindOf(v),
												filename: v.name,
												small: true
											});
											$$renderer.push(`<!---->v${escape_html(v.n)}${escape_html(duration)}`);
											if (a.open) {
												$$renderer.push("<!--[0-->");
												Message_square($$renderer, { size: 12 });
												$$renderer.push(`<!---->${escape_html(a.open)}`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--></span></span></a>`);
										}
										Control_hint($$renderer, {
											attributes: { title: a.title },
											render,
											$$slots: { render: true }
										});
									}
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
									FileActions($$renderer, {
										pid: r.pid,
										aid: a.id,
										v,
										owner: r.owner,
										heading: true
									});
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
		$$renderer.push(`<!--]--></div></div>`);
	});
}
// src/lib/components/review/Workspace.svelte
function Workspace($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { project, aid, owner, query, compare = false } = $$props;
		const r = run(() => new Review(project, aid, owner, query, compare));
		const p = derived(() => r.player);
		const header = derived(() => r.visible("header"));
		const transport = derived(() => r.visible("transport"));
		const reviewVideo = derived(() => !r.still && !r.audio && !r.cinema && !r.focus);
		const headerSlot = derived(() => r.rowMounted("header"));
		const transportSlot = derived(() => r.rowMounted("transport"));
		const tools = derived(() => r.visible("tools"));
		const notes = derived(() => r.visible("notes"));
		const film = derived(() => r.visible("filmstrip"));
		const showCompare = derived(() => r.double && !r.cinema && (!r.focus || r.layout.header === "pinned"));
		const properties = derived(() => !r.audio && !r.focus && !r.cinema && ![
			"hand",
			"zoom",
			"pin",
			"eraser"
		].includes(r.mark.tool) && (r.mark.tool !== "trim" || r.mark.brushEnabled) && (r.mark.tool !== "select" || r.mark.selected.length > 0) && r.layout.tools !== "hidden");
		const floatingProps = derived(() => properties() && !showCompare());
		const overlaid = derived(() => notes() && r.layout.notes === "auto" && app.device !== "narrow");
		const narrow = derived(() => app.device === "narrow");
		const movable = derived(() => tools() && !narrow());
		const dockSpace = derived(() => movable() || r.rulerSize > 0 && !narrow() && !r.focus && !r.cinema && r.layout.tools === "auto");
		const dockTools = derived(() => !movable() && tools() && !narrow() && (r.layout.tools === "pinned" || film()));
		let workWidth = 0;
		let filmWidth = 0;
		const available = derived(() => Math.max(1, workWidth - (dockTools() ? 48 : 0) - (film() && !narrow() ? filmWidth : 0) - 1));
		const docked = derived(() => notes() && r.layout.notes === "pinned" && !narrow() && available() > 580);
		const notesLimit = derived(() => film() && !narrow() ? within(available() - 320, 290, 600) : 600);
		const notesWidth = derived(() => Math.min(r.layout.width, notesLimit()));
		const minPanel = derived(() => Math.min(48, 29e3 / available()));
		const maxPanel = derived(() => Math.min(56, notesLimit() * 100 / available()));
		const wanted = derived(() => within(notesWidth() * 100 / available(), minPanel(), maxPanel()));
		function resized(percentage, previous) {
			if (previous == null || !docked()) return;
			if (r.gesturing || document.activeElement?.hasAttribute("data-pane-resizer")) r.layout.width = Math.round(percentage * available() / 100);
		}
		const shift = derived(() => {
			if (!overlaid() || !r.selected || !r.revealNote || r.audio || !r.width || r.unavailable) return 0;
			const i = r.comparing ? r.slot : r.selected.side === "reference" ? 1 : 0;
			const view = run(() => r.getView(i)), pin = r.selected.pins?.[0], end = r.selected.draw[0]?.pts.at(-1);
			const x = (pin?.x ?? end?.[0] ?? .5) * view.w;
			const at = view.width / 2 + (x - view.x) * view.scale + r.rulerSize + (r.display === "split" && !r.stacked && i ? view.width + r.rulerSize + 2 : 0);
			return within(r.width - notesWidth() - 72 - at, -notesWidth(), 0);
		});
		const stagger = derived(() => r.double && r.display === "split");
		const showHandle = derived(() => !r.cinema && !headerSlot());
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			head("we66k2", $$renderer, ($$renderer) => {
				$$renderer.title(($$renderer) => {
					$$renderer.push(`<title>${escape_html(titlePrefix)}${escape_html(r.asset?.title || "Review")} · ${escape_html(r.project.title)} · Review Room</title>`);
				});
			});
			if (r.closed || r.unavailable) {
				$$renderer.push(`<!--[0--><main class="missing svelte-we66k2"><h1 class="svelte-we66k2">${escape_html(r.closed ? "Project unavailable" : !r.asset ? "Asset unavailable" : "This version is no longer available")}</h1> <p>Check Trash or select another review.</p> <div>`);
				Button($$renderer, {
					variant: "secondary",
					size: "room",
					href: "/",
					class: "btn",
					children: ($$renderer) => {
						$$renderer.push(`<!---->Library`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (r.asset && !r.closed) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						variant: "secondary",
						size: "room",
						href: r.path + "?v=" + r.asset.versions.at(-1).n,
						class: "btn",
						children: ($$renderer) => {
							$$renderer.push(`<!---->Latest version`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.owner) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "default",
						class: "action",
						onclick: () => settings("trash"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Check Trash`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></main>`);
			} else {
				$$renderer.push(`<!--[-1--><main${attr_class("room svelte-we66k2", void 0, {
					"review-video": reviewVideo(),
					"focused": r.focus,
					"quiet": p().playing && r.idle && prefs.autoHide
				})}${attr("data-review-player", !r.comparing && (!r.external || stagger()) && !r.left.unavailable && !r.cameras[0] && r.detail < 0 ? r.pid + "/" + r.aid : void 0)}${attr("data-version", r.left.n)}${attr_style("", { "--panel": notesWidth() + "px" })}>`);
				if (headerSlot()) {
					$$renderer.push(`<!--[0--><div${attr_class("head svelte-we66k2", void 0, { "asleep": !header() })}${attr("inert", !header(), true)} data-chrome="header">`);
					Header($$renderer, { r });
					$$renderer.push(`<!----></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (header() && r.focus) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "icon exit-pinned float",
						title: "Exit focus",
						"aria-label": "Exit focus",
						onclick: () => r.focus = false,
						children: ($$renderer) => {
							Minimize($$renderer, {});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.cinema && transport() && r.alternate != null) {
					$$renderer.push(`<!--[0--><div class="escape float svelte-we66k2" data-chrome="transport">`);
					QuickVersion($$renderer, { r });
					$$renderer.push(`<!----></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (showHandle()) {
					$$renderer.push(`<!--[0--><div class="escape float svelte-we66k2" data-chrome="header">`);
					QuickVersion($$renderer, { r });
					$$renderer.push(`<!----> `);
					if (r.focus) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "ghost",
							class: "icon",
							"aria-label": "Exit focus",
							title: "Exit focus",
							onclick: () => r.focus = false,
							children: ($$renderer) => {
								Minimize($$renderer, {});
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					ViewMenu($$renderer, { r });
					$$renderer.push(`<!----></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div${attr_class("work svelte-we66k2", void 0, {
					"overlaid": overlaid(),
					"sheet": notes() && narrow(),
					"poptools": tools() && narrow() && r.layout.tools === "auto"
				})}>`);
				if (tools() && !movable()) {
					$$renderer.push(`<!--[0--><aside data-chrome="tools"${attr_class("tools svelte-we66k2", void 0, { "temporary": !dockTools() && r.layout.tools !== "pinned" })} aria-label="Review tools">`);
					Tools($$renderer, { r });
					$$renderer.push(`<!----></aside>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (film()) {
					$$renderer.push(`<!--[0--><aside id="project-filmstrip" class="film svelte-we66k2" data-chrome="filmstrip" aria-label="Project filmstrip">`);
					Filmstrip($$renderer, { r });
					$$renderer.push(`<!----></aside>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (Resizable_pane_group) {
					$$renderer.push("<!--[-->");
					Resizable_pane_group($$renderer, {
						direction: "horizontal",
						class: "review-area",
						keyboardResizeBy: 1,
						children: ($$renderer) => {
							if (Pane) {
								$$renderer.push("<!--[-->");
								Pane($$renderer, {
									order: 1,
									class: "main-pane",
									minSize: 42,
									children: ($$renderer) => {
										$$renderer.push(`<div${attr_class("center svelte-we66k2", void 0, {
											"measuring": r.rulerSize > 0,
											"dockTop": dockSpace() && prefs.toolDock === "top",
											"dockLeft": dockSpace() && prefs.toolDock === "left"
										})}${attr_style("", { "--ruler": r.rulerSize + "px" })}>`);
										if (showCompare() || properties()) {
											$$renderer.push(`<!--[0--><div${attr_class("properties svelte-we66k2", void 0, { "floating": floatingProps() })} data-chrome="header">`);
											if (showCompare()) {
												$$renderer.push("<!--[0-->");
												CompareBar($$renderer, { r });
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											if (properties()) {
												$$renderer.push("<!--[0-->");
												Properties($$renderer, { r });
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--></div>`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> <div${attr_class("screen-area svelte-we66k2", void 0, {
											"cinema": r.cinema,
											"hasrange": p().valid
										})}><div class="canvas-area svelte-we66k2"${attr_style("", { background: r.still ? prefs.background : "#0d0d0f" })}>`);
										if (movable()) {
											$$renderer.push("<!--[0-->");
											ToolDock($$renderer, { r });
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> <div${attr_class("stage svelte-we66k2", void 0, {
											"split": stagger(),
											"stacked": r.stacked
										})}${attr_style("", {
											transform: shift() ? "translateX(" + shift() + "px)" : void 0,
											background: r.still ? prefs.background : "#0d0d0f"
										})}>`);
										if (r.audio) {
											$$renderer.push("<!--[0-->");
											AudioStage($$renderer, { r });
										} else {
											$$renderer.push(`<!--[-1--><!--[-->`);
											const each_array = ensure_array_like([0, 1]);
											for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
												let index = each_array[$$index];
												if (!index || r.double) {
													$$renderer.push("<!--[0-->");
													const i = index;
													const ver = r.versionAt(i);
													$$renderer.push(`<div${attr_class("pane svelte-we66k2", void 0, {
														"diff": i === 1 && r.display === "difference",
														"off": r.double && r.display === "blink" && i !== r.blink
													})}${attr_style("", {
														"clip-path": i === 1 && r.display === "wipe" ? "inset(0 0 0 calc(" + r.divider + "% + " + r.rulerSize * (1 - r.divider / 100) + "px))" : void 0,
														background: r.still ? prefs.background : "#0d0d0f"
													})}><div class="picture svelte-we66k2">`);
													if (i && r.external) {
														$$renderer.push(`<!--[0--><!---->`);
														ReferencePane($$renderer, {
															r,
															source: r.external
														});
														$$renderer.push(`<!---->`);
													} else {
														$$renderer.push("<!--[-1-->");
														Surface($$renderer, {
															r,
															i
														});
													}
													$$renderer.push(`<!--]--></div> `);
													if (r.rulerSize) {
														$$renderer.push("<!--[0-->");
														RulerOverlay($$renderer, {
															r,
															i
														});
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													if (r.double && r.display !== "difference") {
														$$renderer.push(`<!--[0--><span${attr_class("tag svelte-we66k2", void 0, { "right": !!i && r.display === "wipe" })}><b class="svelte-we66k2">${escape_html(i ? "B" : "A")}</b>`);
														if (i && r.external) $$renderer.push(`<!--[0--><span class="cut">Ref · ${escape_html(r.external.title)}${escape_html(r.external.version ? " · v" + r.external.version.n : "")}</span>`);
														else {
															$$renderer.push(`<!--[-1-->${escape_html(r.reference ? i ? r.left.pair?.right : r.left.pair?.left : "v" + ver.n + (r.still && !r.sameSize ? " · " + ver.w + " × " + ver.h : ""))} `);
															if (!r.still && !p().gap(i)) $$renderer.push(`<!--[0--><span class="mono svelte-we66k2">${escape_html(clock$1(p().at(i) ?? 0, true))}</span>`);
															else $$renderer.push("<!--[-1-->");
															$$renderer.push(`<!--]-->`);
														}
														$$renderer.push(`<!--]--></span>`);
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--></div>`);
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]-->`);
											}
											$$renderer.push(`<!--]--> `);
											if (r.double && r.display === "wipe") {
												$$renderer.push("<!--[0-->");
												Slider($$renderer, {
													type: "single",
													class: "wipe",
													thumbPositioning: "exact",
													thumbLabel: "Wipe divider",
													thumbValueText: Math.round(r.divider) + "%",
													min: 0,
													max: 100,
													step: .1,
													onpointerdown: () => r.gesturing = true,
													onValueCommit: () => r.gesturing = false,
													onpointercancel: () => r.gesturing = false,
													get value() {
														return r.divider;
													},
													set value($$value) {
														r.divider = $$value;
														$$settled = false;
													}
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										}
										$$renderer.push(`<!--]--></div> `);
										if (!r.focus && !r.cinema) {
											$$renderer.push("<!--[0-->");
											if (!tools() && r.layout.tools === "auto") {
												$$renderer.push("<!--[0-->");
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon float tools-handle",
													"data-chrome": "tools",
													title: "Show tools",
													"aria-label": "Show tools",
													onclick: () => r.toggle("tools"),
													onpointerenter: (e) => {
														if (e.pointerType === "mouse" && !narrow()) r.toggle("tools");
													},
													children: ($$renderer) => {
														if (r.audio) {
															$$renderer.push("<!--[0-->");
															Audio_lines($$renderer, {});
														} else {
															$$renderer.push("<!--[-1-->");
															Pencil_ruler($$renderer, {});
														}
														$$renderer.push(`<!--]-->`);
													},
													$$slots: { default: true }
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											if (!notes() && r.layout.notes === "auto" && !narrow()) {
												$$renderer.push("<!--[0-->");
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon float note-handle",
													"data-chrome": "notes",
													title: "Show notes",
													"aria-label": "Show notes",
													onclick: () => r.open(),
													onpointerenter: (e) => {
														if (e.pointerType === "mouse") r.open();
													},
													children: ($$renderer) => {
														Message_square($$renderer, {});
													},
													$$slots: { default: true }
												});
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											if (r.queue && (!notes() || r.tab !== "notes")) {
												$$renderer.push(`<!--[0--><div${attr_class("small-queue float svelte-we66k2", void 0, { "no-header": !headerSlot() })} data-chrome="queue">`);
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon",
													"aria-label": "Previous open note",
													onclick: () => r.navigateQueue(-1),
													children: ($$renderer) => {
														Chevron_left($$renderer, {});
													},
													$$slots: { default: true }
												});
												$$renderer.push(`<!----> <span class="fine">${escape_html(r.queueItems.length)} open</span> `);
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon",
													"aria-label": "Next open note",
													onclick: () => r.navigateQueue(1),
													children: ($$renderer) => {
														Chevron_right($$renderer, {});
													},
													$$slots: { default: true }
												});
												$$renderer.push(`<!----> `);
												Button($$renderer, {
													size: "room",
													variant: "ghost",
													class: "icon",
													"aria-label": "Exit review queue",
													onclick: () => r.queue = false,
													children: ($$renderer) => {
														X($$renderer, {});
													},
													$$slots: { default: true }
												});
												$$renderer.push(`<!----></div>`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--> `);
										if (!r.focus) {
											$$renderer.push("<!--[0-->");
											Draft($$renderer, {
												r,
												visible: !(notes() && r.tab === "notes")
											});
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--></div> `);
										if (transportSlot()) {
											$$renderer.push(`<!--[0--><div${attr_class("transport svelte-we66k2", void 0, {
												"overlay": r.overlay,
												"sleeping": !transport()
											})}${attr("inert", !transport(), true)} data-chrome="transport">`);
											Transport($$renderer, { r });
											$$renderer.push(`<!----></div>`);
										} else if (!r.still && !r.focus && !p().playing) {
											$$renderer.push("<!--[1-->");
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "icon float play-handle",
												"aria-label": "Play",
												onclick: () => p().play(),
												children: ($$renderer) => {
													Play($$renderer, {});
												},
												$$slots: { default: true }
											});
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--></div></div>`);
									},
									$$slots: { default: true }
								});
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
							$$renderer.push(` `);
							if (docked()) {
								$$renderer.push("<!--[0-->");
								if (Resizable_handle) {
									$$renderer.push("<!--[-->");
									Resizable_handle($$renderer, {
										class: "panel-edge",
										"aria-label": "Notes width",
										onDraggingChange: (active) => r.gesturing = active
									});
									$$renderer.push("<!--]-->");
								} else {
									$$renderer.push("<!--[!-->");
									$$renderer.push("<!--]-->");
								}
								$$renderer.push(` `);
								if (Pane) {
									$$renderer.push("<!--[-->");
									Pane($$renderer, {
										order: 2,
										defaultSize: wanted(),
										minSize: minPanel(),
										maxSize: maxPanel(),
										onResize: resized,
										children: ($$renderer) => {
											$$renderer.push(`<aside class="notes svelte-we66k2" aria-label="Review panel" data-chrome="notes">`);
											CommentsPanel($$renderer, { r });
											$$renderer.push(`<!----></aside>`);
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
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
				$$renderer.push(` `);
				if (notes() && !docked()) {
					$$renderer.push(`<!--[0--><aside class="notes temporary svelte-we66k2" aria-label="Review panel" data-chrome="notes">`);
					CommentsPanel($$renderer, { r });
					$$renderer.push(`<!----></aside>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></main>`);
			}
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
export { Workspace as t };

