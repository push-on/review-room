import type { Status } from '#lib/types.js';

export function imageResolution(width?: number, height?: number) {
	if (!width || !height) return '';
	const edge = Math.max(width, height);
	const tier = edge < 1000 ? '<1K' : Math.round(edge / 1024) + 'K';
	return tier + ' (' + width + ' × ' + height + ')';
}

export const STATUS: Record<Status, string> = {
	'': 'No status',
	'needs-review': 'Needs review',
	'in-progress': 'In progress',
	changes: 'Changes requested',
	approved: 'Approved',
	rejected: 'Rejected'
};
export const COLORS = ['#22d3ee', '#ff3b30', '#ffd60a', '#34c759', '#0a84ff', '#ffffff', '#19191c'];

export const tcode = (t: number, fps: number) => {
	const r = Math.max(1, Math.round(fps || 30)),
		f = Math.round((t || 0) * r),
		s = Math.floor(f / r);
	return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % r]
		.map((n) => String(n).padStart(2, '0'))
		.join(':');
};
export function ago(s?: string) {
	if (!s) return '';
	const d = (Date.now() - new Date(s.replace(' ', 'T')).getTime()) / 1000;
	if (isNaN(d)) return s;
	if (d < 60) return 'just now';
	if (d < 3600) return Math.floor(d / 60) + 'm ago';
	if (d < 86400) return Math.floor(d / 3600) + 'h ago';
	if (d < 7 * 86400) return Math.floor(d / 86400) + 'd ago';
	return s.slice(0, 10);
}
export const hue = (s: string) => {
	let h = 7;
	for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360;
	return h;
};
export const userColor = (s: string) => `hsl(${hue(s)} 0% ${62 + hue(s) % 25}%)`;
export const media = (pid: string, aid: string, f: string) => `/media/${pid}/${aid}/${f}`;

// Wake a local view that is between live updates as soon as its write succeeds.
export const projectWrites = new EventTarget();

export async function api<T = any>(method: string, url: string, body?: unknown): Promise<T> {
	const r = await fetch(url, {
		method,
		headers: body !== undefined ? { 'content-type': 'application/json', 'x-review-room':'1' } : {},
		body: body !== undefined ? JSON.stringify(body) : undefined
	});
	const j = await r.json().catch(() => ({}));
	if (!r.ok) throw new Error(j.error || `request failed (${r.status})`);
	const pid = method !== 'GET' && url.match(/^\/api\/projects\/([a-z0-9-]+)(?:[/?]|$)/)?.[1];
	if (pid) projectWrites.dispatchEvent(new Event(pid));
	return j as T;
}

/** Upload with progress (fetch has no upload progress). */
export function uploadFile(pid: string, f: File, asset: string | null, onProgress: (p: number) => void) {
	return new Promise<{ asset: string; v: number }>((res, rej) => {
		const x = new XMLHttpRequest();
		x.open(
			'POST',
			`/api/projects/${pid}/upload?mode=copy&name=${encodeURIComponent(f.name)}${asset ? `&asset=${encodeURIComponent(asset)}` : ''}`
		);
		x.setRequestHeader('content-type', f.type?.startsWith('video/') ? f.type : 'application/octet-stream');
		x.upload.onprogress = (e) => onProgress(e.total ? e.loaded / e.total : 0);
		x.onload = () => {
			let j: any = {};
			try {
				j = JSON.parse(x.responseText || '{}');
			} catch {}
			if (x.status >= 300) rej(new Error(j.error || 'Upload failed'));
			else {
				projectWrites.dispatchEvent(new Event(pid));
				res(j);
			}
		};
		x.onerror = () => rej(new Error('Upload failed'));
		x.send(f);
	});
}
export const isVideo = (f: File) => /\.(mp4|mov|webm|m4v)$/i.test(f.name);

export function bytes(n: number) {
	if (!Number.isFinite(n) || n <= 0) return '0 B';
	const i = Math.max(0, Math.min(4, Math.floor(Math.log10(n) / 3)));
	return (
		(n / 1000 ** i).toLocaleString('en-US', { maximumFractionDigits: i > 1 ? 2 : 0 }) +
		' ' +
		['B', 'KB', 'MB', 'GB', 'TB'][i]
	);
}
export function clock(seconds: number, precise = false) {
	const ms = Math.max(0, Number.isFinite(seconds) ? Math.round(seconds * 1000) : 0),
		s = ms / 1000;
	const parts = [Math.floor(s / 60) % 60, Math.floor(s % 60)];
	if (s >= 3600) parts.unshift(Math.floor(s / 3600));
	return (
		parts.map((n) => String(n).padStart(2, '0')).join(':') +
		(precise ? '.' + String(ms % 1000).padStart(3, '0') : '')
	);
}
export const stamp = (time: number | null | undefined) =>
	time ? new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');
// Let the browser keep reset (Ctrl+0), AltGr and non-zoom shortcuts.
export function mediaZoomKey(e: KeyboardEvent) {
	if (!(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing || e.defaultPrevented) return 0;
	if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') return 1.25;
	if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') return 0.8;
	return 0;
}
export const typing = (e: KeyboardEvent) =>
	e.target instanceof HTMLElement &&
	(e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
export const byTime = (a: { t: number; created: string }, b: { t: number; created: string }) =>
	a.t - b.t || a.created.localeCompare(b.created);
export const within = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max));
