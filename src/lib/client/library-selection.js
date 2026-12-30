import { displayScale } from './display-scale.js';
/** @typedef {{left:number, top:number, width:number, height:number}} Box */

/** Shift uses the visible sort order. A missing anchor starts a new selection.
 * @param {string[]} order @param {Set<string>} current @param {string} anchor
 * @param {string} key @param {boolean} range @param {boolean} additive */
export function pick(order, current, anchor, key, range, additive) {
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

/** @param {Box} box @param {(Box & {key:string})[]} cards @param {Set<string>} base */
export function intersecting(box, cards, base) {
	const ids = new Set(base);
	for (const card of cards) {
		if (card.left < box.left + box.width && card.left + card.width > box.left &&
			card.top < box.top + box.height && card.top + card.height > box.top)
			ids.add(card.key);
	}
	return ids;
}

/** Mouse selection works over blank space and cards. Touch keeps native scrolling.
 * @param {HTMLElement} node
 * @param {{read:()=>Set<string>|null, paint:(box:Box|null, keys:Set<string>)=>void}} handlers */
export function dragSelect(node, { read, paint }) {
	let cancel = () => {};
	/** @param {PointerEvent} down */
	function start(down) {
		if (down.button !== 0 || down.pointerType === 'touch' || !down.isPrimary || down.defaultPrevented) return;
		const hit = down.target;
		if (!(hit instanceof Element) ||
			hit.closest('button, input, label, header, nav, .branches, .release, .toolbar, .topline, .actions, .open-count, .empty, [role="checkbox"]')) return;
		const current = read();
		if (!current) return;
		const previous = current;
		const blank = !hit.closest('article');
		const scroll = getComputedStyle(node).overflowY === 'visible' ? node.parentElement || node : node;
		const unit = displayScale();
		const x = down.clientX, y = down.clientY + (scroll.scrollTop / unit);
		const extend = down.ctrlKey || down.metaKey || down.shiftKey;
		const base = extend ? previous : new Set();
		const listeners = new AbortController();
		const options = { signal: listeners.signal, capture: true };
		/** @type {(Box & {key:string})[] | undefined} */
		let cards;
		let last = down, frame = 0, selected = previous;
		const draw = () => {
			if (!cards) return;
			const bounds = scroll.getBoundingClientRect();
			const px = Math.max(bounds.left, Math.min(bounds.right, last.clientX));
			const py = Math.max(bounds.top, Math.min(bounds.bottom, last.clientY));
			const top = Math.min(y, py + (scroll.scrollTop / unit));
			const box = {
				left: Math.min(x, px), top,
				width: Math.abs(x - px), height: Math.abs(y - py - (scroll.scrollTop / unit))
			};
			const next = intersecting(box, cards, base);
			if (next.size !== selected.size || [...next].some((key) => !selected.has(key))) selected = next;
			paint({ left: box.left * unit, top: top * unit - scroll.scrollTop, width: box.width * unit, height: box.height * unit }, selected);
		};
		function step() {
			frame = 0;
			const bounds = scroll.getBoundingClientRect();
			const delta = Math.max(0, last.clientY - bounds.bottom + 38) - Math.max(0, bounds.top + 38 - last.clientY);
			const before = (scroll.scrollTop / unit);
			if (delta) scroll.scrollTop += Math.sign(delta) * Math.min(24, Math.ceil(Math.abs(delta) / 2));
			draw();
			if (scroll.scrollTop / unit !== before) frame = requestAnimationFrame(step);
		}
		/** @param {PointerEvent} event */
		function move(event) {
			if (event.pointerId !== down.pointerId) return;
			last = event;
			if (!cards) {
				if (Math.hypot(event.clientX - x, event.clientY - down.clientY) < 5) return;
				// Measure once in scroll coordinates. Selection only changes paint, never card size.
				cards = Array.from(node.querySelectorAll('[data-select-key]'), (card) => {
					const { left, top, width, height } = card.getBoundingClientRect();
					return { key: card.getAttribute('data-select-key') || '', left, top: top + (scroll.scrollTop / unit), width, height };
				});
				node.setPointerCapture?.(down.pointerId);
			}
			if (!frame) frame = requestAnimationFrame(step);
		}
		function finish(abort = false) {
			listeners.abort();
			cancelAnimationFrame(frame);
			cancel = () => {};
			if (cards) {
				if (!abort) draw();
				paint(null, abort ? previous : selected);
				// A pointer release can synthesize a click on the link under the box.
				const block = (/** @type {MouseEvent} */ event) => {
					event.preventDefault();
					event.stopImmediatePropagation();
				};
				window.addEventListener('click', block, { capture: true, once: true });
				setTimeout(() => window.removeEventListener('click', block, true), 0);
			} else if (!abort && !extend && blank) paint(null, new Set());
		}
		cancel = () => finish(true);
		window.addEventListener('pointermove', move, options);
		window.addEventListener('pointerup', (event) => {
			if (event.pointerId !== down.pointerId) return;
			last = event;
			finish();
		}, options);
		window.addEventListener('pointercancel', (e) => {
			if (e.pointerId === down.pointerId) cancel();
		}, options);
		// Focus leaving Search for a card must not cancel the new drag.
		window.addEventListener('blur', cancel, { signal: listeners.signal });
		window.addEventListener('resize', cancel, options);
		window.addEventListener('keydown', (event) => {
			if (event.key !== 'Escape') return;
			event.preventDefault();
			cancel();
		}, options);
	}
	node.addEventListener('pointerdown', start);
	return { destroy() { cancel(); node.removeEventListener('pointerdown', start); } };
}
