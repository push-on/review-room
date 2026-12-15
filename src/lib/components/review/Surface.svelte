<script lang="ts">
	import CanvasText from './CanvasText.svelte';
	import { symbols } from '#lib/client/tool-icons.js';
	import { findMark } from '#lib/client/geometry.js';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import PictureMenu from './PictureMenu.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { drawShapes, paintPin } from '#lib/marks.js';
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
	const key = $derived.by(() => {
		if (r.still) return '*';
		const t = r.player.at(i);
		if (t == null) return '';
		return eligible
			.filter((c) => (c.end ? t >= c.t - 0.001 && t <= c.end : Math.abs(t - c.t) < 0.65 / (v.fps || 30)))
			.map((c) => c.id)
			.join(',');
	});
	const visible = $derived(key === '*' ? eligible : eligible.filter((c) => key.includes(c.id)));
	const drafting = $derived(
		relevant &&
			(r.still ||
				m.data.start == null ||
				Math.abs((r.player.at(i) ?? -1) - m.data.start) < 0.65 / (v.fps || 30))
	);
	const mode = $derived(r.tempHand ? 'hand' : m.tool);
	const cursor = $derived(
		mode === 'hand'
			? r.gesturing
				? 'grabbing'
				: 'grab'
			: mode === 'select'
				? 'default'
				: mode === 'zoom'
					? 'zoom-in'
					: mode === 'text'
						? 'text'
						: 'crosshair'
	);
	let badge = $state<HTMLSpanElement>();
	let menuOpen = $state(false);
	let contextAt = $state<Point>([0.5, 0.5]);
	const Icon = $derived(symbols[mode]);
	const editing = $derived(m.inline?.slot === i);
	const canDraw = $derived(!gap && !v.unavailable && !track.error && !m.saving);
	function indicate(e: PointerEvent, x: number, y: number) {
		if (!badge) return;
		const visible = e.pointerType !== 'touch' && x >= x0 && x <= x0 + W && y >= y0 && y <= y0 + H;
		badge.hidden = !visible;
		if (!visible) return;
		const xShift = x > view.width - 42 ? -38 : 13;
		const yShift = y > view.height - 42 ? -38 : 13;
		badge.style.transform = 'translate3d(' + Math.round(x + xShift) + 'px,' + Math.round(y + yShift) + 'px,0)';
	}
	let pixels = $state<HTMLCanvasElement>(),
		ink = $state<HTMLCanvasElement>(),
		live = $state<HTMLCanvasElement>();
	let renderer = $state.raw<ImageTiles>(),
		status = $state<'loading' | 'ready' | 'error'>('loading');
	let pan: { start: Point; x: number; y: number; scale: number; id: number; button: number } | null = null;
	const fingers = new Map<number, Point>();
	let pinch: { distance: number; cx: number; cy: number; scale: number } | null = null;
	let moving = false;

	$effect(() => {
		const py = pyramid,
			base = source,
			w = v.w!,
			h = v.h!;
		void r.retry;
		if (!pixels || !py) return;
		status = 'loading';
		const tiles = new ImageTiles(pixels, { base, w, h, tile: py.tile, levels: py.levels }, (s) => (status = s));
		renderer = tiles;
		return () => tiles.dispose();
	});
	$effect(() => {
		renderer?.update(view);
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
		ctx.setTransform(dpr, 0, 0, dpr, Math.round(x0 * dpr), Math.round(y0 * dpr));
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
				r.comment === c.id ? '#ffcf36' : userColor(c.author),
				r.comment === c.id ? 14 : 11
			);
		}
		ctx.restore();
	}
	function draw() {
		if (!ink) return;
		const ctx = canvas(ink);
		if (!m.show) return;
		const order = r.notesFor(v.n);
		for (const c of visible) note(ctx, c, order.indexOf(c) + 1);
		if (!drafting) return;
		drawShapes(ctx, editing ? m.data.draw.filter((s) => s.id !== m.inline?.id) : m.data.draw, W, H);
		m.data.pins.forEach((q, j) =>
			paintPin(
				ctx,
				q.x * W,
				q.y * H,
				String.fromCharCode(97 + j),
				'#ffce3b',
				m.selected.includes(q.id!) ? 14 : 11
			)
		);
		for (const s of m.selectedShapes) {
			const corners = boxOf(s, W, H);
			ctx.save();
			ctx.beginPath();
			for (const [x, y] of corners) ctx.lineTo(x * W, y * H);
			ctx.closePath();
			ctx.strokeStyle = '#282345';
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
		void m.show;
		void editing;
		void m.inline;
		void m.data.draw;
		void m.data.pins;
		void m.selected;
		void m.selectedShapes;
		void drafting;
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
			guide = r.reference && r.display === 'split' && pos;
		const id = requestAnimationFrame(() => {
			const ctx = canvas(el);
			if (show && preview) drawShapes(ctx, [preview], W, H);
			if (guide) {
				const x = guide[0] * W,
					y = guide[1] * H;
				ctx.beginPath();
				ctx.arc(x, y, 5, 0, 2 * Math.PI);
				ctx.strokeStyle = '#15151bc2';
				ctx.lineWidth = 2.5;
				ctx.stroke();
				ctx.lineWidth = 1;
				ctx.strokeStyle = 'white';
				ctx.stroke();
			}
		});
		return () => cancelAnimationFrame(id);
	});
	function coords(e: PointerEvent | WheelEvent | MouseEvent): Point {
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		return [e.clientX - box.left, e.clientY - box.top];
	}
	const norm = ([x, y]: Point) => point((x - x0) / W, (y - y0) / H);
	function draftMark(p: Point) {
		return drafting && m.show ? findMark(p, m.data.draw, m.data.pins, W, H) : undefined;
	}
	// Showing selection properties can resize the canvas between pointerdown and pointerup.
	// Only a real drag in screen coordinates should move a mark or create an undo step.
	let selectStart: Point | undefined;
	function moveDraft(e: PointerEvent, p: Point) {
		if (selectStart) {
			if (Math.hypot(e.clientX - selectStart[0], e.clientY - selectStart[1]) <= 3) return;
			selectStart = undefined;
		}
		m.move(p, W, H, e.shiftKey, e.pointerType === 'pen' ? e.pressure : undefined);
	}
	function pressed(e: PointerEvent) {
		if (m.inline) {
			m.finishText();
			return;
		}
		if (!canDraw || menuOpen) return;
		if (e.button === 2 || e.pointerType === 'touch') contextAt = norm(coords(e));
		if (e.button > 1 || (e.ctrlKey && e.button === 0 && /Mac/.test(navigator.platform))) return;
		const el = e.currentTarget as HTMLElement;
		el.setPointerCapture(e.pointerId);
		const pos = coords(e),
			p = norm(pos);
		fingers.set(e.pointerId, pos);
		if (fingers.size === 2) {
			m.cancel();
			pan = null;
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
		const inside = pos[0] >= x0 && pos[0] <= x0 + W && pos[1] >= y0 && pos[1] <= y0 + H;
		// Select edits a draft mark only on a hit. Empty space keeps normal playback and panning.
		const navigate = mode === 'hand' || (mode === 'select' && !(inside && draftMark(p)));
		if (navigate || e.button === 1 || (e.shiftKey && mode === 'zoom')) {
			if (mode === 'zoom' && e.shiftKey) {
				r.zoom(0.5, i, pos);
				return;
			}
			pan = { start: pos, x: view.x, y: view.y, scale: view.scale, id: e.pointerId, button: e.button };
			moving = false;
			r.gesturing = true;
			return;
		}
		if (mode === 'zoom') {
			r.zoom(e.altKey ? 0.5 : 2, i, pos);
			return;
		}
		if (!inside) return;
		if (!relevant) {
			if (m.dirty || m.polygon.length) {
				r.write();
				return;
			}
			r.target(i, r.reference ? (i ? 'reference' : 'render') : 'both');
		}
		if (!r.lockTime()) return;
		if (mode === 'text') {
			// The context trigger is focusable. Do not let the pointer's default
			// focus action blur the in-frame textarea we are about to mount.
			e.preventDefault();
			const label = m.data.draw.findLast((s) => s.tool === 'text' && hit(p, s, W, H));
			m.startText(i, p, W, H, label);
			return;
		}
		selectStart = mode === 'select' ? [e.clientX, e.clientY] : undefined;
		m.begin(p, W, H, e.shiftKey, e.pointerType === 'pen' ? e.pressure : undefined);
	}
	function moved(e: PointerEvent) {
		const pos = coords(e);
		indicate(e, pos[0], pos[1]);
		if (fingers.has(e.pointerId)) fingers.set(e.pointerId, pos);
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
		} else if (pan && pan.id === e.pointerId) {
			const dx = pos[0] - pan.start[0],
				dy = pos[1] - pan.start[1];
			if (Math.hypot(dx, dy) > 3) moving = true;
			if (moving) r.pan(i, pan.x - dx / pan.scale, pan.y - dy / pan.scale, pan.scale);
		} else if (fingers.has(e.pointerId) && m.active) {
			moveDraft(e, norm(pos));
		} else if (r.reference && r.display === 'split' && !m.active) r.cursor = norm(pos);
	}
	function release(e: PointerEvent, cancel = false) {
		if (!fingers.has(e.pointerId)) return;
		const p = norm(coords(e));
		fingers.delete(e.pointerId);
		if (!fingers.size) r.gesturing = false;
		if (pinch) {
			if (fingers.size < 2) pinch = null;
			return;
		}
		if (pan?.id === e.pointerId) {
			if (!moving && !cancel && pan.button === 0) {
				const c =
					m.show &&
					visible.findLast(
						(q) =>
							pinsOf(q).some((pin) => distance(p, [pin.x, pin.y], W, H) < 16) ||
							q.draw.some((s) => hit(p, s, W, H))
					);
				if (c) r.select(c, undefined, false);
				else if (mode === 'select' && m.selected.length) m.select([]);
				else if (!r.still) r.player.toggle();
				else if (r.notesOpen && r.layout.notes === 'auto') r.notesOpen = false;
			}
			pan = null;
		} else if (m.active) {
			if (cancel) m.cancel();
			else {
				moveDraft(e, p);
				m.end();
			}
		}
	}
	function menuChanged(open: boolean) {
		menuOpen = open;
		if (!open) return;
		if (badge) badge.hidden = true;
		fingers.clear();
		pan = null;
		pinch = null;
		r.gesturing = false;
		if (m.active) m.cancel();
		if (!r.still) r.player.pause();
		const id = draftMark(contextAt);
		if (id && !m.selected.includes(id)) {
			m.choose('select');
			m.select([id]);
		}
	}
	function doubleClick(e: MouseEvent) {
		if (m.inline) return;
		if (mode === 'select') {
			const p = norm(coords(e));
			const id = draftMark(p);
			if (id) {
				const text = m.data.draw.find((s) => s.id === id && s.tool === 'text');
				if (text && r.lockTime()) m.startText(i, p, W, H, text);
				return;
			}
		}
		if (mode === 'polygon') m.finishPolygon();
		else if (mode === 'hand' || mode === 'select') {
			if (r.still) r.fit();
			else void r.fullscreen();
		}
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		r.zoom(Math.exp(-Math.max(-150, Math.min(150, e.deltaY)) * 0.0025), i, coords(e));
	}
