import { timingSafeEqual } from "node:crypto";
import { d as store, t as SHARE, u as startLibrary } from "../chunks/app.js";
// src/hooks.server.ts
var init = startLibrary;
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
		return resolve(event);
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
			return resolve(event);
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

