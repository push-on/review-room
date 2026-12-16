import type { Viewport } from './image-tiles.js';
import type { Point } from '#lib/types.js';

export type PictureView = Viewport & { w: number; h: number };

export const guides = ['off', 'thirds', 'centre', 'margins'] as const;
export type Guide = (typeof guides)[number];
export const nextGuide = (guide: Guide) => guides[(guides.indexOf(guide) + 1) % guides.length];

export type Grid = Exclude<Guide, 'margins'>;
export const presets = ['narratives', 'instagram', 'both', 'action', 'title', 'custom'] as const;
export type SafePreset = (typeof presets)[number];
export const crops = ['original', '9:16', '4:5', '1:1', '16:9'] as const;
type Crop = (typeof crops)[number];
export const sides = ['top', 'right', 'bottom', 'left'] as const;
export type Side = (typeof sides)[number];
export type Insets = Record<Side, number>;
export type GuideSettings = {
	layout: 2;
	preset: SafePreset;
	custom: Insets;
	crop: Crop;
	dim: number;
	units: 'px' | '%';
	snap: boolean;
	linked: boolean;
};

function uniform(value: number): Insets {
	return { top: value, right: value, bottom: value, left: value };
}

// Keep the last settings per library, but start each review with a clean image.
export function guideSettings(saved?: Partial<GuideSettings> | null): GuideSettings {
	const percent = (n: unknown, fallback: number, max: number) =>
		typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n))) : fallback;
	const custom = uniform(10);
	for (const side of sides) custom[side] = percent(saved?.custom?.[side], 10, 49);
	return {
		layout: 2,
		preset: saved?.preset && presets.includes(saved.preset) ? saved.preset : 'narratives',
		custom,
		crop: saved?.crop && crops.includes(saved.crop) ? saved.crop : 'original',
		dim: percent(saved?.dim, 28, 80),
		units: saved?.units === '%' ? '%' : 'px',
		snap: saved?.snap !== false,
		linked: saved?.linked === true && sides.every(side => custom[side] === custom.top)
	};
}

export function setMargin(options: GuideSettings, side: Side, value: number) {
	const pct = Math.max(0, Math.min(49, Math.round(value)));
	if (!Number.isFinite(pct)) return;
	if (options.linked) options.custom = uniform(pct);
	else options.custom[side] = pct;
}

// Approximate Reels and Stories ad-safe insets. See docs/lab-workspace.md.
const instagram: Insets = { top: 14, right: 6, bottom: 35, left: 6 };
export const verticalPreset = (preset: SafePreset) => preset === 'narratives' || preset === 'instagram';
function safeInsets({ preset, custom }: GuideSettings) {
	if (preset === 'instagram') return [instagram];
	if (preset === 'custom') return [custom];
	if (preset === 'both') return [uniform(5), uniform(10)];
	return [uniform(preset === 'action' ? 5 : 10)];
}

type Area = { x: number; y: number; w: number; h: number };
function frame(view: PictureView): Area {
	return {
		x: view.width / 2 - view.x * view.scale, y: view.height / 2 - view.y * view.scale,
		w: view.w * view.scale, h: view.h * view.scale
	};
}

function cropArea(source: Area, crop: Crop): Area {
	if (crop === 'original') return source;
	const [a,b] = crop.split(':').map(Number);
	const w = Math.min(source.w, source.h * a / b), h = Math.min(source.h, source.w * b / a);
	return { x: source.x + (source.w - w) / 2, y: source.y + (source.h - h) / 2, w, h };
}

function inset(box: Area, pads: Insets): Area {
	return {
		x: box.x + box.w * pads.left / 100, y: box.y + box.h * pads.top / 100,
		w: box.w * (100 - pads.left - pads.right) / 100, h: box.h * (100 - pads.top - pads.bottom) / 100
	};
}
const rect = ({x,y,w,h}: Area) => `M${x} ${y}H${x+w}V${y+h}H${x}Z`;

