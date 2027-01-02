import { displayScale } from './display-scale.js';
import { mediaZoomKey } from './util.js';
import { indexNotes } from './note-index.js';
import {
	attachmentRows,
	initialReference,
	referenceOptions,
	referenceUpdate,
	rememberReference
} from '#lib/references.js';
import { adjacentVersion, alternateVersion } from '#lib/version-search.js';
import { stepRate } from '#lib/speed.js';
import { localPaths, pathLimit } from '#lib/local-paths.js';
import type { FileDrop } from './path-drops.js';
import { goto } from '$app/navigation';
import { tick } from 'svelte';
import { askText } from './prompts.svelte.js';
import { toast } from '#lib/client/notices.js';
import {
	still,
	pinsOf,
	type Comment,
	type Point,
	type Shape,
	type Project,
	type Version,
	type Status,
	type Side,
	type Mode
} from '#lib/types.js';
import { bounds } from '#lib/marks.js';
import { api, byTime, errorText, within, STATUS, typing } from './util.js';
import { Markup } from './markup.svelte.js';
import { CanvasNavigation, type NavigationCue } from './navigation.js';
import { CanvasMotion } from './canvas-motion.js';
import { lab } from './channel.js';
import { nextGuide, type Grid, type Guide } from './review-aids.js';
import { FrameProbe } from './frame-probe.svelte.js';
import { CustomGuides } from './custom-guides.svelte.js';
import { SmartSnap, type SnapMarks, type SnapOmit } from './smart-snap.svelte.js';
import { uid } from './geometry.js';
import { Playback, type Slot } from './playback.svelte.js';
import { app, prefs, watchProject, type Panel } from './state.svelte.js';

export type Display = 'split' | 'wipe' | 'blink' | 'difference';
type Camera = { x: number; y: number; scale: number };
type Tab = 'notes' | 'changes' | 'details';
type Filter = 'all' | 'open' | 'resolved';
export const shortcuts: Partial<Record<string, Mode>> = {
	v: 'select',
	h: 'hand',
	z: 'zoom',
	p: 'pin',
	t: 'text',
	b: 'pen',
	u: 'highlight',
	a: 'arrow',
	n: 'line',
	r: 'rect',
	o: 'ellipse',
	g: 'polygon',
	e: 'eraser',
	x: 'trim'
};
export const toolNames: Record<Mode, string> = {
	select: 'Select',
	hand: 'Hand',
	zoom: 'Zoom',
	pin: 'Pin',
	text: 'Text',
	pen: 'Pen',
	highlight: 'Highlighter',
	arrow: 'Arrow',
	line: 'Line',
	rect: 'Rectangle',
	ellipse: 'Ellipse',
	polygon: 'Polygon',
	eraser: 'Eraser',
	trim: 'Stroke eraser'
};
export const shortcut = (mode: Mode) =>
	Object.keys(shortcuts)
		.find((k) => shortcuts[k] === mode)
		?.toUpperCase();

type LocalReference = {
	key: string;
	title: string;
	video: boolean;
	file: File;
	version?: undefined;
	aid?: undefined;
};
export type ReferenceSource = ReturnType<typeof referenceOptions>[number] | LocalReference;

