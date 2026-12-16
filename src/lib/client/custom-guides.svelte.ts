import type { guideAxis, GuideSettings } from './review-aids.js';

export type Axis = 'x' | 'y';
export type GuideLine = { id: number; axis: Axis; fraction: number };
type Units = GuideSettings['units'];

// An x position defines a vertical guide. A y position defines a horizontal one.
// Store fractions of the original, never of a letterbox, crop or screen.
type Scale = ReturnType<typeof guideAxis>;

export function guidePosition(scale: Scale, fraction: number) {
	return scale.origin + scale.length * fraction;
}

export function guideFraction(scale: Scale, at: number, units: Units, snap = false) {
	if (!scale.span || at < scale.from || at > scale.to || !(scale.length > 0) || !Number.isFinite(at)) return null;
	const fraction = (at - scale.origin) / scale.length;
	// At high zoom, the nearest 5% mark can be outside the visible picture.
	// Fall back to normal precision so the line never vanishes on release.
	if (snap) {
		const rounded = Math.round(fraction * 20) / 20;
		const position = guidePosition(scale, rounded);
		if (position >= scale.from && position <= scale.to) return rounded;
	}
	const steps = units === 'px' ? scale.pixels : 1000;
	const first = Math.ceil((scale.from - scale.origin) * steps / scale.length);
	const last = Math.floor((scale.to - scale.origin) * steps / scale.length);
	if (first > last) return fraction;
	return Math.max(first, Math.min(last, Math.round(fraction * steps))) / steps;
}

export function guideLabel(value: number, pixels: number, units: Units) {
	return units === 'px' ? Math.round(value * pixels) + ' px' : Math.round(value * 1000) / 10 + '%';
}

export class CustomGuides {
	lines = $state.raw<GuideLine[]>([]);
	draft = $state.raw<GuideLine | null>(null);
	private key = '';
	private nextId = 1;

	load(library: string, project: string, asset: string) {
		this.key = 'rr:guides:' + JSON.stringify([library, project, asset]);
		this.lines = [];
		this.draft = null;
		try {
			const saved = JSON.parse(localStorage.getItem(this.key) || '[]');
			if (!Array.isArray(saved)) return;
			this.lines = saved.filter(item => item && (item.axis === 'x' || item.axis === 'y') &&
				Number.isFinite(item.fraction) && item.fraction >= 0 && item.fraction <= 1)
				.map(({axis, fraction}) => ({ id: this.nextId++, axis, fraction }));
		} catch { /* Use this session when browser storage is unavailable. */ }
	}

	// A negative fraction previews removal when a line is pulled past an edge.
	get visible() {
		const preview = this.draft;
		if (!preview) return this.lines;
		if (preview.fraction < 0) return this.lines.filter(line => line.id !== preview.id);
		if (this.lines.some(line => line.id === preview.id))
			return this.lines.map(line => line.id === preview.id ? preview : line);
		return [...this.lines, preview];
	}

	begin(axis: Axis, existing?: GuideLine) {
		this.draft = existing ?? { id: this.nextId++, axis, fraction: -1 };
	}
	move(value: number | null) {
		if (!this.draft || (value != null && (!Number.isFinite(value) || value < 0 || value > 1))) return;
		if (this.draft.fraction !== (value ?? -1)) this.draft = { ...this.draft, fraction: value ?? -1 };
	}
	commit() {
		const item = this.draft;
		const next = this.visible;
		this.draft = null;
		if (!item) return;
		const same = this.lines.find(line => line.axis === item.axis && line.fraction === item.fraction);
		if (same) {
			if (item.id !== same.id) this.remove(item.id);
			return same.id;
		}
		this.save(next);
		return item.fraction < 0 ? undefined : item.id;
	}
	remove(id: number) {
		this.save(this.lines.filter(line => line.id !== id));
	}
	clear() {
		this.draft = null;
		this.save([]);
	}
	private save(lines: GuideLine[]) {
		this.lines = lines;
		if (!this.key) return;
		try {
			if (lines.length) localStorage.setItem(this.key, JSON.stringify(lines.map(({axis, fraction}) => ({axis, fraction}))));
			else localStorage.removeItem(this.key);
		} catch { /* Keep guides available in memory. */ }
	}
}
