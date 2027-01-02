import { displayScale } from './display-scale.js';
import type { MarkStyle, Mode, Project, Target } from '#lib/types.js';
import { api, projectWrites } from './util.js';
import { connectFavorites } from './favorites.js';
import { profile } from './motion-profile.js';
import { guideSettings } from './review-aids.js';

export type SettingsTab = 'appearance' | 'playback' | 'lab' | 'help' | 'storage' | 'cleanup' | 'trash';
export type Panel = 'header' | 'tools' | 'notes' | 'transport' | 'filmstrip';
export type Position = 'pinned' | 'auto' | 'hidden';
export type Device = 'wide' | 'medium' | 'narrow';
export const panelNames: Record<Panel, string> = {
	header: 'Header',
	tools: 'Tools',
	notes: 'Notes',
	transport: 'Playback controls',
	filmstrip: 'Filmstrip'
};
export const panels = Object.keys(panelNames) as Panel[];
export const layouts = (device: Device) =>
	({
		header: 'auto',
		tools: 'pinned',
		notes: 'auto',
		transport: 'auto',
		filmstrip: 'auto',
		width: 344
	}) as Record<Panel, Position> & { width: number; noteRight?: number; noteTop?: number };
export const REVIEWER = 'Reviewer';
export type LocalRequest = {
	folder?: string;
	pid?: string;
	project?: string;
	asset?: string;
	referenceFor?: string;
	options?: boolean;
	relink?: { version: number; reference?: boolean; connected?: () => void };
	files?: { name: string; size: number; lastModified: number }[];
};
export const app = $state({
	localRequest: null as LocalRequest | null,
	tuningMotion: false,
	libraryTasks: [] as { label: string }[],
	crumbs: [] as { label: string; href?: string }[],
	dialog: null as SettingsTab | null,
	destination: null as Target | null,
	device: 'wide' as Device,
	ready: false,
	library: '',
	generation: 0
});
export const prefs = $state({
	favorites: [] as string[],
	favoritesTools: [] as Mode[],
	labToolKeys: false,
	labTravel: true,
	labTiming: profile(null),
	labSmoothZoom: true,
	labFlickPan: true,
	labGlide: 100,
	labBrush: true,
	labSizeKey: 'Shift' as 'Shift' | 'Alt',
	labDock: 'left' as import('./tool-dock.js').ToolDock,
	labHidePaused: true,
	labAids: true,
	labGuides: guideSettings(),
	// These two shipped in development. Existing Lab preferences still take precedence.
	labContext: true,
	labGroups: true,
	labMembers: {} as Partial<Record<Mode, Mode>>,
	labStyles: {} as Partial<Record<'brush' | 'line' | 'text', MarkStyle>>,
	showHistoryButtons: false,
	layout: { wide: layouts('wide'), medium: layouts('medium'), narrow: layouts('narrow') },
	autoHide: true,
	motion: true,
	volume: 80,
	rate: 1,
	muted: false,
	wave: false,
	preview: true,
	frameClock: false,
	accent: 'blue',
	blueDefaultApplied: true,
	videoTrack: 'neutral',
	background: '#262626',
	grid: true,
	reviewer: 'Reviewer',
	pressure: true,
	smooth: 0.65,
	recent: [] as string[],
	stamps: ['Align', 'Remove', 'Move up'],
	presets: [] as { tool: Mode; color: string; size: number; opacity: number; fill: boolean; font: number }[],
	fit: 'fit' as 'fit' | 'native'
});

