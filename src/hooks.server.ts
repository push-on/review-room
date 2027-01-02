import type { Handle } from '@sveltejs/kit/hooks';
import { timingSafeEqual } from 'node:crypto';
import { store, SHARE, startLibrary } from '#lib/server/app.js';

import displaySource from '#lib/client/display-scale.js?raw';

export const init = startLibrary;

// Run the same standalone display module before parsing the server-rendered UI.
// Inline only local build source, never request data. Native scale needs no early work.
const displayScript = `<script>
if (devicePixelRatio !== 1 && matchMedia('(pointer: fine) and (hover: hover)').matches) {
	(() => {
		${displaySource.replace(/^export /gm, '')}
		const dispose = mountDisplay();
		window.__rrDisplay = { scale: () => factor, dispose };
	})();
}
</script>`;
const displayOptions = {
	transformPageChunk: ({ html }: { html: string }) =>
		html.replace('<!--review-room-display-->', () => displayScript)
};

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);
const hostname = (h: string | null) => {
	try {
		return new URL('http://' + (h || '')).hostname;
	} catch {
		return '';
	}
};
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Owner = the browser on this machine (loopback address AND loopback Host, which also blocks DNS rebinding).
// Anyone else needs the share key (server started with --share): ?key= once, then a cookie. They are guests.
export const handle: Handle = async ({ event, resolve }) => {
	let addr = '';
	try {
		addr = event.getClientAddress().replace(/^::ffff:/, '');
	} catch {}
	const local =
		(addr === '127.0.0.1' || addr === '::1') && LOOPBACK.has(hostname(event.request.headers.get('host')));
	if (local) {
		event.locals.role = 'owner';
		return resolve(event, displayOptions);
	}
	if (SHARE) {
		const q = event.url.searchParams.get('key');
		const k = q || event.cookies.get('rr_key') || '';
		if (k && same(k, store.key())) {
			if (q) {
				const u = new URL(event.url);
				u.searchParams.delete('key');
				return new Response(null, {
					status: 302,
					headers: {
						location: u.pathname + u.search,
						'set-cookie': `rr_key=${q}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
					}
				});
			}
			event.locals.role = 'guest';
			return resolve(event, displayOptions);
		}
	}
	const msg = 'This review room needs the share link. Ask the owner for it.';
	return event.url.pathname.startsWith('/api/')
		? new Response(JSON.stringify({ error: msg }), {
				status: 401,
				headers: { 'content-type': 'application/json' }
			})
		: new Response(
				`<!doctype html><meta charset="utf-8"><title>Review Room</title><body style="font:16px system-ui;background:#111;color:#eee;display:grid;place-items:center;height:100vh;margin:0"><p>${msg}</p>`,
				{ status: 401, headers: { 'content-type': 'text/html; charset=utf-8' } }
			);
};
