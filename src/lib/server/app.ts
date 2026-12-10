// One store and one change watcher per server process (kept across dev hot reloads).
import { json, type RequestEvent } from '@sveltejs/kit';
import { Store, watch, defaultRoot, HttpError } from './core.js';
import type { EventEmitter } from 'node:events';

const g = globalThis as unknown as { __rrStore?: Store; __rrBus?: EventEmitter };
export const store: Store = (g.__rrStore ??= new Store(defaultRoot()));
export const bus: EventEmitter = (g.__rrBus ??= watch(store));
export const SHARE = process.env.REVIEWROOM_SHARE === '1';

/** Wraps an endpoint so HttpError becomes a JSON error response. */
export function route<E extends RequestEvent>(fn: (e: E) => Response | Promise<Response>) {
	return async (e: E) => {
		try {
			return await fn(e);
		} catch (err) {
			if (err instanceof HttpError) return json({ error: err.message }, { status: (err as HttpError & { code: number }).code });
			throw err;
		}
	};
}

/** Writes must come from this app's own pages with a content type a cross-site form can't send. */
export function guardWrite(e: RequestEvent, kinds = ['application/json']) {
	const origin = e.request.headers.get('origin');
	if (origin) {
		let host = '';
		try {
			host = new URL(origin).host;
		} catch {}
		if (host !== e.request.headers.get('host')) throw new HttpError(403, 'cross-site request refused');
	}
	const ct = (e.request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
	if (!kinds.some((k) => ct === k || (k.endsWith('/') && ct.startsWith(k)))) throw new HttpError(415, `Content-Type must be ${kinds.join(' or ')}`);
}

export function needOwner(e: RequestEvent) {
	if (e.locals.role !== 'owner') throw new HttpError(403, 'only the owner can do this');
}

export async function body(e: RequestEvent) {
	let d: unknown;
	try {
		d = await e.request.json();
	} catch {
		d = null;
	}
	if (!d || typeof d !== 'object' || Array.isArray(d)) throw new HttpError(400, 'body must be a JSON object');
	return d as Record<string, unknown>;
}