// Trace the supplied Narratives 1080 × 1920 guide in source space. The
// lower-right cutout keeps review text clear of the social controls.
function shortForm(box: Area) {
	const sx = box.w / 1080, sy = box.h / 1920;
	const x = (px: number) => box.x + sx * px, y = (px: number) => box.y + sy * px;
	const path = `M${x(68)} ${y(243)}H${x(986)}V${y(859)}A${97*sx} ${97*sy} 0 0 0 ${x(889)} ${y(956)}V${y(1533)}H${x(68)}Z`;
	return { path, cutout: x(889), bounds: { x:x(68), y:y(243), w:918*sx, h:1290*sy } };
}

// Project paths in pane coordinates. Nothing here touches the media or markup canvas.
export function guideGeometry(view: PictureView, grid: Grid, margins: boolean, settings: GuideSettings) {
	const source = frame(view);
	const box = margins ? cropArea(source, verticalPreset(settings.preset) ? '9:16' : settings.crop) : source;
	const template = margins && settings.preset === 'narratives' ? shortForm(box) : null;
	const safe = template ? [template.bounds] : margins ? safeInsets(settings).map(pads => inset(box, pads)) : [];
	const positions = grid === 'off' ? [] : grid === 'centre' ? [.5] : [1/3, 2/3];
	const {x,y,w,h} = box;
	return {
		box, safe, positions, cutout: template?.cutout,
		cropPath: box.w < source.w || box.h < source.h ? rect(box) : '',
		shadePath: margins ? rect(source) + ' ' + (template?.path ?? rect(safe[0])) : '',
		marginPath: template?.path ?? safe.map(rect).join(' '),
		gridPath: positions.map(p => `M${x+p*w} ${y}v${h}M${x} ${y+p*h}h${w}`).join(' ')
	};
}

export function guidePath(guide: Guide, view: PictureView) {
	const geometry = guideGeometry(view, guide === 'margins' ? 'off' : guide, guide === 'margins', guideSettings({preset:'both'}));
	return geometry.gridPath || geometry.marginPath;
}

// Use the same projection for visible ticks, guide positions and pointer hits.
// The origin can be outside the pane when zoomed in, or inset for letterboxing.
export function guideAxis(v: PictureView, axis: 'x' | 'y') {
	const pixels = axis === 'x' ? v.w : v.h;
	const viewport = axis === 'x' ? v.width : v.height;
	const origin = viewport / 2 - v[axis] * v.scale;
	const length = pixels * v.scale;
	const from = Math.max(0, origin);
	const to = Math.min(viewport, origin + length);
	return { pixels, origin, length, from, to, span: Math.max(0, to - from) };
}

// A ruler measures the original, even when the crop changes.
export function rulerTicks(view: PictureView, units: GuideSettings['units']) {
	const axis = (name: 'x' | 'y') => {
		const scale = guideAxis(view, name);
		const { from, to, pixels, origin, length: extent } = scale;
		const ticks: { at: number; label: string }[] = [];
		if (!(to > from && pixels > 0 && extent > 0 && Number.isFinite(extent))) return { ...scale, ticks };
		const span = units === 'px' ? pixels : 100;
		const min = Math.max(68 * span / extent, units === 'px' ? 1 : .01);
		const base = 10 ** Math.floor(Math.log10(min));
		const major = ([1,2,5,10].find(step => step * base >= min) ?? 10) * base;
		const count = units === 'px' && major < 5 ? major : 5;
		const interval = major / count;
		const spacing = extent * interval / span;
		const start = Math.max(0, Math.ceil((from - origin) / spacing));
		const end = Math.min(Math.floor((to - origin) / spacing), start + Math.ceil(scale.span / 10) + 2);
		for (let i = start; i <= end; i++) {
			const at = origin + i * spacing;
			const label = i % count === 0 ? String(Math.round(i * interval * 100) / 100) + (units === '%' ? '%' : '') : '';
			ticks.push({at, label});
		}
		return { ...scale, ticks };
	};
	return { x: axis('x'), y: axis('y') };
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
