// One store and one change watcher per server process (kept across dev hot reloads).
import { json, type RequestEvent } from '@sveltejs/kit';
import { Store, watch, defaultRoot, HttpError, newId } from './core.js';
import { settings } from './space.js';
import { job } from './jobs.js';
import { building } from '$app/env';
import type { EventEmitter } from 'node:events';
import { watchFile } from 'node:fs';
import path from 'node:path';
import { favoriteState } from './favorites.js';

const g = globalThis as unknown as {
	__rrStore?: Store;
	__rrBus?: EventEmitter;
	__rrChange?: { token: string; project: string; favorites: number };
	__rrActive?: Map<string, number>;
	__rrStarted?: boolean;
};
export const store: Store = (g.__rrStore ??= new Store(defaultRoot()));
export const bus: EventEmitter = (g.__rrBus ??= watch(store));
// A library tab can reconnect after missing a change, even across a server restart.
function trackLibrary() {
	const latest = { token: newId(), project: '', favorites: 0 };
	// Changes from a separate CLI/MCP process use existing owner event streams.
	const refreshStars = () => {
		try {
			const { revision } = favoriteState(store);
			if (revision === latest.favorites) return;
			latest.favorites = revision;
			bus.emit('favorites', revision);
		} catch (error) {
			console.error('Review Room could not read favourites', error);
		}
	};
	if (!building) {
		watchFile(path.join(store.root, 'favorites.json'), { interval: 750, persistent: false }, refreshStars);
		refreshStars();
	}
	bus.on('change', (project: string) => {
		latest.token = newId();
		latest.project = project;
	});
	return latest;
}
export const libraryChange = (g.__rrChange ??= trackLibrary());
export const sessions = (g.__rrActive ??= new Map<string, number>());
export const active = () => [...sessions.keys()];

export async function startLibrary() {
	if (building || g.__rrStarted) return;
	g.__rrStarted = true;
	await job({ type: 'recover' });
	const sweep = () => job({ type:'maintain-cache' }).catch(() => console.warn('Cache accounting unavailable. Using originals.'));
	await sweep();
	setInterval(() => void sweep(), 60000).unref();
	const run = async () => {
		try {
			const policy = settings(store.root);
			if (policy.cleanup || policy.purge) await job({ type: 'cleanup', active: active() });
		} catch (error) {
			console.error('Review Room cleanup failed', error);
		}
	};
	await run();
	setInterval(run, 86400000).unref();
}
export const SHARE = process.env.REVIEWROOM_SHARE === '1';

/** Wraps an endpoint so HttpError becomes a JSON error response. */
export function route<E extends RequestEvent>(fn: (e: E) => Response | Promise<Response>) {
	return async (e: E) => {
		try {
			return await fn(e);
		} catch (err) {
			if (err instanceof HttpError)
				return json({ error: err.message }, { status: (err as HttpError & { code: number }).code });
			if (err instanceof RangeError || err instanceof SyntaxError)
				return json({ error: 'Invalid request data' }, { status: 400 });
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
	if (!kinds.some((k) => ct === k || (k.endsWith('/') && ct.startsWith(k))))
		throw new HttpError(415, `Content-Type must be ${kinds.join(' or ')}`);
}

export function needOwner(e: RequestEvent) {
	if (e.locals.role !== 'owner') throw new HttpError(403, 'only the owner can do this');
}

/** Local file selection is available to an owner on this origin only. */
export function localWrite(e: RequestEvent) {
	needOwner(e);
	guardWrite(e);
	const headers = e.request.headers;
	const origin = headers.get('origin'), site = headers.get('sec-fetch-site');
	if (!origin || (site && site !== 'same-origin') ||
		(origin !== 'http://' + headers.get('host') && origin !== e.url.origin))
		throw new HttpError(403, 'Open the local Review Room tab on this computer.');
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
