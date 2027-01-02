<script lang="ts">
	import { displayScale } from '#lib/client/display-scale.js';
	import { frameIndex } from '#lib/client/note-index.js';
	import TaskProgress from '../app/TaskProgress.svelte';
	import CanvasText from './CanvasText.svelte';
	import LabelGrips from './LabelGrips.svelte';
	import BrushCursor from './BrushCursor.svelte';
	import FrameGuides from './FrameGuides.svelte';
	import SnapHints from './SnapHints.svelte';
	import type { SmartSnap } from '#lib/client/smart-snap.svelte.js';
	import ProbeReadout from './ProbeReadout.svelte';
	import { sizeGesture } from '#lib/client/brush-sizing.js';
	import { lab } from '#lib/client/channel.js';
	import { navigationIcon, symbols } from '#lib/client/tool-icons.js';
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { canvasCursor, pointerIntent, wheelFactor } from '#lib/client/navigation.js';
	import { untrack } from 'svelte';
	import { findMark } from '#lib/client/geometry.js';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import PictureMenu from './PictureMenu.svelte';
	import SourceRecovery from './SourceRecovery.svelte';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { drawShapes, paintPin, strokeWidth } from '#lib/marks.js';
	import { pinLabel, pinsOf, type Point, type Comment } from '#lib/types.js';
	import { media, userColor } from '#lib/client/util.js';
	import { ImageTiles } from '#lib/client/image-tiles.js';
	import { boxOf, distance, point, hit } from '#lib/client/geometry.js';
	import Player from './Player.svelte';
	let { r, i }: { r: Review; i: Slot } = $props();
	const v = $derived(r.versionAt(i)),
		m = $derived(r.mark),
		view = $derived(r.getView(i));
	const track = $derived(r.player.tracks[i]);
	const source = $derived(
		media(r.pid, r.aid, i && r.reference ? v.pair!.reference : v.file).replace(/\.[^.]+$/, '')
	);
	const pyramid = $derived(v.pair || v.image);
	const W = $derived(view.w * view.scale),
		H = $derived(view.h * view.scale);
	const x0 = $derived(view.width / 2 - view.x * view.scale),
		y0 = $derived(view.height / 2 - view.y * view.scale);
	const gap = $derived(!r.still ? r.player.gap(i) : '');
	const relevant = $derived(r.accepts(i));
	const eligible = $derived(
		r
			.notesFor(v.n)
			.filter(
				(c) =>
					(!r.author || c.author === r.author) &&
					(c.status === r.filter || r.filter === 'all' || r.comment === c.id) &&
					c.id !== m.data.edit &&
					(!c.side || c.side === 'both' || c.side === (r.reference && i ? 'reference' : 'render'))
			)
	);
	const atFrame = $derived(frameIndex(eligible, v.fps || 30));
	const visible = $derived.by(() => {
		if (r.still) return eligible;
		const t = r.player.at(i);
		return t == null ? [] : atFrame(t);
	});
	const drafting = $derived(
		relevant &&
			(r.still ||
				m.data.start == null ||
				Math.abs((r.player.at(i) ?? -1) - m.data.start) < 0.65 / (v.fps || 30))
	);
	const mode = $derived(m.tool);
	let snap = $state.raw<SmartSnap | null>(null);
	$effect(() => {
		// Both ruler drags and markup use the marks actually shown in this pane.
		const slot = i;
		r.snapMarks[slot] = () => {
			if (!m.show || gap || v.unavailable || track.error) return { shapes: [], pins: [] };
			const shapes = visible.flatMap(c => c.draw);
			const pins = visible.flatMap(c => pinsOf(c));
			if (drafting) {
				shapes.push(...m.data.draw.filter(s => !editing || s.id !== m.inline?.id));
				pins.push(...m.data.pins);
			}
			return { shapes, pins };
		};
		return () => { delete r.snapMarks[slot]; };
	});
	$effect(() => { if (!m.active) snap = null; });
	const cue = $derived(r.navigationCue?.slot === i ? r.navigationCue.icon : null);
	let hover = $state.raw<{ at: Point; pressure?: number } | null>(null);
	let menuOpen = $state(false);
	let contextAt = $state<Point>([0.5, 0.5]);
	const Icon = $derived(cue ? navigationIcon(cue) : symbols[mode]);
	const editing = $derived(m.inline?.slot === i);
	const canDraw = $derived(!gap && !v.unavailable && !track.error && !m.saving);
	const picked = $derived(lab && canDraw && drafting && m.show && !m.inline && mode === 'select' &&
		m.selected.length === 1 && m.selectedShapes[0]?.tool === 'text' &&
		!r.player.playing && !r.probing && !menuOpen && !app.dialog && !r.gesturing && !cue &&
		(!m.labelDrag || m.labelDrag.slot === i) ? m.selectedShapes[0] : null);
	const sizing = $derived(m.sizing?.slot === i ? m.sizing : null);
	const onPicture = $derived(hover && hover.at[0] >= x0 && hover.at[0] <= x0 + W &&
		hover.at[1] >= y0 && hover.at[1] <= y0 + H && hover.at[0] >= 0 && hover.at[0] < view.width &&
		hover.at[1] >= 0 && hover.at[1] < view.height ? hover.at : null);
	const tipAt = $derived(m.brushEnabled && !r.probing && !cue && !menuOpen && !app.dialog && canDraw &&
		!r.animatingCanvas && !r.gesturing && !m.inline && (!r.idle || !r.player.playing)
		? sizing?.at ?? onPicture : null);
	const diameter = $derived(!tipAt ? 0 : mode === 'trim' ? m.brushWidth :
		strokeWidth(W, m.brushWidth, mode, m.active && prefs.pressure ? hover?.pressure : undefined));
	const canMove = $derived(mode === 'select' && canDraw && drafting && m.show && !m.inline &&
		!r.player.playing && !r.probing && !menuOpen && !app.dialog && !r.gesturing && !cue);
	const movable = $derived(canMove && !m.active && m.selected.length > 0 && onPicture &&
		m.selected.includes(draftMark(norm(onPicture)) ?? ''));
	const cursor = $derived(m.selectionDrag?.slot === i ? 'grabbing' :
		m.labelDrag ? m.labelDrag.action === 'move' ? 'grabbing' : 'ew-resize' :
		movable ? 'move' : tipAt ? 'none' : r.probing && !cue ? 'crosshair' : canvasCursor(mode, cue));
	const badgeTransform = $derived.by(() => {
		if (!onPicture || tipAt) return '';
		const [x, y] = onPicture;
		const gap = 13;
		const dx = x + gap + 28 > view.width ? -gap - 24 : gap;
		const dy = y + gap + 28 > view.height ? -gap - 24 : gap;
		return 'translate3d(' + Math.round(x + dx) + 'px,' + Math.round(y + dy) + 'px,0)';
	});
	function indicate(e: PointerEvent | WheelEvent, x: number, y: number) {
		const type = 'pointerType' in e ? e.pointerType : 'mouse';
		hover = type === 'touch' ? null : {
			at: [x, y], pressure: type === 'pen' && 'pressure' in e ? e.pressure : undefined
		};
	}
	let pixels = $state<HTMLCanvasElement>(),
		ink = $state<HTMLCanvasElement>(),
		live = $state<HTMLCanvasElement>();
	let renderer = $state.raw<ImageTiles>(),
		status = $state<'loading' | 'ready' | 'error'>('loading');
	let tap: { id: number; x: number; y: number; mark?: string; note?: Comment; shift: boolean; play: boolean; movable: boolean } | undefined;
	const fingers = new Map<number, Point>();
	let pinch: { distance: number; cx: number; cy: number; scale: number } | null = null;

	$effect(() => {
		if (m.selectionDrag?.slot === i && !canMove) m.cancel();
	});
	$effect(() => {
		if (lab && sizing && (!m.brushEnabled || !canDraw || app.dialog)) m.cancel();
	});

	$effect(() => {
		const slot = i;
		void v.n;
		return () => untrack(() => cancelInteraction(slot));
	});

	$effect(() => {
		const py = pyramid,
			base = source,
			w = v.w!,
			h = v.h!;
		void r.retry;
		if (!pixels || !py || v.unavailable) return;
		status = 'loading';
		const tiles = new ImageTiles(pixels, { base, w, h, tile: py.tile, levels: py.levels }, (s) => (status = s));
		renderer = tiles;
		return () => tiles.dispose();
	});
	$effect(() => {
		renderer?.update(view, r.animatingCanvas);
	});
	function canvas(el: HTMLCanvasElement) {
		const { dpr, width, height } = view;
		const w = Math.round(width * dpr),
			h = Math.round(height * dpr);
		if (el.width !== w) el.width = w;
		if (el.height !== h) el.height = h;
		const ctx = el.getContext('2d')!;
		ctx.resetTransform();
		ctx.clearRect(0, 0, w, h);
		const dx = x0 * dpr, dy = y0 * dpr;
		if (r.animatingCanvas || !r.still) ctx.setTransform(dpr, 0, 0, dpr, dx, dy);
		else ctx.setTransform(dpr, 0, 0, dpr, Math.round(dx), Math.round(dy));
		return ctx;
	}
	function note(ctx: CanvasRenderingContext2D, c: Comment, n: number) {
		ctx.save();
		if (c.status === 'resolved' && r.comment !== c.id) ctx.globalAlpha = 0.6;
		drawShapes(ctx, c.draw, W, H);
		const pins = pinsOf(c);
		for (const [idx, q] of pins.entries()) {
			paintPin(
				ctx,
				q.x * W,
				q.y * H,
				pinLabel(n, idx, pins.length),
				userColor(c.author),
				r.comment === c.id ? 14 : 11
			);
			if (r.comment === c.id) {
				ctx.beginPath();
				ctx.arc(q.x * W, q.y * H, 17, 0, 2 * Math.PI);
				ctx.lineWidth = 3;
				ctx.strokeStyle = prefs.accent === 'blue' ? '#4285ed' : '#eeeeee';
				ctx.stroke();
			}
		}
		ctx.restore();
	}
	let hasInk = false, hasLive = false;
	function draw() {
		if (!ink) return;
		const needed = m.show && (visible.length > 0 || (drafting && !!(m.data.draw.length || m.data.pins.length)));
		if (!needed && !hasInk) return;
		hasInk = needed;
		const ctx = canvas(ink);
		if (!needed) return;
		for (const c of visible) note(ctx, c, r.num(c));
		if (!drafting) return;
		drawShapes(ctx, editing ? m.data.draw.filter((s) => s.id !== m.inline?.id) : m.data.draw, W, H);
		m.data.pins.forEach((q, j) =>
			paintPin(
				ctx,
				q.x * W,
				q.y * H,
				String.fromCharCode(97 + j),
				'#eeeeee',
				m.selected.includes(q.id!) ? 14 : 11
			)
		);
		for (const s of m.selectedShapes) {
			const corners = boxOf(s, W, H);
			ctx.save();
			ctx.beginPath();
			for (const [x, y] of corners) ctx.lineTo(x * W, y * H);
			ctx.closePath();
			ctx.strokeStyle = '#141414';
			ctx.lineWidth = 2;
			ctx.stroke();
			ctx.setLineDash([5, 3]);
			ctx.strokeStyle = '#fff';
			ctx.lineWidth = 1.5;
			ctx.stroke();
			ctx.restore();
		}
	}
	$effect(() => {
		void ink;
		void view;
		void visible;
		void r.comment;
		void prefs.accent;
		void m.show;
		void editing;
		void m.inline;
		void m.data.draw;
		void m.data.pins;
		void m.selected;
		void m.selectedShapes;
		void drafting;
		if (r.animatingCanvas) return untrack(draw);
		const id = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(id);
	});
	$effect(() => {
		const el = live,
			preview = m.preview,
			pos = r.cursor;
		void view;
		if (!el) return;
		const show = m.show && drafting,
			guide = r.reference && r.display === 'split' && !tipAt && pos;
		const paint = () => {
			const needed = !!((show && preview) || guide);
			if (!needed && !hasLive) return;
			hasLive = needed;
			const ctx = canvas(el);
			if (show && preview) drawShapes(ctx, [preview], W, H);
			if (guide) {
				const x = guide[0] * W,
					y = guide[1] * H;
				ctx.beginPath();
				ctx.arc(x, y, 5, 0, 2 * Math.PI);
				ctx.strokeStyle = '#141414c2';
				ctx.lineWidth = 2.5;
				ctx.stroke();
				ctx.lineWidth = 1;
				ctx.strokeStyle = 'white';
				ctx.stroke();
			}
		};
		if (r.animatingCanvas) return untrack(paint);
		const id = requestAnimationFrame(paint);
		return () => cancelAnimationFrame(id);
	});
	function coords(e: PointerEvent | WheelEvent | MouseEvent): Point {
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		return [(e.clientX - box.left) * displayScale(), (e.clientY - box.top) * displayScale()];
	}
	function norm([x, y]: Point) {
		return point((x - x0) / W, (y - y0) / H);
	}
	function draftMark(p: Point) {
		return drafting && m.show ? findMark(p, m.data.draw, m.data.pins, W, H) : undefined;
	}
	function selectAt(e: PointerEvent, p: Point, inside: boolean) {
		const mark = inside ? draftMark(p) : undefined;
		const note = !mark && inside && m.show
			? visible.findLast((q) =>
				pinsOf(q).some((pin) => distance(p, [pin.x, pin.y], W, H) < 16) ||
				q.draw.some((s) => hit(p, s, W, H))
			)
			: undefined;
		tap = { id: e.pointerId, x: e.clientX, y: e.clientY, shift: e.shiftKey, mark, note,
			play: inside && !r.still && !r.audio && !m.selected.length && !m.dirty && !m.writing &&
				!e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey,
			movable: canMove && !e.shiftKey && !!mark && m.selected.includes(mark) };
	}
	// Only a press on an already selected draft mark can become a move.
	// Crossing a mark while dragging empty canvas never changes it.
	function startDrag(e: PointerEvent) {
		const start = tap;
		if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 4) return;
		tap = undefined;
		if (!start.movable || !start.mark || !canMove || !m.selected.includes(start.mark) || !r.lockTime()) return;
		const drag = m.startMove(i, start, W, H);
		if (!drag) return;
		r.cursor = null;
		snap = r.snapper(i, e, drag.members);
	}
	function editLabel() {
		if (!picked || m.active || !r.lockTime()) return;
		m.startText(i, picked.pts[0], W, H, picked);
	}
	function doubleClick(e: MouseEvent) {
		if (mode === 'polygon') m.finishPolygon();
		else if (picked && hit(norm(coords(e)), picked, W, H) && !(e.target as Element).closest('[data-label-grip]'))
			editLabel();
	}
	function drawTo(e: PointerEvent, pos: Point) {
		const straight = e.ctrlKey || e.metaKey;
		if (!snap && mode === 'pen' && straight && !m.straightStroke) snap = r.snapper(i,e);
		const p = norm(pos);
		// Explicit Shift constraints win over proximity snapping.
		const end = snap?.point(p, e.altKey || (mode !== 'pin' && e.shiftKey)) ?? p;
		m.move(end, W, H, e.shiftKey, e.pointerType === 'pen' ? e.pressure : undefined, straight);
	}
	function pressed(e: PointerEvent) {
		r.motion.stop();
		const intent = pointerIntent(e.button, mode);
		if (e.button === 1) e.preventDefault();
		if (!canDraw || menuOpen || m.sizing || m.labelDrag) return;
		if (m.selectionDrag && (m.selectionDrag.slot !== i || e.pointerType !== 'touch')) return;
		if (!fingers.size && r.probeStart(i, e)) return;
		if (e.button === 2 || e.pointerType === 'touch') contextAt = norm(coords(e));
		if (intent === 'ignore' || (e.ctrlKey && e.button === 0 && /Mac/.test(navigator.platform))) return;
		if (m.inline && e.button === 0) {
			m.finishText();
			return;
		}
		const el = e.currentTarget as HTMLElement;
		el.setPointerCapture(e.pointerId);
		const pos = coords(e),
			p = norm(pos);
		fingers.set(e.pointerId, pos);
		if (fingers.size === 2) {
			m.cancel();
			tap = undefined;
			r.navigation.clear(i);
			r.gesturing = true;
			const [a, b] = Array.from(fingers.values());
			pinch = {
				distance: distance(a, b, 1, 1) || 1,
				cx: view.x + (a[0] + b[0] - view.width) / 2 / view.scale,
				cy: view.y + (a[1] + b[1] - view.height) / 2 / view.scale,
				scale: view.scale
			};
			return;
		}
		if (fingers.size > 1) return;
		snap = null;
		r.navigation.clear(i);
		indicate(e, pos[0], pos[1]);
		if (intent === 'pan') {
			r.cursor = null;
			r.navigation.start(i, e, view);
			return;
		}
		if (intent === 'zoom') {
			r.zoom(e.shiftKey || e.altKey ? 0.5 : 2, i, pos);
			return;
		}
		const inside = pos[0] >= x0 && pos[0] <= x0 + W && pos[1] >= y0 && pos[1] <= y0 + H;
		if (intent === 'select') {
			const grip = (e.target as Element).closest<HTMLElement>('[data-label-grip]')?.dataset.labelGrip;
			if (picked && (grip === 'move' || grip === 'size' || grip === 'turn')) {
				e.preventDefault();
				r.cursor = null;
				if (r.lockTime()) {
					if (grip !== 'size') snap = r.snapper(i,e,picked);
					m.startLabel(i, picked, grip, e, W, H);
				}
				return;
			}
			selectAt(e, p, inside);
			return;
		}
		if (!inside) return;
		if (m.brushEnabled && sizeGesture(e, prefs.labSizeKey)) {
			e.preventDefault();
			r.cursor = null;
			m.startSizing(i, e.pointerId, pos, e.clientX);
			return;
		}
		if (!relevant) {
			if (m.dirty || m.polygon.length) {
				r.write();
				return;
			}
			r.target(i, r.reference ? (i ? 'reference' : 'render') : 'both');
		}
		if (!r.lockTime()) return;
		if (mode === 'text') {
			// The trigger is focusable. Keep focus on the in-frame textarea instead.
			e.preventDefault();
			const label = m.data.draw.findLast((s) => s.tool === 'text' && hit(p, s, W, H));
			if (lab && label && m.show && drafting) {
				snap = r.snapper(i,e,label);
				m.startLabel(i, label, 'move', e, W, H);
			} else {
				const anchor = label || e.altKey ? p : r.snapper(i,e)?.point(p) ?? p;
				m.startText(i, anchor, W, H, label);
			}
			return;
		}
		const straight = e.ctrlKey || e.metaKey;
		if (mode === 'pin' || mode === 'line' || mode === 'arrow' || mode === 'rect' || mode === 'ellipse' ||
			mode === 'polygon' || (mode === 'pen' && straight)) snap = r.snapper(i,e);
		const anchor = snap?.point(p,e.altKey) ?? p;
		// The start and end have independent attraction radii.
		snap?.clear();
		m.begin(anchor, W, H, e.pointerType === 'pen' ? e.pressure : undefined, straight);
	}
	function moved(e: PointerEvent) {
		if (m.labelDrag) {
			if (m.labelDrag.slot === i && m.labelDrag.id === e.pointerId) {
				if (e.buttons === 1) m.adjustLabel(e,snap);
				else m.cancel();
			}
			return;
		}
		// Resizing is anchored to the initial press. No layout read, tracking
		// cursor or toolbar update is needed for the intermediate positions.
		if (m.sizing) {
			if (sizing?.id === e.pointerId) {
				if (e.buttons === 1) m.adjustBrush(e.clientX);
				else m.cancel();
			}
			return;
		}
		if (r.probe.update(i, e, view)) return;
		const pos = coords(e);
		indicate(e, pos[0], pos[1]);
		if (tap?.id === e.pointerId) {
			if (e.buttons !== 1) tap = undefined;
			else startDrag(e);
		}
		if (fingers.has(e.pointerId)) fingers.set(e.pointerId, pos);
		if (m.selectionDrag) {
			if (m.selectionDrag.slot === i && m.selectionDrag.id === e.pointerId) {
				if (e.buttons === 1) m.moveSelection(e, snap);
				else m.cancel();
			}
			return;
		}
		if (pinch && fingers.size >= 2) {
			const [a, b] = Array.from(fingers.values());
			const s = (pinch.scale * distance(a, b, 1, 1)) / pinch.distance;
			if (s > 0)
				r.pan(
					i,
					pinch.cx - (a[0] + b[0] - view.width) / 2 / s,
					pinch.cy - (a[1] + b[1] - view.height) / 2 / s,
					s
				);
		} else if (r.navigation.drag) {
			const camera = r.navigation.move(i, e);
			if (camera) r.pan(i, camera.x, camera.y, camera.scale);
		} else if (fingers.has(e.pointerId) && m.active) {
			drawTo(e,pos);
		} else if (r.reference && r.display === 'split' && !m.active) r.cursor = norm(pos);
	}
	function release(e: PointerEvent, cancel = false) {
		if (r.probe.update(i, e, view, !r.still || status === 'ready')) {
			if (!cancel) indicate(e, ...coords(e));
			return;
		}
		if (!fingers.delete(e.pointerId)) return;
		if (cancel) hover = null;
		if (!cancel && e.button === 0 && !e.buttons) startDrag(e);
		if (m.selectionDrag?.slot === i && m.selectionDrag.id === e.pointerId) {
			if (cancel || e.button !== 0 || e.buttons) m.cancel();
			else m.moveSelection(e, snap, true);
			return;
		}
		if (m.labelDrag?.slot === i && m.labelDrag.id === e.pointerId) {
			hover = null;
			if (cancel || e.button !== 0 || e.buttons) m.cancel();
			else m.finishLabel(e,snap);
			return;
		}
		if (sizing?.id === e.pointerId) {
			if (cancel || e.button !== 0 || e.buttons) m.cancel();
			else {
				m.adjustBrush(e.clientX, true);
				indicate(e, ...coords(e));
			}
			return;
		}
		if (r.navigation.end(i, e.pointerId, cancel ? undefined : e)) return;
		if (pinch) {
			if (fingers.size < 2) {
				pinch = null;
				r.gesturing = false;
			}
			return;
		}
		if (tap?.id === e.pointerId) {
			const hit = tap;
			tap = undefined;
			if (cancel || e.button !== 0 || mode !== 'select' ||
				Math.hypot(e.clientX - hit.x, e.clientY - hit.y) > 4) return;
			m.selectMark(hit.mark, hit.shift);
			if (hit.note) r.select(hit.note, undefined, 'canvas');
			else if (hit.play && !hit.mark && canDraw && !menuOpen && !r.probing && !r.gesturing) r.player.toggle();
			return;
		}
		if (m.active) {
			if (cancel) m.cancel();
			else {
				drawTo(e,coords(e));
				m.end();
			}
		}
	}
	function cancelInteraction(slot: Slot) {
		snap = null;
		r.navigation.clear(slot);
		if (r.probe.reading?.slot === slot || r.probe.armed) r.probe.clear();
		hover = null;
		if (m.sizing?.slot === slot) m.cancel();
		if (pinch) r.gesturing = false;
		if (fingers.size && m.active) m.cancel();
		tap = undefined;
		fingers.clear();
		pinch = null;
	}
	function menuChanged(open: boolean) {
		menuOpen = open;
		if (!open) return;
		cancelInteraction(i);
		if (!r.still) r.player.pause();
		const id = draftMark(contextAt);
		if (id && !m.selected.includes(id)) {
			m.choose('select');
			m.select([id]);
		} else if (prefs.labContext && !id && drafting && m.tool === 'select') m.select([]);
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		if (menuOpen || m.sizing || !e.deltaY) return;
		const pos = coords(e);
		indicate(e, pos[0], pos[1]);
		r.zoom(wheelFactor(e.deltaY, e.deltaMode), i, pos);
	}
