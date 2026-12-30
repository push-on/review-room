import { displayScale } from './display-scale.js';
import type { OnNavigate } from '$app/navigation';
import { prefersReducedMotion } from 'svelte/motion';
import { prefs } from './state.svelte.js';
import { arrive } from './ui-motion.js';
import { fitPicture, posterPicture, inView, profile, defaults, transform, wavePath, type Box } from './motion-profile.js';

type Grid = {
	pid: string;
	query: string;
	sort: string;
	type: string;
	status: string;
	offset: number;
};
type Picture = {
	key: string;
	n: string;
	kind: 'audio' | 'video' | 'image' | 'pair';
	width: number;
	height: number;
	url: string;
};
type Endpoint = { rect: Box; node: HTMLElement };
type Flight = { key: string; photo: HTMLElement; stop: () => void };

let bookmark: Grid | undefined;
let library: Grid | undefined;
let original: Picture | undefined;
let running: Flight | undefined;
let pending: (() => void) | undefined;
const allowed = () => prefs.motion && prefs.labTravel && !prefersReducedMotion.current &&
	!document.hidden && typeof HTMLElement.prototype.animate === 'function';
const scroller = () => document.querySelector<HTMLElement>(innerWidth * displayScale() < 768 ? '.library' : '.library main');
const item = (key: string) => document.querySelector<HTMLAnchorElement>('[data-review-card="' + CSS.escape(key) + '"]');

export function saveGrid(state: Omit<Grid, 'offset'>) {
	const grid = { ...state, offset: scroller()?.scrollTop || 0 };
	if (state.pid) bookmark = grid;
	else library = grid;
}
export function savedGrid(pid: string) {
	if (!pid) return library;
	return bookmark?.pid === pid ? bookmark : undefined;
}
function focusCard(key: string, offset: number, project = false) {
	const list = scroller();
	if (list) list.scrollTop = offset;
	const card = project ? projectCard(key) : item(key);
	if (!card) return;
	card.focus({ preventScroll: true });
	const box = card.getBoundingClientRect();
	if (!inView(box, innerWidth, innerHeight)) card.scrollIntoView({ block: 'center', behavior: 'instant' });
}

// The bookmark holds only the current project and a poster URL. No player,
// canvas, document subtree or object URL survives a route change.
function readPicture(key: string): Picture | undefined {
	const link = item(key);
	if (!link || link.dataset.offline !== undefined) return;
	const { version, kind, w, h } = link.dataset;
	if (!version || (kind !== 'video' && kind !== 'image' && kind !== 'pair' && kind !== 'audio')) return;
	const img = link.querySelector<HTMLImageElement>('.poster img');
	if (kind !== 'audio' && (!img?.complete || !img.naturalWidth || !Number(w) || !Number(h))) return;
	return { key, n: version, kind, width: Number(w), height: Number(h), url: img?.currentSrc || img?.src || '' };
}
function cardEnd(p: Picture): Endpoint | undefined {
	const link = item(p.key), node = link?.querySelector<HTMLElement>('.poster');
	if (!link || !node || link.dataset.version !== p.n || link.dataset.offline !== undefined) return;
	const box = node.getBoundingClientRect();
	const rect = p.kind === 'audio' ? box : posterPicture(box, p.width, p.height, p.kind !== 'video');
	if (inView(rect, innerWidth, innerHeight)) return { node, rect };
}
function playerEnd(p: Picture): Endpoint | undefined {
	const room = document.querySelector<HTMLElement>('[data-review-player]');
	if (!room || room.dataset.reviewPlayer !== p.key || room.dataset.version !== p.n ||
		room.querySelector('.problem,.sound .error')) return;
	const node = room.querySelector<HTMLElement>(p.kind === 'audio' ? '.timeline.large .clip' : '.surface');
	if (!node) return;
	const box = node.getBoundingClientRect();
	const rect = p.kind === 'audio' ? box : fitPicture(box, p.width, p.height);
	if (!inView(rect, innerWidth, innerHeight)) return;
	return { node, rect };
}

// Use the existing artwork only. The waveform icon is decorative while the
// audio player draws its own sample data. Never seek or create a second video.
function artwork(p: Picture, base: Box) {
	const photo = document.createElement('div');
	photo.style.zoom = String(displayScale());
	photo.className = 'review-bridge';
	photo.style.width = base.width + 'px';
	photo.style.height = base.height + 'px';
	if (p.kind === 'audio') {
		photo.classList.add('review-wave');
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		const path = document.createElementNS(svg.namespaceURI, 'path');
		path.setAttribute('d', wavePath);
		svg.setAttribute('viewBox', '0 0 120 36');
		svg.setAttribute('preserveAspectRatio', 'none');
		svg.append(path);
		photo.append(svg);
	} else {
		const picture = new Image();
		picture.alt = '';
		picture.src = p.url;
		if (p.kind !== 'video') {
			const paint = fitPicture({ left: 0, top: 0, width: 624, height: 344 }, p.width, p.height);
			picture.style.width = 64000 / paint.width + '%';
			picture.style.height = 36000 / paint.height + '%';
		}
		photo.append(picture);
	}
	return photo;
}

