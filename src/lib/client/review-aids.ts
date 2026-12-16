import type { Viewport } from './image-tiles.js';
import type { Point } from '#lib/types.js';

export type PictureView = Viewport & { w: number; h: number };

export const guides = ['off', 'thirds', 'centre', 'margins'] as const;
export type Guide = (typeof guides)[number];
export const nextGuide = (guide: Guide) => guides[(guides.indexOf(guide) + 1) % guides.length];

// Express the guide as a path in pane coordinates. This keeps its stroke thin
// at every zoom and clips at the actual frame edges, including portrait cuts.
export function guidePath(guide: Guide, view: PictureView) {
	if (guide === 'off') return '';
	const w = view.w * view.scale, h = view.h * view.scale;
	const x = view.width / 2 - view.x * view.scale, y = view.height / 2 - view.y * view.scale;
	if (guide === 'margins') {
		return [.05, .1].map((inset) =>
			`M${x + w * inset} ${y + h * inset}H${x + w * (1 - inset)}V${y + h * (1 - inset)}H${x + w * inset}Z`
		).join(' ');
	}
	return (guide === 'centre' ? [.5] : [1 / 3, 2 / 3]).map((p) =>
		`M${x + p * w} ${y}v${h}M${x} ${y + p * h}h${w}`
	).join(' ');
}

export function toSource([x, y]: Point, v: PictureView): Point {
	return [v.x + (x - v.width / 2) / v.scale, v.y + (y - v.height / 2) / v.scale];
}

export function toScreen([x, y]: Point, v: PictureView): Point {
	return [v.width / 2 + (x - v.x) * v.scale, v.height / 2 + (y - v.y) * v.scale];
}

export function measurement(a: Point, b: Point) {
	const dx = b[0] - a[0], dy = b[1] - a[1];
	const length = Math.hypot(dx, dy);
	const angle = length ? Math.atan2(-dy, dx) * 180 / Math.PI : 0;
	const round = (v: number) => Math.round(v * 10) / 10;
	return { width: round(Math.abs(dx)), height: round(Math.abs(dy)), length: round(length), angle: round(angle) };
}

// Read one displayed media pixel on click only. Never read annotations,
// captions, guide paths, a screen capture or an image from the clipboard.
export function sampleColor(parent: HTMLElement, x: number, y: number) {
	const source = parent.querySelector<HTMLCanvasElement | HTMLVideoElement | HTMLImageElement>('[data-probe-source]');
	if (!source) return;
	const rect = source.getBoundingClientRect();
	if (!rect.width || !rect.height) return;
	const u = (x - rect.left) / rect.width, v = (y - rect.top) / rect.height;
	if (u < 0 || u >= 1 || v < 0 || v >= 1) return;
	try {
		let pixel: ImageData | undefined;
		if (source instanceof HTMLCanvasElement) {
			pixel = source.getContext('2d')?.getImageData(Math.floor(u * source.width), Math.floor(v * source.height), 1, 1);
		} else {
			const video = source instanceof HTMLVideoElement;
			if (video && (source.readyState < 2 || source.seeking)) return;
			const w = video ? source.videoWidth : source.naturalWidth;
			const h = video ? source.videoHeight : source.naturalHeight;
			if (!w || !h) return;
			const canvas = document.createElement('canvas');
			canvas.width = canvas.height = 1;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			ctx.imageSmoothingEnabled = false;
			ctx.drawImage(source, Math.floor(u * w), Math.floor(v * h), 1, 1, 0, 0, 1, 1);
			pixel = ctx.getImageData(0, 0, 1, 1);
		}
		if (!pixel) return;
		const parts = Array.from(pixel.data);
		if (parts[3] === 255) parts.pop();
		return '#' + parts.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
	} catch {
		// A transient decode error or a restricted media surface must leave
		// review playback and the annotation canvas usable.
		return;
	}
}
