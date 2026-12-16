import { f as spread_props } from "./server2.js";
import { lt as Icon, mt as prefs } from "./button.js";
import { R as prefersReducedMotion } from "./input.js";
// src/lib/client/motion-profile.js
var defaults = Object.freeze({
	open: 250,
	back: 190,
	press: .976,
	ease: .86
});
var wavePath = Array.from({ length: 53 }, (_, i) => {
	const height = 2 + 12 * Math.abs(Math.sin(i * .45) * Math.sin(i * 2.08)) + 2 * Math.sin(i * .33) ** 2;
	return "M" + (8 + i * 2) + "," + (18 - height).toFixed(1) + "v" + (2 * height).toFixed(1);
}).join("");
/** Match the player's fit and the library's object-fit: contain.
* @param {Box} frame @param {number} w @param {number} h @returns {Box} */
function fitPicture(frame, w, h) {
	const scale = Math.min(frame.width / w, frame.height / h);
	const width = w * scale, height = h * scale;
	return {
		left: frame.left + (frame.width - width) / 2,
		top: frame.top + (frame.height - height) / 2,
		width,
		height
	};
}
/** A still poster is a 640 by 360 JPEG with the picture centred in a
* 624 by 344 window. Account for the matte in both grid and list view.
* @param {Box} frame @param {number} w @param {number} h @param {boolean} still */
function posterPicture(frame, w, h, still) {
	if (!still) return fitPicture(frame, w, h);
	const matte = fitPicture(frame, 640, 360);
	const unit = matte.width / 640;
	return fitPicture({
		left: matte.left + 8 * unit,
		top: matte.top + 8 * unit,
		width: 624 * unit,
		height: 344 * unit
	}, w, h);
}
/** @param {Box} b @param {number} width @param {number} height */
function inView(b, width, height) {
	return b.width >= 8 && b.height >= 8 && b.left < width && b.top < height && b.left + b.width > 0 && b.top + b.height > 0;
}
/** Map the layer's top-left origin to a viewport rectangle.
* @param {Box} base @param {Box} dest */
function transform(base, dest) {
	return "translate3d(" + dest.left + "px," + dest.top + "px,0) scale(" + dest.width / base.width + "," + dest.height / base.height + ")";
}
// src/lib/client/review-motion.ts
var bookmark;
var original;
var running;
var pending;
var allowed = () => prefs.motion && prefs.cardMotion && !prefersReducedMotion.current && !document.hidden && typeof HTMLElement.prototype.animate === "function";
var scroller = () => document.querySelector(innerWidth < 768 ? ".library" : ".library main");
var item = (key) => document.querySelector("[data-review-card=\"" + CSS.escape(key) + "\"]");
function saveGrid(state) {
	bookmark = {
		...state,
		offset: scroller()?.scrollTop || 0
	};
}
function savedGrid(pid) {
	return bookmark?.pid === pid ? bookmark : void 0;
}
function focusCard(key, offset) {
	const list = scroller();
	if (list) list.scrollTop = offset;
	const card = item(key);
	if (!card) return;
	card.focus({ preventScroll: true });
	if (!inView(card.getBoundingClientRect(), innerWidth, innerHeight)) card.scrollIntoView({
		block: "center",
		behavior: "instant"
	});
}
function readPicture(key) {
	const link = item(key);
	if (!link || link.dataset.offline !== void 0) return;
	const { version, kind, w, h } = link.dataset;
	if (!version || kind !== "video" && kind !== "image" && kind !== "pair" && kind !== "audio") return;
	const img = link.querySelector(".poster img");
	if (kind !== "audio" && (!img?.complete || !img.naturalWidth || !Number(w) || !Number(h))) return;
	return {
		key,
		n: version,
		kind,
		width: Number(w),
		height: Number(h),
		url: img?.currentSrc || img?.src || ""
	};
}
function cardEnd(p) {
	const link = item(p.key), node = link?.querySelector(".poster");
	if (!link || !node || link.dataset.version !== p.n || link.dataset.offline !== void 0) return;
	const box = node.getBoundingClientRect();
	const rect = p.kind === "audio" ? box : posterPicture(box, p.width, p.height, p.kind !== "video");
	if (inView(rect, innerWidth, innerHeight)) return {
		node,
		rect
	};
}
function playerEnd(p) {
	const room = document.querySelector("[data-review-player]");
	if (!room || room.dataset.reviewPlayer !== p.key || room.dataset.version !== p.n || room.querySelector(".problem,.sound .error")) return;
	const node = room.querySelector(p.kind === "audio" ? ".timeline.large .clip" : ".surface");
	if (!node) return;
	const box = node.getBoundingClientRect();
	const rect = p.kind === "audio" ? box : fitPicture(box, p.width, p.height);
	if (!inView(rect, innerWidth, innerHeight)) return;
	return {
		node,
		rect
	};
}
function artwork(p, base) {
	const photo = document.createElement("div");
	photo.className = "review-bridge";
	photo.style.width = base.width + "px";
	photo.style.height = base.height + "px";
	if (p.kind === "audio") {
		photo.classList.add("review-wave");
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		const path = document.createElementNS(svg.namespaceURI, "path");
		path.setAttribute("d", wavePath);
		svg.setAttribute("viewBox", "0 0 120 36");
		svg.setAttribute("preserveAspectRatio", "none");
		svg.append(path);
		photo.append(svg);
	} else {
		const picture = new Image();
		picture.alt = "";
		picture.src = p.url;
		if (p.kind !== "video") {
			const paint = fitPicture({
				left: 0,
				top: 0,
				width: 624,
				height: 344
			}, p.width, p.height);
			picture.style.width = 64e3 / paint.width + "%";
			picture.style.height = 36e3 / paint.height + "%";
		}
		photo.append(picture);
	}
	return photo;
}
function present(p, start, end, opening, interrupted) {
	const timing = defaults;
	const duration = (opening ? timing.open : timing.back) * (interrupted ? .76 : 1);
	const easing = "cubic-bezier(.2," + timing.ease + ",.22,1)";
	const base = opening ? end.rect : start;
	const layer = document.createElement("div");
	layer.setAttribute("aria-hidden", "true");
	layer.inert = true;
	layer.dataset.reviewFlight = opening ? "open" : "back";
	const shade = document.createElement("div");
	const photo = artwork(p, base);
	layer.append(shade, photo);
	document.body.append(layer);
	const animations = [];
	let closeTimer;
	let waitFrame = 0;
	const flight = {
		key: p.key,
		photo,
		stop() {
			clearTimeout(closeTimer);
			cancelAnimationFrame(waitFrame);
			for (const animation of animations) animation.cancel();
			layer.remove();
			if (running === flight) running = void 0;
		}
	};
	running = flight;
	const from = transform(base, start), to = transform(base, end.rect);
	photo.style.transform = to;
	const options = {
		duration,
		easing,
		fill: "both"
	};
	const dim = opening && document.querySelector(".room .stage") || end.node;
	const animate = (node, frames, motion) => {
		const animation = node.animate(frames, motion);
		animations.push(animation);
		return animation;
	};
	closeTimer = setTimeout(flight.stop, duration + 420);
	try {
		animate(shade, [{ opacity: interrupted ? 0 : opening ? .95 : .74 }, { opacity: 0 }], options);
		const travel = animate(photo, [{ transform: from }, { transform: to }], options);
		const hidden = animate(dim, [{ opacity: 0 }, { opacity: 0 }], options);
		const chrome = opening ? Array.from(document.querySelectorAll(".room [data-chrome=\"tools\"], .room .note-handle"), (node) => ({
			node,
			mask: animate(node, [{ opacity: 0 }, { opacity: 0 }], options)
		})) : [];
		const started = performance.now();
		function handoff() {
			if (running !== flight) return;
			const video = opening && p.kind === "video" && end.node.querySelector("video");
			if ((video ? video.readyState < 2 && !video.error : opening && p.kind !== "audio" && end.node.dataset.pictureReady !== "true") && performance.now() - started < duration + 190) {
				waitFrame = requestAnimationFrame(handoff);
				return;
			}
			hidden.cancel();
			for (const { node, mask } of chrome) {
				mask.cancel();
				if (node.isConnected) animate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 64 });
			}
			const fade = animate(photo, [{ opacity: 1 }, { opacity: 0 }], {
				duration: opening ? 66 : 42,
				fill: "both"
			});
			fade.onfinish = flight.stop;
		}
		travel.onfinish = handoff;
	} catch {
		flight.stop();
	}
}
function stopTravel() {
	pending?.();
	running?.stop();
}
function allowHints() {
	if (!document.documentElement.hasAttribute("data-review-return")) return;
	delete document.documentElement.dataset.reviewReturn;
	window.removeEventListener("pointermove", pointerMoved, true);
}
function pointerMoved(event) {
	if (event.movementX || event.movementY) allowHints();
}
function navigateReview({ from, to }) {
	allowHints();
	const a = from?.params, b = to?.params;
	const same = !!a?.pid && a.pid === b?.pid;
	const opening = !!(same && !a.aid && b?.aid);
	const closing = !!(same && a.aid && !b?.aid);
	const key = a?.pid + "/" + (opening ? b?.aid : a?.aid);
	const reverse = running?.key === key ? running.photo.getBoundingClientRect() : void 0;
	stopTravel();
	if (!opening && !closing) {
		if (!same) {
			bookmark = void 0;
			original = void 0;
		}
		return;
	}
	const offset = closing && a?.pid ? savedGrid(a.pid)?.offset : void 0;
	if (opening) original = allowed() ? readPicture(key) : void 0;
	const p = original?.key === key && allowed() ? original : void 0;
	if (closing) original = void 0;
	const start = reverse ?? (p && (opening ? cardEnd(p) : playerEnd(p))?.rect);
	return () => {
		if (closing) {
			document.documentElement.dataset.reviewReturn = "";
			window.addEventListener("pointermove", pointerMoved, {
				passive: true,
				capture: true
			});
		}
		if (closing && offset !== void 0) {
			bookmark = void 0;
			focusCard(key, offset);
		}
		if (!p || !start || !allowed()) return;
		let frame = 0, tries = 0;
		const attempt = () => {
			pending = void 0;
			const end = opening ? playerEnd(p) : cardEnd(p);
			if (end) present(p, start, end, opening, !!reverse);
			else if (++tries <= 2) {
				frame = requestAnimationFrame(attempt);
				pending = () => {
					cancelAnimationFrame(frame);
					pending = void 0;
				};
			}
		};
		attempt();
	};
}
function watchTravel() {
	const cancel = (event) => {
		if (event.type === "pointerdown" || event.type === "keydown") allowHints();
		if (event.type === "resize" && event.target !== window) return;
		if (event.type === "pointerdown" && event.target instanceof Element && event.target.closest(".back, [data-review-card], .project")) return;
		stopTravel();
	};
	const controller = new AbortController();
	const options = {
		passive: true,
		capture: true,
		signal: controller.signal
	};
	for (const event of [
		"resize",
		"pagehide",
		"keydown",
		"pointerdown",
		"wheel",
		"play",
		"visibilitychange"
	]) window.addEventListener(event, cancel, options);
	return () => {
		controller.abort();
		allowHints();
		stopTravel();
		bookmark = void 0;
		original = void 0;
	};
}
// node_modules/@lucide/svelte/dist/icons/loader-circle.svelte
var __iconData$1 = {
	"name": "loader-circle",
	"size": 24,
	"node": [["path", { "d": "M21 12a9 9 0 1 1-6.219-8.56" }]],
	"aliases": ["loader-2"]
};
__iconData$1.node;
function Loader_circle($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/triangle-exclamation-point.svelte
var __iconData = {
	"name": "triangle-exclamation-point",
	"size": 24,
	"node": [
		["path", { "d": "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
		["path", { "d": "M12 9v4" }],
		["path", { "d": "M12 17h.01" }]
	],
	"aliases": ["alert-triangle", "triangle-alert"]
};
__iconData.node;
function Triangle_exclamation_point($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { savedGrid as a, wavePath as c, saveGrid as i, Loader_circle as n, watchTravel as o, navigateReview as r, defaults as s, Triangle_exclamation_point as t };

