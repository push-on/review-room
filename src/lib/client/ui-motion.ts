import { lab } from './channel.js';
import { prefs } from './state.svelte.js';
import { untrack } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

type Engine = typeof import('gsap').gsap;
type Surface = HTMLElement | SVGElement;
type Entrance = 'menu' | 'note' | 'draft' | 'panel' | 'tools' | 'guides' | 'page' | 'dock';
// Clear the 48px rail, its inset and the edge of its shadow.
const dockOffset = -64;
const dockDuration = 260;
let gsap: Engine | undefined;
let loading: Promise<void> | undefined;
// Let Vite omit the optional chunk from normal release builds.
const loadEngine = import.meta.env.MODE === 'experimental' ? () => import('gsap') : null;
const running = new Map<Surface, () => void>();
const enabled = () => lab && prefs.motion && !prefersReducedMotion.current &&
	typeof document !== 'undefined' && !document.hidden;

// Never put the animation library on the initial review or media fetch path.
// The first paint is complete and usable while this optional chunk loads.
export function prepareMotion() {
	if (!loadEngine || typeof window === 'undefined' || !enabled()) return;
	return loading ??= loadEngine().then(module => {
		gsap = module.gsap;
		document.documentElement.classList.add('lab-motion-ready');
	}).catch(() => {
		// CSS and the final states of every control work without this chunk.
		loading = undefined;
	});
}

function finish(node: Surface) {
	running.get(node)?.();
}

export function stopMotion() {
	for (const end of [...running.values()]) end();
}

// Use only opacity and individual transforms. In particular, preserve the
// translateX used to centre the composer and the dock's drag transform.
function animate(node: Surface, start: number, end: number, seconds: number,
	paint: (value: number) => void, props: string[], delay = 0) {
	finish(node);
	if (!gsap || !enabled() || start === end) return;
	const before = props.map(name => [name, node.style.getPropertyValue(name)] as const);
	const state = { value: start };
	let tween: ReturnType<Engine['to']> | undefined;
	const done = () => {
		tween?.kill();
		running.delete(node);
		for (const [name, value] of before) {
			if (value) node.style.setProperty(name, value);
			else node.style.removeProperty(name);
		}
		delete node.dataset.labMotion;
	};
	running.set(node, done);
	node.dataset.labMotion = '';
	paint(start);
	tween = gsap.to(state, {
		value: end, duration: seconds, delay, ease: end > start ? 'power3.out' : 'power2.inOut',
		onUpdate: () => paint(state.value),
		onComplete: done
	});
}

function enter(node: Surface, kind: Entrance) {
	if (!enabled()) return;
	if (!gsap) { void prepareMotion(); return; }
	const duration = kind === 'dock' ? dockDuration / 1000 : kind === 'menu' || kind === 'guides' ? .14 : kind === 'note' ? .15 : .17;
	const dx = kind === 'dock' ? dockOffset : kind === 'panel' ? 10 : kind === 'tools' ? -5 : 0;
	const dy = kind === 'draft' ? 7 : kind === 'note' || kind === 'page' ? 4 : kind === 'menu' ? 3 : 0;
	const from = kind === 'note' || kind === 'page' ? .55 : 0;
	animate(node, 0, 1, duration, t => {
		node.style.opacity = String(from + (1 - from) * t);
		if (dx || dy) node.style.translate = dx*(1-t) + 'px ' + dy*(1-t) + 'px';
	}, dx || dy ? ['opacity','translate'] : ['opacity']);
}

export function arrive(node: Surface, kind: Entrance) {
	enter(node, kind);
	return { destroy: () => finish(node) };
}

// Preserve shadcn's positioning, focus management and exit animation. Scale
// belongs to its content, never the floating wrapper that resolves collisions.
export function popupMotion(node: HTMLElement) {
	if (!lab || node.hasAttribute('data-tool-flyout')) return;
	untrack(() => {
		if (!enabled() || !gsap || node.dataset.state === 'closed') return;
		node.dataset.labPopup = '';
		animate(node, 0, 1, .145, t => {
			node.style.opacity = String(.35 + .65*t);
			node.style.scale = String(.983 + .017*t);
		}, ['opacity','scale']);
	});
	return () => {
		finish(node);
		delete node.dataset.labPopup;
	};
}