</script>

<ContextMenu.Root open={menuOpen} onOpenChange={menuChanged}>
	<ContextMenu.Trigger disabled={!canDraw || editing} class="artwork-context">
		<div
			class="surface"
			style:cursor
			role="group"
			aria-label={i && r.reference ? v.pair?.name || v.name : v.name}
			onpointerdown={pressed}
			onpointermove={moved}
			onpointerup={(e) => release(e)}
			onpointercancel={(e) => release(e, true)}
			onpointerleave={() => {
				r.cursor = null;
				if (badge) badge.hidden = true;
			}}
			oncontextmenu={(e) => {
				if (!canDraw) return;
				contextAt = e.clientX || e.clientY ? norm(coords(e)) : [0.5, 0.5];
			}}
			onwheel={wheel}
			ondblclick={doubleClick}
		>
			{#if r.still}<canvas bind:this={pixels}></canvas>
			{:else}
				<div
					class="video"
					style:left={x0 + 'px'}
					style:top={y0 + 'px'}
					style:width={W + 'px'}
					style:height={H + 'px'}
				>
					<Player {r} {i} />
				</div>
			{/if}
			<canvas bind:this={ink}></canvas>
			<canvas bind:this={live}></canvas>
			{#if editing && drafting && m.inline}
				<CanvasText {m} {x0} {y0} {W} {H} paneWidth={view.width} paneHeight={view.height} />
			{/if}
			<span
				class="tool-pointer"
				class:quiet={!canDraw || menuOpen || !!m.inline || r.idle || r.player.playing || r.gesturing}
				hidden
				bind:this={badge}
				aria-hidden="true"
				data-cursor={mode}
				style:--chosen={m.color}
			>
				<Icon />{#if !['hand', 'select', 'zoom', 'eraser', 'trim'].includes(mode)}<i></i>{/if}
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
					{#if v.linked}<span>Reconnect the original file from Details.</span>{/if}
					<div>
						<Button size="room" variant="secondary" class="btn" onclick={() => r.retry++}>Retry</Button>
						<Button size="room" variant="secondary" class="btn" onclick={() => r.open('details')}>
							Details
						</Button>
					</div>
				</div>
			{:else if r.still ? status === 'loading' : track.waiting}
				<span class="loading" role="status">
					{r.still ? 'Loading detail…' : r.proxy ? 'Preparing proxy…' : 'Loading…'}
				</span>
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
		background: #15161bec;
		border-radius: 8px;
		border: 1px solid #ffffff65;
		box-shadow: 0 1px 5px #0006;
		pointer-events: none;
		will-change: transform;
	}
	.tool-pointer[hidden],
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
	}
	.gap {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: column;
		gap: 12px;
		background: #171719;
		color: #eeeef4;
		font-size: 14px;
		text-align: center;
		padding: 20px;
	}
	.problem {
		cursor: default;
	}
	.loading {
		position: absolute;
		bottom: 12px;
		left: 12px;
		background: #14131ad9;
		color: white;
		border-radius: 7px;
		padding: 5px 9px;
		font-size: 12px;
	}
</style>
