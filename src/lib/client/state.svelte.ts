import { browser } from '$app/env';
import type { Project } from '#lib/types.js';

/** App-wide client state: the reviewer's name, breadcrumbs, live connection, the name dialog. */
export const app = $state({
	name: browser ? localStorage.getItem('rrName') || '' : '',
	crumbs: [] as { label: string; href?: string }[],
	live: true,
	askName: false
});

export function setName(n: string) {
	app.name = n.trim().slice(0, 40);
	localStorage.setItem('rrName', app.name);
}

let waiters: ((n: string) => void)[] = [];
/** Resolves with the reviewer's name, asking once if it is not set yet ('' if they cancel). */
export function needName(): Promise<string> {
	if (app.name) return Promise.resolve(app.name);
	app.askName = true;
	return new Promise((res) => waiters.push(res));
}
export function nameAnswered(n: string) {
	if (n) setName(n);
	app.askName = false;
	waiters.forEach((w) => w(app.name));
	waiters = [];
}

/** Live updates: the server pushes the whole project whenever anyone (browser, CLI, MCP) changes it. */
export function subscribe(pid: string | null, onChange: (data: any) => void) {
	const es = new EventSource(pid ? `/api/events?project=${encodeURIComponent(pid)}` : '/api/events');
	es.addEventListener('hello', () => (app.live = true));
	es.addEventListener('change', (e) => {
		app.live = true;
		onChange(JSON.parse((e as MessageEvent).data));
	});
	es.onerror = () => (app.live = false);
	return () => es.close();
}

export type { Project };
