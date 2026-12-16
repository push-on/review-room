import { Bt as run, Nt as attr, Pt as clsx, Ut as escape_html, a as bind_props, c as ensure_array_like, f as spread_props, g as getContext, l as head, m as html, n as attr_style, o as derived, p as stringify, r as attributes, t as attr_class, u as props_id, v as setContext } from "../../chunks/server2.js";
import { A as Focus_scope, F as Escape_layer, H as noop$1, I as Dismissible_layer, O as Scroll_lock, _ as Input, i as Check, k as Text_selection_layer, n as Choice, s as MediaIcon, t as Search, tt as titlePrefix, v as X, z as Portal } from "../../chunks/search.js";
import { $t as bytes, Bt as SonnerState, Ht as toastState, Ut as cn, Vt as toast, X as mergeProps, Yt as STATUS, Zt as api, _ as createId, _t as panels, bt as resetLayout, ft as MediaQuery, gt as panelNames, ht as app, lt as Icon, mt as createSubscriber, n as buttonVariants, rn as stamp, rt as boxWith$1, s as cn$1, t as Button, tn as errorText, vt as prefs, yt as protect, zt as on } from "../../chunks/button.js";
import { i as Loader_circle, n as Hard_drive, r as Triangle_exclamation_point, t as Clock_3 } from "../../chunks/clock-3.js";
import { C as AlertDialogCancelState, D as afterSleep, E as DialogRootState, O as Info, S as Dialog_title, T as DialogContentState, _ as Dialog_footer, a as Refresh_cw, b as Dialog_description, c as ColorPicker, d as Zoom_in, f as Switch, g as Dialog_header, h as Dialog_title$1, i as Settings_2, k as Circle_check, l as Grid_3x3, m as Dialog, n as Sliders_horizontal, o as Undo_2, p as Textarea, r as Palette, s as Disclosure, t as Monitor, u as Hand, v as Dialog_description$1, w as DialogActionState, x as Dialog_overlay, y as Dialog_content } from "../../chunks/monitor.js";
import { A as Tooltip_provider, E as answer, T as Label, b as Toggle_group_item, c as TaskProgress, d as modeOptions, f as panelOptions, g as volumeLabel, j as Kbd, k as prompts, l as Progress, m as speedOptions, n as Checkbox, t as Shield_check, u as kindOptions, w as Circle_question_mark, y as Segments } from "../../chunks/shield-check.js";
import { i as invalidateAll, n as beforeNavigate, r as goto } from "../../chunks/navigation.js";
import { a as Range, i as Play, n as Rotate_ccw } from "../../chunks/maximize.js";
import { t as HelpCenter } from "../../chunks/HelpCenter.js";
import { t as page } from "../../chunks/state.js";
import { t as Trash } from "../../chunks/trash.js";
// node_modules/svelte-sonner/dist/Loader.svelte
var bars = Array(12).fill(0);
function Loader($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { visible, class: className } = $$props;
		$$renderer.push(`<div${attr_class(clsx(["sonner-loading-wrapper", className].filter(Boolean).join(" ")))}${attr("data-visible", visible)}><div class="sonner-spinner"><!--[-->`);
		const each_array = ensure_array_like(bars);
		for (let i = 0, $$length = each_array.length; i < $$length; i++) {
			each_array[i];
			$$renderer.push(`<div class="sonner-loading-bar"></div>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
	});
}
// node_modules/svelte-sonner/dist/internal/ctx.js
var Context = class {
	#name;
	#key;
	constructor(name) {
		this.#name = name;
		this.#key = Symbol(name);
	}
	get() {
		const context = getContext(this.#key);
		if (context === void 0) throw new Error(`Context "${this.#name}" not found`);
		return context;
	}
	set(context) {
		return setContext(this.#key, context);
	}
};
new Context("richColorsContext");
var sonnerContext = new Context("<Toaster/>");
// node_modules/svelte-sonner/dist/types.js
function isAction(action) {
	return action.label !== void 0;
}
// node_modules/svelte-sonner/dist/internal/use-document-hidden.svelte.js
function useDocumentHidden() {
	let current = typeof document !== "undefined" ? document.hidden : false;
	return { get current() {
		return current;
	} };
}
// node_modules/svelte-sonner/dist/Toast.svelte
var TOAST_LIFETIME$1 = 4e3;
var GAP$1 = 14;
var TIME_BEFORE_UNMOUNT = 200;
var DEFAULT_TOAST_CLASSES = {
	toast: "",
	title: "",
	description: "",
	loader: "",
	closeButton: "",
	cancelButton: "",
	actionButton: "",
	action: "",
	warning: "",
	error: "",
	success: "",
	default: "",
	info: "",
	loading: ""
};
function getDefaultSwipeDirections(position) {
	const [y, x] = position.split("-");
	const directions = [];
	if (y) directions.push(y);
	if (x) directions.push(x);
	return directions;
}
function Toast($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { toast, index, expanded, invert: invertFromToaster, position, visibleToasts, expandByDefault, closeButton: closeButtonFromToaster, interacting, cancelButtonStyle = "", actionButtonStyle = "", duration: durationFromToaster, descriptionClass = "", classes: classesProp, unstyled = false, loadingIcon, successIcon, errorIcon, warningIcon, closeIcon, infoIcon, defaultRichColors = false, gap = GAP$1, swipeDirections: swipeDirectionsProp, closeButtonAriaLabel, pauseWhenPageIsHidden, $$slots, $$events, ...restProps } = $$props;
		const defaultClasses = { ...DEFAULT_TOAST_CLASSES };
		let mounted = false;
		let removed = false;
		let swiping = false;
		let swipeOut = false;
		let isSwiped = false;
		let offsetBeforeRemove = 0;
		let initialHeight = 0;
		toast.duration;
		let swipeOutDirection = null;
		const isFront = derived(() => index === 0);
		const isVisible = derived(() => index + 1 <= visibleToasts);
		const toastType = derived(() => toast.type);
		const dismissible = derived(() => toast.dismissible !== void 0 ? toast.dismissible !== false : toast.dismissable !== false);
		const toastClass = derived(() => toast.class || "");
		const toastDescriptionClass = derived(() => toast.descriptionClass || "");
		const relevantHeights = derived(() => toastState.heights.filter((height) => height.toasterId === toast.toasterId && height.position === position));
		const heightIndex = derived(() => {
			const idx = relevantHeights().findIndex((height) => height.toastId === toast.id);
			return idx === -1 ? 0 : idx;
		});
		const closeButton = derived(() => toast.closeButton ?? closeButtonFromToaster);
		const duration = derived(() => toast.duration ?? durationFromToaster ?? TOAST_LIFETIME$1);
		const coords = derived(() => position.split("-"));
		derived(() => swipeDirectionsProp ?? getDefaultSwipeDirections(position));
		const toastsHeightBefore = derived(() => relevantHeights().reduce((prev, curr, reducerIndex) => {
			if (reducerIndex >= heightIndex()) return prev;
			return prev + curr.height;
		}, 0));
		useDocumentHidden();
		const invert = derived(() => toast.invert || invertFromToaster);
		const disabled = derived(() => toastType() === "loading");
		const classes = derived(() => ({
			...defaultClasses,
			...classesProp
		}));
		derived(() => toast.title);
		derived(() => toast.description);
		const offset = derived(() => Math.round(heightIndex() * gap + toastsHeightBefore()));
		function deleteToast() {
			removed = true;
			offsetBeforeRemove = offset();
			toastState.removeHeight(toast.id);
			toastState.markDismissed(toast.id);
			toastState.scheduleRemoval(toast.id, TIME_BEFORE_UNMOUNT);
		}
		derived(() => toast.promise && toastType() === "loading" || duration() === Number.POSITIVE_INFINITY);
		const icon = derived(() => {
			if (toast.icon) return toast.icon;
			if (toastType() === "success") return successIcon;
			if (toastType() === "error") return errorIcon;
			if (toastType() === "warning") return warningIcon;
			if (toastType() === "info") return infoIcon;
			if (toastType() === "loading") return loadingIcon;
			return null;
		});
		function LoadingIcon($$renderer) {
			if (loadingIcon) {
				$$renderer.push(`<!--[0--><div${attr_class(clsx(cn(classes()?.loader, toast?.classes?.loader, "sonner-loader")))}${attr("data-visible", toastType() === "loading")}>`);
				loadingIcon($$renderer);
				$$renderer.push(`<!----></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				Loader($$renderer, {
					class: cn(classes()?.loader, toast.classes?.loader),
					visible: toastType() === "loading"
				});
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<li${attr("tabindex", 0)}${attr_class(clsx(cn(restProps.class, toastClass(), classes()?.toast, toast?.classes?.toast, classes()?.[toastType()], toast?.classes?.[toastType()])))}${attr("aria-live", toast.important ? "assertive" : "polite")} aria-atomic="true" data-sonner-toast=""${attr("data-rich-colors", toast.richColors ?? defaultRichColors)}${attr("data-styled", !(toast.component || toast.unstyled || unstyled))}${attr("data-mounted", mounted)}${attr("data-promise", Boolean(toast.promise))}${attr("data-swiped", isSwiped)}${attr("data-removed", removed)}${attr("data-visible", isVisible())}${attr("data-y-position", coords()[0])}${attr("data-x-position", coords()[1])}${attr("data-index", index)}${attr("data-front", isFront())}${attr("data-swiping", swiping)}${attr("data-dismissible", dismissible())}${attr("data-type", toastType())}${attr("data-invert", invert())}${attr("data-swipe-out", swipeOut)}${attr("data-swipe-direction", swipeOutDirection)}${attr("data-expanded", Boolean(expanded || expandByDefault && mounted))}${attr_style(`${restProps.style} ${toast.style}`, {
			"--index": index,
			"--toasts-before": index,
			"--z-index": toastState.toasts.length - index,
			"--offset": `${removed ? offsetBeforeRemove : offset()}px`,
			"--initial-height": expandByDefault ? "auto" : `${initialHeight}px`
		})}>`);
		if (closeButton() && !toast.component && toastType() !== "loading" && closeIcon !== null) {
			$$renderer.push(`<!--[0--><button${attr("aria-label", closeButtonAriaLabel)}${attr("data-disabled", disabled())} data-close-button=""${attr_class(clsx(cn(classes()?.closeButton, toast?.classes?.closeButton)))}>`);
			closeIcon?.($$renderer);
			$$renderer.push(`<!----></button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (toast.component) {
			$$renderer.push("<!--[0-->");
			const Component = toast.component;
			if (Component) {
				$$renderer.push("<!--[-->");
				Component($$renderer, spread_props([toast.componentProps, { closeToast: deleteToast }]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		} else {
			$$renderer.push("<!--[-1-->");
			if ((toastType() || toast.icon || toast.promise) && toast.icon !== null && (icon() !== null || toast.icon)) {
				$$renderer.push(`<!--[0--><div data-icon=""${attr_class(clsx(cn(classes()?.icon, toast?.classes?.icon)))}>`);
				if (toastType() === "loading") {
					$$renderer.push("<!--[0-->");
					if (toast.icon) {
						$$renderer.push("<!--[0-->");
						if (toast.icon) {
							$$renderer.push("<!--[-->");
							toast.icon($$renderer, {});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					} else {
						$$renderer.push("<!--[-1-->");
						LoadingIcon($$renderer);
					}
					$$renderer.push(`<!--]-->`);
				} else if (toast.promise) {
					$$renderer.push("<!--[1-->");
					LoadingIcon($$renderer);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (toastType() !== "loading") {
					$$renderer.push("<!--[0-->");
					if (toast.icon) {
						$$renderer.push("<!--[0-->");
						if (toast.icon) {
							$$renderer.push("<!--[-->");
							toast.icon($$renderer, {});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					} else if (toastType() === "success") {
						$$renderer.push("<!--[1-->");
						successIcon?.($$renderer);
						$$renderer.push(`<!---->`);
					} else if (toastType() === "error") {
						$$renderer.push("<!--[2-->");
						errorIcon?.($$renderer);
						$$renderer.push(`<!---->`);
					} else if (toastType() === "warning") {
						$$renderer.push("<!--[3-->");
						warningIcon?.($$renderer);
						$$renderer.push(`<!---->`);
					} else if (toastType() === "info") {
						$$renderer.push("<!--[4-->");
						infoIcon?.($$renderer);
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div data-content=""${attr_class(clsx(cn(classes()?.content, toast?.classes?.content)))}><div data-title=""${attr_class(clsx(cn(classes()?.title, toast?.classes?.title)))}>`);
			if (toast.title) {
				$$renderer.push("<!--[0-->");
				if (typeof toast.title !== "string") {
					$$renderer.push("<!--[0-->");
					const Title = toast.title;
					if (Title) {
						$$renderer.push("<!--[-->");
						Title($$renderer, spread_props([toast.componentProps]));
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				} else $$renderer.push(`<!--[-1-->${escape_html(toast.title)}`);
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (toast.description) {
				$$renderer.push(`<!--[0--><div data-description=""${attr_class(clsx(cn(descriptionClass, toastDescriptionClass(), classes()?.description, toast.classes?.description)))}>`);
				if (typeof toast.description !== "string") {
					$$renderer.push("<!--[0-->");
					const Description = toast.description;
					if (Description) {
						$$renderer.push("<!--[-->");
						Description($$renderer, spread_props([toast.componentProps]));
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				} else $$renderer.push(`<!--[-1-->${escape_html(toast.description)}`);
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (toast.cancel) {
				$$renderer.push("<!--[0-->");
				if (typeof toast.cancel === "function") {
					$$renderer.push("<!--[0-->");
					if (toast.cancel) {
						$$renderer.push("<!--[-->");
						toast.cancel($$renderer, {});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				} else if (isAction(toast.cancel)) $$renderer.push(`<!--[1--><button data-button="" data-cancel=""${attr_style(toast.cancelButtonStyle ?? cancelButtonStyle)}${attr_class(clsx(cn(classes()?.cancelButton, toast?.classes?.cancelButton)))}>${escape_html(toast.cancel.label)}</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (toast.action) {
				$$renderer.push("<!--[0-->");
				if (typeof toast.action === "function") {
					$$renderer.push("<!--[0-->");
					if (toast.action) {
						$$renderer.push("<!--[-->");
						toast.action($$renderer, {});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				} else if (isAction(toast.action)) $$renderer.push(`<!--[1--><button data-button=""${attr_style(toast.actionButtonStyle ?? actionButtonStyle)}${attr_class(clsx(cn(classes()?.actionButton, toast?.classes?.actionButton)))}>${escape_html(toast.action.label)}</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></li>`);
	});
}
// node_modules/svelte-sonner/dist/icons/SuccessIcon.svelte
function SuccessIcon($$renderer) {
	$$renderer.push(`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20" data-sonner-success-icon=""><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"></path></svg>`);
}
// node_modules/svelte-sonner/dist/icons/ErrorIcon.svelte
function ErrorIcon($$renderer) {
	$$renderer.push(`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20" data-sonner-error-icon=""><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"></path></svg>`);
}
// node_modules/svelte-sonner/dist/icons/WarningIcon.svelte
function WarningIcon($$renderer) {
	$$renderer.push(`<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor" height="20" width="20" data-sonner-warning-icon="" xmlns="http://www.w3.org/2000/svg"><path d="M32.427,7.987c2.183,0.124 4,1.165 5.096,3.281l17.936,36.208c1.739,3.66 -0.954,8.585 -5.373,8.656l-36.119,0c-4.022,-0.064 -7.322,-4.631 -5.352,-8.696l18.271,-36.207c0.342,-0.65 0.498,-0.838 0.793,-1.179c1.186,-1.375 2.483,-2.111 4.748,-2.063Zm-0.295,3.997c-0.687,0.034 -1.316,0.419 -1.659,1.017c-6.312,11.979 -12.397,24.081 -18.301,36.267c-0.546,1.225 0.391,2.797 1.762,2.863c12.06,0.195 24.125,0.195 36.185,0c1.325,-0.064 2.321,-1.584 1.769,-2.85c-5.793,-12.184 -11.765,-24.286 -17.966,-36.267c-0.366,-0.651 -0.903,-1.042 -1.79,-1.03Z"></path><path d="M33.631,40.581l-3.348,0l-0.368,-16.449l4.1,0l-0.384,16.449Zm-3.828,5.03c0,-0.609 0.197,-1.113 0.592,-1.514c0.396,-0.4 0.935,-0.601 1.618,-0.601c0.684,0 1.223,0.201 1.618,0.601c0.395,0.401 0.593,0.905 0.593,1.514c0,0.587 -0.193,1.078 -0.577,1.473c-0.385,0.395 -0.929,0.593 -1.634,0.593c-0.705,0 -1.249,-0.198 -1.634,-0.593c-0.384,-0.395 -0.576,-0.886 -0.576,-1.473Z"></path></svg>`);
}
// node_modules/svelte-sonner/dist/icons/InfoIcon.svelte
function InfoIcon($$renderer) {
	$$renderer.push(`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20" data-sonner-info-icon=""><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clip-rule="evenodd"></path></svg>`);
}
// node_modules/svelte-sonner/dist/icons/CloseIcon.svelte
function CloseIcon($$renderer) {
	$$renderer.push(`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" data-sonner-close-icon=""><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`);
}
// node_modules/svelte-sonner/dist/Toaster.svelte
var VISIBLE_TOASTS_AMOUNT = 3;
var VIEWPORT_OFFSET = "24px";
var MOBILE_VIEWPORT_OFFSET = "16px";
var TOAST_LIFETIME = 4e3;
var TOAST_WIDTH = 356;
var GAP = 14;
var DARK = "dark";
var LIGHT = "light";
function getOffsetObject(defaultOffset, mobileOffset) {
	const styles = {};
	[defaultOffset, mobileOffset].forEach((offset, index) => {
		const isMobile = index === 1;
		const prefix = isMobile ? "--mobile-offset" : "--offset";
		const defaultValue = isMobile ? MOBILE_VIEWPORT_OFFSET : VIEWPORT_OFFSET;
		function assignAll(offset) {
			[
				"top",
				"right",
				"bottom",
				"left"
			].forEach((key) => {
				styles[`${prefix}-${key}`] = typeof offset === "number" ? `${offset}px` : offset;
			});
		}
		if (typeof offset === "number" || typeof offset === "string") assignAll(offset);
		else if (typeof offset === "object") [
			"top",
			"right",
			"bottom",
			"left"
		].forEach((key) => {
			const value = offset[key];
			if (value === void 0) styles[`${prefix}-${key}`] = defaultValue;
			else styles[`${prefix}-${key}`] = typeof value === "number" ? `${value}px` : value;
		});
		else assignAll(defaultValue);
	});
	return styles;
}
function Toaster($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		function getInitialTheme(t) {
			if (t !== "system") return t;
			if (typeof window !== "undefined") {
				if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return DARK;
				return LIGHT;
			}
			return LIGHT;
		}
		let { id, invert = false, position = "bottom-right", hotkey = ["altKey", "KeyT"], expand = false, closeButton = false, offset = VIEWPORT_OFFSET, mobileOffset = MOBILE_VIEWPORT_OFFSET, theme = "light", richColors = false, duration = TOAST_LIFETIME, visibleToasts = VISIBLE_TOASTS_AMOUNT, toastOptions = {}, dir = "auto", gap = GAP, swipeDirections, pauseWhenPageIsHidden = false, loadingIcon: loadingIconProp, successIcon: successIconProp, errorIcon: errorIconProp, warningIcon: warningIconProp, closeIcon: closeIconProp, infoIcon: infoIconProp, containerAriaLabel = "Notifications", class: className, closeButtonAriaLabel = "Close toast", onblur, onfocus, onmouseenter, onmousemove, onmouseleave, ondragend, onpointerdown, onpointerup, $$slots, $$events, ...restProps } = $$props;
		function getDocumentDirection() {
			if (dir !== "auto") return dir;
			if (typeof window === "undefined") return "ltr";
			if (typeof document === "undefined") return "ltr";
			const dirAttribute = document.documentElement.getAttribute("dir");
			if (dirAttribute === "auto" || !dirAttribute) {
				run(() => dir = window.getComputedStyle(document.documentElement).direction ?? "ltr");
				return dir;
			}
			run(() => dir = dirAttribute);
			return dirAttribute;
		}
		const filteredToasts = derived(() => id ? toastState.toasts.filter((toast) => toast.toasterId === id) : toastState.toasts.filter((toast) => !toast.toasterId));
		const possiblePositions = derived(() => Array.from(new Set([position, ...filteredToasts().filter((toast) => toast.position).map((toast) => toast.position)].filter(Boolean))));
		let expanded = false;
		let interacting = false;
		let actualTheme = getInitialTheme(theme);
		const hotkeyLabel = derived(() => hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, ""));
		sonnerContext.set(new SonnerState());
		$$renderer.push(`<section${attr("aria-label", `${stringify(containerAriaLabel)} ${stringify(hotkeyLabel())}`)}${attr("tabindex", -1)} aria-live="polite" aria-relevant="additions text" aria-atomic="false">`);
		if (filteredToasts().length > 0) {
			$$renderer.push(`<!--[0--><!--[-->`);
			const each_array = ensure_array_like(possiblePositions());
			for (let index = 0, $$length = each_array.length; index < $$length; index++) {
				let position = each_array[index];
				const [y, x] = position.split("-");
				const offsetObject = getOffsetObject(offset, mobileOffset);
				const frontHeight = toastState.heights.find((height) => height.toasterId === id && height.position === position)?.height ?? 0;
				$$renderer.push(`<ol${attributes({
					tabindex: -1,
					dir: getDocumentDirection(),
					class: clsx(className),
					"data-sonner-toaster": true,
					"data-sonner-theme": actualTheme,
					"data-y-position": y,
					"data-x-position": x,
					style: restProps.style,
					...restProps
				}, void 0, void 0, {
					"--front-toast-height": `${frontHeight}px`,
					"--width": `${TOAST_WIDTH}px`,
					"--gap": `${gap}px`,
					"--offset-top": offsetObject["--offset-top"],
					"--offset-right": offsetObject["--offset-right"],
					"--offset-bottom": offsetObject["--offset-bottom"],
					"--offset-left": offsetObject["--offset-left"],
					"--mobile-offset-top": offsetObject["--mobile-offset-top"],
					"--mobile-offset-right": offsetObject["--mobile-offset-right"],
					"--mobile-offset-bottom": offsetObject["--mobile-offset-bottom"],
					"--mobile-offset-left": offsetObject["--mobile-offset-left"]
				})}><!--[-->`);
				const each_array_1 = ensure_array_like(filteredToasts().filter((toast) => !toast.position && index === 0 || toast.position === position));
				for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
					let toast = each_array_1[index];
					{
						function successIcon($$renderer) {
							if (successIconProp) {
								$$renderer.push("<!--[0-->");
								successIconProp?.($$renderer);
								$$renderer.push(`<!---->`);
							} else if (successIconProp !== null) {
								$$renderer.push("<!--[1-->");
								SuccessIcon($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						function errorIcon($$renderer) {
							if (errorIconProp) {
								$$renderer.push("<!--[0-->");
								errorIconProp?.($$renderer);
								$$renderer.push(`<!---->`);
							} else if (errorIconProp !== null) {
								$$renderer.push("<!--[1-->");
								ErrorIcon($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						function warningIcon($$renderer) {
							if (warningIconProp) {
								$$renderer.push("<!--[0-->");
								warningIconProp?.($$renderer);
								$$renderer.push(`<!---->`);
							} else if (warningIconProp !== null) {
								$$renderer.push("<!--[1-->");
								WarningIcon($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						function infoIcon($$renderer) {
							if (infoIconProp) {
								$$renderer.push("<!--[0-->");
								infoIconProp?.($$renderer);
								$$renderer.push(`<!---->`);
							} else if (infoIconProp !== null) {
								$$renderer.push("<!--[1-->");
								InfoIcon($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						function closeIcon($$renderer) {
							if (closeIconProp) {
								$$renderer.push("<!--[0-->");
								closeIconProp?.($$renderer);
								$$renderer.push(`<!---->`);
							} else if (closeIconProp !== null) {
								$$renderer.push("<!--[1-->");
								CloseIcon($$renderer, {});
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						Toast($$renderer, {
							index,
							toast,
							defaultRichColors: richColors,
							duration: toastOptions?.duration ?? duration,
							class: toastOptions?.class ?? "",
							descriptionClass: toastOptions?.descriptionClass || "",
							invert,
							visibleToasts,
							closeButton: toastOptions?.closeButton ?? closeButton,
							interacting,
							position,
							gap,
							style: toastOptions?.style ?? "",
							classes: toastOptions.classes || {},
							unstyled: toastOptions.unstyled ?? false,
							cancelButtonStyle: toastOptions?.cancelButtonStyle ?? "",
							actionButtonStyle: toastOptions?.actionButtonStyle ?? "",
							closeButtonAriaLabel: toastOptions?.closeButtonAriaLabel ?? closeButtonAriaLabel,
							expandByDefault: expand,
							expanded,
							swipeDirections,
							pauseWhenPageIsHidden,
							loadingIcon: loadingIconProp,
							successIcon,
							errorIcon,
							warningIcon,
							infoIcon,
							closeIcon,
							$$slots: {
								successIcon: true,
								errorIcon: true,
								warningIcon: true,
								infoIcon: true,
								closeIcon: true
							}
						});
					}
				}
				$$renderer.push(`<!--]--></ol>`);
			}
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
// node_modules/runed/dist/internal/configurable-globals.js
var defaultWindow$1 = void 0;
// node_modules/runed/dist/internal/utils/dom.js
/**
* Handles getting the active element in a document or shadow root.
* If the active element is within a shadow root, it will traverse the shadow root
* to find the active element.
* If not, it will return the active element in the document.
*
* @param document A document or shadow root to get the active element from.
* @returns The active element in the document or shadow root.
*/
function getActiveElement$1(document) {
	let activeElement = document.activeElement;
	while (activeElement?.shadowRoot) {
		const node = activeElement.shadowRoot.activeElement;
		if (node === activeElement) break;
		else activeElement = node;
	}
	return activeElement;
}
// node_modules/runed/dist/utilities/active-element/active-element.svelte.js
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
		return getActiveElement$1(this.#document);
	}
};
new ActiveElement$1();
// node_modules/runed/dist/utilities/watch/watch.svelte.js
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
// node_modules/runed/dist/utilities/persisted-state/persisted-state.svelte.js
function getStorage(storageType, window) {
	switch (storageType) {
		case "local": return window.localStorage;
		case "session": return window.sessionStorage;
	}
}
/**
* Creates reactive state that is persisted and synchronized across browser sessions and tabs using Web Storage.
* @param key The unique key used to store the state in the storage.
* @param initialValue The initial value of the state if not already present in the storage.
* @param options Configuration options including storage type, serializer for complex data types, and whether to sync state changes across tabs.
*
* @see {@link https://runed.dev/docs/utilities/persisted-state}
*/
var PersistedState = class {
	#current;
	#key;
	#serializer;
	#storage;
	#subscribe;
	#version = 0;
	constructor(key, initialValue, options = {}) {
		const { storage: storageType = "local", serializer = {
			serialize: JSON.stringify,
			deserialize: JSON.parse
		}, syncTabs = true, window = defaultWindow$1 } = options;
		this.#current = initialValue;
		this.#key = key;
		this.#serializer = serializer;
		if (window === void 0) return;
		const storage = getStorage(storageType, window);
		this.#storage = storage;
		const existingValue = storage.getItem(key);
		if (existingValue !== null) this.#current = this.#deserialize(existingValue);
		else this.#serialize(initialValue);
		if (syncTabs && storageType === "local") this.#subscribe = createSubscriber(() => {
			return on(window, "storage", this.#handleStorageEvent);
		});
	}
	get current() {
		this.#subscribe?.();
		this.#version;
		const root = this.#deserialize(this.#storage?.getItem(this.#key)) ?? this.#current;
		const proxies = /* @__PURE__ */ new WeakMap();
		const proxy = (value) => {
			if (value === null || value?.constructor.name === "Date" || typeof value !== "object") return value;
			let p = proxies.get(value);
			if (!p) {
				p = new Proxy(value, {
					get: (target, property) => {
						this.#version;
						return proxy(Reflect.get(target, property));
					},
					set: (target, property, value) => {
						this.#version += 1;
						Reflect.set(target, property, value);
						this.#serialize(root);
						return true;
					}
				});
				proxies.set(value, p);
			}
			return p;
		};
		return proxy(root);
	}
	set current(newValue) {
		this.#serialize(newValue);
		this.#version += 1;
	}
	#handleStorageEvent = (event) => {
		if (event.key !== this.#key || event.newValue === null) return;
		this.#current = this.#deserialize(event.newValue);
		this.#version += 1;
	};
	#deserialize(value) {
		try {
			return this.#serializer.deserialize(value);
		} catch (error) {
			console.error(`Error when parsing "${value}" from persisted store "${this.#key}"`, error);
			return;
		}
	}
	#serialize(value) {
		try {
			if (value != void 0) this.#storage?.setItem(this.#key, this.#serializer.serialize(value));
		} catch (error) {
			console.error(`Error when writing value from persisted store "${this.#key}" to ${this.#storage}`, error);
		}
	}
};
// node_modules/runed/dist/utilities/resource/resource.svelte.js
function debounce(fn, delay) {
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
	const runFetcher = debounceTime ? debounce(baseFetcher, debounceTime) : throttleTime ? throttle(baseFetcher, throttleTime) : baseFetcher;
	const sources = Array.isArray(source) ? source : [source];
	let prevValues;
	effectFn((values, previousValues) => {
		if (once && prevValues) return;
		if (prevValues && JSON.stringify(values) === JSON.stringify(prevValues)) return;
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
// node_modules/mode-watcher/dist/utils.js
/**
* Sanitizes an array of classnames by removing any empty strings.
*/
function sanitizeClassNames(classNames) {
	return classNames.filter((className) => className.length > 0);
}
var noopStorage = {
	getItem: (_key) => null,
	setItem: (_key, _value) => {}
};
var isBrowser = typeof document !== "undefined";
// node_modules/mode-watcher/node_modules/svelte-toolbelt/dist/utils/is.js
function isFunction(value) {
	return typeof value === "function";
}
function isObject(value) {
	return value !== null && typeof value === "object";
}
// node_modules/mode-watcher/node_modules/svelte-toolbelt/dist/box/box.svelte.js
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
// node_modules/mode-watcher/node_modules/svelte-toolbelt/dist/utils/style-to-css.js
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
// node_modules/mode-watcher/node_modules/svelte-toolbelt/dist/utils/style.js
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
// node_modules/mode-watcher/node_modules/svelte-toolbelt/node_modules/runed/dist/internal/configurable-globals.js
var defaultWindow = void 0;
// node_modules/mode-watcher/node_modules/svelte-toolbelt/node_modules/runed/dist/internal/utils/dom.js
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
// node_modules/mode-watcher/node_modules/svelte-toolbelt/node_modules/runed/dist/utilities/active-element/active-element.svelte.js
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
// node_modules/mode-watcher/node_modules/svelte-toolbelt/node_modules/runed/dist/utilities/watch/watch.svelte.js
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
// node_modules/mode-watcher/dist/storage-keys.svelte.js
var modeStorageKey = box("mode-watcher-mode");
var themeStorageKey = box("mode-watcher-theme");
// node_modules/mode-watcher/dist/modes.js
/**
* the modes that are supported, used for validation & type
* derivation
*/
var modes = [
	"dark",
	"light",
	"system"
];
function isValidMode(value) {
	if (typeof value !== "string") return false;
	return modes.includes(value);
}
// node_modules/mode-watcher/dist/mode-states.svelte.js
var UserPrefersMode = class {
	#defaultValue = "system";
	#storage = isBrowser ? localStorage : noopStorage;
	#initialValue = this.#storage.getItem(modeStorageKey.current);
	#value = isValidMode(this.#initialValue) ? this.#initialValue : this.#defaultValue;
	#persisted = this.#makePersisted();
	#makePersisted(value = this.#value) {
		return new PersistedState(modeStorageKey.current, value, { serializer: {
			serialize: (v) => v,
			deserialize: (v) => {
				if (isValidMode(v)) return v;
				return this.#defaultValue;
			}
		} });
	}
	constructor() {}
	get current() {
		return this.#persisted.current;
	}
	set current(newValue) {
		this.#persisted.current = newValue;
	}
};
var SystemPrefersMode = class {
	#defaultValue = void 0;
	#track = true;
	#current = this.#defaultValue;
	#mediaQueryState = typeof window !== "undefined" && typeof window.matchMedia === "function" ? new MediaQuery("prefers-color-scheme: light") : { current: false };
	query() {
		if (!isBrowser) return;
		this.#current = this.#mediaQueryState.current ? "light" : "dark";
	}
	tracking(active) {
		this.#track = active;
	}
	constructor() {
		this.query = this.query.bind(this);
		this.tracking = this.tracking.bind(this);
	}
	get current() {
		return this.#current;
	}
};
/**
* Writable state that represents the user's preferred mode
* (`"dark"`, `"light"` or `"system"`)
*/
var userPrefersMode = new UserPrefersMode();
/**
* Readable store that represents the system's preferred mode (`"dark"`, `"light"` or `undefined`)
*/
var systemPrefersMode = new SystemPrefersMode();
// node_modules/mode-watcher/dist/theme-state.svelte.js
var CustomTheme = class {
	#storage = isBrowser ? localStorage : noopStorage;
	#initialValue = this.#storage.getItem(themeStorageKey.current);
	#value = this.#initialValue === null || this.#initialValue === void 0 ? "" : this.#initialValue;
	#persisted = this.#makePersisted();
	#makePersisted(value = this.#value) {
		return new PersistedState(themeStorageKey.current, value, { serializer: {
			serialize: (v) => {
				if (typeof v !== "string") return "";
				return v;
			},
			deserialize: (v) => v
		} });
	}
	constructor() {}
	/**
	* The current theme.
	* @returns The current theme.
	*/
	get current() {
		return this.#persisted.current;
	}
	/**
	* Set the current theme.
	* @param newValue The new theme to set.
	*/
	set current(newValue) {
		this.#persisted.current = newValue;
	}
};
/**
* A custom theme to apply and persist to the root `html` element.
*/
var customTheme = new CustomTheme();
// node_modules/mode-watcher/dist/without-transition.js
var timeoutAction;
var timeoutEnable;
/**
* Whether this is the first time the function has been
* called, which will be true for the initial load, where
* we shouldn't need to disable any transitions, as there
* is nothing to transition from.
*/
var hasLoaded = false;
var styleElement = null;
function getStyleElement() {
	if (styleElement) return styleElement;
	styleElement = document.createElement("style");
	styleElement.appendChild(document.createTextNode(`* {
		-webkit-transition: none !important;
		-moz-transition: none !important;
		-o-transition: none !important;
		-ms-transition: none !important;
		transition: none !important;
	}`));
	return styleElement;
}
function withoutTransition(action, synchronous = false) {
	if (typeof document === "undefined") return;
	if (!hasLoaded) {
		hasLoaded = true;
		action();
		return;
	}
	if (typeof process !== "undefined" && process.env.NODE_ENV === "test" || typeof window !== "undefined" && window.__vitest_worker__) {
		action();
		return;
	}
	clearTimeout(timeoutAction);
	clearTimeout(timeoutEnable);
	const style = getStyleElement();
	const disable = () => document.head.appendChild(style);
	const enable = () => {
		if (style.parentNode) document.head.removeChild(style);
	};
	function executeAction() {
		action();
		window.requestAnimationFrame(enable);
	}
	if (typeof window.requestAnimationFrame !== "undefined") {
		disable();
		if (synchronous) executeAction();
		else window.requestAnimationFrame(() => {
			executeAction();
		});
		return;
	}
	disable();
	timeoutAction = window.setTimeout(() => {
		action();
		timeoutEnable = window.setTimeout(enable, 16);
	}, 16);
}
// node_modules/mode-watcher/dist/states.svelte.js
var themeColors = box(void 0);
var disableTransitions = box(true);
var synchronousModeChanges = box(false);
var darkClassNames = box([]);
var lightClassNames = box([]);
function createDerivedMode() {
	const current = derived(() => {
		if (!isBrowser) return void 0;
		const derivedMode = userPrefersMode.current === "system" ? systemPrefersMode.current : userPrefersMode.current;
		const sanitizedDarkClassNames = sanitizeClassNames(darkClassNames.current);
		const sanitizedLightClassNames = sanitizeClassNames(lightClassNames.current);
		function update() {
			const htmlEl = document.documentElement;
			const themeColorEl = document.querySelector("meta[name=\"theme-color\"]");
			if (derivedMode === "light") {
				if (sanitizedDarkClassNames.length) htmlEl.classList.remove(...sanitizedDarkClassNames);
				if (sanitizedLightClassNames.length) htmlEl.classList.add(...sanitizedLightClassNames);
				htmlEl.style.colorScheme = "light";
				if (themeColorEl && themeColors.current) themeColorEl.setAttribute("content", themeColors.current.light);
			} else {
				if (sanitizedLightClassNames.length) htmlEl.classList.remove(...sanitizedLightClassNames);
				if (sanitizedDarkClassNames.length) htmlEl.classList.add(...sanitizedDarkClassNames);
				htmlEl.style.colorScheme = "dark";
				if (themeColorEl && themeColors.current) themeColorEl.setAttribute("content", themeColors.current.dark);
			}
		}
		if (disableTransitions.current) withoutTransition(update, synchronousModeChanges.current);
		else update();
		return derivedMode;
	});
	return { get current() {
		return current();
	} };
}
function createDerivedTheme() {
	const current = derived(() => {
		customTheme.current;
		if (!isBrowser) return void 0;
		function update() {
			document.documentElement.setAttribute("data-theme", customTheme.current);
		}
		if (disableTransitions.current) withoutTransition(update, run(() => synchronousModeChanges.current));
		else update();
		return customTheme.current;
	});
	return { get current() {
		return current();
	} };
}
/**
* Derived store that represents the current mode (`"dark"`, `"light"` or `undefined`)
*/
var derivedMode = createDerivedMode();
createDerivedTheme();
// node_modules/mode-watcher/dist/mode.js
/** Set the mode to light or dark */
function setMode(mode) {
	userPrefersMode.current = mode;
}
function defineConfig(config) {
	return config;
}
/** Used to set the mode on initial page load to prevent FOUC */
function setInitialMode({ defaultMode = "system", themeColors, darkClassNames = ["dark"], lightClassNames = [], defaultTheme = "", modeStorageKey = "mode-watcher-mode", themeStorageKey = "mode-watcher-theme" }) {
	const rootEl = document.documentElement;
	const mode = localStorage.getItem(modeStorageKey) ?? defaultMode;
	const theme = localStorage.getItem(themeStorageKey) ?? defaultTheme;
	const light = mode === "light" || mode === "system" && window.matchMedia("(prefers-color-scheme: light)").matches;
	if (light) {
		if (darkClassNames.length) rootEl.classList.remove(...darkClassNames.filter(Boolean));
		if (lightClassNames.length) rootEl.classList.add(...lightClassNames.filter(Boolean));
	} else {
		if (lightClassNames.length) rootEl.classList.remove(...lightClassNames.filter(Boolean));
		if (darkClassNames.length) rootEl.classList.add(...darkClassNames.filter(Boolean));
	}
	rootEl.style.colorScheme = light ? "light" : "dark";
	if (themeColors) {
		const themeMetaEl = document.querySelector("meta[name=\"theme-color\"]");
		if (themeMetaEl) themeMetaEl.setAttribute("content", mode === "light" ? themeColors.light : themeColors.dark);
	}
	if (theme) {
		rootEl.setAttribute("data-theme", theme);
		localStorage.setItem(themeStorageKey, theme);
	}
	localStorage.setItem(modeStorageKey, mode);
}
// node_modules/mode-watcher/dist/components/mode-watcher-lite.svelte
function Mode_watcher_lite($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { themeColors } = $$props;
		if (themeColors) $$renderer.push(`<!--[0--><meta name="theme-color"${attr("content", themeColors.dark)}/>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/mode-watcher/dist/components/mode-watcher-full.svelte
function Mode_watcher_full($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { trueNonce = "", initConfig, themeColors } = $$props;
		head("1funsus", $$renderer, ($$renderer) => {
			if (themeColors) $$renderer.push(`<!--[0--><meta name="theme-color"${attr("content", themeColors.dark)}/>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> ${html(`<script${trueNonce ? ` nonce=${trueNonce}` : ""}>(` + setInitialMode.toString() + `)(` + JSON.stringify(initConfig) + `);<\/script>`)}`);
		});
	});
}
// node_modules/mode-watcher/dist/components/mode-watcher.svelte
function Mode_watcher($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { track = true, defaultMode = "system", themeColors: themeColorsProp, disableTransitions: disableTransitionsProp = true, darkClassNames: darkClassNamesProp = ["dark"], lightClassNames: lightClassNamesProp = [], defaultTheme = "", nonce = "", themeStorageKey: themeStorageKeyProp = "mode-watcher-theme", modeStorageKey: modeStorageKeyProp = "mode-watcher-mode", disableHeadScriptInjection = false, synchronousModeChanges: synchronousModeChangesProp = false } = $$props;
		modeStorageKey.current = modeStorageKeyProp;
		themeStorageKey.current = themeStorageKeyProp;
		darkClassNames.current = darkClassNamesProp;
		lightClassNames.current = lightClassNamesProp;
		disableTransitions.current = disableTransitionsProp;
		themeColors.current = themeColorsProp;
		synchronousModeChanges.current = synchronousModeChangesProp;
		const initConfig = defineConfig({
			defaultMode,
			themeColors: themeColorsProp,
			darkClassNames: darkClassNamesProp,
			lightClassNames: lightClassNamesProp,
			defaultTheme,
			modeStorageKey: modeStorageKeyProp,
			themeStorageKey: themeStorageKeyProp
		});
		const trueNonce = derived(() => typeof window === "undefined" ? nonce : "");
		if (disableHeadScriptInjection) {
			$$renderer.push("<!--[0-->");
			Mode_watcher_lite($$renderer, { themeColors: themeColors.current });
		} else {
			$$renderer.push("<!--[-1-->");
			Mode_watcher_full($$renderer, {
				trueNonce: trueNonce(),
				initConfig,
				themeColors: themeColors.current
			});
		}
		$$renderer.push(`<!--]-->`);
	});
}
// node_modules/@lucide/svelte/dist/icons/octagon-x.svelte
var __iconData$6 = {
	"name": "octagon-x",
	"size": 24,
	"node": [
		["path", { "d": "m15 9-6 6" }],
		["path", { "d": "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }],
		["path", { "d": "m9 9 6 6" }]
	],
	"aliases": ["x-octagon"]
};
__iconData$6.node;
function Octagon_x($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$6 }]));
}
// src/lib/components/ui/sonner/sonner.svelte
function Sonner_1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { $$slots, $$events, ...restProps } = $$props;
		{
			function loadingIcon($$renderer) {
				Loader_circle($$renderer, { class: "size-4 animate-spin" });
			}
			function successIcon($$renderer) {
				Circle_check($$renderer, { class: "size-4" });
			}
			function errorIcon($$renderer) {
				Octagon_x($$renderer, { class: "size-4" });
			}
			function infoIcon($$renderer) {
				Info($$renderer, { class: "size-4" });
			}
			function warningIcon($$renderer) {
				Triangle_exclamation_point($$renderer, { class: "size-4" });
			}
			Toaster($$renderer, spread_props([
				{
					theme: derivedMode.current,
					class: "toaster group",
					style: "--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);",
					toastOptions: { classes: { toast: "cn-toast" } }
				},
				restProps,
				{
					loadingIcon,
					successIcon,
					errorIcon,
					infoIcon,
					warningIcon,
					$$slots: {
						loadingIcon: true,
						successIcon: true,
						errorIcon: true,
						infoIcon: true,
						warningIcon: true
					}
				}
			]));
		}
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog.svelte
function Alert_dialog$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, onOpenChange = noop$1, onOpenChangeComplete = noop$1, children } = $$props;
		DialogRootState.create({
			variant: boxWith$1(() => "alert-dialog"),
			open: boxWith$1(() => open, (v) => {
				open = v;
				onOpenChange(v);
			}),
			onOpenChangeComplete: boxWith$1(() => onOpenChangeComplete)
		});
		children?.($$renderer);
		$$renderer.push(`<!---->`);
		bind_props($$props, { open });
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-action.svelte
function Alert_dialog_action$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const actionState = DialogActionState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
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
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v),
			disabled: boxWith$1(() => Boolean(disabled))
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
		let { id = createId(uid), children, child, ref = null, forceMount = false, interactOutsideBehavior = "ignore", onCloseAutoFocus = noop$1, onEscapeKeydown = noop$1, onOpenAutoFocus = noop$1, onInteractOutside = noop$1, preventScroll = true, preventOverflowTextSelection = true, trapFocus = true, restoreScrollDelay = null, preventBodyPointerEvents = true, $$slots, $$events, ...restProps } = $$props;
		const contentState = DialogContentState.create({
			id: boxWith$1(() => id),
			ref: boxWith$1(() => ref, (v) => ref = v)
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
						class: cn$1(buttonVariants({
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
						class: cn$1(buttonVariants({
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
						class: cn$1("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50", className)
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
								class: cn$1("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-6 rounded-xl p-6 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", className)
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
						class: cn$1("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", className)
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
			class: clsx(cn$1("flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", className)),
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
			class: clsx(cn$1("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", className)),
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
						class: cn$1("text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2", className)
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
// src/lib/components/app/Prompts.svelte
function Prompts($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const pending = derived(() => prompts.current);
		let value = "";
		let field = null;
		beforeNavigate(() => answer(null));
		function cancel(open) {
			if (!open) answer(null);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (pending()?.type === "confirm") {
				$$renderer.push("<!--[0-->");
				if (Alert_dialog) {
					$$renderer.push("<!--[-->");
					Alert_dialog($$renderer, {
						open: true,
						onOpenChange: cancel,
						children: ($$renderer) => {
							if (Alert_dialog_content) {
								$$renderer.push("<!--[-->");
								Alert_dialog_content($$renderer, {
									class: "room-question",
									children: ($$renderer) => {
										if (Alert_dialog_header) {
											$$renderer.push("<!--[-->");
											Alert_dialog_header($$renderer, {
												children: ($$renderer) => {
													if (Alert_dialog_title) {
														$$renderer.push("<!--[-->");
														Alert_dialog_title($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().title)}`);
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
																$$renderer.push(`<!---->${escape_html(pending().message)}`);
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
															class: "btn",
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
															class: pending().tone === "primary" ? "action" : "action danger",
															onclick: () => answer("yes"),
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().submit)}`);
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
			} else if (pending()?.type === "text") {
				$$renderer.push("<!--[1-->");
				if (Dialog) {
					$$renderer.push("<!--[-->");
					Dialog($$renderer, {
						open: true,
						onOpenChange: cancel,
						children: ($$renderer) => {
							if (Dialog_content) {
								$$renderer.push("<!--[-->");
								Dialog_content($$renderer, {
									class: "room-question",
									showCloseButton: false,
									onOpenAutoFocus: (e) => {
										if (field) {
											e.preventDefault();
											field.select();
										}
									},
									children: ($$renderer) => {
										if (Dialog_header) {
											$$renderer.push("<!--[-->");
											Dialog_header($$renderer, {
												children: ($$renderer) => {
													if (Dialog_title$1) {
														$$renderer.push("<!--[-->");
														Dialog_title$1($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().title)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(` `);
													if (Dialog_description$1) {
														$$renderer.push("<!--[-->");
														Dialog_description$1($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().message)}`);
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
										$$renderer.push(` <form class="space-y-5">`);
										if (pending().multiline) {
											$$renderer.push("<!--[0-->");
											Textarea($$renderer, {
												class: "field w-full",
												rows: 3,
												"aria-label": pending().title,
												maxlength: pending().limit,
												get value() {
													return value;
												},
												set value($$value) {
													value = $$value;
													$$settled = false;
												}
											});
										} else {
											$$renderer.push("<!--[-1-->");
											Input($$renderer, {
												class: "field w-full",
												type: "text",
												"aria-label": pending().title,
												readonly: pending().readOnly,
												maxlength: pending().limit,
												get ref() {
													return field;
												},
												set ref($$value) {
													field = $$value;
													$$settled = false;
												},
												get value() {
													return value;
												},
												set value($$value) {
													value = $$value;
													$$settled = false;
												}
											});
										}
										$$renderer.push(`<!--]--> `);
										if (Dialog_footer) {
											$$renderer.push("<!--[-->");
											Dialog_footer($$renderer, {
												children: ($$renderer) => {
													if (!pending().readOnly) {
														$$renderer.push("<!--[0-->");
														Button($$renderer, {
															type: "button",
															class: "btn",
															variant: "secondary",
															onclick: () => answer(null),
															children: ($$renderer) => {
																$$renderer.push(`<!---->Cancel`);
															},
															$$slots: { default: true }
														});
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													Button($$renderer, {
														type: "submit",
														class: "action",
														disabled: !value.trim(),
														children: ($$renderer) => {
															$$renderer.push(`<!---->${escape_html(pending().submit)}`);
														},
														$$slots: { default: true }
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
										$$renderer.push(`</form>`);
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
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// node_modules/@lucide/svelte/dist/icons/circle-play.svelte
var __iconData$5 = {
	"name": "circle-play",
	"size": 24,
	"node": [["path", { "d": "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" }], ["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}]],
	"aliases": ["play-circle"]
};
__iconData$5.node;
function Circle_play($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/brush.svelte
var __iconData$4 = {
	"name": "brush",
	"size": 24,
	"node": [
		["path", { "d": "m11 10 3 3" }],
		["path", { "d": "M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z" }],
		["path", { "d": "M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031" }]
	]
};
__iconData$4.node;
function Brush($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// src/lib/components/app/ReviewPreferences.svelte
function ReviewPreferences($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<h3>Canvas and controls</h3> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-hide-paused",
				children: ($$renderer) => {
					Circle_play($$renderer, { size: 17 });
					$$renderer.push(`<!---->Hide controls on pause`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-hide-paused",
				"aria-label": "Hide controls on pause",
				get checked() {
					return prefs.hidePaused;
				},
				set checked($$value) {
					prefs.hidePaused = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im">Move the pointer or press Tab to bring them back. Pinned controls stay visible.</p></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-smooth",
				children: ($$renderer) => {
					Zoom_in($$renderer, { size: 17 });
					$$renderer.push(`<!---->Smooth zoom`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-smooth",
				"aria-label": "Smooth zoom",
				"aria-describedby": "review-smooth-hint",
				get checked() {
					return prefs.smoothZoom;
				},
				set checked($$value) {
					prefs.smoothZoom = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-smooth-hint">Scroll over a detail to zoom around it. Use `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->+`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> and `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->−`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to zoom from the centre.</p> <div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-flick",
				children: ($$renderer) => {
					Hand($$renderer, { size: 17 });
					$$renderer.push(`<!---->Flick panning`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-flick",
				"aria-label": "Flick panning",
				"aria-describedby": "review-flick-hint",
				get checked() {
					return prefs.flickPan;
				},
				set checked($$value) {
					prefs.flickPan = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-flick-hint">Flick with the middle button. Pause before release for precision. Click or press `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to stop.</p> `);
			if (prefs.flickPan) {
				$$renderer.push(`<!--[0--><div class="setting glide svelte-e4v0im"><span>Glide distance</span> `);
				Range($$renderer, {
					label: "Glide distance",
					min: 60,
					max: 140,
					step: 5,
					format: (n) => n + "%",
					get value() {
						return prefs.glide;
					},
					set value($$value) {
						prefs.glide = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="fine svelte-e4v0im">Both follow your app and system motion settings.</p></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-brush",
				children: ($$renderer) => {
					Brush($$renderer, { size: 17 });
					$$renderer.push(`<!---->Brush preview &amp; sizing`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-brush",
				"aria-label": "Brush preview and sizing",
				"aria-describedby": "review-brush-hint",
				get checked() {
					return prefs.brushPreview;
				},
				set checked($$value) {
					prefs.brushPreview = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-brush-hint">Use Pen `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->B`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->, Highlighter `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->U`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> or Stroke eraser `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->X`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->.
		Drag left to shrink or right to grow. `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> cancels.</p> `);
			if (prefs.brushPreview) {
				$$renderer.push(`<!--[0--><div class="setting svelte-e4v0im"><span>Resize brush</span> `);
				Choice($$renderer, {
					label: "Resize brush",
					options: [["Shift", "Shift + drag"], ["Alt", "Alt + drag"]],
					get value() {
						return prefs.brushSizeKey;
					},
					set value($$value) {
						prefs.brushSizeKey = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im">`);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->Alt`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> + `);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->[`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> or `);
				Kbd($$renderer, {
					children: ($$renderer) => {
						$$renderer.push(`<!---->]`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----> adjusts one step. Add Shift for five.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="group-box svelte-e4v0im"><div class="setting svelte-e4v0im">`);
			Label($$renderer, {
				for: "review-aids",
				children: ($$renderer) => {
					Grid_3x3($$renderer, { size: 17 });
					$$renderer.push(`<!---->Review aids`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Switch($$renderer, {
				id: "review-aids",
				"aria-label": "Review aids",
				"aria-describedby": "review-aids-hint",
				get checked() {
					return prefs.reviewAids;
				},
				set checked($$value) {
					prefs.reviewAids = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <p class="fine svelte-e4v0im" id="review-aids-hint">Click Rulers, then drag down from the top bar or right from the left bar to add a guide. Hover Safe zones for Social - Vertical posts and Social ads. Cycle grids with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->⇧ G`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->, check grayscale with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->⇧ D`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> and clear with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Esc`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->.
		Press `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Q`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> for smart snapping or hold `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> during a drag to bypass it.
		In Select, `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> + click samples a colour. Drag with `);
			Kbd($$renderer, {
				children: ($$renderer) => {
					$$renderer.push(`<!---->Alt`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> to measure.</p></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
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
var __iconData$3 = {
	"name": "shield",
	"size": 24,
	"node": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]]
};
__iconData$3.node;
function Shield($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/layers.svelte
var __iconData$2 = {
	"name": "layers",
	"size": 24,
	"node": [
		["path", { "d": "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
		["path", { "d": "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
		["path", { "d": "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
	],
	"aliases": ["layers-3"]
};
__iconData$2.node;
function Layers($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// src/lib/components/app/Storage.svelte
function Storage($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { tab } = $$props;
		let data = void 0;
		let config = void 0;
		let busy = false;
		let message = "";
		let error = "";
		let query = "";
		let kind = "";
		let age = 0;
		let sort = "size";
		let group = "version";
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
				color: "#41b8b2"
			},
			{
				key: "trash",
				text: "Trash",
				color: "#e39e44"
			},
			{
				key: "temporary",
				text: "Temporary",
				color: "#dc718a"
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
					detail: project ? "" : asset ? v.project : v.project + " / " + v.name + (v.linked ? " · linked" : ""),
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
		const canRemove = (row) => !row.protectedBy && !row.versions.some((v) => !!v.protectedBy);
		const nextGroup = (g) => {
			group = g;
			selection = [];
			scope = null;
		};
		const toggle = (id) => selection = selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id];
		const fmt = (t) => stamp(t);
		async function run(fn) {
			if (busy) return;
			busy = true;
			error = "";
			message = "";
			try {
				await fn();
			} catch (e) {
				error = errorText(e);
			} finally {
				busy = false;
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
		function showScope() {
			scope = app.destination;
			if (scope) {
				group = scope.v ? "version" : scope.aid ? "asset" : "project";
				selection = [[
					scope.pid,
					scope.aid,
					scope.v
				].filter(Boolean).join("/")];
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
			if (task === "run") {
				const result = await admin("run", { token: valid()?.token });
				message = `${result.moved.length} moved to Trash · ${result.skipped.length} skipped · ${bytes(result.freed)} freed`;
				error = result.errors.join(" · ");
			} else if (task === "cache") {
				const result = await admin("cache");
				message = bytes(result.freed) + " freed from cache";
			} else {
				const items = task === "trash" ? selected().map((r) => r.target) : trashed().map((r) => r.id);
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
			trash: "Move to Trash",
			restore: "Restore",
			purge: "Delete permanently",
			cache: "Clear cache",
			run: "Run cleanup"
		};
		const dateOf = (v) => v.skip || (!v.last ? "Unknown" : v.latest ? "Latest version" : v.due ? "Eligible " + fmt(v.due) : "");
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="storage svelte-2d6qid">`);
			if (busy && data) {
				$$renderer.push(`<!--[0--><div class="storage-progress svelte-2d6qid">`);
				TaskProgress($$renderer, {
					label: confirm ? actionTitle[confirm] : "Updating storage",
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
				if (confirm === "trash") {
					$$renderer.push(`<!--[0--><p class="svelte-2d6qid">These items and their feedback leave the library. Linked originals stay in place.</p> `);
					if (selectedVersions().some((v) => v.skip === "Attached reference")) $$renderer.push(`<!--[0--><p class="danger svelte-2d6qid">Another review uses this selection as a reference. The comparison will be unavailable until
						you restore the source.</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <p class="fine svelte-2d6qid">Moving to Trash frees 0 B. Permanent deletion could later free ${escape_html(bytes(reclaimable(data, selectedVersions())))} of media and previews. Shared files stay until the last copy is removed.</p> <!--[-->`);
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
							$$renderer.push(`<!----> v${escape_html(v.v)} · ${escape_html(v.name)} · ${escape_html(STATUS[v.status])} · ${escape_html(v.open)} open ${escape_html(v.linked ? "· link only" : "")}</p>`);
						}
						$$renderer.push(`<!--]--> `);
						if (row.target.v && data.rows.filter((v) => v.pid === row.target.pid && v.aid === row.target.aid).every((v) => selection.includes(v.key))) $$renderer.push(`<!--[0--><p class="fine svelte-2d6qid">Removing every version also removes the asset.</p>`);
						else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--> `);
					if (data.policy.purge) $$renderer.push(`<!--[0--><p class="danger svelte-2d6qid">Automatic deletion after ${escape_html(data.policy.trashDays)} days in Trash.</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else if (confirm === "cache") $$renderer.push(`<!--[1--><p class="svelte-2d6qid">Remove generated tiles, audio waveforms and old playback copies. Original media and transcripts stay intact. Up
					to ${escape_html(bytes(data.evictable))} can be freed.</p>`);
				else if (confirm === "run") {
					$$renderer.push(`<!--[2--><p class="svelte-2d6qid">Move ${escape_html(candidates().length)} eligible versions to Trash and permanently delete ${escape_html(expiring().length)} expired
					Trash entries. Newly active reviews will be skipped.</p> <!--[-->`);
					const each_array_2 = ensure_array_like(candidates());
					for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
						let v = each_array_2[$$index_2];
						$$renderer.push(`<p class="fine svelte-2d6qid">${escape_html(v.project)} / ${escape_html(v.asset)} · v${escape_html(v.v)} · ${escape_html(v.comments)} notes</p>`);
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
					if (confirm === "purge") $$renderer.push(`<!--[0--><p class="svelte-2d6qid">This permanently removes the listed review files, notes and replies. It cannot be undone.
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
					class: "action" + (confirm === "purge" || confirm === "trash" || confirm === "run" && !!expiring().length ? " danger" : ""),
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
					if (limit) $$renderer.push(`<!--[0--><p${attr_class("fine", void 0, { "danger": used / limit * 100 >= data.policy.warning })}>${escape_html(used >= limit ? "Limit reached. New copies are paused." : bytes(limit - used) + " remaining in the library")}</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (data.reserved) $$renderer.push(`<!--[0--><p class="fine">${escape_html(bytes(data.reserved))} reserved for active imports</p>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					{
						function title($$renderer) {
							Settings_2($$renderer, {});
							$$renderer.push(`<!---->Import and storage limits <span class="fine svelte-2d6qid">${escape_html(config?.mode === "copy" ? "Managed copy" : "Link in place")}</span>`);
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
								$$renderer.push(`<!----> <div class="fine svelte-2d6qid">Links avoid a copy but require the original to stay unchanged. Browser uploads always copy.
						Check an import first with <code>add --dry-run</code>.</div> `);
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
										$$renderer.push(`<!---->Cache budget (GB)`);
										Input($$renderer, {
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
								$$renderer.push(`<!----> <p class="fine svelte-2d6qid">0 GB disables that limit. Limits include Trash and temporary imports. Settings never remove
						originals.</p> <div class="buttons svelte-2d6qid">`);
								Button($$renderer, {
									size: "room",
									variant: "secondary",
									class: "btn",
									disabled: busy || !data.evictable,
									onclick: () => confirm = "cache",
									children: ($$renderer) => {
										$$renderer.push(`<!---->Clear cache · ${escape_html(bytes(data.evictable))}`);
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
										$$renderer.push(`<!---->Save limits`);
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
					$$renderer.push(`<!----> <div class="line svelte-2d6qid"><h3>${escape_html(scope ? "Selected item" : "Manage library")}</h3> `);
					if (scope) {
						$$renderer.push("<!--[0-->");
						Button($$renderer, {
							size: "room",
							variant: "secondary",
							class: "btn mini",
							onclick: () => nextGroup("version"),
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
					$$renderer.push(`<!--]--> <div class="line svelte-2d6qid">`);
					if (!scope) {
						$$renderer.push("<!--[0-->");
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
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Button($$renderer, {
						size: "room",
						variant: "destructive",
						class: "btn danger",
						disabled: !selected().length || selected().some((row) => !canRemove(row)) || busy,
						onclick: () => confirm = "trash",
						children: ($$renderer) => {
							Trash($$renderer, {});
							$$renderer.push(`<!---->Move to Trash ${escape_html(selected().length ? "(" + selected().length + ")" : "")}`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> <p class="fine">Item sizes include previews. Shared files count once in total usage. A shield protects an item and
				its contents.</p> <div class="rows svelte-2d6qid">`);
					const each_array_9 = ensure_array_like(rows());
					if (each_array_9.length !== 0) {
						$$renderer.push("<!--[-->");
						for (let $$index_9 = 0, $$length = each_array_9.length; $$index_9 < $$length; $$index_9++) {
							let r = each_array_9[$$index_9];
							$$renderer.push(`<div class="storage-row svelte-2d6qid">`);
							Label($$renderer, {
								children: ($$renderer) => {
									Checkbox($$renderer, {
										checked: selection.includes(r.id),
										disabled: !canRemove(r),
										onCheckedChange: () => toggle(r.id)
									});
									$$renderer.push(`<!----> <div class="svelte-2d6qid"><strong class="svelte-2d6qid">`);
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
							$$renderer.push(`<!---->Move old versions to Trash automatically`);
							Switch($$renderer, {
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
							$$renderer.push(`<!---->Include inactive projects, even their last versions`);
							Switch($$renderer, {
								get checked() {
									return config.inactive;
								},
								set checked($$value) {
									config.inactive = $$value;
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
							$$renderer.push(`<!---->Permanently delete future Trash entries`);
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
					$$renderer.push(`<!----></div> <p class="fine">Moving to Trash frees no space. ${escape_html(config.purge ? "With both rules active, space is freed after at least " + (Number(config.days) + Number(config.trashDays)) + " days." : "Trash stays on disk until you permanently remove it.")} Existing Trash stays excluded on first opt-in.</p> <p class="fine">Cleanup skips protected items, approved versions, attached references, open notes, active reviews
				and imports. Opening a file does not reset its age.</p> <div class="buttons svelte-2d6qid">`);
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
						$$renderer.push(`<!--[0--><h3>Cleanup preview</h3> <p>${escape_html(candidates().length)} versions to Trash · ${escape_html(expiring().length)} permanent removals</p> <p class="fine">${escape_html(bytes(reclaimable(valid().report, candidates(), expiring()) - reclaimable(valid().report, [], expiring())))} potentially reclaimable later · ${escape_html(bytes(reclaimable(valid().report, [], expiring())))} reclaimable now</p> `);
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
							const due = config.inactive && v.projectDue ? Math.min(v.due || 1e400, v.projectDue) : v.due;
							$$renderer.push(`<div class="storage-row svelte-2d6qid"><div class="svelte-2d6qid"><strong class="svelte-2d6qid">`);
							MediaIcon($$renderer, {
								kind: v.kind,
								filename: v.name,
								small: true
							});
							$$renderer.push(`<!----> ${escape_html(v.project)} / ${escape_html(v.asset)} · v${escape_html(v.v)}</strong> <p class="fine">${escape_html(v.whole ? "Entire project to Trash" : v.eligible ? "Move to Trash" : v.skip || (!due ? "Keep latest" : "Not due yet"))} `);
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
					$$renderer.push(`<!--[-1--><p class="fine">${escape_html(bytes(data.bytes.trash))} on disk. Restore a review with its history or permanently remove it. Shared
				media still in use stays in your library.</p> <div class="buttons svelte-2d6qid">`);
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
						disabled: busy || !trashed().length,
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
						disabled: busy || !data.trash.length,
						onclick: () => {
							selection = data.trash.map((i) => i.id);
							confirm = "purge";
						},
						children: ($$renderer) => {
							$$renderer.push(`<!---->Empty Trash`);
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
									$$renderer.push(`<!----> <div class="svelte-2d6qid"><strong class="svelte-2d6qid">${escape_html(t.title)}</strong> <p class="fine">${escape_html(t.project)} · ${escape_html(count(t.names.length, "version"))} · ${escape_html(count(t.comments, "note"))} · ${escape_html(fmt(t.date))}</p> <p class="fine">${escape_html(t.legacy ? "Legacy entry. Restore manually from the data folder." : t.phase === "purging" ? "Deletion interrupted. Retry permanent deletion." : t.due ? "Permanent deletion " + fmt(t.due) : "Kept until removed")}</p></div>`);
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
// node_modules/@lucide/svelte/dist/icons/sun.svelte
var __iconData$1 = {
	"name": "sun",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "4"
		}],
		["path", { "d": "M12 2v2" }],
		["path", { "d": "M12 20v2" }],
		["path", { "d": "m4.93 4.93 1.41 1.41" }],
		["path", { "d": "m17.66 17.66 1.41 1.41" }],
		["path", { "d": "M2 12h2" }],
		["path", { "d": "M20 12h2" }],
		["path", { "d": "m6.34 17.66-1.41 1.41" }],
		["path", { "d": "m19.07 4.93-1.41 1.41" }]
	]
};
__iconData$1.node;
function Sun($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/moon.svelte
var __iconData = {
	"name": "moon",
	"size": 24,
	"node": [["path", { "d": "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" }]]
};
__iconData.node;
function Moon($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/Settings.svelte
function Settings($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { owner, version } = $$props;
		const items = [
			{
				id: "appearance",
				label: "Appearance",
				icon: Palette
			},
			{
				id: "playback",
				label: "Review",
				icon: Sliders_horizontal
			},
			{
				id: "help",
				label: "Help",
				icon: Circle_question_mark
			},
			{
				id: "storage",
				label: "Storage",
				icon: Hard_drive,
				admin: true
			},
			{
				id: "cleanup",
				label: "Cleanup",
				icon: Clock_3,
				admin: true
			},
			{
				id: "trash",
				label: "Trash",
				icon: Trash,
				admin: true
			}
		];
		const themes = [
			{
				id: "system",
				label: "System",
				icon: Monitor
			},
			{
				id: "light",
				label: "Light",
				icon: Sun
			},
			{
				id: "dark",
				label: "Dark",
				icon: Moon
			}
		];
		const tab = derived(() => app.dialog || "appearance");
		const layout = derived(() => prefs.layout[app.device]);
		function close() {
			app.dialog = null;
			app.destination = null;
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog) {
				$$renderer.push("<!--[-->");
				Dialog($$renderer, {
					open: true,
					onOpenChange: (value) => {
						if (!value) close();
					},
					children: ($$renderer) => {
						if (Dialog_content) {
							$$renderer.push("<!--[-->");
							Dialog_content($$renderer, {
								class: "room-settings",
								showCloseButton: false,
								children: ($$renderer) => {
									if (Dialog_description$1) {
										$$renderer.push("<!--[-->");
										Dialog_description$1($$renderer, {
											class: "sr-only",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Review Room preferences for this browser and library`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` <div class="settings-frame svelte-hnwmu7"><header class="svelte-hnwmu7">`);
									if (Dialog_title$1) {
										$$renderer.push("<!--[-->");
										Dialog_title$1($$renderer, {
											class: "settings-title",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Settings`);
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									Button($$renderer, {
										size: "room",
										variant: "ghost",
										class: "icon",
										"aria-label": "Close settings",
										title: "Close settings (Esc)",
										onclick: close,
										children: ($$renderer) => {
											X($$renderer, {});
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></header> <nav aria-label="Settings" class="svelte-hnwmu7"><!--[-->`);
									const each_array = ensure_array_like(items);
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let item = each_array[$$index];
										if (!item.admin || owner) {
											$$renderer.push("<!--[0-->");
											if (item.id === "storage") $$renderer.push(`<!--[0--><span class="kicker svelte-hnwmu7">Library</span>`);
											else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> `);
											Button($$renderer, {
												size: "room",
												variant: "ghost",
												class: "menu-item" + (item.id === tab() ? " chosen" : ""),
												"aria-current": tab() === item.id ? "page" : void 0,
												onclick: () => {
													app.destination = null;
													app.dialog = item.id;
												},
												children: ($$renderer) => {
													if (item.icon) {
														$$renderer.push("<!--[-->");
														item.icon($$renderer, {});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(`${escape_html(item.label)}`);
												},
												$$slots: { default: true }
											});
											$$renderer.push(`<!---->`);
										} else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									}
									$$renderer.push(`<!--]--> <small class="svelte-hnwmu7">Review Room ${escape_html(version)}${escape_html("")}</small></nav> <div class="settings-body svelte-hnwmu7">`);
									if (tab() === "appearance") {
										$$renderer.push(`<!--[0--><h2>Appearance</h2> <p class="fine">Saved in this browser, across projects.</p> <div class="group-box"><div class="setting"><span>Theme</span> `);
										Segments($$renderer, {
											label: "Theme",
											value: userPrefersMode.current,
											onchange: (v) => setMode(v),
											children: ($$renderer) => {
												$$renderer.push(`<!--[-->`);
												const each_array_1 = ensure_array_like(themes);
												for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
													let theme = each_array_1[$$index_1];
													Toggle_group_item($$renderer, {
														value: theme.id,
														children: ($$renderer) => {
															if (theme.icon) {
																$$renderer.push("<!--[-->");
																theme.icon($$renderer, {});
																$$renderer.push("<!--]-->");
															} else {
																$$renderer.push("<!--[!-->");
																$$renderer.push("<!--]-->");
															}
															$$renderer.push(`${escape_html(theme.label)}`);
														},
														$$slots: { default: true }
													});
												}
												$$renderer.push(`<!--]-->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Accent colour `);
												Choice($$renderer, {
													label: "Accent colour",
													swatches: {
														cyan: "#22d3ee",
														blue: "#1e7df6",
														teal: "#0aab93",
														violet: "#8657ed",
														rose: "#e53673",
														amber: "#dd8119"
													},
													options: [
														["cyan", "Cyan"],
														["blue", "Ocean blue"],
														["teal", "Lagoon"],
														["violet", "Violet"],
														["rose", "Raspberry"],
														["amber", "Amber"]
													],
													get value() {
														return prefs.accent;
													},
													set value($$value) {
														prefs.accent = $$value;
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
												$$renderer.push(`<!---->Video progress `);
												Choice($$renderer, {
													label: "Video progress",
													options: [["accent", "Match accent"], ["red", "Video red"]],
													get value() {
														return prefs.videoTrack;
													},
													set value($$value) {
														prefs.videoTrack = $$value;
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
												$$renderer.push(`<!---->Library sidebar `);
												Choice($$renderer, {
													label: "Library sidebar",
													options: [
														["pinned", "Pinned"],
														["collapsed", "Collapsed"],
														["auto", "Auto-hide"]
													],
													get value() {
														return prefs.librarySidebar;
													},
													set value($$value) {
														prefs.librarySidebar = $$value;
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
												$$renderer.push(`<!---->Interface animations`);
												Switch($$renderer, {
													get checked() {
														return prefs.motion;
													},
													set checked($$value) {
														prefs.motion = $$value;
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
												$$renderer.push(`<!---->Image backdrop`);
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
										$$renderer.push(`<!----></div> <h3>Workspace on this screen</h3> <div class="group-box">`);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Auto-hide idle controls`);
												Switch($$renderer, {
													get checked() {
														return prefs.autoHide;
													},
													set checked($$value) {
														prefs.autoHide = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----> <!--[-->`);
										const each_array_2 = ensure_array_like(panels);
										for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
											let key = each_array_2[$$index_2];
											Label($$renderer, {
												class: "setting",
												children: ($$renderer) => {
													$$renderer.push(`<!---->${escape_html(panelNames[key])} `);
													Choice($$renderer, {
														label: panelNames[key] + " visibility",
														options: panelOptions(key),
														get value() {
															return layout()[key];
														},
														set value($$value) {
															layout()[key] = $$value;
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
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Notes width `);
												Range($$renderer, {
													label: "Notes width",
													min: 290,
													max: 600,
													step: 2,
													format: (n) => n + " px",
													get value() {
														return layout().width;
													},
													set value($$value) {
														layout().width = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										Button($$renderer, {
											size: "room",
											variant: "secondary",
											class: "btn",
											onclick: () => {
												resetLayout();
												toast.success("Layout reset");
											},
											children: ($$renderer) => {
												Rotate_ccw($$renderer, {});
												$$renderer.push(`<!---->Reset layout`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
									} else if (tab() === "playback") {
										$$renderer.push(`<!--[1--><h2>Review preferences</h2> <p class="fine">Your tools and playback settings on this device.</p> <div class="group-box">`);
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Display name`);
												Input($$renderer, {
													class: "field",
													type: "text",
													maxlength: 40,
													placeholder: "Reviewer",
													get value() {
														return prefs.reviewer;
													},
													set value($$value) {
														prefs.reviewer = $$value;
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
												$$renderer.push(`<!---->Playback speed`);
												Choice($$renderer, {
													label: "Playback speed",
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
										Label($$renderer, {
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Volume`);
												Range($$renderer, {
													label: "Volume",
													format: volumeLabel,
													get value() {
														return prefs.volume;
													},
													set value($$value) {
														prefs.volume = $$value;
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
												$$renderer.push(`<!---->Show waveform under video`);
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
										$$renderer.push(`<!----> `);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Thumbnail previews while seeking`);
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
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Show frame timecode`);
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
											class: "setting",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Initial image zoom`);
												Choice($$renderer, {
													label: "Initial image zoom",
													options: [["fit", "Fit view"], ["native", "100%"]],
													get value() {
														return prefs.fit;
													},
													set value($$value) {
														prefs.fit = $$value;
														$$settled = false;
													}
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> <h3>Drawing</h3> <div class="group-box">`);
										Label($$renderer, {
											class: "setting toggler",
											children: ($$renderer) => {
												$$renderer.push(`<!---->Drawing tool shortcuts`);
												Switch($$renderer, {
													get checked() {
														return prefs.showToolKeys;
													},
													set checked($$value) {
														prefs.showToolKeys = $$value;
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
												$$renderer.push(`<!---->Text stamps `);
												Textarea($$renderer, {
													class: "field",
													rows: 3,
													value: prefs.stamps.join("\n"),
													placeholder: "One per line",
													onchange: (e) => prefs.stamps = e.currentTarget.value.split("\n").map((t) => t.trim().slice(0, 100)).filter(Boolean).slice(0, 20)
												});
												$$renderer.push(`<!---->`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div> `);
										ReviewPreferences($$renderer, {});
										$$renderer.push(`<!---->`);
									} else if (tab() === "help") {
										$$renderer.push("<!--[2-->");
										HelpCenter($$renderer, {
											owner,
											version
										});
									} else if (owner) {
										$$renderer.push("<!--[3-->");
										Storage($$renderer, { tab: tab() });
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
// src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children, data } = $$props;
		head("12qhfyh", $$renderer, ($$renderer) => {
			$$renderer.push(`<link rel="icon" href="/icon.svg"/> <link rel="manifest" href="/manifest.webmanifest"/> <meta name="theme-color" content="#141416"/>`);
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(titlePrefix)}Review Room</title>`);
			});
		});
		Mode_watcher($$renderer, { defaultMode: "dark" });
		$$renderer.push(`<!----> `);
		Sonner_1($$renderer, {
			position: "bottom-center",
			richColors: true
		});
		$$renderer.push(`<!----> `);
		if (Tooltip_provider) {
			$$renderer.push("<!--[-->");
			Tooltip_provider($$renderer, {
				delayDuration: 300,
				children: ($$renderer) => {
					children($$renderer);
					$$renderer.push(`<!----> `);
					if (app.dialog) {
						$$renderer.push("<!--[0-->");
						Settings($$renderer, {
							owner: data.role === "owner",
							version: data.version
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					Prompts($$renderer, {});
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
export { _layout as default };

