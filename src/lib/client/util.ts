import type { Status } from '#lib/types.js';

export const STATUS: Record<Status, string> = { '': 'No status', 'needs-review': 'Needs review', 'in-progress': 'In progress', changes: 'Changes requested', approved: 'Approved' };
export const STATUS_DOT: Record<Status, string> = { '': 'bg-muted-foreground', 'needs-review': 'bg-amber-400', 'in-progress': 'bg-sky-400', changes: 'bg-red-500', approved: 'bg-emerald-500' };
export const COLORS = ['#ff3b30', '#ffd60a', '#34c759', '#0a84ff', '#ffffff'];

export const tcode = (t: number, fps: number) => {
	const r = Math.max(1, Math.round(fps || 30)), f = Math.round((t || 0) * r), s = Math.floor(f / r);
	return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % r].map((n) => String(n).padStart(2, '0')).join(':');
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
export const userColor = (s: string) => `hsl(${hue(s)} 70% 66%)`;
export const media = (pid: string, aid: string, f: string) => `/media/${pid}/${aid}/${f}`;

export async function api<T = any>(method: string, url: string, body?: unknown): Promise<T> {
	const r = await fetch(url, { method, headers: body !== undefined ? { 'content-type': 'application/json' } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
	const j = await r.json().catch(() => ({}));
	if (!r.ok) throw new Error(j.error || `request failed (${r.status})`);
	return j as T;
}

/** Upload with progress (fetch has no upload progress). */
export function uploadFile(pid: string, f: File, asset: string | null, onProgress: (p: number) => void) {
	return new Promise<{ asset: string; v: number }>((res, rej) => {
		const x = new XMLHttpRequest();
		x.open('POST', `/api/projects/${pid}/upload?name=${encodeURIComponent(f.name)}${asset ? `&asset=${encodeURIComponent(asset)}` : ''}`);
		x.setRequestHeader('content-type', f.type?.startsWith('video/') ? f.type : 'application/octet-stream');
		x.upload.onprogress = (e) => onProgress(e.total ? e.loaded / e.total : 0);
		x.onload = () => {
			let j: any = {};
			try {
				j = JSON.parse(x.responseText || '{}');
			} catch {}
			if (x.status >= 300) rej(new Error(j.error || 'Upload failed'));
			else res(j);
		};
		x.onerror = () => rej(new Error('Upload failed'));
		x.send(f);
	});
}
export const isVideo = (f: File) => /\.(mp4|mov|webm|m4v)$/i.test(f.name);
