import { timingSafeEqual } from "node:crypto";
import { d as startLibrary, f as store, t as SHARE } from "../chunks/app.js";
// src/lib/client/display-scale.js?raw
var display_scale_default = "// Desktop UI units map to display pixels. A browser zoom changes DPR and\r\n// viewport width in opposite directions. Keep touch and pinch zoom native.\r\nlet factor = 1;\r\n/** @typedef {{ scale: () => number, dispose: () => void }} EarlyDisplay */\r\n/** @returns {Window & { __rrDisplay?: EarlyDisplay }} */\r\nconst displayWindow = () => window;\r\nexport const displayScale = () => typeof window === 'undefined' ? factor : displayWindow().__rrDisplay?.scale() ?? factor;\r\n\r\n/** @param {number} width @param {number} height @param {number} ratio @param {boolean} desktop */\r\nexport function displayMetrics(width, height, ratio, desktop) {\r\n	const scale = desktop && Number.isFinite(ratio) && ratio > 0 ? ratio : 1;\r\n	return { scale, width: Math.round(width * scale), height: Math.round(height * scale) };\r\n}\r\n\r\n/** @param {string} query @param {number} scale */\r\nexport function displayQuery(query, scale) {\r\n	if (scale === 1) return query;\r\n	// Both the authored and Vite-minified range syntax. Leave container\r\n	// queries alone: those already use the compensated layout dimensions.\r\n	return query.replace(/\\((?:min-|max-)?(?:width|height)\\s*[:<>=]+\\s*[\\d.]+(?:px|rem)\\)/g,\r\n		part => part.replace(/[\\d.]+/, size => String(Number(size) / scale)));\r\n}\r\n\r\n/** @type {WeakMap<CSSMediaRule,string>} */\r\nconst originals = new WeakMap();\r\n/** @param {CSSRuleList} rules */\r\nfunction adjustRules(rules) {\r\n	for (const rule of Array.from(rules)) {\r\n		if (rule instanceof CSSMediaRule) {\r\n			const initial = originals.get(rule) ?? rule.media.mediaText;\r\n			originals.set(rule, initial);\r\n			const next = displayQuery(initial, factor);\r\n			if (next !== rule.media.mediaText) rule.media.mediaText = next;\r\n		}\r\n		if ('cssRules' in rule && rule instanceof CSSGroupingRule) adjustRules(rule.cssRules);\r\n	}\r\n}\r\nfunction refreshSheets() {\r\n	for (const sheet of Array.from(document.styleSheets)) {\r\n		if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;\r\n		try { adjustRules(sheet.cssRules); } catch { /* Opaque or still loading. */ }\r\n	}\r\n}\r\n\r\nexport function mountDisplay() {\r\n	// Adopt the pre-paint listeners and their original, unscaled media queries.\r\n	const early = displayWindow().__rrDisplay;\r\n	if (early) return () => {\r\n		delete displayWindow().__rrDisplay;\r\n		early.dispose();\r\n	};\r\n	const desktop = matchMedia('(pointer: fine) and (hover: hover)');\r\n	const style = document.body.style;\r\n	let resolution = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');\r\n	const update = () => {\r\n		const metrics = displayMetrics(innerWidth, innerHeight, devicePixelRatio,\r\n			desktop.matches && CSS.supports('zoom', '1'));\r\n		if (factor === metrics.scale) return;\r\n		factor = metrics.scale;\r\n		style.zoom = factor === 1 ? '' : String(1 / factor);\r\n		style.setProperty('--display-scale', String(factor));\r\n		refreshSheets();\r\n	};\r\n	const changed = () => {\r\n		update();\r\n		resolution = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');\r\n		resolution.addEventListener('change', changed, { once: true });\r\n	};\r\n	resolution.addEventListener('change', changed, { once: true });\r\n	const loaded = (/** @type {Event} */ e) => {\r\n		if (factor !== 1 && e.target instanceof HTMLLinkElement && e.target.rel === 'stylesheet') refreshSheets();\r\n	};\r\n	update();\r\n	window.addEventListener('resize', update, true);\r\n	desktop.addEventListener('change', update);\r\n	document.addEventListener('load', loaded, true);\r\n	return () => {\r\n		window.removeEventListener('resize', update, true);\r\n		resolution.removeEventListener('change', changed);\r\n		desktop.removeEventListener('change', update);\r\n		document.removeEventListener('load', loaded, true);\r\n		factor = 1;\r\n		style.removeProperty('zoom');\r\n		style.removeProperty('--display-scale');\r\n		refreshSheets();\r\n	};\r\n}\r\n";
// src/hooks.server.ts
var init = startLibrary;
var displayScript = `<script>
if (devicePixelRatio !== 1 && matchMedia('(pointer: fine) and (hover: hover)').matches) {
	(() => {
		${display_scale_default.replace(/^export /gm, "")}
		const dispose = mountDisplay();
		window.__rrDisplay = { scale: () => factor, dispose };
	})();
}
<\/script>`;
var displayOptions = { transformPageChunk: ({ html }) => html.replace("<!--review-room-display-->", () => displayScript) };
var LOOPBACK = /* @__PURE__ */ new Set([
	"127.0.0.1",
	"localhost",
	"::1",
	"[::1]"
]);
var hostname = (h) => {
	try {
		return new URL("http://" + (h || "")).hostname;
	} catch {
		return "";
	}
};
var same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
var handle = async ({ event, resolve }) => {
	let addr = "";
	try {
		addr = event.getClientAddress().replace(/^::ffff:/, "");
	} catch {}
	if ((addr === "127.0.0.1" || addr === "::1") && LOOPBACK.has(hostname(event.request.headers.get("host")))) {
		event.locals.role = "owner";
		return resolve(event, displayOptions);
	}
	if (SHARE) {
		const q = event.url.searchParams.get("key");
		const k = q || event.cookies.get("rr_key") || "";
		if (k && same(k, store.key())) {
			if (q) {
				const u = new URL(event.url);
				u.searchParams.delete("key");
				return new Response(null, {
					status: 302,
					headers: {
						location: u.pathname + u.search,
						"set-cookie": `rr_key=${q}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
					}
				});
			}
			event.locals.role = "guest";
			return resolve(event, displayOptions);
		}
	}
	const msg = "This review room needs the share link. Ask the owner for it.";
	return event.url.pathname.startsWith("/api/") ? new Response(JSON.stringify({ error: msg }), {
		status: 401,
		headers: { "content-type": "application/json" }
	}) : new Response(`<!doctype html><meta charset="utf-8"><title>Review Room</title><body style="font:16px system-ui;background:#111;color:#eee;display:grid;place-items:center;height:100vh;margin:0"><p>${msg}</p>`, {
		status: 401,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
};
export { handle, init };