// Mark the version change on the label. The comparison pixels cut immediately.
export function versionNumber(node: HTMLElement, number: number) {
	return {
		update(next: number) {
			if (next === number) return;
			number = next;
			animate(node, .72, 1, .14, value => { node.style.opacity = String(value); }, ['opacity']);
		},
		destroy: () => finish(node)
	};
}

// Animate a tab or grid change once, not each row, keystroke or playback tick.
export function changePage(node: HTMLElement, value: unknown) {
	return {
		update(next: unknown) {
			if (next !== value) enter(node, 'page');
			value = next;
		},
		destroy: () => finish(node)
	};
}

// Reverse from the current opacity on rapid pointer activity. The element
// stays mounted, preserving timeline hit boxes, focus and the video rectangle.
export function fadeControls(node: HTMLElement, shown: boolean) {
	let visible = shown;
	return {
		update(next: boolean) {
			if (next === visible) return;
			const start = running.has(node) && node.style.opacity ? Number(node.style.opacity) : Number(visible);
			visible = next;
			animate(node, start, Number(next), next ? .16 : .26, t => {
				node.style.opacity = String(t);
			}, ['opacity']);
		},
		destroy: () => finish(node)
	};
}

// Auto-hide is an overlay. Pinning still uses the library's layout rules.
export function slideSidebar(node: HTMLElement, shown: boolean | null) {
	const shell = node.parentElement;
	if (!shell?.classList.contains('sidebar-shell')) return;
	let position = Number(shown);
	return {
		update(next: boolean | null) {
			if (next === shown) return;
			if (shown == null || next == null || !enabled() || !gsap) {
				finish(shell);
				position = Number(next);
			} else {
				const start = running.has(shell) ? position : Number(shown);
				animate(shell, start, Number(next), next ? .22 : .18, t => {
					position = t;
					shell.style.visibility = 'visible';
					shell.style.transform = 'translateX(' + (t-1)*100 + '%)';
				}, ['transform', 'visibility']);
			}
			shown = next;
		},
		destroy: () => finish(shell)
	};
}

// Svelte retains a transient overlay during its exit. Never retain an in-flow
// panel that would delay a resize of the actual media area.
export function flyPanel(node: HTMLElement, edge: 'left'|'right'|'top'|'float', {direction}: {direction:'in'|'out'|'both'}) {
	if (!enabled() || !gsap || !node.animate) return { duration: 0 };
	const dx = edge === 'right' ? 14 : edge === 'left' ? dockOffset : edge === 'float' ? -10 : 0;
	const dy = edge === 'top' ? -8 : 0;
	return {
		duration: edge === 'left' ? dockDuration : direction === 'out' ? 125 : 165,
		easing: gsap.parseEase(edge === 'left' ? 'power1.inOut' : 'power2.out'),
		css: (t: number) => `opacity:${t}; translate:${dx*(1-t)}px ${dy*(1-t)}px`
	};
}

function visibilityChanged() {
	if (document.hidden) stopMotion();
	else void prepareMotion();
}

function acknowledge(e: MouseEvent) {
	if (!enabled() || !gsap || !(e.target instanceof Element)) return;
	const button = e.target.closest('button.icon,button.action,button[role=tab],button.btn');
	if (!button || button.matches(':disabled,[aria-disabled="true"]') ||
		button.closest('[data-chrome="transport"], [data-slot="slider"], [data-label-grip]')) return;
	const icon = button.querySelector<SVGElement>(':scope > svg');
	if (!icon) return;
	animate(icon, .89, 1, .17, scale => { icon.style.scale = String(scale); }, ['scale']);
}

export function interfaceMotion() {
	if (!lab) return;
	void prepareMotion();
	document.addEventListener('click', acknowledge, true);
	document.addEventListener('visibilitychange', visibilityChanged);
	return () => {
		document.removeEventListener('click', acknowledge, true);
		document.removeEventListener('visibilitychange', visibilityChanged);
		stopMotion();
	};
}