function present(p: Picture, start: Box, end: Endpoint, opening: boolean, interrupted: boolean) {
	const timing = profile(prefs.labTiming);
	const duration = (opening ? timing.open : timing.back) * (interrupted ? .76 : 1);
	const easing = 'cubic-bezier(.2,' + timing.ease + ',.22,1)';
	const base = opening ? end.rect : start;
	const layer = document.createElement('div');
	layer.setAttribute('aria-hidden', 'true');
	layer.inert = true;
	layer.dataset.reviewFlight = opening ? 'open' : 'back';
	const shade = document.createElement('div');
	const photo = artwork(p, base);
	layer.append(shade, photo);
	document.body.append(layer);
	const animations: Animation[] = [];
	let closeTimer: ReturnType<typeof setTimeout>;
	let waitFrame = 0;
	const flight: Flight = {
		key: p.key, photo,
		stop() {
			clearTimeout(closeTimer);
			cancelAnimationFrame(waitFrame);
			for (const animation of animations) animation.cancel();
			layer.remove();
			if (running === flight) running = undefined;
		}
	};
	running = flight;
	const from = transform(base, start), to = transform(base, end.rect);
	photo.style.transform = to;
	const options = { duration, easing, fill: 'both' as const };
	const room = opening && document.querySelector<HTMLElement>('.room .stage');
	const dim = room || end.node;
	const animate = (node: HTMLElement, frames: Keyframe[], motion: KeyframeAnimationOptions) => {
		const animation = node.animate(frames, motion);
		animations.push(animation);
		return animation;
	};
	// Time out even when a tab loses its animation clock during a navigation.
	closeTimer = setTimeout(flight.stop, duration + 420);
	try {
		animate(shade, [{ opacity: interrupted ? 0 : opening ? .95 : .74 }, { opacity: 0 }], options);
		const travel = animate(photo, [{ transform: from }, { transform: to }], options);
		const hidden = animate(dim, [{ opacity: 0 }, { opacity: 0 }], options);
		// Overlaid controls must settle above the picture once. Otherwise the
		// growing poster sweeps through the rail and makes it blink twice.
		const chrome = opening ? Array.from(document.querySelectorAll<HTMLElement>(
			'.room [data-chrome="tools"], .room .note-handle'
		), node => ({ node, mask: animate(node, [{ opacity: 0 }, { opacity: 0 }], options) })) : [];
		const started = performance.now();
		function handoff() {
			if (running !== flight) return;
			const video = opening && p.kind === 'video' && end.node.querySelector('video');
			const waiting = video ? video.readyState < 2 && !video.error :
				opening && p.kind !== 'audio' && end.node.dataset.pictureReady !== 'true';
			if (waiting && performance.now() - started < duration + 190) {
				waitFrame = requestAnimationFrame(handoff);
				return;
			}
			hidden.cancel();
			for (const { node, mask } of chrome) {
				mask.cancel();
				if (!node.isConnected) continue;
				if (node.dataset.dock === 'left') arrive(node, 'dock');
				else animate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 64 });
			}
			const fade = animate(photo, [{ opacity: 1 }, { opacity: 0 }], { duration: opening ? 66 : 42, fill: 'both' });
			fade.onfinish = flight.stop;
		}
		travel.onfinish = handoff;
	} catch {
		flight.stop();
	}
}

export function stopTravel() {
	pending?.();
	running?.stop();
}

const projectCard = (pid: string) =>
	document.querySelector<HTMLElement>('[data-project-card="' + CSS.escape(pid) + '"]');

// A project transition connects the same assets on each side of navigation.
// Record geometry only; never retain a page or start a media decoder.
function projectBoxes(pid: string, cover: boolean) {
	const boxes = new Map<string, DOMRect>();
	const icon = document.querySelector('[data-project-icon="' + CSS.escape(pid) + '"]');
	if (icon) boxes.set('', icon.getBoundingClientRect());
	const cards = cover ? projectCard(pid)?.querySelectorAll<HTMLElement>('[data-preview-asset]')
		: document.querySelectorAll<HTMLElement>('[data-review-card]');
	for (const card of cards || []) {
		const id = card.dataset.previewAsset ?? card.dataset.reviewCard?.split('/')[1];
		const node = cover ? card : card.querySelector('.poster');
		if (!id || !node) continue;
		const rect = node.getBoundingClientRect();
		if (rect.top >= innerHeight) break;
		if (inView(rect, innerWidth, innerHeight)) boxes.set(id, rect);
		if (boxes.size >= 5) break;
	}
	return boxes;
}