</script>

<svelte:window onblur={() => cancelInteraction(i)} />
<ContextMenu.Root open={menuOpen} onOpenChange={menuChanged}>
	<ContextMenu.Trigger disabled={!canDraw || editing} class="artwork-context">
		<div
			class="surface"
			data-picture-ready={r.still ? String(status === 'ready') : undefined}
			style:cursor
			role="group"
			aria-label={i && r.reference ? v.pair?.name || v.name : v.name}
			onpointerdown={pressed}
			onpointermove={moved}
			onpointerup={(e) => release(e)}
			onpointercancel={(e) => release(e, true)}
			onlostpointercapture={(e) => release(e, true)}
			onauxclick={(e) => { if (e.button === 1) e.preventDefault(); }}
			onpointerleave={() => {
				r.cursor = null;
				r.navigation.hideZoom(i);
				hover = null;
			}}
			oncontextmenu={(e) => {
				if (!canDraw) return;
				contextAt = e.clientX || e.clientY ? norm(coords(e)) : [0.5, 0.5];
			}}
			onwheel={wheel}
			ondblclick={doubleClick}
		>
			{#if r.still}<canvas data-probe-source bind:this={pixels} style:filter={r.aids && r.grayscale ? 'grayscale(1)' : undefined}></canvas>
			{:else}
				<div
					class="video"
					style:transform={'translate3d(' + x0 + 'px,' + y0 + 'px,0)'}
					style:width={W + 'px'}
					style:height={H + 'px'}
				>
					<Player {r} {i} />
				</div>
			{/if}
			{#if r.aids && r.guide !== 'off' && !gap && !v.unavailable && !track.error}
				<FrameGuides {view} guide={r.guide} grid={r.grid} settings={prefs.labGuides} />
			{/if}
			<canvas bind:this={ink}></canvas>
			<canvas bind:this={live}></canvas>
			{#if snap && m.active && r.aids}<SnapHints {snap} {view} />{/if}
			{#if r.aids && !r.rulers && r.probe.active}<ProbeReadout {r} {i} {view} />{/if}
			{#if picked}
				<LabelGrips {m} label={picked} {x0} {y0} {W} {H} aligned={snap?.angle != null}
					paneWidth={view.width} paneHeight={view.height} edit={editLabel} />
			{/if}
			{#if editing && drafting && m.inline}
				<CanvasText {m} {x0} {y0} {W} {H} paneWidth={view.width} paneHeight={view.height} />
			{/if}
			{#if tipAt}
				<BrushCursor at={tipAt} {diameter} tip={m.currentStyle} color={m.color}
					size={sizing?.value} erase={mode === 'trim'} paneWidth={view.width} paneHeight={view.height} />
			{/if}
			<span
				class="tool-pointer"
				class:quiet={!canDraw || menuOpen || r.probing || !!m.sizing || !!m.labelDrag || !!m.selectionDrag || !!movable ||
					(!cue && (!!m.inline || r.player.playing || r.gesturing))}
				hidden={(!cue && mode === 'select') || !!tipAt || !onPicture}
				style:transform={badgeTransform}
				aria-hidden="true"
				data-cursor={cue ?? mode}
				style:--chosen={m.color}
			>
				<Icon />{#if !cue && !['hand', 'select', 'zoom', 'eraser', 'trim'].includes(mode)}<i></i>{/if}
			</span>
			{#if gap}<div class="gap">{gap}</div>
			{:else if v.unavailable || track.error || (r.still && status === 'error')}
				<div
					class="gap problem"
					onpointerdown={(e) => e.stopPropagation()}
					role="group"
					aria-label="Media error"
				>
					<strong>
						{v.unavailable ? 'Source missing or changed' : track.error || 'Could not load this area'}
					</strong>
					<SourceRecovery {r} {i} />
				</div>
			{:else if r.still ? status === 'loading' : track.waiting}
				<div class="loading">
					<TaskProgress label={r.still ? 'Loading detail' : 'Loading video'} delay={250} />
				</div>
			{/if}
		</div>
	</ContextMenu.Trigger>
	<PictureMenu {r} {i} at={contextAt} {W} {H} {drafting} />
</ContextMenu.Root>

<style>
	:global(.artwork-context) {
		display: block;
		position: absolute;
		inset: 0;
	}
	.tool-pointer {
		display: grid;
		place-items: center;
		position: absolute;
		left: 0;
		top: 0;
		z-index: 4;
		width: 24px;
		height: 24px;
		color: white;
		background: #161616ec;
		border-radius: 5px;
		border: 1px solid #ffffff65;
		box-shadow: 0 1px 5px #0006;
		pointer-events: none;
		will-change: transform;
	}
	.tool-pointer[hidden],
	.surface:has(:global([data-label-grip]:hover)) .tool-pointer,
	.tool-pointer.quiet {
		display: none;
	}
	.tool-pointer :global(svg) {
		width: 15px;
		height: 15px;
		stroke-width: 2.15;
	}
	.tool-pointer i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--chosen);
		border: 1px solid white;
		position: absolute;
		bottom: -3px;
		right: -3px;
	}
	.surface,
	canvas,
	.gap {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		touch-action: none;
		user-select: none;
		overflow: hidden;
	}
	canvas,
	.video,
	.loading {
		pointer-events: none;
	}
	.video {
		position: absolute;
		top: 0;
		left: 0;
		contain: layout;
	}
	.gap {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: column;
		gap: 12px;
		background: #171717;
		color: #eeeeee;
		font-size: 14px;
		text-align: center;
		padding: 20px;
	}
	.problem {
		cursor: default;
	}
	.loading {
		position: absolute;
		min-width: min(162px, 70%);
		bottom: 12px;
		left: 12px;
		background: #141414d9;
		color: white;
		border-radius: 4px;
		padding: 5px 9px;
		font-size: 12px;
	}
	.loading:empty { display: none; }
</style>
