// Desktop UI units map to display pixels. A browser zoom changes DPR and
// viewport width in opposite directions. Keep touch and pinch zoom native.
let factor = 1;
/** @typedef {{ scale: () => number, dispose: () => void }} EarlyDisplay */
/** @returns {Window & { __rrDisplay?: EarlyDisplay }} */
const displayWindow = () => window;
export const displayScale = () => typeof window === 'undefined' ? factor : displayWindow().__rrDisplay?.scale() ?? factor;

/** @param {number} width @param {number} height @param {number} ratio @param {boolean} desktop */
export function displayMetrics(width, height, ratio, desktop) {
	const scale = desktop && Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
	return { scale, width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** @param {string} query @param {number} scale */
export function displayQuery(query, scale) {
	if (scale === 1) return query;
	// Both the authored and Vite-minified range syntax. Leave container
	// queries alone: those already use the compensated layout dimensions.
	return query.replace(/\((?:min-|max-)?(?:width|height)\s*[:<>=]+\s*[\d.]+(?:px|rem)\)/g,
		part => part.replace(/[\d.]+/, size => String(Number(size) / scale)));
}

/** @type {WeakMap<CSSMediaRule,string>} */
const originals = new WeakMap();
/** @param {CSSRuleList} rules */
function adjustRules(rules) {
	for (const rule of Array.from(rules)) {
		if (rule instanceof CSSMediaRule) {
			const initial = originals.get(rule) ?? rule.media.mediaText;
			originals.set(rule, initial);
			const next = displayQuery(initial, factor);
			if (next !== rule.media.mediaText) rule.media.mediaText = next;
		}
		if ('cssRules' in rule && rule instanceof CSSGroupingRule) adjustRules(rule.cssRules);
	}
}
function refreshSheets() {
	for (const sheet of Array.from(document.styleSheets)) {
		if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
		try { adjustRules(sheet.cssRules); } catch { /* Opaque or still loading. */ }
	}
}

export function mountDisplay() {
	// Adopt the pre-paint listeners and their original, unscaled media queries.
	const early = displayWindow().__rrDisplay;
	if (early) return () => {
		delete displayWindow().__rrDisplay;
		early.dispose();
	};
	const desktop = matchMedia('(pointer: fine) and (hover: hover)');
	const style = document.body.style;
	let resolution = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');
	const update = () => {
		const metrics = displayMetrics(innerWidth, innerHeight, devicePixelRatio,
			desktop.matches && CSS.supports('zoom', '1'));
		if (factor === metrics.scale) return;
		factor = metrics.scale;
		style.zoom = factor === 1 ? '' : String(1 / factor);
		style.setProperty('--display-scale', String(factor));
		refreshSheets();
	};
	const changed = () => {
		update();
		resolution = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');
		resolution.addEventListener('change', changed, { once: true });
	};
	resolution.addEventListener('change', changed, { once: true });
	const loaded = (/** @type {Event} */ e) => {
		if (factor !== 1 && e.target instanceof HTMLLinkElement && e.target.rel === 'stylesheet') refreshSheets();
	};
	update();
	window.addEventListener('resize', update, true);
	desktop.addEventListener('change', update);
	document.addEventListener('load', loaded, true);
	return () => {
		window.removeEventListener('resize', update, true);
		resolution.removeEventListener('change', changed);
		desktop.removeEventListener('change', update);
		document.removeEventListener('load', loaded, true);
		factor = 1;
		style.removeProperty('zoom');
		style.removeProperty('--display-scale');
		refreshSheets();
	};
}
