import type { Viewport } from './image-tiles.js';

export const guides = ['off', 'thirds', 'centre', 'margins'] as const;
export type Guide = (typeof guides)[number];
export const nextGuide = (guide: Guide) => guides[(guides.indexOf(guide) + 1) % guides.length];

// Express the guide as a path in pane coordinates. This keeps its stroke thin
// at every zoom and clips at the actual frame edges, including portrait cuts.
export function guidePath(guide: Guide, view: Viewport & { w: number; h: number }) {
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