function projectTravel(pid: string, opening: boolean) {
	const start = allowed() ? projectBoxes(pid, opening) : null;
	return () => {
		if (!opening) {
			suppressHints();
			if (library) focusCard(pid, library.offset, true);
			library = undefined;
		}
		if (!start?.size || !allowed()) return;
		const duration = opening ? defaults.open : defaults.back;
		const options = { duration, easing: 'cubic-bezier(.2,.86,.22,1)' };
		const animations: Animation[] = [];
		const card = projectCard(pid);
		const icon = document.querySelector<HTMLElement>('[data-project-icon="' + CSS.escape(pid) + '"]');
		const content = opening ? document.querySelector('.library .collection') : card?.closest('article');
		if (!content || !icon) return;
		const moves: { node: Element; from: DOMRect; to: DOMRect }[] = [];
		for (const [id, from] of start) {
			const node = !id ? icon : opening ? item(pid + '/' + id)?.closest('article')
				: card?.querySelector('[data-preview-asset="' + CSS.escape(id) + '"]');
			if (!node) continue;
			const to = (id && opening ? node.querySelector('.poster') : node)?.getBoundingClientRect();
			if (to && inView(to, innerWidth, innerHeight) && inView(from, innerWidth, innerHeight))
				moves.push({ node, from, to });
		}
		animations.push(content.animate([{ opacity: .24 }, { opacity: 1 }], { ...options, duration: duration * .8 }));
		for (const { node, from, to } of moves) {
			// Returning tiles are clipped inside the folder, so settle locally.
			const local = !opening && node !== icon;
			const scale = local ? 1.12 : Math.min(1.35, from.width / to.width);
			const x = local ? 0 : (from.left - to.left) * displayScale();
			const y = local ? 0 : (from.top - to.top) * displayScale();
			animations.push(node.animate([
				{ transformOrigin: '0 0', transform: 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')', opacity: .4 },
				{ transformOrigin: '0 0', transform: 'none', opacity: 1 }
			], options));
		}
		const cancel = () => {
			for (const animation of animations) animation.cancel();
			if (pending === cancel) pending = undefined;
		};
		pending = cancel;
		animations.at(-1)!.onfinish = cancel;
	};
}

function suppressHints() {
	document.documentElement.dataset.reviewReturn = '';
	window.addEventListener('pointermove', pointerMoved, { passive: true, capture: true });
}

function allowHints() {
	if (!document.documentElement.hasAttribute('data-review-return')) return;
	delete document.documentElement.dataset.reviewReturn;
	window.removeEventListener('pointermove', pointerMoved, true);
}
function pointerMoved(event: PointerEvent) {
	if (event.movementX || event.movementY) allowHints();
}

// SvelteKit calls this immediately before exchanging the routes. Never await
// animation, a network request or a decoder on the navigation path.
export function navigateReview({ from, to }: OnNavigate) {
	allowHints();
	const a = from?.params, b = to?.params;
	const same = !!a?.pid && a.pid === b?.pid;
	const opening = !!(same && !a.aid && b?.aid);
	const closing = !!(same && a.aid && !b?.aid);
	const key = a?.pid + '/' + (opening ? b?.aid : a?.aid);
	const reverse = running?.key === key ? running.photo.getBoundingClientRect() : undefined;
	stopTravel();
	if (!opening && !closing) {
		if (!same) { bookmark = undefined; original = undefined; }
		if (from?.route.id === '/' && b?.pid && !b.aid) return projectTravel(b.pid, true);
		if (to?.route.id === '/' && a?.pid && !a.aid) return projectTravel(a.pid, false);
		if (!same) library = undefined;
		return;
	}
	const offset = closing && a?.pid ? savedGrid(a.pid)?.offset : undefined;
	if (opening) original = allowed() ? readPicture(key) : undefined;
	const p = original?.key === key && allowed() ? original : undefined;
	if (closing) original = undefined;
	const start = reverse ?? (p && (opening ? cardEnd(p) : playerEnd(p))?.rect);
	return () => {
		// Back can put a different control under a stationary pointer. Do not
		// show an unsolicited tooltip, including when travel is disabled.
		if (closing) suppressHints();
		if (closing && offset !== undefined) {
			bookmark = undefined;
			focusCard(key, offset);
		}
		if (!p || !start || !allowed()) return;
		// A layout flush is enough for most reviews. A slow ResizeObserver gets
		// at most two frames, then the normal view wins.
		let frame = 0, tries = 0;
		const attempt = () => {
			pending = undefined;
			const end = opening ? playerEnd(p) : cardEnd(p);
			if (end) present(p, start, end, opening, !!reverse);
			else if (++tries <= 2) {
				frame = requestAnimationFrame(attempt);
				pending = () => { cancelAnimationFrame(frame); pending = undefined; };
			}
		};
		attempt();
	};
}

export function watchTravel() {
	const cancel = (event: Event) => {
		if (event.type === 'pointerdown' || event.type === 'keydown') allowHints();
		// The video element fires its own resize when metadata arrives.
		if (event.type === 'resize' && event.target !== window) return;
		if (event.type === 'pointerdown' && event.target instanceof Element &&
			event.target.closest('.back, [data-review-card], .project')) return;
		stopTravel();
	};
	const controller = new AbortController();
	const options = { passive: true, capture: true, signal: controller.signal };
	for (const event of ['resize', 'pagehide', 'keydown', 'pointerdown', 'wheel', 'play', 'visibilitychange']) {
		window.addEventListener(event, cancel, options);
	}
	return () => {
		controller.abort();
		allowHints();
		stopTravel();
		bookmark = undefined;
		library = undefined;
		original = undefined;
	};
}