export function settings(tab: SettingsTab = 'appearance', target: Target | null = null) {
	app.destination = target;
	app.dialog = tab;
}
export function resetLayout() {
	prefs.layout = { wide: layouts('wide'), medium: layouts('medium'), narrow: layouts('narrow') };
	prefs.showHistoryButtons = false;
	prefs.favoritesTools = [];
	prefs.labMembers = {};
	prefs.labDock = 'left';
	prefs.labGuides = guideSettings();
	prefs.autoHide = true;
}
export function switchFavorite<T extends string>(list: T[], id: T) {
	const i = list.indexOf(id);
	if (i < 0) list.push(id);
	else list.splice(i, 1);
}
export function togglePin(panel: Panel) {
	const config = prefs.layout[app.device];
	config[panel] = config[panel] === 'pinned' ? 'auto' : 'pinned';
}
let libraryStars: ReturnType<typeof connectFavorites> | undefined;
export function toggleLibraryFavorite(key: string) {
	if (libraryStars) libraryStars.toggle(key, !prefs.favorites.includes(key));
	else switchFavorite(prefs.favorites, key);
}
export function usePreferences(library: string, owner: boolean) {
	const key = 'rr:preferences:' + library;
	app.library = library;
	try {
		const saved = JSON.parse(localStorage.getItem(key) || '{}');
		// Early builds saved the original defaults on every visit, even before a choice was made.
		if (!('videoTrack' in saved)) {
			if (saved.background === '#e6e5e3') delete saved.background;
		}
		if (saved.background === '#262629') delete saved.background;
		if (!('showHistoryButtons' in saved)) {
			if (saved.layout?.narrow?.tools === 'auto') saved.layout.narrow.tools = 'pinned';
		}
		// Older profiles persisted Neutral even when no accent was chosen.
		const oldDefault = !saved.tealDefaultApplied && !saved.blueDefaultApplied && saved.accent === 'gray';
		if (saved.accent === 'teal' || oldDefault || !saved.accent) {
			// Keep the original video timeline independent of the new interface accent.
			if (saved.videoTrack === 'accent') saved.videoTrack = 'neutral';
			if (saved.accent === 'teal') saved.wave = false;
			saved.accent = 'blue';
		}
		saved.blueDefaultApplied = true;
		for (const prop of Object.keys(prefs) as (keyof typeof prefs)[]) {
			if (typeof saved[prop] === typeof prefs[prop] && saved[prop] !== null)
				Object.assign(prefs, { [prop]: saved[prop] });
		}
	} catch {
		/* Defaults work when local storage is unavailable. */
	}
	function resize() {
		const width = Math.round(window.innerWidth * displayScale());
		app.device = width < 768 ? 'narrow' : width < 1200 ? 'medium' : 'wide';
	}
	prefs.labTiming = profile(prefs.labTiming);
	if (prefs.labSizeKey !== 'Alt') prefs.labSizeKey = 'Shift';
	// Before the split every visit saved "both", even with no choice made.
	const previous = prefs.labGuides;
	prefs.labGuides = guideSettings(previous.layout !== 2 && previous.preset === 'both'
		? { ...previous, preset: 'narratives' } : previous);
	if (!['left', 'top'].includes(prefs.labDock)) prefs.labDock = 'left';
	resize();
	window.addEventListener('resize', resize);
	prefs.favorites = Array.isArray(prefs.favorites)
		? prefs.favorites.filter((key) => typeof key === 'string' && /^[a-z0-9][a-z0-9-]{0,63}(\/[a-z0-9][a-z0-9-]{0,63})?$/.test(key))
		: [];
	if (owner) {
		libraryStars = connectFavorites(library, [...prefs.favorites], (keys) => {
			prefs.favorites = keys;
		});
	}
	app.ready = true;
	return () => {
		window.removeEventListener('resize', resize);
		libraryStars?.dispose();
		libraryStars = undefined;
	};
}

export function subscribe(pid: string | null, onChange: (data: any) => void) {
	const es = new EventSource(pid ? '/api/events?project=' + encodeURIComponent(pid) : '/api/events');
	es.addEventListener('favorites', (e) => libraryStars?.changed(Number(e.data)));
	es.addEventListener('change', (e) => onChange(JSON.parse(e.data)));
	return () => es.close();
}

type Difference<T> = { changed: T[]; removed: string[] };
function merge<T extends { id: string }>(source: T[], diff: Difference<T>) {
	if (!diff.changed.length && !diff.removed.length) return source;
	const next = new Map(source.map((x) => [x.id, x]));
	for (const id of diff.removed) next.delete(id);
	for (const change of diff.changed) next.set(change.id, change);
	return [...next.values()];
}

/** Recover missing revisions on initial connection, reconnect and invalidation. */
export function watchProject(pid: string, aid: string, get: () => Project, onChange: (p: Project | null) => void) {
	const es = new EventSource(`/api/events?project=${pid}&asset=${aid}`);
	const abort = new AbortController();
	es.addEventListener('favorites', (e) => libraryStars?.changed(Number(e.data)));
	let tick: ReturnType<typeof setTimeout>;
	async function sync() {
		try {
			const response = await fetch(`/api/projects/${pid}?asset=${aid}&rev=${get().rev}`, {
				signal: abort.signal
			});
			if (response.status === 404) return onChange(null);
			if (!response.ok) throw Error('offline');
			const data = await response.json();
			if (!data.same && data.rev >= get().rev) onChange(data);
		} catch {
			if (!abort.signal.aborted) tick = setTimeout(sync, 2500);
		}
	}
	es.addEventListener('hello', (e) => {
		if (JSON.parse(e.data).rev !== get().rev) void sync();
	});
	projectWrites.addEventListener(
		pid,
		() => {
			if (es.readyState !== EventSource.OPEN) void sync();
		},
		{ signal: abort.signal }
	);
	es.addEventListener('change', (e) => onChange(JSON.parse(e.data)));
	es.addEventListener('patch', (e) => {
		const { base, assets, comments, ...fields } = JSON.parse(e.data);
		const current = get();
		if (current.rev !== base) {
			void sync();
			return;
		}
		onChange({
			...current,
			...fields,
			assets: merge(current.assets, assets),
			comments: merge(current.comments, comments)
		});
	});
	return () => {
		es.close();
		clearTimeout(tick);
		abort.abort();
	};
}

export async function protect(target: Target, enabled: boolean) {
	await api('POST', '/api/storage', { action: 'protect', target, enabled });
	app.generation++;
}
