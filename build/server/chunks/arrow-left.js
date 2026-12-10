import { Mt as clsx, Rt as run, Vt as escape_html, a as derived, d as spread_props, dt as snapshot, f as stringify, i as bind_props, jt as attr, l as props_id, n as attr_style, r as attributes, s as ensure_array_like, t as attr_class } from "./server2.js";
import { B as boolToStr, C as getBitsConfig, E as PresenceManager, G as getDataTransitionAttrs, H as createBitsAttrs, I as HOME, J as attachRef, K as watch, L as PAGE_DOWN, M as ARROW_LEFT, N as ARROW_RIGHT, O as isElementOrSVGElement, P as ARROW_UP, R as PAGE_UP, S as resolveDirProp, T as noop, V as boolToTrueOrUndef, W as getDataOpenClosed, X as getWindow, Y as DOMContext, _ as Dismissible_layer, at as boxFrom, ct as isWritableBox, et as mergeProps, f as Scroll_lock, ft as SvelteMap, g as Escape_layer, it as boxFlatten, j as ARROW_DOWN, k as isHTMLElement, lt as isWritableSymbol, m as Focus_scope, ot as boxWith, p as Text_selection_layer, q as Context, rt as BoxSymbol, st as isBox, t as Chevron_right, ut as toReadonlyBox, w as createId, x as Portal, z as boolToEmptyStrOrUndef } from "./chevron-right.js";
import "./index-server.js";
import { n as toast } from "./toast-state.svelte.js";
import { i as Icon, r as cn, t as REVIEWER } from "./state.svelte.js";
import { a as Label, c as Textarea, d as buttonVariants, f as registerBitAgent, i as Tip, l as Input, m as afterSleep, o as Checkbox, p as cssEscape, r as Chevron_left, s as Check, u as Button } from "./Pickers.js";
import { a as tcode, c as Empty, d as tv, f as Empty_header, l as Empty_title, n as ago, o as userColor, p as Empty_description, r as api, s as Badge, t as COLORS, u as Empty_media } from "./util.js";
// node_modules/svelte-toolbelt/dist/box/box.svelte.js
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
box.from = boxFrom;
box.with = boxWith;
box.flatten = boxFlatten;
box.readonly = toReadonlyBox;
box.isBox = isBox;
box.isWritableBox = isWritableBox;
// node_modules/bits-ui/dist/internal/locale.js
/**
* Detects the text direction in the element.
* @returns {Direction} The text direction ('ltr' for left-to-right or 'rtl' for right-to-left).
*/
function getElemDirection(elem) {
	return window.getComputedStyle(elem).getPropertyValue("direction");
}
// node_modules/bits-ui/dist/internal/get-directional-keys.js
var FIRST_KEYS = [
	ARROW_DOWN,
	PAGE_UP,
	HOME
];
var LAST_KEYS = [
	ARROW_UP,
	PAGE_DOWN,
	"End"
];
[...FIRST_KEYS, ...LAST_KEYS];
/**
* A utility function that returns the next key based on the direction and orientation.
*/
function getNextKey(dir = "ltr", orientation = "horizontal") {
	return {
		horizontal: dir === "rtl" ? ARROW_LEFT : ARROW_RIGHT,
		vertical: ARROW_DOWN
	}[orientation];
}
/**
* A utility function that returns the previous key based on the direction and orientation.
*/
function getPrevKey(dir = "ltr", orientation = "horizontal") {
	return {
		horizontal: dir === "rtl" ? ARROW_RIGHT : ARROW_LEFT,
		vertical: ARROW_UP
	}[orientation];
}
/**
* A utility function that returns the next and previous keys based on the direction
* and orientation.
*/
function getDirectionalKeys(dir = "ltr", orientation = "horizontal") {
	if (!["ltr", "rtl"].includes(dir)) dir = "ltr";
	if (!["horizontal", "vertical"].includes(orientation)) orientation = "horizontal";
	return {
		nextKey: getNextKey(dir, orientation),
		prevKey: getPrevKey(dir, orientation)
	};
}
// node_modules/bits-ui/dist/internal/roving-focus-group.js
var RovingFocusGroup = class {
	#opts;
	#currentTabStopId = box(null);
	constructor(opts) {
		this.#opts = opts;
	}
	getCandidateNodes() {
		return [];
	}
	/**
	* Excludes candidates whose closest `[rootAttr]` ancestor is a nested root
	* rather than `rootNode` itself.
	*/
	#ownCandidates(rootNode, candidates) {
		const rootAttr = this.#opts.rootAttr;
		if (!rootAttr) return candidates;
		const rootSelector = `[${rootAttr}]`;
		return candidates.filter((node) => node.closest(rootSelector) === rootNode);
	}
	focusFirstCandidate() {
		const items = this.getCandidateNodes();
		if (!items.length) return;
		items[0]?.focus();
	}
	handleKeydown(node, e, both = false) {
		const rootNode = this.#opts.rootNode.current;
		if (!rootNode || !node) return;
		const items = this.getCandidateNodes();
		if (!items.length) return;
		const currentIndex = items.indexOf(node);
		const { nextKey, prevKey } = getDirectionalKeys(getElemDirection(rootNode), this.#opts.orientation.current);
		const loop = this.#opts.loop.current;
		const keyToIndex = {
			[nextKey]: currentIndex + 1,
			[prevKey]: currentIndex - 1,
			[HOME]: 0,
			["End"]: items.length - 1
		};
		if (both) {
			const altNextKey = nextKey === "ArrowDown" ? ARROW_RIGHT : ARROW_DOWN;
			const altPrevKey = prevKey === "ArrowUp" ? ARROW_LEFT : ARROW_UP;
			keyToIndex[altNextKey] = currentIndex + 1;
			keyToIndex[altPrevKey] = currentIndex - 1;
		}
		let itemIndex = keyToIndex[e.key];
		if (itemIndex === void 0) return;
		e.preventDefault();
		if (itemIndex < 0 && loop) itemIndex = items.length - 1;
		else if (itemIndex === items.length && loop) itemIndex = 0;
		const itemToFocus = items[itemIndex];
		if (!itemToFocus) return;
		itemToFocus.focus();
		this.#currentTabStopId.current = itemToFocus.id;
		this.#opts.onCandidateFocus?.(itemToFocus);
		return itemToFocus;
	}
	getTabIndex(node) {
		const items = this.getCandidateNodes();
		const anyActive = this.#currentTabStopId.current !== null;
		if (node && !anyActive && items[0] === node) {
			this.#currentTabStopId.current = node.id;
			return 0;
		} else if (node?.id === this.#currentTabStopId.current) return 0;
		return -1;
	}
	setCurrentTabStopId(id) {
		this.#currentTabStopId.current = id;
	}
	focusCurrentTabStop() {
		const currentTabStopId = this.#currentTabStopId.current;
		if (!currentTabStopId) return;
		const currentTabStop = this.#opts.rootNode.current?.querySelector(`#${cssEscape(currentTabStopId)}`);
		if (!currentTabStop || !isHTMLElement(currentTabStop)) return;
		currentTabStop.focus();
	}
};
// node_modules/bits-ui/dist/bits/dialog/dialog.svelte.js
var dialogAttrs = createBitsAttrs({
	component: "dialog",
	parts: [
		"content",
		"trigger",
		"overlay",
		"title",
		"description",
		"close",
		"cancel",
		"action"
	]
});
var DialogRootContext = new Context("Dialog.Root | AlertDialog.Root");
var DialogRootState = class DialogRootState {
	static create(opts) {
		const parent = DialogRootContext.getOr(null);
		return DialogRootContext.set(new DialogRootState(opts, parent));
	}
	opts;
	triggerNode = null;
	contentNode = null;
	overlayNode = null;
	descriptionNode = null;
	contentId = void 0;
	titleId = void 0;
	triggerId = void 0;
	descriptionId = void 0;
	cancelNode = null;
	nestedOpenCount = 0;
	depth;
	parent;
	contentPresence;
	overlayPresence;
	constructor(opts, parent) {
		this.opts = opts;
		this.parent = parent;
		this.depth = parent ? parent.depth + 1 : 0;
		this.handleOpen = this.handleOpen.bind(this);
		this.handleClose = this.handleClose.bind(this);
		this.contentPresence = new PresenceManager({
			ref: boxWith(() => this.contentNode),
			open: this.opts.open,
			enabled: true,
			onComplete: () => {
				this.opts.onOpenChangeComplete.current(this.opts.open.current);
			}
		});
		this.overlayPresence = new PresenceManager({
			ref: boxWith(() => this.overlayNode),
			open: this.opts.open,
			enabled: true
		});
		watch(() => this.opts.open.current, (isOpen) => {
			if (!this.parent) return;
			if (isOpen) this.parent.incrementNested();
			else this.parent.decrementNested();
		}, { lazy: true });
		registerBitAgent(this, {
			component: this.opts.variant.current,
			getElements: () => [...this.opts.open.current && this.contentNode ? [this.contentNode] : [], this.triggerNode],
			getState: () => ({ open: this.opts.open.current }),
			getText: () => {
				if (!this.opts.open.current || !this.contentNode) return [];
				const doc = this.contentNode.ownerDocument;
				return [this.titleId ? doc.getElementById(this.titleId) : null, this.descriptionNode];
			},
			pressTarget: {
				getContainer: () => this.contentNode,
				exposeButtons: true,
				open: () => this.handleOpen()
			},
			actions: {
				setOpen: (open) => {
					if (open) this.handleOpen();
					else this.handleClose();
				},
				open: () => this.handleOpen(),
				close: () => this.handleClose()
			}
		});
	}
	handleOpen() {
		if (this.opts.open.current) return;
		this.opts.open.current = true;
	}
	handleClose() {
		if (!this.opts.open.current) return;
		this.opts.open.current = false;
	}
	getBitsAttr = (part) => {
		return dialogAttrs.getAttr(part, this.opts.variant.current);
	};
	incrementNested() {
		this.nestedOpenCount++;
		this.parent?.incrementNested();
	}
	decrementNested() {
		if (this.nestedOpenCount === 0) return;
		this.nestedOpenCount--;
		this.parent?.decrementNested();
	}
	#sharedProps = derived(() => ({ "data-state": getDataOpenClosed(this.opts.open.current) }));
	get sharedProps() {
		return this.#sharedProps();
	}
	set sharedProps($$value) {
		return this.#sharedProps($$value);
	}
};
var DialogActionState = class DialogActionState {
	static create(opts) {
		return new DialogActionState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(this.opts.ref);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("action")]: "",
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var DialogTitleState = class DialogTitleState {
	static create(opts) {
		return new DialogTitleState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.root.titleId = this.opts.id.current;
		this.attachment = attachRef(this.opts.ref);
		watch.pre(() => this.opts.id.current, (id) => {
			this.root.titleId = id;
		});
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: "heading",
		"aria-level": this.opts.level.current,
		[this.root.getBitsAttr("title")]: "",
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var DialogDescriptionState = class DialogDescriptionState {
	static create(opts) {
		return new DialogDescriptionState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.root.descriptionId = this.opts.id.current;
		this.attachment = attachRef(this.opts.ref, (v) => {
			this.root.descriptionNode = v;
		});
		watch.pre(() => this.opts.id.current, (id) => {
			this.root.descriptionId = id;
		});
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("description")]: "",
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var DialogContentState = class DialogContentState {
	static create(opts) {
		return new DialogContentState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(this.opts.ref, (v) => {
			this.root.contentNode = v;
			this.root.contentId = v?.id;
		});
	}
	#snippetProps = derived(() => ({ open: this.root.opts.open.current }));
	get snippetProps() {
		return this.#snippetProps();
	}
	set snippetProps($$value) {
		return this.#snippetProps($$value);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		role: this.root.opts.variant.current === "alert-dialog" ? "alertdialog" : "dialog",
		"aria-modal": "true",
		"aria-describedby": this.root.descriptionId,
		"aria-labelledby": this.root.titleId,
		[this.root.getBitsAttr("content")]: "",
		style: {
			pointerEvents: "auto",
			outline: this.root.opts.variant.current === "alert-dialog" ? "none" : void 0,
			"--bits-dialog-depth": this.root.depth,
			"--bits-dialog-nested-count": this.root.nestedOpenCount,
			contain: "layout style"
		},
		tabindex: this.root.opts.variant.current === "alert-dialog" ? -1 : void 0,
		"data-nested-open": boolToEmptyStrOrUndef(this.root.nestedOpenCount > 0),
		"data-nested": boolToEmptyStrOrUndef(this.root.parent !== null),
		...getDataTransitionAttrs(this.root.contentPresence.transitionStatus),
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
	get shouldRender() {
		return this.root.contentPresence.shouldRender;
	}
};
var DialogOverlayState = class DialogOverlayState {
	static create(opts) {
		return new DialogOverlayState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(this.opts.ref, (v) => this.root.overlayNode = v);
	}
	#snippetProps = derived(() => ({ open: this.root.opts.open.current }));
	get snippetProps() {
		return this.#snippetProps();
	}
	set snippetProps($$value) {
		return this.#snippetProps($$value);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("overlay")]: "",
		style: {
			pointerEvents: "auto",
			"--bits-dialog-depth": this.root.depth,
			"--bits-dialog-nested-count": this.root.nestedOpenCount
		},
		"data-nested-open": boolToEmptyStrOrUndef(this.root.nestedOpenCount > 0),
		"data-nested": boolToEmptyStrOrUndef(this.root.parent !== null),
		...getDataTransitionAttrs(this.root.overlayPresence.transitionStatus),
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
	get shouldRender() {
		return this.root.overlayPresence.shouldRender;
	}
};
var AlertDialogCancelState = class AlertDialogCancelState {
	static create(opts) {
		return new AlertDialogCancelState(opts, DialogRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(this.opts.ref, (v) => this.root.cancelNode = v);
		this.onclick = this.onclick.bind(this);
		this.onkeydown = this.onkeydown.bind(this);
	}
	onclick(e) {
		if (this.opts.disabled.current) return;
		if (e.button > 0) return;
		this.root.handleClose();
	}
	onkeydown(e) {
		if (this.opts.disabled.current) return;
		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			this.root.handleClose();
		}
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("cancel")]: "",
		onclick: this.onclick,
		onkeydown: this.onkeydown,
		tabindex: 0,
		disabled: this.opts.disabled.current,
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog.svelte
function Alert_dialog$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, onOpenChange = noop, onOpenChangeComplete = noop, children } = $$props;
		DialogRootState.create({
			variant: boxWith(() => "alert-dialog"),
			open: boxWith(() => open, (v) => {
				open = v;
				onOpenChange(v);
			}),
			onOpenChangeComplete: boxWith(() => onOpenChangeComplete)
		});
		children?.($$renderer);
		$$renderer.push(`<!---->`);
		bind_props($$props, { open });
	});
}
// node_modules/bits-ui/dist/bits/dialog/components/dialog-title.svelte
function Dialog_title($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, child, children, level = 2, $$slots, $$events, ...restProps } = $$props;
		const titleState = DialogTitleState.create({
			id: boxWith(() => id),
			level: boxWith(() => level),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, titleState.props));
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
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-action.svelte
function Alert_dialog_action$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const actionState = DialogActionState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, actionState.props));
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
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-cancel.svelte
function Alert_dialog_cancel$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, children, child, disabled = false, $$slots, $$events, ...restProps } = $$props;
		const cancelState = AlertDialogCancelState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v),
			disabled: boxWith(() => Boolean(disabled))
		});
		const mergedProps = derived(() => mergeProps(restProps, cancelState.props));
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
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-content.svelte
function Alert_dialog_content$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), children, child, ref = null, forceMount = false, interactOutsideBehavior = "ignore", onCloseAutoFocus = noop, onEscapeKeydown = noop, onOpenAutoFocus = noop, onInteractOutside = noop, preventScroll = true, preventOverflowTextSelection = true, trapFocus = true, restoreScrollDelay = null, preventBodyPointerEvents = true, $$slots, $$events, ...restProps } = $$props;
		const contentState = DialogContentState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const blockPointer = () => preventBodyPointerEvents || !contentState.root.overlayNode;
		const mergedProps = derived(() => mergeProps(restProps, contentState.props));
		if (contentState.shouldRender || forceMount) {
			$$renderer.push("<!--[0-->");
			{
				function focusScope($$renderer, { props: focusScopeProps }) {
					Escape_layer($$renderer, spread_props([mergedProps(), {
						enabled: contentState.root.opts.open.current,
						ref: contentState.opts.ref,
						onEscapeKeydown: (e) => {
							onEscapeKeydown(e);
							if (e.defaultPrevented) return;
							contentState.root.handleClose();
						},
						children: ($$renderer) => {
							Dismissible_layer($$renderer, spread_props([mergedProps(), {
								ref: contentState.opts.ref,
								enabled: contentState.root.opts.open.current,
								interactOutsideBehavior,
								onInteractOutside: (e) => {
									onInteractOutside(e);
									if (e.defaultPrevented) return;
									contentState.root.handleClose();
								},
								children: ($$renderer) => {
									Text_selection_layer($$renderer, spread_props([mergedProps(), {
										preventOverflowTextSelection,
										ref: contentState.opts.ref,
										enabled: contentState.root.opts.open.current,
										children: ($$renderer) => {
											if (child) {
												$$renderer.push("<!--[0-->");
												if (contentState.root.opts.open.current) {
													$$renderer.push("<!--[0-->");
													Scroll_lock($$renderer, {
														preventScroll,
														restoreScrollDelay,
														blockPointer
													});
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]--> `);
												child($$renderer, {
													props: mergeProps(mergedProps(), focusScopeProps),
													...contentState.snippetProps
												});
												$$renderer.push(`<!---->`);
											} else {
												$$renderer.push("<!--[-1-->");
												Scroll_lock($$renderer, {
													preventScroll,
													blockPointer
												});
												$$renderer.push(`<!----> <div${attributes({ ...mergeProps(mergedProps(), focusScopeProps) })}>`);
												children?.($$renderer);
												$$renderer.push(`<!----></div>`);
											}
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									}]));
								},
								$$slots: { default: true }
							}]));
						},
						$$slots: { default: true }
					}]));
				}
				Focus_scope($$renderer, {
					ref: contentState.opts.ref,
					loop: true,
					trapFocus,
					enabled: contentState.root.opts.open.current,
					onCloseAutoFocus,
					onOpenAutoFocus: (e) => {
						onOpenAutoFocus(e);
						if (e.defaultPrevented) return;
						e.preventDefault();
						const node = contentState.opts.ref.current;
						afterSleep(0, () => {
							if (node?.isConnected) node.focus();
						});
					},
					focusScope,
					$$slots: { focusScope: true }
				});
			}
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/dialog/components/dialog-overlay.svelte
function Dialog_overlay($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), forceMount = false, child, children, ref = null, $$slots, $$events, ...restProps } = $$props;
		const overlayState = DialogOverlayState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, overlayState.props));
		if (overlayState.shouldRender || forceMount) {
			$$renderer.push("<!--[0-->");
			if (child) {
				$$renderer.push("<!--[0-->");
				child($$renderer, {
					props: mergeProps(mergedProps()),
					...overlayState.snippetProps
				});
				$$renderer.push(`<!---->`);
			} else {
				$$renderer.push(`<!--[-1--><div${attributes({ ...mergeProps(mergedProps()) })}>`);
				children?.($$renderer, overlayState.snippetProps);
				$$renderer.push(`<!----></div>`);
			}
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/dialog/components/dialog-description.svelte
function Dialog_description($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), children, child, ref = null, $$slots, $$events, ...restProps } = $$props;
		const descriptionState = DialogDescriptionState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, descriptionState.props));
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
// node_modules/bits-ui/dist/internal/arrays.js
/**
* Checks if the given index is valid for the given array.
*
* @param index - The index to check
* @param arr - The array to check
*/
function isValidIndex(index, arr) {
	return index >= 0 && index < arr.length;
}
// node_modules/bits-ui/dist/internal/svelte-resize-observer.svelte.js
var pools = /* @__PURE__ */ new WeakMap();
function getPool(targetWindow) {
	let pool = pools.get(targetWindow);
	if (pool) return pool;
	const callbacksByNode = /* @__PURE__ */ new WeakMap();
	pool = {
		observer: new targetWindow.ResizeObserver((entries) => {
			for (const entry of entries) {
				const callbacks = callbacksByNode.get(entry.target);
				if (!callbacks) continue;
				for (const callback of [...callbacks]) callback();
			}
		}),
		callbacksByNode,
		targetCount: 0
	};
	pools.set(targetWindow, pool);
	return pool;
}
/**
* Observes `node` for size changes, returning a function that stops observing.
*
* Like a dedicated `ResizeObserver`, the callback fires once shortly after subscribing.
*/
function observeResize(node, callback) {
	const targetWindow = getWindow(node);
	const pool = getPool(targetWindow);
	let callbacks = pool.callbacksByNode.get(node);
	if (callbacks === void 0) {
		callbacks = /* @__PURE__ */ new Set();
		pool.callbacksByNode.set(node, callbacks);
		pool.targetCount++;
	} else pool.observer.unobserve(node);
	callbacks.add(callback);
	pool.observer.observe(node);
	return () => {
		const current = pool.callbacksByNode.get(node);
		if (!current) return;
		current.delete(callback);
		if (current.size) return;
		pool.callbacksByNode.delete(node);
		pool.observer.unobserve(node);
		if (--pool.targetCount > 0) return;
		pool.observer.disconnect();
		pools.delete(targetWindow);
	};
}
var SvelteResizeObserver = class {
	#node;
	#onResize;
	#measure;
	/**
	* `onResize` runs a frame after the report, so its state writes can't resize observed nodes
	* mid-delivery. Layout reads belong in `measure`, which runs in the report while layout is
	* clean; in the frame, the DOM may have changed again and reading forces a layout.
	* `measure` runs inside the shared delivery loop, so it must not throw: a throw would stop
	* delivery to every later subscriber in that window.
	*/
	constructor(node, onResize, measure) {
		this.#node = node;
		this.#onResize = onResize;
		this.#measure = measure;
		this.handler = this.handler.bind(this);
	}
	handler() {
		let rAF = 0;
		const _node = this.#node();
		if (!_node) return;
		const targetWindow = getWindow(_node);
		const unobserve = observeResize(_node, () => {
			this.#measure?.();
			targetWindow.cancelAnimationFrame(rAF);
			rAF = targetWindow.requestAnimationFrame(this.#onResize);
		});
		return () => {
			targetWindow.cancelAnimationFrame(rAF);
			unobserve();
		};
	}
};
// node_modules/bits-ui/dist/bits/slider/helpers.js
function getRangeStyles(direction, min, max) {
	const styles = { position: "absolute" };
	if (direction === "lr") {
		styles.left = `${min}%`;
		styles.right = `${max}%`;
	} else if (direction === "rl") {
		styles.right = `${min}%`;
		styles.left = `${max}%`;
	} else if (direction === "bt") {
		styles.bottom = `${min}%`;
		styles.top = `${max}%`;
	} else {
		styles.top = `${min}%`;
		styles.bottom = `${max}%`;
	}
	return styles;
}
function getThumbStyles(direction, thumbPos) {
	const styles = { position: "absolute" };
	if (direction === "lr") {
		styles.left = `${thumbPos}%`;
		styles.translate = "-50% 0";
	} else if (direction === "rl") {
		styles.right = `${thumbPos}%`;
		styles.translate = "50% 0";
	} else if (direction === "bt") {
		styles.bottom = `${thumbPos}%`;
		styles.translate = "0 50%";
	} else {
		styles.top = `${thumbPos}%`;
		styles.translate = "0 -50%";
	}
	return styles;
}
function getTickStyles(direction, tickPosition, offsetPercentage) {
	const style = { position: "absolute" };
	if (direction === "lr") {
		style.left = `${tickPosition}%`;
		style.translate = `${offsetPercentage}% 0`;
	} else if (direction === "rl") {
		style.right = `${tickPosition}%`;
		style.translate = `${-offsetPercentage}% 0`;
	} else if (direction === "bt") {
		style.bottom = `${tickPosition}%`;
		style.translate = `0 ${-offsetPercentage}%`;
	} else {
		style.top = `${tickPosition}%`;
		style.translate = `0 ${offsetPercentage}%`;
	}
	return style;
}
/**
* Gets the number of decimal places in a number
*/
function getDecimalPlaces(num) {
	if (Math.floor(num) === num) return 0;
	const str = num.toString();
	if (str.indexOf(".") !== -1 && str.indexOf("e-") === -1) return str.split(".")[1].length;
	else if (str.indexOf("e-") !== -1) {
		const parts = str.split("e-");
		return parseInt(parts[1], 10);
	}
	return 0;
}
/**
* Rounds a number to the specified number of decimal places
*/
function roundToPrecision(num, precision) {
	const factor = Math.pow(10, precision);
	return Math.round(num * factor) / factor;
}
/**
* Normalizes step to always be a sorted array of valid values within min/max range
*/
function normalizeSteps(step, min, max) {
	if (typeof step === "number") {
		if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step) || step <= 0) throw new Error(`Slider requires finite \`min\` and \`max\` values and a finite \`step\` greater than 0. Received min=${min}, max=${max}, step=${step}.`);
		const difference = max - min;
		let count = Math.ceil(difference / step);
		const precision = getDecimalPlaces(step);
		const factor = Math.pow(10, precision);
		if (Math.round(difference * factor) % Math.round(step * factor) === 0) count++;
		const steps = [];
		for (let i = 0; i < count; i++) {
			const roundedValue = roundToPrecision(min + i * step, precision);
			steps.push(roundedValue);
		}
		return steps;
	}
	return [...new Set(step)].filter((value) => value >= min && value <= max).sort((a, b) => a - b);
}
/**
* Snaps a value to the nearest step in a custom steps array
*/
function snapValueToCustomSteps(value, steps) {
	if (steps.length === 0) return value;
	let closest = steps[0];
	let minDistance = Math.abs(value - closest);
	for (const step of steps) {
		const distance = Math.abs(value - step);
		if (distance < minDistance) {
			minDistance = distance;
			closest = step;
		}
	}
	return closest;
}
/**
* Gets the next/previous step value for keyboard navigation
*/
function getAdjacentStepValue(currentValue, steps, direction) {
	const currentIndex = steps.indexOf(currentValue);
	if (currentIndex === -1) return snapValueToCustomSteps(currentValue, steps);
	if (direction === "next") return currentIndex < steps.length - 1 ? steps[currentIndex + 1] : currentValue;
	else return currentIndex > 0 ? steps[currentIndex - 1] : currentValue;
}
// node_modules/bits-ui/dist/internal/math.js
function linearScale(domain, range, clamp = true) {
	const [d0, d1] = domain;
	const [r0, r1] = range;
	const slope = (r1 - r0) / (d1 - d0);
	return (x) => {
		const result = r0 + slope * (x - d0);
		if (!clamp) return result;
		if (result > Math.max(r0, r1)) return Math.max(r0, r1);
		if (result < Math.min(r0, r1)) return Math.min(r0, r1);
		return result;
	};
}
// node_modules/bits-ui/dist/bits/slider/slider.svelte.js
var sliderAttrs = createBitsAttrs({
	component: "slider",
	parts: [
		"root",
		"thumb",
		"range",
		"tick",
		"tick-label",
		"thumb-label"
	]
});
var SliderRootContext = new Context("Slider.Root");
var SliderBaseRootState = class {
	opts;
	attachment;
	isActive = false;
	#layoutVersion = 0;
	#direction = derived(() => {
		if (this.opts.orientation.current === "horizontal") return this.opts.dir.current === "rtl" ? "rl" : "lr";
		else return this.opts.dir.current === "rtl" ? "tb" : "bt";
	});
	get direction() {
		return this.#direction();
	}
	set direction($$value) {
		return this.#direction($$value);
	}
	#normalizedSteps = derived(() => {
		return normalizeSteps(this.opts.step.current, this.opts.min.current, this.opts.max.current);
	});
	get normalizedSteps() {
		return this.#normalizedSteps();
	}
	set normalizedSteps($$value) {
		return this.#normalizedSteps($$value);
	}
	domContext;
	constructor(opts) {
		this.opts = opts;
		this.attachment = attachRef(opts.ref);
		this.domContext = new DOMContext(this.opts.ref);
		new SvelteResizeObserver(() => this.opts.ref.current, this.#handleLayoutChange);
	}
	#handleLayoutChange = () => {
		this.#layoutVersion += 1;
	};
	isThumbActive(_index) {
		return this.isActive;
	}
	#touchAction = derived(() => {
		if (this.opts.disabled.current) return void 0;
		return this.opts.orientation.current === "horizontal" ? "pan-y" : "pan-x";
	});
	getAllThumbs = () => {
		const node = this.opts.ref.current;
		if (!node) return [];
		return Array.from(node.querySelectorAll(sliderAttrs.selector("thumb")));
	};
	getThumbScale = () => {
		const trackPadding = this.opts.trackPadding?.current;
		if (trackPadding !== void 0 && trackPadding > 0) return [trackPadding, 100 - trackPadding];
		if (this.opts.thumbPositioning.current === "exact") return [0, 100];
		this.#layoutVersion;
		const isVertical = this.opts.orientation.current === "vertical";
		const activeThumb = this.getAllThumbs()[0];
		const thumbSize = isVertical ? activeThumb?.offsetHeight : activeThumb?.offsetWidth;
		if (thumbSize === void 0 || Number.isNaN(thumbSize) || thumbSize === 0) return [0, 100];
		const trackSize = isVertical ? this.opts.ref.current?.offsetHeight : this.opts.ref.current?.offsetWidth;
		if (trackSize === void 0 || Number.isNaN(trackSize) || trackSize === 0) return [0, 100];
		const percentPadding = thumbSize / 2 / trackSize * 100;
		return [percentPadding, 100 - percentPadding];
	};
	getPositionFromValue = (thumbValue) => {
		return this.getValueToPosition()(thumbValue);
	};
	/**
	* Returns a function that maps a value to its position. The thumb scale is
	* measured once, so mapping many values (e.g. every tick) does not query
	* and measure the DOM for each of them.
	*/
	getValueToPosition = () => {
		return linearScale([this.opts.min.current, this.opts.max.current], this.getThumbScale());
	};
	#props = derived(() => ({
		id: this.opts.id.current,
		"data-orientation": this.opts.orientation.current,
		"data-disabled": boolToEmptyStrOrUndef(this.opts.disabled.current),
		style: { touchAction: this.#touchAction() },
		[sliderAttrs.root]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var SliderSingleRootState = class extends SliderBaseRootState {
	opts;
	isMulti = false;
	constructor(opts) {
		super(opts);
		this.opts = opts;
		watch([
			() => this.opts.step.current,
			() => this.opts.min.current,
			() => this.opts.max.current,
			() => this.opts.value.current
		], ([step, min, max, value]) => {
			const steps = normalizeSteps(step, min, max);
			const isValidValue = (v) => {
				return steps.includes(v);
			};
			const gcv = (v) => {
				return snapValueToCustomSteps(v, steps);
			};
			if (!isValidValue(value)) this.opts.value.current = gcv(value);
		});
		registerBitAgent(this, {
			component: "slider",
			getElements: () => [this.opts.ref.current, ...this.getAllThumbs()],
			isDisabled: () => this.opts.disabled.current,
			getState: () => ({
				value: this.opts.value.current,
				min: this.opts.min.current,
				max: this.opts.max.current,
				step: this.opts.step.current
			}),
			actions: {
				setValue: (val) => {
					if (this.opts.disabled.current) return;
					const num = Number(val);
					if (Number.isNaN(num)) throw new Error(`Expected a number for slider, got "${String(val)}".`);
					const clamped = Math.max(this.opts.min.current, Math.min(this.opts.max.current, num));
					this.updateValue(clamped);
					this.opts.onValueCommit.current(this.opts.value.current);
				},
				increment: () => {
					if (this.opts.disabled.current) return;
					const next = getAdjacentStepValue(this.opts.value.current, this.normalizedSteps, "next");
					this.updateValue(next);
					this.opts.onValueCommit.current(this.opts.value.current);
				},
				decrement: () => {
					if (this.opts.disabled.current) return;
					const next = getAdjacentStepValue(this.opts.value.current, this.normalizedSteps, "prev");
					this.updateValue(next);
					this.opts.onValueCommit.current(this.opts.value.current);
				}
			}
		});
	}
	isTickValueSelected = (tickValue) => {
		return this.opts.value.current === tickValue;
	};
	applyPosition({ clientXY, start, end }) {
		const min = this.opts.min.current;
		const max = this.opts.max.current;
		const val = (clientXY - start) / (end - start) * (max - min) + min;
		if (val < min) this.updateValue(min);
		else if (val > max) this.updateValue(max);
		else {
			const newValue = snapValueToCustomSteps(val, this.normalizedSteps);
			this.updateValue(newValue);
		}
	}
	updateValue = (newValue) => {
		this.opts.value.current = snapValueToCustomSteps(newValue, this.normalizedSteps);
	};
	handlePointerMove = (e) => {
		if (!this.isActive || this.opts.disabled.current) return;
		e.preventDefault();
		e.stopPropagation();
		const sliderNode = this.opts.ref.current;
		const activeThumb = this.getAllThumbs()[0];
		if (!sliderNode || !activeThumb) return;
		activeThumb.focus();
		const { left, right, top, bottom } = sliderNode.getBoundingClientRect();
		if (this.direction === "lr") this.applyPosition({
			clientXY: e.clientX,
			start: left,
			end: right
		});
		else if (this.direction === "rl") this.applyPosition({
			clientXY: e.clientX,
			start: right,
			end: left
		});
		else if (this.direction === "bt") this.applyPosition({
			clientXY: e.clientY,
			start: bottom,
			end: top
		});
		else if (this.direction === "tb") this.applyPosition({
			clientXY: e.clientY,
			start: top,
			end: bottom
		});
	};
	handlePointerDown = (e) => {
		if (e.button !== 0 || this.opts.disabled.current) return;
		const sliderNode = this.opts.ref.current;
		const closestThumb = this.getAllThumbs()[0];
		if (!closestThumb || !sliderNode) return;
		const target = e.composedPath()[0] ?? e.target;
		if (!isElementOrSVGElement(target) || !sliderNode.contains(target)) return;
		e.preventDefault();
		closestThumb.focus();
		this.isActive = true;
		this.handlePointerMove(e);
	};
	handlePointerUp = () => {
		if (this.opts.disabled.current) return;
		if (this.isActive) this.opts.onValueCommit.current(run(() => this.opts.value.current));
		this.isActive = false;
	};
	#thumbsPropsArr = derived(() => {
		const currValue = this.opts.value.current;
		return Array.from({ length: 1 }, () => {
			const thumbValue = currValue;
			const thumbPosition = this.getPositionFromValue(thumbValue);
			const style = getThumbStyles(this.direction, thumbPosition);
			return {
				role: "slider",
				"aria-valuemin": this.opts.min.current,
				"aria-valuemax": this.opts.max.current,
				"aria-valuenow": thumbValue,
				"aria-disabled": boolToStr(this.opts.disabled.current),
				"aria-orientation": this.opts.orientation.current,
				"data-value": thumbValue,
				"data-orientation": this.opts.orientation.current,
				style,
				[sliderAttrs.thumb]: ""
			};
		});
	});
	get thumbsPropsArr() {
		return this.#thumbsPropsArr();
	}
	set thumbsPropsArr($$value) {
		return this.#thumbsPropsArr($$value);
	}
	#thumbsRenderArr = derived(() => {
		return this.thumbsPropsArr.map((_, i) => i);
	});
	get thumbsRenderArr() {
		return this.#thumbsRenderArr();
	}
	set thumbsRenderArr($$value) {
		return this.#thumbsRenderArr($$value);
	}
	#ticksPropsArr = derived(() => {
		const steps = this.normalizedSteps;
		const currValue = this.opts.value.current;
		const valueToPosition = this.getValueToPosition();
		return steps.map((tickValue, i) => {
			const tickPosition = valueToPosition(tickValue);
			const isFirst = i === 0;
			const isLast = i === steps.length - 1;
			const offsetPercentage = isFirst ? 0 : isLast ? -100 : -50;
			const style = getTickStyles(this.direction, tickPosition, offsetPercentage);
			const bounded = tickValue <= currValue;
			return {
				"data-disabled": boolToEmptyStrOrUndef(this.opts.disabled.current),
				"data-orientation": this.opts.orientation.current,
				"data-bounded": bounded ? "" : void 0,
				"data-value": tickValue,
				"data-selected": this.isTickValueSelected(tickValue) ? "" : void 0,
				style,
				[sliderAttrs.tick]: ""
			};
		});
	});
	get ticksPropsArr() {
		return this.#ticksPropsArr();
	}
	set ticksPropsArr($$value) {
		return this.#ticksPropsArr($$value);
	}
	#ticksRenderArr = derived(() => {
		return this.ticksPropsArr.map((_, i) => i);
	});
	get ticksRenderArr() {
		return this.#ticksRenderArr();
	}
	set ticksRenderArr($$value) {
		return this.#ticksRenderArr($$value);
	}
	#tickItemsArr = derived(() => {
		return this.ticksPropsArr.map((tick, i) => ({
			value: tick["data-value"],
			index: i
		}));
	});
	get tickItemsArr() {
		return this.#tickItemsArr();
	}
	set tickItemsArr($$value) {
		return this.#tickItemsArr($$value);
	}
	#thumbItemsArr = derived(() => {
		return [{
			value: this.opts.value.current,
			index: 0
		}];
	});
	get thumbItemsArr() {
		return this.#thumbItemsArr();
	}
	set thumbItemsArr($$value) {
		return this.#thumbItemsArr($$value);
	}
	snippetProps = createSnippetProps(this);
};
var SliderMultiRootState = class extends SliderBaseRootState {
	opts;
	isMulti = true;
	activeThumb = null;
	currentThumbIdx = 0;
	constructor(opts) {
		super(opts);
		this.opts = opts;
		watch([
			() => this.opts.step.current,
			() => this.opts.min.current,
			() => this.opts.max.current,
			() => this.opts.value.current
		], ([step, min, max, value]) => {
			const steps = normalizeSteps(step, min, max);
			const isValidValue = (v) => {
				return steps.includes(v);
			};
			const gcv = (v) => {
				return snapValueToCustomSteps(v, steps);
			};
			if (value.some((v) => !isValidValue(v))) this.opts.value.current = value.map(gcv);
		});
		registerBitAgent(this, {
			component: "slider",
			getElements: () => [this.opts.ref.current, ...this.getAllThumbs()],
			isDisabled: () => this.opts.disabled.current,
			getState: () => ({
				value: [...this.opts.value.current],
				min: this.opts.min.current,
				max: this.opts.max.current,
				step: this.opts.step.current,
				multiple: true
			}),
			actions: { setValue: (val) => {
				if (this.opts.disabled.current) return;
				if (!Array.isArray(val)) throw new Error("Expected an array of numbers for multi-thumb slider.");
				const expectedLength = this.opts.value.current.length;
				if (expectedLength > 0 && val.length !== expectedLength) throw new Error(`Expected ${expectedLength} values for slider, got ${val.length}.`);
				const nums = val.map((v) => {
					const n = Number(v);
					if (Number.isNaN(n)) throw new Error(`Expected number in slider array, got "${String(v)}".`);
					return snapValueToCustomSteps(Math.max(this.opts.min.current, Math.min(this.opts.max.current, n)), this.normalizedSteps);
				});
				this.opts.value.current = this.opts.autoSort.current ? [...nums].sort((a, b) => a - b) : nums;
				this.opts.onValueCommit.current([...this.opts.value.current]);
			} }
		});
	}
	isTickValueSelected = (tickValue) => {
		return this.opts.value.current.includes(tickValue);
	};
	isThumbActive(index) {
		return this.isActive && this.activeThumb?.idx === index;
	}
	applyPosition({ clientXY, activeThumbIdx, start, end }) {
		const min = this.opts.min.current;
		const max = this.opts.max.current;
		const val = (clientXY - start) / (end - start) * (max - min) + min;
		if (val < min) this.updateValue(min, activeThumbIdx);
		else if (val > max) this.updateValue(max, activeThumbIdx);
		else {
			const newValue = snapValueToCustomSteps(val, this.normalizedSteps);
			this.updateValue(newValue, activeThumbIdx);
		}
	}
	#getClosestThumb = (e) => {
		const thumbs = this.getAllThumbs();
		if (!thumbs.length) return;
		for (const thumb of thumbs) thumb.blur();
		const distances = thumbs.map((thumb) => {
			if (this.opts.orientation.current === "horizontal") {
				const { left, right } = thumb.getBoundingClientRect();
				return Math.abs(e.clientX - (left + right) / 2);
			} else {
				const { top, bottom } = thumb.getBoundingClientRect();
				return Math.abs(e.clientY - (top + bottom) / 2);
			}
		});
		const node = thumbs[distances.indexOf(Math.min(...distances))];
		return {
			node,
			idx: thumbs.indexOf(node)
		};
	};
	handlePointerMove = (e) => {
		if (!this.isActive || this.opts.disabled.current) return;
		e.preventDefault();
		e.stopPropagation();
		const sliderNode = this.opts.ref.current;
		const activeThumb = this.activeThumb;
		if (!sliderNode || !activeThumb) return;
		activeThumb.node.focus();
		const { left, right, top, bottom } = sliderNode.getBoundingClientRect();
		const direction = this.direction;
		if (direction === "lr") this.applyPosition({
			clientXY: e.clientX,
			activeThumbIdx: activeThumb.idx,
			start: left,
			end: right
		});
		else if (direction === "rl") this.applyPosition({
			clientXY: e.clientX,
			activeThumbIdx: activeThumb.idx,
			start: right,
			end: left
		});
		else if (direction === "bt") this.applyPosition({
			clientXY: e.clientY,
			activeThumbIdx: activeThumb.idx,
			start: bottom,
			end: top
		});
		else if (direction === "tb") this.applyPosition({
			clientXY: e.clientY,
			activeThumbIdx: activeThumb.idx,
			start: top,
			end: bottom
		});
	};
	handlePointerDown = (e) => {
		if (e.button !== 0 || this.opts.disabled.current) return;
		const sliderNode = this.opts.ref.current;
		const closestThumb = this.#getClosestThumb(e);
		if (!closestThumb || !sliderNode) return;
		const target = e.composedPath()[0] ?? e.target;
		if (!isElementOrSVGElement(target) || !sliderNode.contains(target)) return;
		e.preventDefault();
		this.activeThumb = closestThumb;
		closestThumb.node.focus();
		this.isActive = true;
		this.handlePointerMove(e);
	};
	handlePointerUp = () => {
		if (this.opts.disabled.current) return;
		if (this.isActive) this.opts.onValueCommit.current(run(() => this.opts.value.current));
		this.isActive = false;
	};
	getAllThumbs = () => {
		const node = this.opts.ref.current;
		if (!node) return [];
		return Array.from(node.querySelectorAll(sliderAttrs.selector("thumb")));
	};
	updateValue = (thumbValue, idx) => {
		const currValue = this.opts.value.current;
		if (!currValue.length) {
			this.opts.value.current.push(thumbValue);
			return;
		}
		if (currValue[idx] === thumbValue) return;
		const newValue = [...currValue];
		if (!isValidIndex(idx, newValue)) return;
		const direction = newValue[idx] > thumbValue ? -1 : 1;
		const swap = () => {
			const diffIndex = idx + direction;
			newValue[idx] = newValue[diffIndex];
			newValue[diffIndex] = thumbValue;
			const thumbs = this.getAllThumbs();
			if (!thumbs.length) return;
			thumbs[diffIndex]?.focus();
			this.activeThumb = {
				node: thumbs[diffIndex],
				idx: diffIndex
			};
		};
		if (this.opts.autoSort.current && (direction === -1 && thumbValue < newValue[idx - 1] || direction === 1 && thumbValue > newValue[idx + 1])) {
			swap();
			this.opts.value.current = newValue;
			return;
		}
		newValue[idx] = snapValueToCustomSteps(thumbValue, this.normalizedSteps);
		this.opts.value.current = newValue;
	};
	#thumbsPropsArr = derived(() => {
		const currValue = this.opts.value.current;
		return Array.from({ length: currValue.length || 1 }, (_, i) => {
			const currThumb = run(() => this.currentThumbIdx);
			if (currThumb < currValue.length) run(() => {
				this.currentThumbIdx = currThumb + 1;
			});
			const thumbValue = currValue[i];
			const thumbPosition = this.getPositionFromValue(thumbValue ?? 0);
			const style = getThumbStyles(this.direction, thumbPosition);
			return {
				role: "slider",
				"aria-valuemin": this.opts.min.current,
				"aria-valuemax": this.opts.max.current,
				"aria-valuenow": thumbValue,
				"aria-disabled": boolToStr(this.opts.disabled.current),
				"aria-orientation": this.opts.orientation.current,
				"data-value": thumbValue,
				"data-orientation": this.opts.orientation.current,
				style,
				[sliderAttrs.thumb]: ""
			};
		});
	});
	get thumbsPropsArr() {
		return this.#thumbsPropsArr();
	}
	set thumbsPropsArr($$value) {
		return this.#thumbsPropsArr($$value);
	}
	#thumbsRenderArr = derived(() => {
		return this.thumbsPropsArr.map((_, i) => i);
	});
	get thumbsRenderArr() {
		return this.#thumbsRenderArr();
	}
	set thumbsRenderArr($$value) {
		return this.#thumbsRenderArr($$value);
	}
	#ticksPropsArr = derived(() => {
		const steps = this.normalizedSteps;
		const currValue = this.opts.value.current;
		const valueToPosition = this.getValueToPosition();
		return steps.map((tickValue, i) => {
			const tickPosition = valueToPosition(tickValue);
			const isFirst = i === 0;
			const isLast = i === steps.length - 1;
			const offsetPercentage = isFirst ? 0 : isLast ? -100 : -50;
			const style = getTickStyles(this.direction, tickPosition, offsetPercentage);
			const bounded = currValue.length === 1 ? tickValue <= currValue[0] : currValue[0] <= tickValue && tickValue <= currValue[currValue.length - 1];
			return {
				"data-disabled": boolToEmptyStrOrUndef(this.opts.disabled.current),
				"data-orientation": this.opts.orientation.current,
				"data-bounded": bounded ? "" : void 0,
				"data-value": tickValue,
				style,
				[sliderAttrs.tick]: ""
			};
		});
	});
	get ticksPropsArr() {
		return this.#ticksPropsArr();
	}
	set ticksPropsArr($$value) {
		return this.#ticksPropsArr($$value);
	}
	#ticksRenderArr = derived(() => {
		return this.ticksPropsArr.map((_, i) => i);
	});
	get ticksRenderArr() {
		return this.#ticksRenderArr();
	}
	set ticksRenderArr($$value) {
		return this.#ticksRenderArr($$value);
	}
	#tickItemsArr = derived(() => {
		return this.ticksPropsArr.map((tick, i) => ({
			value: tick["data-value"],
			index: i
		}));
	});
	get tickItemsArr() {
		return this.#tickItemsArr();
	}
	set tickItemsArr($$value) {
		return this.#tickItemsArr($$value);
	}
	#thumbItemsArr = derived(() => {
		return this.opts.value.current.map((value, index) => ({
			value,
			index
		}));
	});
	get thumbItemsArr() {
		return this.#thumbItemsArr();
	}
	set thumbItemsArr($$value) {
		return this.#thumbItemsArr($$value);
	}
	snippetProps = createSnippetProps(this);
};
function createSnippetProps(root) {
	return {
		get ticks() {
			return root.ticksRenderArr;
		},
		get thumbs() {
			return root.thumbsRenderArr;
		},
		get tickItems() {
			return root.tickItemsArr;
		},
		get thumbItems() {
			return root.thumbItemsArr;
		}
	};
}
var SliderRootState = class {
	static create(opts) {
		const { type, ...rest } = opts;
		const rootState = type === "single" ? new SliderSingleRootState(rest) : new SliderMultiRootState(rest);
		return SliderRootContext.set(rootState);
	}
};
var VALID_SLIDER_KEYS = [
	ARROW_LEFT,
	ARROW_RIGHT,
	ARROW_UP,
	ARROW_DOWN,
	HOME,
	"End"
];
var SliderRangeState = class SliderRangeState {
	static create(opts) {
		return new SliderRangeState(opts, SliderRootContext.get());
	}
	opts;
	root;
	attachment;
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(opts.ref);
	}
	#rangeStyles = derived(() => {
		if (Array.isArray(this.root.opts.value.current)) {
			const min = this.root.opts.value.current.length > 1 ? this.root.getPositionFromValue(Math.min(...this.root.opts.value.current) ?? 0) : 0;
			const max = 100 - this.root.getPositionFromValue(Math.max(...this.root.opts.value.current) ?? 0);
			return {
				position: "absolute",
				...getRangeStyles(this.root.direction, min, max)
			};
		} else {
			const trackPadding = this.root.opts.trackPadding?.current;
			const currentValue = this.root.opts.value.current;
			const maxValue = this.root.opts.max.current;
			const min = 0;
			const max = trackPadding !== void 0 && trackPadding > 0 && currentValue === maxValue ? 0 : 100 - this.root.getPositionFromValue(currentValue);
			return {
				position: "absolute",
				...getRangeStyles(this.root.direction, min, max)
			};
		}
	});
	get rangeStyles() {
		return this.#rangeStyles();
	}
	set rangeStyles($$value) {
		return this.#rangeStyles($$value);
	}
	#props = derived(() => ({
		id: this.opts.id.current,
		"data-orientation": this.root.opts.orientation.current,
		"data-disabled": boolToEmptyStrOrUndef(this.root.opts.disabled.current),
		style: this.rangeStyles,
		[sliderAttrs.range]: "",
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
var SliderThumbState = class SliderThumbState {
	static create(opts) {
		return new SliderThumbState(opts, SliderRootContext.get());
	}
	opts;
	root;
	attachment;
	#isDisabled = derived(() => this.root.opts.disabled.current || this.opts.disabled.current);
	constructor(opts, root) {
		this.opts = opts;
		this.root = root;
		this.attachment = attachRef(opts.ref);
		this.onkeydown = this.onkeydown.bind(this);
	}
	#updateValue(newValue) {
		if (this.root.isMulti) this.root.updateValue(newValue, this.opts.index.current);
		else this.root.updateValue(newValue);
	}
	onkeydown(e) {
		if (this.#isDisabled()) return;
		const currNode = this.opts.ref.current;
		if (!currNode) return;
		const thumbs = this.root.getAllThumbs();
		if (!thumbs.length) return;
		const idx = thumbs.indexOf(currNode);
		if (this.root.isMulti) this.root.currentThumbIdx = idx;
		if (!VALID_SLIDER_KEYS.includes(e.key)) return;
		e.preventDefault();
		const min = this.root.opts.min.current;
		const max = this.root.opts.max.current;
		const value = this.root.opts.value.current;
		const thumbValue = Array.isArray(value) ? value[idx] : value;
		const orientation = this.root.opts.orientation.current;
		const direction = this.root.direction;
		const steps = this.root.normalizedSteps;
		switch (e.key) {
			case HOME:
				this.#updateValue(min);
				break;
			case "End":
				this.#updateValue(max);
				break;
			case ARROW_LEFT:
				if (orientation !== "horizontal") break;
				if (e.metaKey) {
					const newValue = direction === "rl" ? max : min;
					this.#updateValue(newValue);
				} else {
					const newValue = getAdjacentStepValue(thumbValue, steps, direction === "rl" ? "next" : "prev");
					this.#updateValue(newValue);
				}
				break;
			case ARROW_RIGHT:
				if (orientation !== "horizontal") break;
				if (e.metaKey) {
					const newValue = direction === "rl" ? min : max;
					this.#updateValue(newValue);
				} else {
					const newValue = getAdjacentStepValue(thumbValue, steps, direction === "rl" ? "prev" : "next");
					this.#updateValue(newValue);
				}
				break;
			case ARROW_UP:
				if (e.metaKey) {
					const newValue = direction === "tb" ? min : max;
					this.#updateValue(newValue);
				} else {
					const newValue = getAdjacentStepValue(thumbValue, steps, direction === "tb" ? "prev" : "next");
					this.#updateValue(newValue);
				}
				break;
			case ARROW_DOWN: if (e.metaKey) {
				const newValue = direction === "tb" ? max : min;
				this.#updateValue(newValue);
			} else {
				const newValue = getAdjacentStepValue(thumbValue, steps, direction === "tb" ? "next" : "prev");
				this.#updateValue(newValue);
			}
		}
		this.root.opts.onValueCommit.current(this.root.opts.value.current);
	}
	#props = derived(() => ({
		...this.root.thumbsPropsArr[this.opts.index.current],
		id: this.opts.id.current,
		onkeydown: this.onkeydown,
		"data-active": this.root.isThumbActive(this.opts.index.current) ? "" : void 0,
		"data-disabled": boolToEmptyStrOrUndef(this.opts.disabled.current || this.root.opts.disabled.current),
		tabindex: this.opts.disabled.current || this.root.opts.disabled.current ? -1 : 0,
		...this.attachment
	}));
	get props() {
		return this.#props();
	}
	set props($$value) {
		return this.#props($$value);
	}
};
// node_modules/bits-ui/dist/bits/slider/components/slider.svelte
function Slider$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, value = void 0, type, onValueChange = noop, onValueCommit = noop, disabled = false, min: minProp, max: maxProp, step = 1, dir, autoSort = true, orientation = "horizontal", thumbPositioning = "contain", trackPadding, $$slots, $$events, ...restProps } = $$props;
		const min = derived(() => {
			if (minProp !== void 0) return minProp;
			if (Array.isArray(step)) return Math.min(...step);
			return 0;
		});
		const max = derived(() => {
			if (maxProp !== void 0) return maxProp;
			if (Array.isArray(step)) return Math.max(...step);
			return 100;
		});
		function handleDefaultValue() {
			if (value !== void 0) return;
			if (type === "single") return min();
			return [];
		}
		handleDefaultValue();
		watch.pre(() => value, () => {
			handleDefaultValue();
		});
		const rootState = SliderRootState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v),
			value: boxWith(() => value, (v) => {
				value = v;
				onValueChange(v);
			}),
			onValueCommit: boxWith(() => onValueCommit),
			disabled: boxWith(() => disabled),
			min: boxWith(() => min()),
			max: boxWith(() => max()),
			step: boxWith(() => step),
			dir: resolveDirProp(() => dir),
			autoSort: boxWith(() => autoSort),
			orientation: boxWith(() => orientation),
			thumbPositioning: boxWith(() => thumbPositioning),
			type: run(() => type),
			trackPadding: boxWith(() => trackPadding)
		});
		const config = getBitsConfig();
		const mergedProps = derived(() => mergeProps(restProps, rootState.props, { dir: dir ?? config.dir.current }));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, {
				props: mergedProps(),
				...rootState.snippetProps
			});
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><span${attributes({ ...mergedProps() })}>`);
			children?.($$renderer, rootState.snippetProps);
			$$renderer.push(`<!----></span>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, {
			ref,
			value
		});
	});
}
// node_modules/bits-ui/dist/bits/slider/components/slider-range.svelte
function Slider_range($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, ref = null, id = createId(uid), $$slots, $$events, ...restProps } = $$props;
		const rangeState = SliderRangeState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, rangeState.props));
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
// node_modules/bits-ui/dist/bits/slider/components/slider-thumb.svelte
function Slider_thumb($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, ref = null, id = createId(uid), index, disabled = false, $$slots, $$events, ...restProps } = $$props;
		const thumbState = SliderThumbState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v),
			index: boxWith(() => index),
			disabled: boxWith(() => disabled)
		});
		const mergedProps = derived(() => mergeProps(restProps, thumbState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, {
				active: thumbState.root.isThumbActive(thumbState.opts.index.current),
				props: mergedProps()
			});
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><span${attributes({ ...mergedProps() })}>`);
			children?.($$renderer, { active: thumbState.root.isThumbActive(thumbState.opts.index.current) });
			$$renderer.push(`<!----></span>`);
		}
		$$renderer.push(`<!--]-->`);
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
var TabsRootContext = new Context("Tabs.Root");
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
		this.attachment = attachRef(opts.ref);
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
		this.attachment = attachRef(opts.ref);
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
		this.attachment = attachRef(opts.ref);
		watch([() => this.opts.id.current, () => this.opts.value.current], ([id, value]) => {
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
function getTabDataState(condition) {
	return condition ? "active" : "inactive";
}
// node_modules/bits-ui/dist/bits/tabs/components/tabs.svelte
function Tabs$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, value = "", onValueChange = noop, orientation = "horizontal", loop = true, activationMode = "automatic", disabled = false, children, child, $$slots, $$events, ...restProps } = $$props;
		const rootState = TabsRootState.create({
			id: boxWith(() => id),
			value: boxWith(() => value, (v) => {
				value = v;
				onValueChange(v);
			}),
			orientation: boxWith(() => orientation),
			loop: boxWith(() => loop),
			activationMode: boxWith(() => activationMode),
			disabled: boxWith(() => disabled),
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
		bind_props($$props, {
			ref,
			value
		});
	});
}
// node_modules/bits-ui/dist/bits/tabs/components/tabs-list.svelte
function Tabs_list$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { child, children, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const listState = TabsListState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, listState.props));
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
			id: boxWith(() => id),
			disabled: boxWith(() => disabled ?? false),
			value: boxWith(() => value),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, triggerState.props, { type }));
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
// node_modules/@lucide/svelte/dist/icons/x.svelte
var __iconData$17 = {
	"name": "x",
	"size": 24,
	"node": [["path", { "d": "M18 6 6 18" }], ["path", { "d": "m6 6 12 12" }]]
};
__iconData$17.node;
function X($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$17 }]));
}
// src/lib/components/ui/slider/slider.svelte
function Slider($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, value = void 0, orientation = "horizontal", class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			{
				function children($$renderer, { thumbItems }) {
					$$renderer.push(`<span data-slot="slider-track"${attr("data-orientation", orientation)}${attr_class(clsx(cn("bg-muted rounded-full data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5 relative grow overflow-hidden data-horizontal:w-full data-vertical:h-full")))}>`);
					if (Slider_range) {
						$$renderer.push("<!--[-->");
						Slider_range($$renderer, {
							"data-slot": "slider-range",
							class: cn("bg-primary absolute select-none data-horizontal:h-full data-vertical:w-full")
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
					$$renderer.push(`</span> <!--[-->`);
					const each_array = ensure_array_like(thumbItems);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let thumb = each_array[$$index];
						if (Slider_thumb) {
							$$renderer.push("<!--[-->");
							Slider_thumb($$renderer, {
								"data-slot": "slider-thumb",
								index: thumb.index,
								class: "border-primary ring-ring/50 size-4 rounded-full border bg-white shadow-sm transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50"
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					}
					$$renderer.push(`<!--]-->`);
				}
				if (Slider$1) {
					$$renderer.push("<!--[-->");
					Slider$1($$renderer, spread_props([
						{
							"data-slot": "slider",
							orientation,
							class: cn("data-vertical:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col", className)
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
							},
							children,
							$$slots: { default: true }
						}
					]));
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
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
// node_modules/@lucide/svelte/dist/icons/play.svelte
var __iconData$16 = {
	"name": "play",
	"size": 24,
	"node": [["path", { "d": "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }]]
};
__iconData$16.node;
function Play($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$16 }]));
}
// node_modules/@lucide/svelte/dist/icons/pause.svelte
var __iconData$15 = {
	"name": "pause",
	"size": 24,
	"node": [["rect", {
		"x": "14",
		"y": "3",
		"width": "5",
		"height": "18",
		"rx": "1"
	}], ["rect", {
		"x": "5",
		"y": "3",
		"width": "5",
		"height": "18",
		"rx": "1"
	}]]
};
__iconData$15.node;
function Pause($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$15 }]));
}
// node_modules/@lucide/svelte/dist/icons/volume-2.svelte
var __iconData$14 = {
	"name": "volume-2",
	"size": 24,
	"node": [
		["path", { "d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }],
		["path", { "d": "M16 9a5 5 0 0 1 0 6" }],
		["path", { "d": "M19.364 18.364a9 9 0 0 0 0-12.728" }]
	]
};
__iconData$14.node;
function Volume_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$14 }]));
}
// node_modules/@lucide/svelte/dist/icons/volume-1.svelte
var __iconData$13 = {
	"name": "volume-1",
	"size": 24,
	"node": [["path", { "d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }], ["path", { "d": "M16 9a5 5 0 0 1 0 6" }]]
};
__iconData$13.node;
function Volume_1($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$13 }]));
}
// node_modules/@lucide/svelte/dist/icons/volume-x.svelte
var __iconData$12 = {
	"name": "volume-x",
	"size": 24,
	"node": [
		["path", { "d": "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" }],
		["path", { "d": "m16.5 14.5 5-5" }],
		["path", { "d": "m16.5 9.5 5 5" }]
	]
};
__iconData$12.node;
function Volume_x($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$12 }]));
}
// node_modules/@lucide/svelte/dist/icons/maximize.svelte
var __iconData$11 = {
	"name": "maximize",
	"size": 24,
	"node": [
		["path", { "d": "M8 3H5a2 2 0 0 0-2 2v3" }],
		["path", { "d": "M21 8V5a2 2 0 0 0-2-2h-3" }],
		["path", { "d": "M3 16v3a2 2 0 0 0 2 2h3" }],
		["path", { "d": "M16 21h3a2 2 0 0 0 2-2v-3" }]
	]
};
__iconData$11.node;
function Maximize($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$11 }]));
}
// src/lib/components/review/Transport.svelte
var SPEEDS = [
	{
		r: .25,
		c: "text-sky-400",
		on: "bg-sky-500 text-white"
	},
	{
		r: .5,
		c: "text-sky-300",
		on: "bg-sky-400 text-neutral-950"
	},
	{
		r: 1,
		c: "text-foreground",
		on: "bg-foreground text-background"
	},
	{
		r: 1.5,
		c: "text-amber-300",
		on: "bg-amber-400 text-neutral-950"
	},
	{
		r: 2,
		c: "text-orange-400",
		on: "bg-orange-500 text-neutral-950"
	},
	{
		r: 4,
		c: "text-red-400",
		on: "bg-red-500 text-white"
	}
];
function Transport($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { videos, fps, duration, time = 0, paused = true, markers = [], onmarker, fullscreenEl, audio, extra } = $$props;
		let rate = 1;
		let volume = 80;
		let muted = false;
		let volFlash = false;
		const volShown = derived(() => volFlash);
		const master = derived(() => videos[0]);
		const D = derived(() => duration || master()?.duration || 0);
		const near = (t) => Math.abs(t - time) < .5 / fps + .02;
		function seek(t) {
			for (const v of videos) v.currentTime = Math.max(0, Math.min(t, (v.duration || D()) - .001));
			time = master()?.currentTime ?? t;
		}
		function pause() {
			for (const v of videos) v.pause();
		}
		function toggle() {
			if (master()?.paused) for (const v of videos) v.play().catch(() => {});
			else pause();
		}
		function step(dt) {
			pause();
			seek((master()?.currentTime ?? 0) + dt);
		}
		function fullscreen() {
			if (document.fullscreenElement) document.exitFullscreen();
			else fullscreenEl?.requestFullscreen().catch(() => {});
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="bg-card border-t px-5 pt-2 pb-3"><div class="relative h-9 cursor-pointer touch-none select-none"><div class="bg-muted absolute inset-x-0 top-6 h-2 rounded-full"></div> <div class="bg-primary absolute top-6 left-0 h-2 rounded-full"${attr_style(`width:${stringify(D() ? 100 * time / D() : 0)}%`)}></div> <!--[-->`);
			const each_array = ensure_array_like(markers);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let m = each_array[$$index];
				$$renderer.push(`<div class="absolute top-0 -translate-x-1/2"${attr_style(`left:${stringify(D() ? 100 * m.t / D() : 0)}%`)}>`);
				Tip($$renderer, {
					text: m.title ?? m.label,
					children: ($$renderer) => {
						$$renderer.push(`<button data-marker=""${attr_class(`flex size-5 items-center justify-center rounded-full border-2 border-[var(--card)] text-[11px] font-bold text-neutral-900 transition hover:scale-125 ${m.dim ? "opacity-35" : ""} ${near(m.t) ? "ring-2 ring-white" : ""}`)}${attr_style(`background:${stringify(m.color)}`)}${attr("aria-label", m.title)}>${escape_html(m.label)}</button>`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div>`);
			}
			$$renderer.push(`<!--]--> <div class="pointer-events-none absolute top-4.5 h-5 w-0.5 -translate-x-1/2 rounded bg-white"${attr_style(`left:${stringify(D() ? 100 * time / D() : 0)}%`)}></div></div> <div class="flex flex-wrap items-center gap-1.5">`);
			Tip($$renderer, {
				text: "Play / pause · Space",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "secondary",
						onclick: toggle,
						"aria-label": "Play or pause",
						children: ($$renderer) => {
							if (paused) {
								$$renderer.push("<!--[0-->");
								Play($$renderer, {});
							} else {
								$$renderer.push("<!--[-1-->");
								Pause($$renderer, {});
							}
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Tip($$renderer, {
				text: "Previous frame · ←",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						onclick: () => step(-1 / fps),
						"aria-label": "Previous frame",
						children: ($$renderer) => {
							Chevron_left($$renderer, {});
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Tip($$renderer, {
				text: "Next frame · →",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						onclick: () => step(1 / fps),
						"aria-label": "Next frame",
						children: ($$renderer) => {
							Chevron_right($$renderer, {});
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <span class="bg-muted ml-1 rounded-md px-2.5 py-1 font-mono text-sm tabular-nums">${escape_html(tcode(time, fps))}</span> <span class="text-muted-foreground font-mono text-sm tabular-nums">/ ${escape_html(tcode(D(), fps))}</span> <span class="flex-1"></span> `);
			extra?.($$renderer);
			$$renderer.push(`<!----> <div class="bg-muted/60 flex items-center rounded-lg p-0.5" role="radiogroup" aria-label="Speed"><!--[-->`);
			const each_array_1 = ensure_array_like(SPEEDS);
			for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
				let s = each_array_1[i];
				Tip($$renderer, {
					text: `${stringify(s.r)}x speed · ${stringify(i + 1)}`,
					children: ($$renderer) => {
						$$renderer.push(`<button role="radio"${attr("aria-checked", rate === s.r)}${attr_class(`h-8 min-w-11 rounded-sm px-2 font-mono text-sm font-semibold transition ${stringify(rate === s.r ? s.on : s.c + " hover:bg-muted")}`)}>${escape_html(s.r)}x</button>`);
					},
					$$slots: { default: true }
				});
			}
			$$renderer.push(`<!--]--></div> <div class="ml-1 flex items-center">`);
			Tip($$renderer, {
				text: muted ? "Unmute · M · scroll for volume" : "Mute · M · scroll for volume",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						onclick: () => muted = !muted,
						"aria-label": "Mute",
						children: ($$renderer) => {
							if (muted || volume === 0) {
								$$renderer.push("<!--[0-->");
								Volume_x($$renderer, {});
							} else if (volume < 50) {
								$$renderer.push("<!--[1-->");
								Volume_1($$renderer, {});
							} else {
								$$renderer.push("<!--[-1-->");
								Volume_2($$renderer, {});
							}
							$$renderer.push(`<!--]-->`);
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <div${attr_class(`flex items-center gap-2 overflow-hidden transition-all duration-200 ${volShown() ? "w-40 pr-1 pl-1 opacity-100" : "w-0 opacity-0"}`)}>`);
			Slider($$renderer, {
				type: "single",
				max: 100,
				step: 1,
				class: "w-28 shrink-0",
				"aria-label": "Volume",
				onValueChange: () => muted = false,
				get value() {
					return volume;
				},
				set value($$value) {
					volume = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <span class="text-muted-foreground w-9 shrink-0 font-mono text-sm tabular-nums">${escape_html(muted ? 0 : volume)}</span></div></div> `);
			Tip($$renderer, {
				text: "Full screen · F",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon",
						variant: "ghost",
						onclick: fullscreen,
						"aria-label": "Full screen",
						children: ($$renderer) => {
							Maximize($$renderer, {});
						},
						$$slots: { default: true }
					});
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
		bind_props($$props, {
			time,
			paused,
			seek,
			pause,
			toggle,
			step
		});
	});
}
// src/lib/client/draw.ts
var SIZES = [
	1,
	2,
	3,
	4
];
// src/lib/types.ts
var pinsOf = (c) => c.pins?.length ? c.pins : c.x !== null ? [{
	x: c.x,
	y: c.y,
	note: ""
}] : [];
var pinLabel = (n, i, count) => count > 1 ? `${n}${String.fromCharCode(97 + i)}` : String(n);
// src/lib/components/review/ReviewStage.svelte
function ReviewStage($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { src, poster, width, height, comments, numOf, composer, active = true, time, paused, fps, sel, filter = "all", video = void 0, onsize, ontoggle, onlock, onactivate, children } = $$props;
		$$renderer.push(`<div class="relative bg-black"${attr_style(`width:${stringify(width)}px;height:${stringify(height)}px`)}><video class="absolute inset-0 size-full"${attr("src", src)}${attr("poster", poster)} playsinline="" preload="auto"></video> <canvas${attr_class(`absolute inset-0 size-full touch-none ${composer.tool ? "cursor-crosshair" : "cursor-pointer"}`)}></canvas> `);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { video });
	});
}
// src/lib/components/ui/tabs/tabs-trigger.svelte
function Tabs_trigger($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Tabs_trigger$1) {
				$$renderer.push("<!--[-->");
				Tabs_trigger$1($$renderer, spread_props([
					{
						"data-slot": "tabs-trigger",
						class: cn("gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg:not([class*='size-'])]:size-4 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 relative inline-flex h-[calc(100%_-_1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0", "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent", "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground", "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-action.svelte
function Alert_dialog_action($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, variant = "default", size = "default", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog_action$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog_action$1($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-action",
						class: cn(buttonVariants({
							variant,
							size
						}), "", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-cancel.svelte
function Alert_dialog_cancel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, variant = "outline", size = "default", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog_cancel$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog_cancel$1($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-cancel",
						class: cn(buttonVariants({
							variant,
							size
						}), "", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-overlay.svelte
function Alert_dialog_overlay($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_overlay) {
				$$renderer.push("<!--[-->");
				Dialog_overlay($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-overlay",
						class: cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-portal.svelte
function Alert_dialog_portal($$renderer, $$props) {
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
// src/lib/components/ui/alert-dialog/alert-dialog-content.svelte
function Alert_dialog_content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, size = "default", portalProps, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			Alert_dialog_portal($$renderer, spread_props([portalProps, {
				children: ($$renderer) => {
					Alert_dialog_overlay($$renderer, {});
					$$renderer.push(`<!----> `);
					if (Alert_dialog_content$1) {
						$$renderer.push("<!--[-->");
						Alert_dialog_content$1($$renderer, spread_props([
							{
								"data-slot": "alert-dialog-content",
								"data-size": size,
								class: cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-6 rounded-xl p-6 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-description.svelte
function Alert_dialog_description($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_description) {
				$$renderer.push("<!--[-->");
				Dialog_description($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-description",
						class: cn("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog-footer.svelte
function Alert_dialog_footer($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "alert-dialog-footer",
			class: clsx(cn("flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-header.svelte
function Alert_dialog_header($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "alert-dialog-header",
			class: clsx(cn("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-title.svelte
function Alert_dialog_title($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_title) {
				$$renderer.push("<!--[-->");
				Dialog_title($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-title",
						class: cn("text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2", className)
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
// src/lib/components/ui/alert-dialog/alert-dialog.svelte
function Alert_dialog($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog$1($$renderer, spread_props([restProps, {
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
// node_modules/@lucide/svelte/dist/icons/rotate-ccw.svelte
var __iconData$10 = {
	"name": "rotate-ccw",
	"size": 24,
	"node": [["path", { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }], ["path", { "d": "M3 3v5h5" }]]
};
__iconData$10.node;
function Rotate_ccw($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$10 }]));
}
// node_modules/@lucide/svelte/dist/icons/trash.svelte
var __iconData$9 = {
	"name": "trash",
	"size": 24,
	"node": [
		["path", { "d": "M10 11v6" }],
		["path", { "d": "M14 11v6" }],
		["path", { "d": "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
		["path", { "d": "M3 6h18" }],
		["path", { "d": "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
	],
	"aliases": ["trash-2"]
};
__iconData$9.node;
function Trash($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$9 }]));
}
// node_modules/@lucide/svelte/dist/icons/pen-line.svelte
var __iconData$8 = {
	"name": "pen-line",
	"size": 24,
	"node": [["path", { "d": "M13 21h8" }], ["path", { "d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }]],
	"aliases": ["edit-3"]
};
__iconData$8.node;
function Pen_line($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$8 }]));
}
// node_modules/@lucide/svelte/dist/icons/map-pin.svelte
var __iconData$7 = {
	"name": "map-pin",
	"size": 24,
	"node": [["path", { "d": "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["circle", {
		"cx": "12",
		"cy": "10",
		"r": "3"
	}]]
};
__iconData$7.node;
function Map_pin($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$7 }]));
}
// node_modules/@lucide/svelte/dist/icons/bot.svelte
var __iconData$6 = {
	"name": "bot",
	"size": 24,
	"node": [
		["path", { "d": "M12 8V4H8" }],
		["rect", {
			"width": "16",
			"height": "12",
			"x": "4",
			"y": "8",
			"rx": "2"
		}],
		["path", { "d": "M2 14h2" }],
		["path", { "d": "M20 14h2" }],
		["path", { "d": "M15 13v2" }],
		["path", { "d": "M9 13v2" }]
	]
};
__iconData$6.node;
function Bot($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// src/lib/components/review/CommentCard.svelte
function CommentCard($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { c, num, fps, pid, selected = false, owner = false, old = false, tag = false, onselect, onupdated, ondeleted } = $$props;
		let mode = null;
		let text = "";
		let confirmDelete = false;
		const pins = derived(() => pinsOf(c));
		const canEdit = derived(() => owner || c.author === "Reviewer");
		const isAI = (n) => /claude|ai|bot/i.test(n);
		const patch = async (body) => onupdated(await api("PATCH", `/api/projects/${pid}/comments/${c.id}`, body));
		function open(m) {
			mode = m;
			text = m === "edit" ? c.text : "";
		}
		async function save() {
			const t = text.trim();
			if (!t) return;
			try {
				await patch(mode === "edit" ? {
					text: t,
					author: REVIEWER
				} : {
					reply: t,
					author: REVIEWER
				});
				mode = null;
			} catch (e) {
				toast.error(e.message);
			}
		}
		async function toggle() {
			try {
				await patch({
					status: c.status === "open" ? "resolved" : "open",
					author: REVIEWER
				});
			} catch (e) {
				toast.error(e.message);
			}
		}
		async function del() {
			try {
				await api("DELETE", `/api/projects/${pid}/comments/${c.id}`, {});
				ondeleted(c.id);
			} catch (e) {
				toast.error(e.message);
			}
		}
		function who($$renderer, name, small = false) {
			$$renderer.push(`<span${attr_class(`flex items-center justify-center rounded-full font-bold text-neutral-900 ${small ? "size-5 text-[11px]" : "size-7 text-sm"}`)}${attr_style(`background:${stringify(userColor(name))}`)}>`);
			if (isAI(name)) {
				$$renderer.push("<!--[0-->");
				Bot($$renderer, { class: small ? "size-3" : "size-4" });
			} else $$renderer.push(`<!--[-1-->${escape_html(name.trim().charAt(0).toUpperCase())}`);
			$$renderer.push(`<!--]--></span>`);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div${attr("data-comment", c.id)}${attr_class(`bg-muted/40 hover:border-border cursor-pointer rounded-xl border p-3.5 transition ${selected ? "border-primary! bg-primary/5" : "border-transparent"} ${c.status === "resolved" ? "opacity-60" : ""} ${old ? "border-border! border-dashed!" : ""}`)}><div class="flex items-center gap-2.5">`);
			who($$renderer, c.author);
			$$renderer.push(`<!----> <b class="font-semibold">${escape_html(c.author)}</b> <span class="text-muted-foreground text-sm"${attr("title", c.created)}>${escape_html(ago(c.created))}</span> <span class="flex-1"></span> `);
			if (old || tag) {
				$$renderer.push("<!--[0-->");
				Badge($$renderer, {
					variant: "outline",
					children: ($$renderer) => {
						$$renderer.push(`<!---->v${escape_html(c.v)}`);
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <span class="text-muted-foreground text-sm font-semibold">#${escape_html(num)}</span></div> <p class="mt-2.5 leading-relaxed break-words whitespace-pre-wrap"><button class="mr-2 font-mono text-sm font-semibold text-amber-400 hover:underline">${escape_html(tcode(c.t, fps))}</button> `);
			if (c.draw?.length) {
				$$renderer.push("<!--[0-->");
				Pen_line($$renderer, { class: "text-primary mr-1 inline size-4" });
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
			if (pins().length) {
				$$renderer.push("<!--[0-->");
				Map_pin($$renderer, { class: "text-primary mr-1 inline size-4" });
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->${escape_html(c.text)}`);
			if (c.edited) $$renderer.push(`<!--[0--><span class="text-muted-foreground text-sm">(edited)</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p> `);
			if (pins().some((q) => q.note)) {
				$$renderer.push(`<!--[0--><ul class="mt-2 grid gap-1"><!--[-->`);
				const each_array = ensure_array_like(pins());
				for (let i = 0, $$length = each_array.length; i < $$length; i++) {
					let q = each_array[i];
					if (q.note) $$renderer.push(`<!--[0--><li class="flex items-start gap-2"><span class="mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-bold text-neutral-900"${attr_style(`background:${stringify(userColor(c.author))}`)}>${escape_html(pinLabel(num, i, pins().length))}</span> <span class="break-words">${escape_html(q.note)}</span></li>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (c.replies?.length) {
				$$renderer.push(`<!--[0--><div class="border-border mt-3 ml-3 grid gap-2.5 border-l-2 pl-3.5"><!--[-->`);
				const each_array_1 = ensure_array_like(c.replies);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let r = each_array_1[$$index_1];
					$$renderer.push(`<div><div class="flex items-center gap-2 text-sm">`);
					who($$renderer, r.author, true);
					$$renderer.push(`<!----><b class="font-semibold">${escape_html(r.author)}</b><span class="text-muted-foreground">${escape_html(ago(r.created))}</span></div> <p class="mt-1 break-words whitespace-pre-wrap">${escape_html(r.text)}</p></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (mode) {
				$$renderer.push(`<!--[0--><div class="mt-3 grid gap-2">`);
				Textarea($$renderer, {
					rows: 2,
					class: "text-base",
					placeholder: mode === "reply" ? "Write a reply..." : "",
					onkeydown: (e) => {
						e.stopPropagation();
						if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save();
						if (e.key === "Escape") mode = null;
					},
					get value() {
						return text;
					},
					set value($$value) {
						text = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----> <div class="flex justify-end gap-2">`);
				Button($$renderer, {
					variant: "ghost",
					onclick: () => mode = null,
					children: ($$renderer) => {
						$$renderer.push(`<!---->Cancel`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				Button($$renderer, {
					onclick: save,
					disabled: !text.trim(),
					children: ($$renderer) => {
						$$renderer.push(`<!---->${escape_html(mode === "reply" ? "Reply" : "Save")}`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div></div>`);
			} else {
				$$renderer.push(`<!--[-1--><div class="text-muted-foreground mt-2.5 flex items-center gap-1">`);
				Button($$renderer, {
					size: "sm",
					variant: "ghost",
					onclick: () => open("reply"),
					children: ($$renderer) => {
						$$renderer.push(`<!---->Reply`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (canEdit()) {
					$$renderer.push("<!--[0-->");
					Button($$renderer, {
						size: "sm",
						variant: "ghost",
						onclick: () => open("edit"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Edit`);
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="flex-1"></span> `);
				Button($$renderer, {
					size: "sm",
					variant: "ghost",
					class: c.status === "open" ? "hover:text-emerald-400" : "",
					onclick: toggle,
					children: ($$renderer) => {
						if (c.status === "open") {
							$$renderer.push("<!--[0-->");
							Check($$renderer, {});
							$$renderer.push(`<!---->Resolve`);
						} else {
							$$renderer.push("<!--[-1-->");
							Rotate_ccw($$renderer, {});
							$$renderer.push(`<!---->Reopen`);
						}
						$$renderer.push(`<!--]-->`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> `);
				if (owner) {
					$$renderer.push("<!--[0-->");
					Tip($$renderer, {
						text: "Delete comment",
						children: ($$renderer) => {
							Button($$renderer, {
								size: "icon-sm",
								variant: "ghost",
								class: "hover:text-red-400",
								onclick: () => confirmDelete = true,
								"aria-label": "Delete",
								children: ($$renderer) => {
									Trash($$renderer, {});
								},
								$$slots: { default: true }
							});
						},
						$$slots: { default: true }
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (Alert_dialog) {
				$$renderer.push("<!--[-->");
				Alert_dialog($$renderer, {
					get open() {
						return confirmDelete;
					},
					set open($$value) {
						confirmDelete = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						if (Alert_dialog_content) {
							$$renderer.push("<!--[-->");
							Alert_dialog_content($$renderer, {
								children: ($$renderer) => {
									if (Alert_dialog_header) {
										$$renderer.push("<!--[-->");
										Alert_dialog_header($$renderer, {
											children: ($$renderer) => {
												if (Alert_dialog_title) {
													$$renderer.push("<!--[-->");
													Alert_dialog_title($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->Delete this comment?`);
														},
														$$slots: { default: true }
													});
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
												$$renderer.push(` `);
												if (Alert_dialog_description) {
													$$renderer.push("<!--[-->");
													Alert_dialog_description($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->The comment and its replies are deleted for everyone. This can't be undone.`);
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
									if (Alert_dialog_footer) {
										$$renderer.push("<!--[-->");
										Alert_dialog_footer($$renderer, {
											children: ($$renderer) => {
												if (Alert_dialog_cancel) {
													$$renderer.push("<!--[-->");
													Alert_dialog_cancel($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->Cancel`);
														},
														$$slots: { default: true }
													});
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
												$$renderer.push(` `);
												if (Alert_dialog_action) {
													$$renderer.push("<!--[-->");
													Alert_dialog_action($$renderer, {
														onclick: del,
														children: ($$renderer) => {
															$$renderer.push(`<!---->Delete`);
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
// node_modules/@lucide/svelte/dist/icons/move-up-right.svelte
var __iconData$5 = {
	"name": "move-up-right",
	"size": 24,
	"node": [["path", { "d": "M13 5h6v6" }], ["path", { "d": "M19 5 5 19" }]]
};
__iconData$5.node;
function Move_up_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/square.svelte
var __iconData$4 = {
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
__iconData$4.node;
function Square($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/circle.svelte
var __iconData$3 = {
	"name": "circle",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}]]
};
__iconData$3.node;
function Circle($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/undo-2.svelte
var __iconData$2 = {
	"name": "undo-2",
	"size": 24,
	"node": [["path", { "d": "M9 14 4 9l5-5" }], ["path", { "d": "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }]]
};
__iconData$2.node;
function Undo_2($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/message-square-dashed.svelte
var __iconData$1 = {
	"name": "message-square-dashed",
	"size": 24,
	"node": [
		["path", { "d": "M14 3h2" }],
		["path", { "d": "M16 19h-2" }],
		["path", { "d": "M2 12v-2" }],
		["path", { "d": "M2 16v5.286a.71.71 0 0 0 1.212.502l1.149-1.149" }],
		["path", { "d": "M20 19a2 2 0 0 0 2-2v-1" }],
		["path", { "d": "M22 10v2" }],
		["path", { "d": "M22 6V5a2 2 0 0 0-2-2" }],
		["path", { "d": "M4 3a2 2 0 0 0-2 2v1" }],
		["path", { "d": "M8 19h2" }],
		["path", { "d": "M8 3h2" }]
	]
};
__iconData$1.node;
function Message_square_dashed($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// src/lib/components/review/CommentsPanel.svelte
function CommentsPanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { project = void 0, asset, scope, current, target, targets, allVersions = void 0, fps, owner, composer, sel = null, time, filter = "all", onselect, onseek, onpause, ontarget } = $$props;
		let textarea = null;
		const numOf = (c) => project.comments.filter((x) => x.asset === c.asset && x.v === c.v).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created)).indexOf(c) + 1;
		const inScope = derived(() => project.comments.filter((c) => c.asset === asset.id && scope.includes(c.v)));
		const counts = derived(() => ({
			all: inScope().length,
			open: inScope().filter((c) => c.status === "open").length,
			resolved: inScope().filter((c) => c.status === "resolved").length
		}));
		const visible = derived(() => inScope().filter((c) => filter === "all" || c.status === filter).sort((a, b) => (a.v === current ? 0 : 1) - (b.v === current ? 0 : 1) || b.v - a.v || a.t - b.t || a.created.localeCompare(b.created)));
		const updated = (c) => {
			const i = project.comments.findIndex((x) => x.id === c.id);
			if (i >= 0) project.comments[i] = c;
		};
		const deleted = (id) => project.comments = project.comments.filter((c) => c.id !== id);
		const lock = () => {
			if (composer.at === null) {
				onpause();
				composer.at = time;
			}
		};
		async function send() {
			const text = composer.text.trim();
			const pins = composer.pins;
			if (!text && !pins.some((q) => q.note.trim())) {
				toast.error("Write the comment first");
				textarea?.focus();
				return;
			}
			try {
				const c = await api("POST", `/api/projects/${project.id}/comments`, {
					asset: asset.id,
					v: target,
					t: +(composer.at ?? time).toFixed(3),
					pins,
					draw: snapshot(composer.shapes),
					text,
					author: REVIEWER
				});
				if (!project.comments.some((x) => x.id === c.id)) project.comments.push(c);
				composer.text = "";
				composer.clear();
				composer.tool = null;
				if (filter === "resolved") filter = "all";
				sel = c.id;
				toast.success("Comment added");
			} catch (e) {
				toast.error(e.message);
			}
		}
		function focus() {
			textarea?.focus();
		}
		const tools = [
			{
				id: "pin",
				label: "Pins · click the frame to add one or more",
				icon: Map_pin
			},
			{
				id: "pen",
				label: "Draw freehand",
				icon: Pen_line
			},
			{
				id: "arrow",
				label: "Arrow",
				icon: Move_up_right
			},
			{
				id: "rect",
				label: "Box",
				icon: Square
			},
			{
				id: "ellipse",
				label: "Circle",
				icon: Circle
			}
		];
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<aside class="bg-card flex min-h-[60vh] min-w-0 flex-col border-t lg:min-h-0 lg:border-t-0 lg:border-l"><div class="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">`);
			if (Tabs) {
				$$renderer.push("<!--[-->");
				Tabs($$renderer, {
					get value() {
						return filter;
					},
					set value($$value) {
						filter = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						if (Tabs_list) {
							$$renderer.push("<!--[-->");
							Tabs_list($$renderer, {
								children: ($$renderer) => {
									if (Tabs_trigger) {
										$$renderer.push("<!--[-->");
										Tabs_trigger($$renderer, {
											value: "all",
											class: "text-sm",
											children: ($$renderer) => {
												$$renderer.push(`<!---->All ${escape_html(counts().all || "")}`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` `);
									if (Tabs_trigger) {
										$$renderer.push("<!--[-->");
										Tabs_trigger($$renderer, {
											value: "open",
											class: "text-sm",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Open ${escape_html(counts().open || "")}`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` `);
									if (Tabs_trigger) {
										$$renderer.push("<!--[-->");
										Tabs_trigger($$renderer, {
											value: "resolved",
											class: "text-sm",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Resolved ${escape_html(counts().resolved || "")}`);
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
			$$renderer.push(` <span class="flex-1"></span> `);
			if (allVersions !== void 0) {
				$$renderer.push("<!--[0-->");
				Tip($$renderer, {
					text: "Also show comments written on other versions",
					children: ($$renderer) => {
						$$renderer.push(`<div class="flex items-center gap-2">`);
						Checkbox($$renderer, {
							id: "allv",
							get checked() {
								return allVersions;
							},
							set checked($$value) {
								allVersions = $$value;
								$$settled = false;
							}
						});
						$$renderer.push(`<!----> `);
						Label($$renderer, {
							for: "allv",
							class: "text-muted-foreground text-sm font-normal",
							children: ($$renderer) => {
								$$renderer.push(`<!---->All versions`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div>`);
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="grid min-h-0 flex-1 content-start gap-2.5 overflow-y-auto p-3.5">`);
			const each_array = ensure_array_like(visible());
			if (each_array.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let c = each_array[$$index];
					CommentCard($$renderer, {
						c,
						num: numOf(c),
						fps,
						pid: project.id,
						selected: sel === c.id,
						owner,
						old: !targets && c.v !== current,
						tag: !!targets,
						onselect: () => onselect(c),
						onupdated: updated,
						ondeleted: deleted
					});
				}
			} else {
				$$renderer.push("<!--[!-->");
				if (Empty) {
					$$renderer.push("<!--[-->");
					Empty($$renderer, {
						class: "border border-dashed",
						children: ($$renderer) => {
							if (Empty_header) {
								$$renderer.push("<!--[-->");
								Empty_header($$renderer, {
									children: ($$renderer) => {
										if (Empty_media) {
											$$renderer.push("<!--[-->");
											Empty_media($$renderer, {
												variant: "icon",
												children: ($$renderer) => {
													Message_square_dashed($$renderer, {});
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(` `);
										if (Empty_title) {
											$$renderer.push("<!--[-->");
											Empty_title($$renderer, {
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(filter === "all" ? "No comments yet" : `No ${filter} comments`)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(` `);
										if (filter === "all") {
											$$renderer.push("<!--[0-->");
											if (Empty_description) {
												$$renderer.push("<!--[-->");
												Empty_description($$renderer, {
													children: ($$renderer) => {
														$$renderer.push(`<!---->Pause on a frame, drop pins or draw to mark it, and write below.`);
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
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
			}
			$$renderer.push(`<!--]--></div> <div class="grid gap-2.5 border-t p-3.5">`);
			if (targets) {
				$$renderer.push(`<!--[0--><div class="flex items-center gap-2 text-sm"><span class="text-muted-foreground">Comment on</span> <div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5"><!--[-->`);
				const each_array_1 = ensure_array_like(targets);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let n = each_array_1[$$index_1];
					$$renderer.push(`<button${attr_class(`h-7 rounded-sm px-3 font-semibold transition ${target === n ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`)}>v${escape_html(n)}</button>`);
				}
				$$renderer.push(`<!--]--></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="flex flex-wrap items-center gap-1.5"><div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5"><!--[-->`);
			const each_array_2 = ensure_array_like(tools);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let t = each_array_2[$$index_2];
				Tip($$renderer, {
					text: t.label,
					children: ($$renderer) => {
						$$renderer.push(`<button${attr_class(`flex size-8 items-center justify-center rounded-sm transition [&_svg]:size-4 ${composer.tool === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`)}${attr("aria-label", t.label)}${attr("aria-pressed", composer.tool === t.id)}>`);
						if (t.icon) {
							$$renderer.push("<!--[-->");
							t.icon($$renderer, {});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
						$$renderer.push(`</button>`);
					},
					$$slots: { default: true }
				});
			}
			$$renderer.push(`<!--]--></div> <div class="flex items-center gap-1"><!--[-->`);
			const each_array_3 = ensure_array_like(COLORS);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let col = each_array_3[$$index_3];
				Tip($$renderer, {
					text: "Colour",
					children: ($$renderer) => {
						$$renderer.push(`<button${attr_class(`size-6 rounded-full border-2 transition ${composer.color === col ? "border-foreground scale-110" : "border-transparent"}`)}${attr_style(`background:${stringify(col)}`)}${attr("aria-label", `Colour ${stringify(col)}`)}></button>`);
					},
					$$slots: { default: true }
				});
			}
			$$renderer.push(`<!--]--></div> <div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5"><!--[-->`);
			const each_array_4 = ensure_array_like(SIZES);
			for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
				let s = each_array_4[$$index_4];
				Tip($$renderer, {
					text: `Brush size ${stringify(s)}`,
					children: ($$renderer) => {
						$$renderer.push(`<button${attr_class(`flex size-8 items-center justify-center rounded-sm transition ${composer.size === s ? "bg-muted-foreground/30" : "hover:bg-muted"}`)}${attr("aria-label", `Brush size ${stringify(s)}`)}><span class="rounded-full"${attr_style(`width:${stringify(3 + s * 3)}px;height:${stringify(3 + s * 3)}px;background:${stringify(composer.color)}`)}></span></button>`);
					},
					$$slots: { default: true }
				});
			}
			$$renderer.push(`<!--]--></div> <span class="flex-1"></span> `);
			Tip($$renderer, {
				text: "Undo last mark · Ctrl+Z",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon-sm",
						variant: "ghost",
						disabled: !composer.marking,
						onclick: () => composer.undo(),
						"aria-label": "Undo",
						children: ($$renderer) => {
							Undo_2($$renderer, {});
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Tip($$renderer, {
				text: "Clear marks · Esc",
				children: ($$renderer) => {
					Button($$renderer, {
						size: "icon-sm",
						variant: "ghost",
						disabled: !composer.marking,
						onclick: () => composer.clear(),
						"aria-label": "Clear",
						children: ($$renderer) => {
							X($$renderer, {});
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div> `);
			if (composer.pins.length) {
				$$renderer.push(`<!--[0--><div class="grid max-h-40 gap-1.5 overflow-y-auto"><!--[-->`);
				const each_array_5 = ensure_array_like(composer.pins);
				for (let i = 0, $$length = each_array_5.length; i < $$length; i++) {
					let q = each_array_5[i];
					$$renderer.push(`<div class="flex items-center gap-2"><span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-neutral-900">${escape_html(String.fromCharCode(97 + i))}</span> `);
					Input($$renderer, {
						placeholder: `Note for pin ${String.fromCharCode(97 + i)} (optional)`,
						class: "h-8",
						onkeydown: (e) => e.stopPropagation(),
						get value() {
							return q.note;
						},
						set value($$value) {
							q.note = $$value;
							$$settled = false;
						}
					});
					$$renderer.push(`<!----> `);
					Tip($$renderer, {
						text: "Remove pin",
						children: ($$renderer) => {
							Button($$renderer, {
								size: "icon-sm",
								variant: "ghost",
								onclick: () => composer.removePin(i),
								"aria-label": "Remove pin",
								children: ($$renderer) => {
									X($$renderer, {});
								},
								$$slots: { default: true }
							});
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			Textarea($$renderer, {
				rows: 3,
				class: "text-base",
				placeholder: "Leave a comment...",
				onfocus: onpause,
				oninput: () => composer.text && lock(),
				onkeydown: (e) => {
					e.stopPropagation();
					if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send();
					if (e.key === "Escape") textarea?.blur();
				},
				get ref() {
					return textarea;
				},
				set ref($$value) {
					textarea = $$value;
					$$settled = false;
				},
				get value() {
					return composer.text;
				},
				set value($$value) {
					composer.text = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <div class="flex items-center gap-2">`);
			Tip($$renderer, {
				text: "The comment goes on this frame · click to jump back",
				children: ($$renderer) => {
					$$renderer.push(`<button class="bg-muted rounded-md px-2.5 py-1 font-mono text-sm font-semibold text-amber-400">${escape_html(tcode(composer.at ?? time, fps))}</button>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <span class="text-muted-foreground text-sm">${escape_html([composer.pins.length ? `${composer.pins.length} pin${composer.pins.length > 1 ? "s" : ""}` : "", composer.shapes.length ? `${composer.shapes.length} mark${composer.shapes.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "))}</span> <span class="flex-1"></span> `);
			Tip($$renderer, {
				text: "Send · Ctrl+Enter",
				children: ($$renderer) => {
					Button($$renderer, {
						onclick: send,
						children: ($$renderer) => {
							$$renderer.push(`<!---->Comment`);
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></div></aside>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, {
			project,
			allVersions,
			sel,
			filter,
			focus
		});
	});
}
// src/lib/client/composer.svelte.ts
var Composer = class {
	tool = null;
	color = COLORS[0];
	size = 2;
	pins = [];
	shapes = [];
	cur = null;
	at = null;
	text = "";
	#history = [];
	get marking() {
		return this.pins.length > 0 || this.shapes.length > 0 || !!this.cur;
	}
	addPin(x, y) {
		if (this.pins.length >= 20) return;
		this.pins.push({
			x,
			y,
			note: ""
		});
		this.#history.push("pin");
	}
	addShape(s) {
		this.shapes.push(s);
		this.#history.push("shape");
	}
	removePin(i) {
		this.pins.splice(i, 1);
		const k = this.#history.lastIndexOf("pin");
		if (k >= 0) this.#history.splice(k, 1);
	}
	undo() {
		const last = this.#history.pop();
		if (last === "pin") this.pins.pop();
		else if (last === "shape") this.shapes.pop();
		if (!this.marking && !this.text) this.at = null;
	}
	clear() {
		this.pins = [];
		this.shapes = [];
		this.cur = null;
		this.at = null;
		this.#history = [];
	}
};
// node_modules/@lucide/svelte/dist/icons/arrow-left.svelte
var __iconData = {
	"name": "arrow-left",
	"size": 24,
	"node": [["path", { "d": "m12 19-7-7 7-7" }], ["path", { "d": "M19 12H5" }]]
};
__iconData.node;
function Arrow_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Transport as a, ReviewStage as i, Composer as n, Volume_2 as o, CommentsPanel as r, Arrow_left as t };

//# sourceMappingURL=arrow-left.js.map