export class Review {
	project = $state.raw<Project>(null!);
	aid: string;
	owner: boolean;
	pid: string;
	path: string;
	query: URLSearchParams;
	numbers = $state.raw<[number, number?]>([0]);
	private previousVersion = $state<number>();
	comparing = false;
	asset = $derived(this.project.assets.find((a) => a.id === this.aid)!);
	alternate = $derived(
		this.comparing
			? undefined
			: alternateVersion(this.asset?.versions ?? [], this.numbers[0], this.previousVersion)
	);
	left = $derived(this.asset?.versions.find((v) => v.n === this.numbers[0])!);
	right = $derived(this.asset?.versions.find((v) => v.n === this.numbers[1]));
	availableReferences = $derived.by(() => referenceOptions(this.project.assets, this.aid));
	attachedReferences = $derived.by(() => {
		const entries = this.asset?.references;
		return entries?.length ? attachmentRows(this.project.assets, entries, this.availableReferences) : [];
	});
	pendingReference = $state<string>();
	private missingAttachment = false;
	// Remember the attachment ID across a temporary link outage. An explicit
	// selection or detach cancels recovery, even if the same file turns up later.
	private awaitingSource?: string;
	localReferences = $state.raw<LocalReference[]>([]);
	recentReferences = $state.raw<string[]>([]);
	private referenceKey = $state('');
	external = $derived(this.referenceKey ? this.findReference(this.referenceKey) : undefined);
	referenceSize = $state<{ w: number; h: number }>();
	referenceOffset = $state(0);
	reference = $derived(!!this.left?.pair && !this.comparing && !this.external);
	double = $derived(this.reference || this.comparing || !!this.external);
	still = $derived(!!this.left && still(this.left));
	audio = $derived(this.left?.kind === 'audio');
	// These inspection aids belong to this open view only. Keep the original
	// pixels in Difference, shared links, captures and exported feedback.
	get aids() {
		return lab && prefs.labAids && !this.audio && !(this.double && this.display === 'difference');
	}
	grid = $state<Grid>('off');
	margins = $state(false);
	rulers = $state(false);
	customGuides = new CustomGuides();
	// Each pane knows which annotations are visible at its own time and side.
	snapMarks: Partial<Record<Slot, () => SnapMarks>> = {};
	snapper(slot: Slot, e: PointerEvent, omit?: SnapOmit, forGuide = false) {
		if (!this.aids || !prefs.labGuides.snap) return null;
		return new SmartSnap(this.getView(slot), {
			grid: this.grid, margins: this.margins, settings: prefs.labGuides,
			guides: this.rulers ? this.customGuides.lines : [],
			guide: forGuide ? this.customGuides.draft ?? undefined : undefined,
			marks: this.snapMarks[slot]?.(), omit, touch: e.pointerType === 'touch'
		});
	}
	get rulerSize() {
		return this.aids && this.rulers ? (app.device === 'narrow' ? 30 : 24) : 0;
	}
	get guide(): Guide {
		return this.margins ? 'margins' : this.grid;
	}
	set guide(next: Guide) {
		this.margins = next === 'margins';
		this.grid = next === 'margins' ? 'off' : next;
	}
	get guided() {
		return this.guide !== 'off' || this.rulers;
	}
	toggleAid(name: 'margins' | 'rulers') {
		if (this.aids) this[name] = !this[name];
	}
	grayscale = $state(false);
	probe = new FrameProbe();
	get probing() {
		return this.aids && (this.probe.armed || this.probe.dragging);
	}
	get inspecting() {
		return this.aids && (this.guided || this.grayscale || this.probe.active);
	}
	clearAids() {
		this.guide = 'off';
		this.customGuides.draft = null;
		this.rulers = false;
		this.grayscale = false;
		this.probe.clear();
	}
	probeStart(slot: Slot, e: PointerEvent, playing = false) {
		if (!this.aids || e.button !== 0 || e.ctrlKey || e.metaKey || this.mark.active ||
			this.mark.sizing || this.mark.inline || this.gesturing || this.navigation.drag) return false;
		if (this.probe.dragging) return true;
		if (!this.probe.armed && !(e.altKey && this.mark.tool === 'select')) {
			if (this.probe.reading) this.probe.clear();
			return false;
		}
		if (this.player.playing || playing) {
			toast.info('Pause to measure or sample a frame.');
			return true;
		}
		this.navigation.clear();
		this.cursor = null;
		this.probe.start(slot, e, this.getView(slot));
		return true;
	}
	slot = $state<Slot>(0);
	side = $state<Side>('both');
	version = $derived(this.slot && this.right ? this.right : this.left);
	fps = $derived(this.audio ? 100 : this.version?.fps || this.asset?.fps || 30);
	unavailable = $derived(!this.left || (this.comparing && !this.right));
	closed = $state(false);
	mark = new Markup(
		(): number => (this.version?.w || 1920) / (this.version?.h || 1080),
		() => {
			this.focus = false;
			this.comment = '';
			this.restoreTime();
		}
	);
	player = $state.raw<Playback>(null!);
	notes = $derived(this.project.comments.filter((c) => c.asset === this.aid).sort(byTime));
	private noteIndex = $derived(indexNotes(this.notes));
	noteQuery = $state('');
	newestNotes = $state(false);
	replyTarget = $state('');
	feedTop = 0;
	rowHeights = new Map<string, number>();
	comment = $state('');
	selected = $derived(this.notes.find((c) => c.id === this.comment));
	queue = $state(false);
	queuePosition = $state(0);
	queueItems = $derived(this.project.queue || []);
	index = $derived(this.queueItems.findIndex((c) => c.id === this.comment));
	author = $state('');
	filter = $state<Filter>('all');
	allVersions = $state(false);
	tab = $state<Tab>('notes');
	thread = $state('');
	reply = $state('');
	replyPaths = $state.raw<string[]>([]);
	sendingReply = $state(false);
	linking = $state('');
	linkHint = $state.raw<{ target: string; session: number; text: string } | null>(null);
	lastFocused = $state('');
	focusRequest = $state(0);
	focus = $state(false);
	full = $state(false);
	idle = $state(false);
	movingTools = $state(false);
	notesOpen = $state(false);
	toolsOpen = $state(false);
	stripOpen = $state(false);
	gesturing = $state(false);
	navigationCue = $state.raw<NavigationCue | null>(null);
	moving = $state(false);
	reducedMotion = false;
	motion = new CanvasMotion(
		(slot) => ({
			...this.getView(slot),
			alignPixels: slot && this.external ? !!this.external.version && !this.external.video : this.still
		}),
		(slot, camera) => this.pan(slot, camera.x, camera.y, camera.scale),
		(kind) => lab && prefs.motion && !this.reducedMotion && !this.audio && !this.closed && !this.unavailable &&
			!this.mark.active && !this.mark.sizing && !this.gesturing && !app.dialog &&
			(kind === 'zoom' ? prefs.labSmoothZoom : prefs.labFlickPan),
		(active) => (this.moving = active),
		undefined,
		() => prefs.labGlide
	);
	navigation = new CanvasNavigation((cue) => (this.navigationCue = cue), this.motion);
	get animatingCanvas() {
		return this.moving || (lab && this.navigationCue?.icon === 'hand' && !!this.navigation.drag?.samples);
	}
	revealNote = $state(true);
	layout = $derived(prefs.layout[app.device]);
	private timer?: ReturnType<typeof setTimeout>;
	private leaving: Partial<Record<Panel, ReturnType<typeof setTimeout>>> = {};
	display = $state<Display>('split');
	blink = $state<Slot>(0);
	divider = $state(50);
	lock = $state(true);
	comparisonSize = $derived(this.external ? (this.external.version ?? this.referenceSize) : this.right);
	sameSize = $derived(
		this.external || this.right
			? !!this.comparisonSize &&
					this.comparisonSize.w === this.left?.w &&
					this.comparisonSize.h === this.left?.h
			: true
	);
	canDifference = $derived(this.still && this.sameSize && !this.external?.video);
	dpr = $state(1);
	width = $state(0);
	height = $state(0);
	stacked = $derived(
		this.double && this.display === 'split' && this.width < 620 && this.height > this.width * 0.96
	);
	paneWidth = $derived(
		Math.max(
			1,
			(this.double && this.display === 'split' && !this.stacked ? Math.floor((this.width - 2) / 2) : this.width) - this.rulerSize
		)
	);
	paneHeight = $derived(Math.max(1, (this.stacked ? Math.floor((this.height - 2) / 2) : this.height) - this.rulerSize));
	cameras = $state<[Camera | null, Camera | null]>([null, null]);
	detail = $state(-1);
	areas = $derived(this.version?.pair?.areas || this.version?.image?.areas || []);
	cursor = $state<Point | null>(null);
	retry = $state(0);
	theater = $state(false);
	cinema = $derived(!this.audio && !this.still && (this.theater || this.full));
	get overlay() {
		return (
			!this.still &&
			!this.audio &&
			!this.comparing &&
			(!this.external || this.cinema) &&
			!this.mark.writing &&
			!this.unavailable &&
			(!prefs.wave || this.cinema)
		);
	}
	toggleTheater() {
		this.focus = false;
		if (this.full) {
			this.theater = false;
			void this.fullscreen();
		} else this.theater = !this.theater;
		if (this.theater) {
			this.notesOpen = false;
			this.toolsOpen = false;
			this.stripOpen = false;
		}
		this.wake();
	}
	constructor(project: Project, aid: string, owner: boolean, query: URLSearchParams, compare: boolean) {
		this.project = project;
		this.aid = aid;
		this.owner = owner;
		this.query = query;
		this.pid = project.id;
		this.path = '/p/' + this.pid + '/a/' + aid;
		const versions = this.asset.versions,
			last = versions.at(-1)!.n;
		this.comparing = compare;
		this.numbers = compare
			? [Number(query.get('l') ?? versions[0].n), Number(query.get('r') ?? last)]
			: [Number(query.get('v') ?? last)];
		if (!compare && !this.audio) {
			const key = initialReference(query, this.attachedReferences);
			this.missingAttachment = key === null;
			this.referenceKey = key ?? '';
			const preferred = this.attachedReferences[0];
			if (!query.has('ref') && query.get('side') !== 'reference' && preferred && !preferred.source) {
				this.awaitingSource = preferred.entry.id;
			}
			this.referenceOffset = within(Number(query.get('refOffset')) || 0, -86400, 86400);
		}
		this.player = new Playback(versions, this.left || versions[0], this.right);
		this.slot = compare && query.get('target') !== 'a' ? 1 : 0;
		this.side =
			this.reference && query.get('side') === 'reference'
				? 'reference'
				: (this.external && this.left?.pair) || (this.reference && query.get('side') === 'render')
					? 'render'
					: 'both';
		this.queue = query.has('queue');
		this.lock = this.sameSize;
		const mode = query.get('mode');
		if (this.double && mode && ['split', 'blink', 'wipe', 'difference'].includes(mode))
			this.display = mode === 'difference' && !this.canDifference ? 'split' : (mode as Display);
		this.blink = query.get('show') === 'b' ? 1 : 0;
		if (this.double && query.has('wipe')) {
			this.display = 'wipe';
			this.divider = within(Number(query.get('wipe')) || 50, 0, 100);
		}
		if (query.has('offset')) {
			this.player.aligned = false;
			this.player.offset = within(Number(query.get('offset')) || 0, -86400, 86400);
		}
		if (query.has('sound')) this.player.sound = this.comparing && query.get('sound') === 'b' ? 1 : 0;
		if (this.audio) {
			// Older comparison links can specify separate sound and note targets.
			if (query.has('sound')) this.slot = this.player.sound;
			else this.player.sound = this.slot;
		}
		if (query.has('t')) this.player.clock = within(Number(query.get('t')) || 0, 0, this.player.max);
		if (query.has('end')) this.player.range(this.player.clock, Number(query.get('end')) || 0);
		if (lab && !this.audio && query.get('rulers') === '1') this.rulers = true;
	}
	connect() {
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
		const syncMotion = () => {
			this.reducedMotion = preference.matches;
			if (preference.matches) this.motion.stop();
		};
		syncMotion();
		preference.addEventListener('change', syncMotion);
		const stop = watchProject(
			this.pid,
			this.aid,
			() => this.project,
			(p) => {
				if (!p) {
					this.closed = true;
					this.player.pause();
					return;
				}
				if (p.rev < this.project.rev) return;
				const remaining = p.assets.find(a => a.id === this.aid)?.versions;
				// Only follow a transition observed in a live review. An unavailable deep link stays unavailable.
				if (!this.unavailable && remaining?.length && this.numbers.some(n => !remaining.some(v => v.n === n))) {
					this.mark.flush();
					this.player.pause();
					toast.info('Version moved to Trash. Showing the latest remaining version.');
					const latest = remaining.at(-1)!.n;
					// A shallow switch may have started at the same URL we need now.
					// Change the mounted player before replacing its old project snapshot.
					if (!this.comparing) this.switchVersion(latest);
					if (this.comparing || this.numbers[0] !== latest) {
						window.location.replace(this.path + '?v=' + latest);
						return;
					}
				}
				if (this.index >= 0) this.queuePosition = this.index;
				// A newly delivered cut is one click away, without interrupting this review.
				const newest = p.assets.find((a) => a.id === this.aid)?.versions.at(-1);
				if (newest && newest.n > (this.asset?.versions.at(-1)?.n ?? 0) && !newest.unavailable)
					this.previousVersion = newest.n;
				const active = this.external;
				const event = this.asset?.referenceEvent;
				const attached = active && this.attachedReferences.find((row) => row.key === active.key);
				this.project = p;
				if (!this.unavailable && !this.comparing && !this.audio) {
					const lost = !!active && !this.external;
					const update = referenceUpdate(this.attachedReferences, {
						selected: event !== this.asset.referenceEvent,
						activeId: attached?.entry.id,
						lost,
						pending: this.pendingReference,
						awaiting: this.awaitingSource
					});
					this.pendingReference = update.pending;
					this.awaitingSource = update.awaiting;
					if (lost) toast.info('Reference is no longer available.');
				}
				this.closed = false;
				if (this.unavailable) this.player.pause();
			}
		);
		const save = () => this.mark.flush();
		const interrupt = () => this.motion.stop();
		const resize = () => {
			this.setPixelRatio((window.devicePixelRatio || 1) / displayScale());
			this.full = !!document.fullscreenElement;
		};
		const hide = () => {
			if (document.hidden) {
				this.navigation.clear();
				this.probe.clear();
				if (this.mark.sizing) this.mark.cancel();
				save();
				this.player.pause();
			}
		};
		resize();
		if (lab) window.addEventListener('pointerdown', interrupt, true);
		window.addEventListener('resize', resize);
		window.addEventListener('pagehide', save);
		document.addEventListener('visibilitychange', hide);
		document.addEventListener('fullscreenchange', resize);
		return () => {
			this.closed = true;
			this.mark.cancel();
			save();
			stop();
			this.navigation.clear();
			this.player.dispose();
			if (lab) window.removeEventListener('pointerdown', interrupt, true);
			window.removeEventListener('resize', resize);
			window.removeEventListener('pagehide', save);
			document.removeEventListener('visibilitychange', hide);
			preference.removeEventListener('change', syncMotion);
			document.removeEventListener('fullscreenchange', resize);
			clearTimeout(this.timer);
			for (const t of Object.values(this.leaving)) clearTimeout(t);
		};
	}
	init() {
		if (this.unavailable) return;
		this.loadDraft();
		const query = this.query;
		if (lab && !this.audio) this.customGuides.load(app.library, this.pid, this.aid);
		try {
			const ids = JSON.parse(localStorage.getItem(this.referenceStore) || '[]');
			if (Array.isArray(ids))
				this.recentReferences = ids
					.filter((id) => typeof id === 'string' && this.findReference(id))
					.slice(0, 6);
		} catch {
			/* Private browsing may disable storage. */
		}
		if (this.missingAttachment || (this.referenceKey && !this.external)) {
			this.awaitingSource = this.attachedReferences.find((row) => row.key === this.referenceKey)?.entry.id;
			this.referenceKey = '';
			toast.info('Reference is no longer available.');
		}
		const detail = query.get('detail');
		if (detail) this.detail = this.areas.findIndex((a) => a.label === detail);
		const loc = query.get('view')?.split(',').map(Number);
		if (loc?.length === 3 && loc.every(Number.isFinite) && loc[2] > 0)
			this.pan(this.slot, loc[0], loc[1], within(loc[2], 0.001, 16) / this.dpr);
		else if (this.detail < 0 && this.still && prefs.fit === 'native') this.native();
		const c = this.notes.find((x) => x.id === query.get('c'));
		if (c) this.select(c, undefined, loc ? 'link' : 'center');
		else if (query.has('c')) toast.info('This note is no longer available.');
		else if (!query.has('t') && this.mark.dirty && this.mark.data.start != null) this.restoreTime();
	}
	loadDraft() {
		this.mark.load(app.library, this.pid, this.aid, this.version.n, this.side);
	}
	get busy() {
		return (
			!!this.mark.inline ||
			this.mark.active ||
			this.movingTools ||
			!!this.customGuides.draft ||
			!!this.linking ||
			!!this.mark.sizing ||
			this.probing ||
			this.moving ||
			!!this.navigationCue ||
			this.gesturing ||
			this.mark.writing ||
			this.player.dragging ||
			!!app.dialog ||
			!!this.thread
		);
	}
	rowMounted(panel: 'header' | 'transport') {
		if (this.cinema) return panel === 'transport';
		const state = this.layout[panel];
		return state === 'pinned' || (state === 'auto' && !this.focus);
	}
	get noteOnRail() {
		return this.visible('tools') && (lab || (this.audio && !this.rowMounted('transport')));
	}
	visible(panel: Panel) {
		const state = this.layout[panel];
		if (panel === 'header' || panel === 'transport') {
			if (!this.rowMounted(panel)) return false;
			if ((!this.cinema || lab) && state === 'pinned') return true;
			const fadePaused = panel === 'transport' && this.hidePaused;
			return !prefs.autoHide || (!this.player.playing && !fadePaused) || !this.idle || this.busy;
		}
		if (this.cinema) {
			if (panel === 'notes') return this.notesOpen;
			if (panel === 'tools') return this.toolsOpen;
			return false;
		}
		if (state === 'pinned') return true;
		if (state === 'hidden' || this.focus) return false;
		if (panel === 'notes') return this.notesOpen;
		if (panel === 'tools') return this.toolsOpen;
		return this.stripOpen;
	}
	get hidePaused() {
		return lab && prefs.labHidePaused && !this.still && !this.audio && this.overlay &&
			(this.layout.transport === 'auto' || this.cinema);
	}
	wake() {
		this.idle = false;
		clearTimeout(this.timer);
		if ((!this.player.playing && !this.hidePaused) || !prefs.autoHide) return;
		this.timer = setTimeout(() => {
			if (
				this.busy ||
				document.querySelector(
					'[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content],[data-slot=select-content],[role=alertdialog],[role=dialog], [data-chrome]:focus-within:has(:focus-visible), ' +
						(lab ? '[data-chrome]:not([data-chrome="transport"]):hover' : '[data-chrome]:hover')
				)
			)
				this.wake();
			else this.idle = true;
		}, this.player.playing ? 2000 : 2800);
	}
	toggle(panel: Panel, open = true) {
		if (open) {
			this.focus = false;
			this.wake();
		}
		if (this.layout[panel] === 'hidden' && open) this.layout[panel] = 'auto';
		if (this.layout[panel] === 'pinned' && !open) this.layout[panel] = 'auto';
		if (panel === 'notes') this.notesOpen = open;
		if (panel === 'tools') this.toolsOpen = open;
		if (panel === 'filmstrip') {
			if (!open && document.activeElement?.closest('#project-filmstrip')) {
				document.querySelector<HTMLButtonElement>('[aria-controls="project-filmstrip"]')?.focus({ preventScroll: true });
			}
			this.stripOpen = open;
		}
	}
	enter(panel: 'tools' | 'notes') {
		clearTimeout(this.leaving[panel]);
		this.wake();
	}
	leave(panel: 'tools' | 'notes') {
		clearTimeout(this.leaving[panel]);
		if (this.layout[panel] !== 'auto' || !prefs.autoHide) return;
		this.leaving[panel] = setTimeout(() => {
			// The tool strip is portalled. Its own pointerleave never reaches the
			// dock, so resume auto-hide after the reviewer finishes with the strip.
			if (lab && panel === 'tools' && document.querySelector('[data-tool-flyout]')) {
				this.leave(panel);
				return;
			}
			if (
				this.layout[panel] !== 'auto' ||
				!prefs.autoHide ||
				this.busy ||
				document.querySelector(
					'[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content],[data-slot=select-content],[role=alertdialog],[role=dialog], [data-chrome="' +
						panel +
						'"]:focus-within:has(:focus-visible)'
				)
			)
				return;
			if (panel === 'notes' && this.queue) return;
			// Keep the thumbnails stationary as the pointer moves from the rail to a project item.
			if (panel === 'tools' && this.visible('filmstrip') && app.device !== 'narrow') return;
			this.toggle(panel, false);
		}, 400);
	}
	open(tab: Tab = 'notes') {
		this.tab = tab;
		this.toggle('notes');
	}
	private get referenceStore() {
		return ['rr:references', app.library, this.pid, this.aid].join(':');
	}
	findReference(key: string): ReferenceSource | undefined {
		return (
			this.localReferences.find((f) => f.key === key) ?? this.availableReferences.find((f) => f.key === key)
		);
	}
	openLocalReference(file: File) {
		const video = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name);
		if (!video && !file.type.startsWith('image/') && !/\.(png|jpe?g|webp|avif|gif)$/i.test(file.name)) {
			toast.error('Choose an image or video.');
			return;
		}
		const item = { key: 'local:' + uid(), title: file.name, file, video };
		this.localReferences = [item, ...this.localReferences].slice(0, 6);
		this.setReference(item);
	}
	applyPendingReference() {
		const key = this.pendingReference;
		if (key === undefined) return;
		this.pendingReference = undefined;
		if (key && key === this.external?.key) {
			this.updateViewLink();
			return;
		}
		this.setReference(key ? this.findReference(key) : undefined, false);
	}
	setReference(source?: ReferenceSource, remember = true) {
		if (this.audio || this.comparing || this.mark.saving || this.mark.active || this.unavailable) return;
		this.navigation.clear();
		this.pendingReference = undefined;
		if (remember) this.awaitingSource = undefined;
		if (remember && source?.version) {
			this.recentReferences = rememberReference(this.recentReferences, source.key);
			try {
				localStorage.setItem(this.referenceStore, JSON.stringify(this.recentReferences));
			} catch {
				/* Session only. */
			}
		}
		if (this.referenceKey !== source?.key) this.referenceSize = undefined;
		this.referenceKey = source?.key ?? '';
		this.referenceOffset = 0;
		this.lock = this.sameSize;
		this.cameras[1] = null;
		this.blink = 0;
		this.display = 'split';
		this.divider = 50;
		if (this.left.pair && this.side !== (source ? 'render' : 'both'))
			this.target(0, source ? 'render' : 'both');
		this.updateViewLink();
	}
	private updateViewLink() {
		const url = new URL(this.link());
		if (this.queue) url.searchParams.set('queue', '1');
		void goto(url, { shallow: true, replace: true, reset: false });
	}
	chooseVersion(relink?: Version, reference = false) {
		if (!this.owner || app.localRequest) return;
		app.localRequest = {
			pid: this.pid, project: this.project.title, asset: this.aid,
			relink: relink ? { version: relink.n, reference, connected: () => void this.retrySource() } : undefined
		};
	}
	async retrySource() {
		try {
			// A drive can reconnect without changing the review revision.
			const fresh = await api<Project>('GET', '/api/projects/' + this.pid + '?asset=' + this.aid);
			if (fresh.rev >= this.project.rev) this.project = fresh;
			this.retry++;
		} catch (error) {
			toast.error(errorText(error));
		}
	}
	versionAt(which: Slot) {
		return which && this.right ? this.right : this.left;
	}
	target(which: Slot, side: Side = 'both') {
		if (this.mark.saving) return;
		this.slot = this.comparing ? which : 0;
		if (this.audio) this.player.sound = this.slot;
		this.side = this.reference ? side : this.external && this.left.pair ? 'render' : 'both';
		if (this.display === 'blink' && (!this.reference || side !== 'both')) this.blink = which;
		this.loadDraft();
		this.comment = '';
	}
	accepts(which: Slot) {
		return this.reference
			? this.side === 'both' || this.side === (which ? 'reference' : 'render')
			: this.slot === which;
	}
	notesFor(n: number) {
		return this.noteIndex.versions.get(n) ?? [];
	}
	num(c: Comment) {
		return this.noteIndex.numbers.get(c.id) ?? 0;
	}
	notesAt(which: Slot) {
		const v = this.versionAt(which);
		const t = this.player.at(which);
		return this.notesFor(v.n).filter(
			(c) =>
				(!this.author || c.author === this.author) &&
				(!this.mark.data.edit || c.id !== this.mark.data.edit) &&
				(!c.side || c.side === 'both' || c.side === (this.reference && which ? 'reference' : 'render')) &&
				(this.still ||
					(t !== null &&
						(c.end ? t >= c.t - 0.001 && t <= c.end : Math.abs(t - c.t) < 0.65 / (v.fps || 30))))
		);
	}
	setPixelRatio(next: number) {
		if (next === this.dpr || !Number.isFinite(next) || next <= 0) return;
		this.motion.stop();
		// Cameras use CSS pixels, while actual size and saved links use device pixels.
		// Null cameras stay in Fit mode and follow the pane dimensions.
		for (const camera of this.cameras) {
			if (camera) camera.scale *= this.dpr / next;
		}
		this.dpr = next;
	}
	getView(which: Slot) {
		const v = which && this.external ? this.comparisonSize : this.versionAt(which),
			w = v?.w || 1920,
			h = v?.h || 1080;
		const width = this.paneWidth,
			height = this.paneHeight,
			dpr = this.dpr;
		const area = this.detail >= 0 && this.sameSize ? this.areas[this.detail] : null;
		const target = area || { x: 0, y: 0, width: w, height: h };
		const fit = Math.min(width / target.width, height / target.height);
		const c = this.cameras[this.lock ? 0 : which] || {
			x: target.x + target.width / 2,
			y: target.y + target.height / 2,
			scale: fit
		};
		return { ...c, width, height, dpr, w, h };
	}
	pan(which: Slot, x: number, y: number, scale: number) {
		const { w, h } = this.getView(which);
		this.cameras[this.lock ? 0 : which] = {
			x: within(x, 0, w),
			y: within(y, 0, h),
			scale: within(scale, 0.0001, 16 / this.dpr)
		};
	}
	zoom(factor: number, which: Slot = this.slot, at?: Point) {
		if (this.navigation.drag || this.gesturing || this.mark.active || this.mark.sizing || this.probe.dragging || this.customGuides.draft || factor === 1) return;
		this.navigation.zoom(which, factor);
		this.motion.zoom(which, factor, at);
	}
	native() {
		this.navigation.clear();
		for (const i of (this.lock ? [0] : [0, 1]) as Slot[]) {
			const v = this.getView(i);
			this.pan(i, v.x, v.y, 1 / this.dpr);
		}
	}
	fit(index = -1) {
		this.navigation.clear();
		this.cameras = [null, null];
		this.detail = index;
	}
	center(c: Comment, pin?: number) {
		this.motion.stop();
		const pins = pinsOf(c);
		const pts: Point[] =
			pin != null && pins[pin]
				? [[pins[pin].x, pins[pin].y]]
				: [...pins.map((q) => [q.x, q.y] as Point), ...c.draw.flatMap((s) => s.pts)];
		if (!pts.length || !this.still) return;
		const { left, top, right, bottom, cx, cy } = bounds(pts);
		const { w, h, width, height } = this.getView(this.slot);
		const scale = Math.min(
			1 / this.dpr,
			width / ((right - left) * w + 220),
			height / ((bottom - top) * h + 220)
		);
		this.pan(this.slot, cx * w, cy * h, scale);
	}
	pointNote(t: number, end?: number, which = this.slot) {
		const p = this.player;
		p.pause();
		let from = p.onClock(which, t);
		if (from == null || from < 0 || from > p.max) {
			p.setAlignment(false);
			from = t;
			toast.info('Showing the same timestamp. This passage is outside the aligned section.');
		}
		p.clearRange();
		if (end != null) p.range(from, p.onClock(which, end) ?? from);
		p.seek(from);
	}
	restoreTime() {
		const { start, end } = this.mark.data;
		if (start != null && !this.still) this.pointNote(start, end);
	}
	select(c: Comment, pin?: number, origin: 'center' | 'link' | 'canvas' | 'feed' = 'center') {
		if (this.mark.saving) return;
		if (this.external && c.side === 'reference') this.setReference();
		if ((c.v !== this.left.n && c.v !== this.right?.n) || (c.side === 'reference' && this.comparing)) {
			void goto(this.path + '?v=' + c.v + '&c=' + c.id + (this.queue ? '&queue=1' : ''));
			return;
		}
		const i = this.right?.n === c.v || (this.reference && c.side === 'reference') ? 1 : 0;
		this.target(i, c.side || 'both');
		this.mark.show = true;
		this.revealNote = origin === 'center' || origin === 'feed';
		this.comment = c.id;
		if (!this.still && origin !== 'canvas') this.pointNote(c.t, c.end);
		if (this.revealNote) this.center(c, pin);
		if (origin !== 'canvas' || (!this.focus && !this.cinema)) this.open();
		if (origin !== 'feed') {
			this.filter = 'all';
			this.author = '';
			this.noteQuery = '';
		}
		this.lastFocused = c.id;
		this.focusRequest++;
	}
	openByVersion = $derived.by(() => {
		const counts = new Map<number, number>();
		for (const note of this.notes)
			if (note.status === 'open') counts.set(note.v, (counts.get(note.v) || 0) + 1);
		return counts;
	});
	switchVersion(n: number, slot: Slot = this.slot) {
		if (this.comparing) {
			this.compare(slot ? this.left.n : n, slot ? n : this.right!.n, slot);
			return;
		}
		const from = this.left,
			to = this.asset.versions.find((v) => v.n === n);
		if (!to || from.n === n || this.mark.saving || this.mark.active || this.player.dragging) return;
		this.navigation.clear();

		// Keep the workspace mounted. Only the media, timeline and per-version feedback change.
		const old = this.player;
		const next = new Playback(this.asset.versions, to);
		if (!this.still && !still(to)) next.continueFrom(old);
		old.dispose();
		this.mark.finishText();
		this.previousVersion = from.n;
		this.numbers = [n];
		this.player = next;
		this.comment = '';
		this.lastFocused = '';
		if (this.external) {
			this.lock = this.sameSize;
			if (this.display === 'difference' && !this.canDifference) this.display = 'split';
		}
		if (!this.reference) this.side = this.external && to.pair ? 'render' : 'both';
		this.loadDraft();
		if (from.w !== to.w || from.h !== to.h) {
			this.cameras = [null, null];
			this.detail = -1;
		} else if (this.detail >= 0) {
			const name = (from.pair?.areas || from.image?.areas || [])[this.detail]?.label;
			this.detail = this.areas.findIndex((a) => a.label === name);
		}
		this.wake();
		this.updateViewLink();
	}
	adjacent(dir: number, slot: Slot = this.slot) {
		const other = this.comparing ? (slot ? this.left.n : this.right?.n) : undefined;
		return adjacentVersion(this.asset.versions, this.versionAt(slot).n, dir, other);
	}
	stepVersion(dir: number, slot: Slot = this.slot) {
		const next = this.adjacent(dir, slot);
		if (next != null) this.switchVersion(next, slot);
	}
	navigateQueue(step: number) {
		const count = this.queueItems.length;
		if (!count) {
			toast.success('All notes resolved');
			return;
		}
		const index = this.index < 0 ? this.queuePosition + (step < 0 ? -1 : 0) : this.index + step;
		const item = this.queueItems[((index % count) + count) % count];
		this.queue = true;
		if (this.aid === item.asset) {
			const c = this.notes.find((x) => x.id === item.id);
			if (c) {
				this.select(c);
				return;
			}
		}
		void goto('/p/' + this.pid + '/a/' + item.asset + '?v=' + item.v + '&c=' + item.id + '&queue=1');
	}
	goVersion(n: number, t?: number) {
		void goto(this.path + '?v=' + n + (t == null ? '' : '&t=' + t));
	}
	compare(a: number, b: number, slot?: Slot) {
		if (a !== b)
			void goto(
				this.path +
					'/compare?l=' +
					a +
					'&r=' +
					b +
					'&target=' +
					((slot == null ? a === this.version.n : slot === 0) ? 'a' : 'b') +
					'&t=' +
					this.player.clock
			);
	}
	stepAsset(direction: number) {
		const list = this.project.assets;
		const i = list.findIndex((a) => a.id === this.aid);
		if (list.length > 1)
			void goto('/p/' + this.pid + '/a/' + list[(i + direction + list.length) % list.length].id);
	}
	link(c?: Comment) {
		const url = new URL(c || !this.comparing ? this.path : this.path + '/compare', location.origin);
		const q = url.searchParams;
		if (c) {
			q.set('v', String(c.v));
			q.set('c', c.id);
			return url.href;
		}
		if (this.comparing) {
			q.set('l', String(this.left.n));
			q.set('r', String(this.right!.n));
			q.set('target', this.slot ? 'b' : 'a');
			q.set('sound', this.player.sound ? 'b' : 'a');
			if (!this.player.aligned) q.set('offset', String(this.player.offset));
		} else q.set('v', String(this.left.n));
		if (this.side !== 'both') q.set('side', this.side);
		if (this.external?.version) {
			q.set('ref', this.external.aid);
			q.set('rv', String(this.external.version.n));
			const row = this.attachedReferences.find((item) => item.key === this.external?.key);
			if (row) q.set('attachment', row.entry.id);
			if (this.referenceOffset) q.set('refOffset', String(this.referenceOffset));
		} else if (!this.comparing && this.attachedReferences.length) q.set('ref', 'off');
		if (this.double && (!this.external || this.external.version)) {
			q.set('mode', this.display);
			if (this.display === 'wipe') q.set('wipe', String(this.divider));
			if (this.display === 'blink') q.set('show', this.blink ? 'b' : 'a');
		}
		if (!this.still) {
			q.set('t', String(this.player.valid ? this.player.start! : this.player.clock));
			if (this.player.valid) q.set('end', String(this.player.end));
		}
		if (this.cameras[this.lock ? 0 : this.slot]) {
			const v = this.getView(this.slot);
			q.set('view', [v.x, v.y, (v.scale * v.dpr).toFixed(6)].join(','));
		} else if (this.areas[this.detail]) q.set('detail', this.areas[this.detail].label);
		if (this.comment) q.set('c', this.comment);
		return url.href;
	}
	async copy(text = this.link()) {
		try {
			await navigator.clipboard.writeText(text);
			toast.success(
				this.external && !this.external.version && text === this.link()
					? 'Link copied without the local reference'
					: 'Copied to clipboard'
			);
		} catch {
			await askText('Copy text', 'Select and copy this text to your clipboard.', 'Done', text, {
				readOnly: true
			});
		}
	}
	statusPending = $state(false);
	async status(status: Status, n = this.version.n, expected: Status = this.version.status || '') {
		if (this.statusPending) return;
		this.statusPending = true;
		try {
			await api('PATCH', '/api/projects/' + this.pid + '/assets/' + this.aid + '?compact=1', {
				status: status || 'none',
				v: n,
				expected
			});
			if (this.closed) return;
			const id = 'status:' + this.pid + ':' + this.aid + ':' + n;
			const message = 'v' + n + ' · ' + STATUS[status];
			if (status === 'rejected' || status === 'approved')
				toast(message, {
					id,
					duration: 6500,
					action: { label: 'Undo', onClick: () => void this.status(expected, n, status) }
				});
			else toast.success(message, { id });
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			this.statusPending = false;
		}
	}
	lockTime() {
		const p = this.player,
			m = this.mark;
		if (m.saving) return false;
		if (!this.still) {
			p.pause();
			if (!m.dirty && !m.polygon.length) {
				const t = p.at(this.slot, p.valid ? p.start! : p.clock);
				const end = p.valid ? p.at(this.slot, p.end!) : null;
				if (t == null || p.gap(this.slot, t) || (p.valid && (end == null || p.gap(this.slot, end)))) {
					toast.info('Choose a moment inside the target version.');
					return false;
				}
				m.change({ start: t, end: end ?? undefined });
			}
			const t = m.data.start;
			if (t != null && Math.abs((p.at(this.slot) ?? -1) - t) > 0.5 / this.fps) this.restoreTime();
		}
		this.comment = '';
		return true;
	}
	write() {
		if (!this.lockTime()) return;
		this.focus = false;
		this.thread = '';
		this.mark.writing = true;
		void tick().then(() => document.getElementById('comment-draft')?.focus());
	}
	async linkFiles(input: FileDrop, thread = '') {
		const m = this.mark;
		if (!this.owner || this.closed || m.saving || m.active || this.sendingReply) return;
		if (this.linking) return toast.info('Finish the previous file drop first.');
		if (thread && this.thread !== thread) return;
		if (!thread) {
			m.finishText();
			if (!this.lockTime()) return;
			this.focus = false;
			m.writing = true;
		}
		const target = thread || 'note', session = m.draftSession;
		const same = () => !this.closed && (thread ? this.thread === thread : m.draftSession === session);
		const current = () => thread ? this.replyPaths : m.data.localPaths ?? [];
		this.linkHint = null;
		if (input.files.length + input.paths.length > pathLimit) {
			this.linkHint = { target, session, text: 'Link up to ' + pathLimit + ' files at a time.' };
			return;
		}
		const fallback = 'Couldn’t identify the original. In Explorer, use Copy as path and paste it here.';
		this.linking = target;
		try {
			const list = input.files.length
				? (await api<{ paths: (string | null)[] }>('POST', '/api/local-paths', { files: input.files })).paths
				: input.paths;
			if (!same()) return;
			const found = list.filter((item): item is string => !!item);
			if (found.length !== list.length || !found.length)
				this.linkHint = { target, session, text: found.length ? 'Some paths were unavailable. Paste the missing paths here.' : fallback };
			if (!found.length) return;
			const next = localPaths([...new Set([...current(), ...found])]);
			if (!next) {
				this.linkHint = { target, session, text: 'Use up to ' + pathLimit + ' full file paths.' };
				return;
			}
			if (next.length === current().length) return;
			if (thread) this.replyPaths = next;
			else m.setPaths(next);
		} catch {
			if (same()) this.linkHint = { target, session, text: fallback };
		} finally {
			this.linking = '';
		}
	}
	async post() {
		this.mark.finishText();
		const m = this.mark,
			d = m.data;
		if (!m.dirty || m.saving || this.linking === 'note') return;
		const edit = d.edit;
		if (edit) {
			const existing = this.notes.find((c) => c.id === edit);
			if (!existing || (existing.edited || existing.created) !== d.revision) {
				toast.error('The note changed while you were editing. Your draft is still here.');
				return;
			}
		}
		m.saving = true;
		try {
			const note = await api<Comment>(
				edit ? 'PATCH' : 'POST',
				'/api/projects/' + this.pid + '/comments' + (edit ? '/' + edit : ''),
				{
					author: prefs.reviewer.trim() || 'Reviewer',
					asset: this.aid,
					v: this.version.n,
					side: this.side,
					t: d.start ?? 0,
					end: d.end,
					text: d.text.trim(),
					localPaths: this.owner ? d.localPaths ?? [] : undefined,
					draw: d.draw,
					pins: d.pins,
					revision: d.revision
				}
			);
			m.clear();
			this.linkHint = null;
			this.comment = note.id;
			this.noteQuery = '';
			this.lastFocused = note.id;
			this.focusRequest++;
			this.filter = 'all';
			this.author = '';
			if (edit)
				this.project = { ...this.project, comments: this.project.comments.map(c => c.id === note.id ? note : c) };
			else if (!this.project.comments.some((c) => c.id === note.id))
				this.project = { ...this.project, comments: [...this.project.comments, note] };
			toast.success(edit ? 'Saved changes' : 'Note posted');
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			m.saving = false;
		}
	}
	async sendReply(c: Comment) {
		if (this.sendingReply || this.linking || c.id !== this.thread || (!this.reply.trim() && !this.replyPaths.length)) return;
		this.sendingReply = true;
		try {
			await this.change(c, { reply: this.reply.trim(), replyPaths: this.owner ? this.replyPaths : undefined });
		} finally {
			this.sendingReply = false;
		}
	}
	deleting = $state<string[]>([]);
	async deleteNote(c: Comment) {
		if (!this.owner || this.deleting.includes(c.id)) return;
		const path = '/api/projects/' + this.pid + '/comments/' + c.id;
		this.deleting = [...this.deleting, c.id];
		try {
			// guardWrite requires JSON even for DELETE.
			const { undo } = await api<{ undo: string }>('DELETE', path, {});
			if (this.index >= 0) this.queuePosition = this.index;
			this.project = {
				...this.project,
				comments: this.project.comments.filter(note => note.id !== c.id),
				queue: this.queueItems.filter(note => note.id !== c.id)
			};
			if (this.comment === c.id) this.comment = '';
			if (this.lastFocused === c.id) this.lastFocused = '';
			if (this.thread === c.id) this.thread = '';
			if (this.replyTarget === c.id) this.replyTarget = '';
			toast.success('Note deleted · v' + c.v, {
				duration: 12000,
				action: { label: 'Undo', onClick: async () => {
					try {
						const fresh = await api<Project>('POST', path, { undo });
						// A fast undo can coalesce with delete in the event stream.
						if (fresh.rev >= this.project.rev) this.project = fresh;
						toast.success('Note restored');
					} catch (e) {
						toast.error(errorText(e));
					}
				} }
			});
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			this.deleting = this.deleting.filter(id => id !== c.id);
		}
	}
	async change(c: Comment, body: Record<string, unknown>) {
		try {
			const updated = await api<Comment>(
				'PATCH', '/api/projects/' + this.pid + '/comments/' + c.id,
				{ ...body, author: prefs.reviewer.trim() || 'Reviewer' }
			);
			if (body && 'reply' in body) {
				if (updated?.id === c.id)
					this.project = { ...this.project, comments: this.project.comments.map(note => note.id === c.id ? updated : note) };
				this.reply = '';
				this.replyPaths = [];
				this.linkHint = null;
				this.thread = '';
				this.replyTarget = '';
				toast.success('Reply posted');
			}
			if (body?.status && updated?.id === c.id && updated.status === body.status) {
				// The server has committed the patch. Do not wait for the project stream to reflect it.
				this.project = { ...this.project, comments: this.project.comments.map(note =>
					note.id === c.id ? updated : note) };
			}
			if (body?.status) toast.success(body.status === 'resolved' ? 'Resolved' : 'Reopened');
		} catch (e) {
			toast.error(errorText(e));
		}
	}
	async fullscreen() {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await document.documentElement.requestFullscreen();
		} catch {
			this.focus = !this.focus;
		}
	}
	keys(e: KeyboardEvent) {
		const magnification = mediaZoomKey(e);
		if (magnification) e.preventDefault();
		if (this.movingTools || this.customGuides.draft) return;
		if (lab && this.idle && e.key === 'Tab') this.wake();
		if (
			this.closed ||
			this.unavailable ||
			app.dialog ||
			(e.defaultPrevented && !magnification) ||
			// Browsing a compact tool strip with the mouse shouldn't block playback
			// or drawing shortcuts. Focused tools and settings keep their own keys.
			(e.target instanceof Element && e.target.closest('[data-tool-flyout]')) ||
			(e.key === 'Escape' && document.querySelector('[data-tool-flyout]')) ||
			document.querySelector(
				'[data-slot=context-menu-content],[data-slot=dropdown-menu-content],[data-slot=popover-content]:not([data-tool-flyout]),[data-slot=select-content],[role=alertdialog],[role=dialog]:not([data-tool-flyout]),[data-tool-flyout] [data-advanced]'
			)
		)
			return;
		const k = e.key.toLowerCase(),
			ctrl = e.ctrlKey || e.metaKey,
			m = this.mark,
			p = this.player;
		if (this.probe.dragging || (this.probe.active && k === 'escape')) {
			if (k === 'escape') {
				e.preventDefault();
				this.probe.clear();
			}
			return;
		}
		if (m.sizing || m.labelDrag || m.selectionDrag) {
			if (k === 'escape') {
				e.preventDefault();
				m.cancel();
			}
			return;
		}
		if (
			(e.target as HTMLElement)?.closest(
				'[data-slot=slider],[role=combobox],[role=separator],[role=tablist],[data-slot=toggle-group]'
			) &&
			/^(arrow|home|end|page)/.test(k)
		)
			return;
		if (typing(e)) {
			if (
				e.key === 'Escape' &&
				e.target instanceof HTMLElement &&
				(e.target.id === 'comment-draft' || e.target.closest('[data-compose]'))
			) {
				e.preventDefault();
				m.writing = false;
				e.target.blur();
			}
			return;
		}
		if ((e.target as HTMLElement)?.closest('button,a,summary') && (k === 'enter' || k === ' ')) return;
		if (k === 'escape') {
			if (this.navigation.drag || this.moving) {
				this.navigation.clear();
				return;
			}
			if (m.cancel()) return;
			if (this.inspecting) {
				this.clearAids();
				return;
			}
			if (m.writing) m.writing = false;
			else if (m.selected.length) m.selected = [];
			else if (this.thread) this.thread = '';
			else if (this.focus) this.focus = false;
			else if (this.theater) this.theater = false;
			else if (this.visible('filmstrip') && this.layout.filmstrip === 'auto') this.toggle('filmstrip', false);
			else if (this.notesOpen && this.layout.notes !== 'pinned') this.notesOpen = false;
			else if (m.tool !== 'select') m.choose('select');
			else if (this.external) this.setReference();
			else if (p.valid) p.clearRange();
			return;
		}
		if (magnification) {
			if (this.audio) p.setZoom(p.zoom * magnification);
			else this.zoom(magnification);
			this.wake();
			return;
		}
		if (ctrl) {
			if (k === 'z') {
				e.preventDefault();
				if (e.shiftKey) m.redo();
				else m.undo();
			}
			if (k === 'd' && m.selected.length) {
				e.preventDefault();
				m.duplicate();
			}
			return;
		}
		if (e.altKey) {
			if (!ctrl && !this.audio && m.brushEnabled && (e.code === 'BracketLeft' || e.code === 'BracketRight' || k === '[' || k === ']')) {
				e.preventDefault();
				m.stepBrush((e.code === 'BracketLeft' || k === '[' ? -1 : 1) * (e.shiftKey ? 5 : 1));
				this.wake();
			}
			return;
		}
		if (this.aids && !m.active && k === 'q' && !e.shiftKey) {
			e.preventDefault();
			if (!e.repeat) {
				prefs.labGuides.snap = !prefs.labGuides.snap;
				toast('Smart snapping ' + (prefs.labGuides.snap ? 'on' : 'off'), { id: 'snap', duration: 900 });
				this.wake();
			}
			return;
		}
		if (this.aids && e.shiftKey && (k === 'g' || k === 'd')) {
			e.preventDefault();
			if (e.repeat) return;
			if (k === 'g') this.guide = nextGuide(this.guide);
			else this.grayscale = !this.grayscale;
			this.wake();
			return;
		}
		const dx = k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0,
			dy = k === 'arrowup' ? -1 : k === 'arrowdown' ? 1 : 0;
		if (m.selected.length && (dx || dy)) {
			const n = e.shiftKey ? 10 : 1;
			m.nudge((dx * n) / (this.version.w || 1920), (dy * n) / (this.version.h || 1080));
		} else if (k === 'delete' || k === 'backspace') m.remove();
		else if (k === 'enter' && m.polygon.length) m.finishPolygon();
		else if (lab && k === 'enter' && m.show && m.selected.length === 1 &&
			m.selectedShapes[0]?.tool === 'text' && !m.active && this.lockTime()) {
			const label = m.selectedShapes[0], view = this.getView(this.slot);
			m.startText(this.slot, label.pts[0], view.w * view.scale, view.h * view.scale, label);
		}
		else if (k === 'c') this.write();
		else if (k === 'f') void this.fullscreen();
		else if (k === 't' && e.shiftKey && !this.still && !this.audio) this.toggleTheater();
		else if (k === 'm' && e.shiftKey && !this.still) prefs.muted = !prefs.muted;
		else if (
			!this.still &&
			(k === '>' || k === '<' || (e.shiftKey && ['Period', 'Comma', 'KeyR'].includes(e.code)))
		) {
			prefs.rate = stepRate(
				prefs.rate,
				k === 'r' || e.code === 'KeyR' ? 0 : k === '<' || e.code === 'Comma' ? -1 : 1
			);
			if (this.focus || this.layout.transport === 'hidden')
				toast(prefs.rate + '× speed', { id: 'rate', duration: 1000 });
		} else if (k === 'tab') return;
		else if (k === '\\') this.focus = !this.focus;
		else if (k === '[' || k === ']' || k === '{' || k === '}') {
			const step = k === '[' || k === '{' ? -1 : 1;
			if (this.queue || e.shiftKey) this.navigateQueue(step);
			else this.stepVersion(step);
		} else if (k === 'm') m.show = !m.show;
		else if (k === 's' && !e.repeat && this.alternate != null && (!this.double || e.shiftKey))
			this.switchVersion(this.alternate);
		else if (k === 's' && !e.repeat && this.double) {
			if (this.audio) this.target(this.slot ? 0 : 1);
			else {
				this.display = 'blink';
				this.blink = this.blink ? 0 : 1;
			}
		} else if (k === '0') {
			if (this.audio) p.setZoom(1);
			else this.fit();
		} else if (k === '1' && !this.audio) this.native();
		else if (k === '-' || k === '=' || k === '+') {
			const by = k === '-' ? 0.8 : 1.25;
			if (this.audio) p.setZoom(p.zoom * by);
			else this.zoom(by);
		} else if (this.still && dx) this.stepAsset(dx);
		else if (this.still && (k === ',' || k === '.') && this.areas.length)
			this.fit(
				((this.detail + 1 + (k === ',' ? -1 : 1) + this.areas.length + 1) % (this.areas.length + 1)) - 1
			);
		else if (!this.still && k === ' ') {
			if (!e.repeat) p.toggle();
		} else if (!this.still && dx) p.step(dx * (e.shiftKey ? 10 : 1), this.fps);
		else if (!this.still && k === 'i') p.mark('start');
		else if (!this.still && k === 'o' && (e.shiftKey || this.audio || p.start != null)) p.mark('end');
		else if (!this.still && k === 'k') p.pause();
		else if (!this.still && k === 'j') p.play(true);
		else if (!this.still && k === 'l') p.play();
		else if (!this.audio && shortcuts[k]) {
			this.theater = false;
			m.choose(shortcuts[k]!);
			if (!this.visible('tools')) this.toggle('tools', true);
		} else return;
		this.wake();
		e.preventDefault();
	}
}
