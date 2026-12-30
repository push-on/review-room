import { displayScale } from './display-scale.js';
import type { MarkStyle, Mode, Project, Target } from '#lib/types.js';
import { api, projectWrites } from './util.js';
import { connectFavorites } from './favorites.js';
import { guideSettings } from './review-aids.js';

export type SettingsTab = 'appearance' | 'playback' | 'help' | 'storage' | 'cleanup' | 'trash';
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
	files?: File[];
};
export const app = $state({
	localRequest: null as LocalRequest | null,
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
	showToolKeys: false,
	showHistoryButtons: false,
	smoothZoom: true,
	flickPan: true,
	glide: 100,
	brushPreview: true,
	brushSizeKey: 'Shift' as 'Shift' | 'Alt',
	toolDock: 'left' as import('./tool-dock.js').ToolDock,
	toolX: .25,
	toolY: .4,
	toolRow: false,
	hidePaused: true,
	cardMotion: true,
	reviewAids: true,
	guides: guideSettings(),
	toolMembers: {} as Partial<Record<Mode, Mode>>,
	markStyles: {} as Partial<Record<'brush' | 'line' | 'text', MarkStyle>>,
	layout: { wide: layouts('wide'), medium: layouts('medium'), narrow: layouts('narrow') },
	autoHide: true,
	motion: true,
	volume: 80,
	rate: 1,
	muted: false,
	wave: false,
	preview: true,
	frameClock: false,
	accent: 'gray',
	videoTrack: 'accent',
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
	prefs.toolMembers = {};
	prefs.toolDock = 'left';
	prefs.toolX = .25;
	prefs.toolY = .4;
	prefs.toolRow = false;
	prefs.guides = guideSettings();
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
			delete saved.accent;
			delete saved.videoTrack;
			if (saved.layout?.narrow?.tools === 'auto') saved.layout.narrow.tools = 'pinned';
		}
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
	if (prefs.brushSizeKey !== 'Alt') prefs.brushSizeKey = 'Shift';
	// Before the split every visit saved "both", even with no choice made.
	const previous = prefs.guides;
	prefs.guides = guideSettings(previous.layout !== 2 && previous.preset === 'both'
		? { ...previous, preset: 'narratives' } : previous);
	if (!['left', 'top', 'float'].includes(prefs.toolDock)) prefs.toolDock = 'left';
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

export function subscribe(_pid: string | null, onChange: (data: unknown) => void) {
	const refresh=()=>onChange(null);
	window.addEventListener('focus',refresh);
	return ()=>window.removeEventListener('focus',refresh);
}

// Mobile browsers suspend persistent connections. Refresh on foreground and after writes.
export function watchProject(pid: string, aid: string, get: () => Project, onChange: (p: Project | null) => void) {
	const abort = new AbortController();
	const signal=abort.signal;
	async function sync(){
		if(document.hidden)return;
		try{
			const response=await fetch('/api/projects/'+pid+'?asset='+aid+'&rev='+get().rev,{signal,cache:'no-store'});
			if(response.status===404)return onChange(null);
			if(!response.ok)return;
			const data=await response.json();
			if(!signal.aborted&&!data.same&&data.rev>=get().rev)onChange(data);
		}catch{ /* Retry on the next visibility event or poll. */ }
	}
	projectWrites.addEventListener(pid,sync,{signal});
	document.addEventListener('visibilitychange',sync,{signal});
	window.addEventListener('online',sync,{signal});
	window.addEventListener('focus',sync,{signal});
	const timer=setInterval(sync,20000);
	return ()=>{abort.abort();clearInterval(timer)};
}

export async function protect(target: Target, enabled: boolean) {
	await api('POST', '/api/storage', { action: 'protect', target, enabled });
	app.generation++;
}
