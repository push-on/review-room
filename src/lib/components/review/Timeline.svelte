<script lang="ts">
	import { audioBars } from '#lib/client/audio-bars.js';
	import TaskProgress from '../app/TaskProgress.svelte';
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import FileActions from '../app/FileActions.svelte';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Seek from '@lucide/svelte/icons/locate';
	import Start from '@lucide/svelte/icons/panel-left';
	import End from '@lucide/svelte/icons/panel-right';
	import Zoom from '@lucide/svelte/icons/zoom-in';
	import Fit from '@lucide/svelte/icons/scan';
	import Clear from '@lucide/svelte/icons/x';
	import Play from '@lucide/svelte/icons/play';
	import Loop from '@lucide/svelte/icons/repeat';
	import { Slider } from '#lib/components/ui/slider/index.js';
	import SeekPreview from './SeekPreview.svelte';
	import { scrub, frameTime, timelineScale } from '#lib/scrub.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { clock, within, userColor } from '#lib/client/util.js';
	import { prefs } from '#lib/client/state.svelte.js';

	let { r, i, large = false }: { r: Review; i: Slot; large?: boolean } = $props();
	const p = $derived(r.player),
		v = $derived(r.versionAt(i)),
		track = $derived(p.tracks[i]);
	let box = $state<HTMLDivElement>(),
		wave = $state<HTMLCanvasElement>();
	let w = $state(0),
		h = $state(0),
		over = $state<number | null>(null),
		focus = $state(false);
	let fine = $state(false);
	let drag:
		| {
				kind: 'seek' | 'range' | 'start' | 'end';
				anchor: number;
				id: number;
				resume: boolean;
				pointer: Parameters<typeof scrub>[0];
		  }
		| undefined;
	const slim = $derived(!large && (!prefs.wave || r.cinema));
	// Keep slider granularity independent of source duration. Pointer and key movement
	// use the actual clock, including frames that fall between adjacent pixels.
	const scale = $derived(timelineScale(p.max));
	const buffer = $derived(
		track.buffered.flatMap(([a, b]) => {
			const from = p.onClock(i, a),
				to = p.onClock(i, b);
			if (from == null || to == null || to < from) return [];
			const start = within(pct(from), 0, 100),
				end = within(pct(to), 0, 100);
			return [{ start, size: end - start }];
		})
	);
	const pct = (t: number) => (100 * (t - p.origin)) / p.span;
	const ticks = $derived.by(() => {
		const ideal = p.span / Math.max(2, w / 92),
			base = 10 ** Math.floor(Math.log10(ideal));
		const step = ([1, 2, 5, 10].find((x) => x * base >= ideal) || 10) * base;
		const from = Math.ceil(p.origin / step) * step;
		return Array.from(
			{ length: Math.min(200, Math.max(0, Math.ceil((p.origin + p.span - from) / step))) },
			(_, j) => from + j * step
		);
	});
	const points = $derived(
		r
			.notesFor(v.n)
			.map((c, j) => ({ c, n: j + 1, t: p.onClock(i, c.t) }))
			.filter(
				({ c, t }) =>
					t != null &&
					t >= p.origin &&
					t <= p.origin + p.span
			)
	);
	const matches = (c: import('#lib/types.js').Comment) =>
		(!r.author || r.author === c.author) && (r.filter === 'all' || r.filter === c.status);
	const end = $derived(p.onClock(i, track.duration));

	const playPos = $derived(pct(p.clock));

	const gradient = $props.id();
	// Only move the color boundary during playback. Rebuild the bars on zoom or source changes.
	const bars = $derived(large && track.peaks
		? audioBars(track.peaks, track.channel, w, p.origin, p.span, t => p.at(i, t)) : '');

	function paint() {
		if (!wave || !w || !h) return;
		const scale = Math.min(2, r.dpr);
		wave.width = Math.round(w * scale);
		wave.height = Math.round(h * scale);
		const ctx = wave.getContext('2d')!;
		ctx.scale(scale, scale);
		ctx.fillStyle = 'rgba(148,146,170,.26)';
		ctx.fillRect(0, h / 2, w, 1);
		const peaks = track.peaks;
		const samples = peaks?.bands[0];
		if (!peaks || !samples) return;
		ctx.fillStyle = i ? '#ababab' : '#8d8d8d';
		const hz = samples.length / peaks.duration;
		for (let x = 0; x < w; x++) {
			const t = p.at(i, p.origin + (p.span * x) / w);
			if (t == null || t < 0 || t > peaks.duration) continue;
			const start = Math.floor(t * hz);
			const stop = Math.min(samples.length, Math.ceil((t + p.span / w) * hz));
			let a = 0;
			for (let k = start; k < stop; k++) a = Math.max(a, samples[k], peaks.bands[1]?.[k] || 0);
			const size = Math.max(1, (a / 255) * h * 0.89);
			ctx.fillRect(x, (h - size) / 2, 1, size);
		}
	}
	$effect(() => {
		if (large) return;
		void track.peaks;
		void w;
		void h;
		void p.origin;
		void p.span;
		void p.aligned;
		void p.offset;
		void slim;
		void wave;
		void r.dpr;
		const raf = requestAnimationFrame(paint);
		return () => cancelAnimationFrame(raf);
	});
	function time(e: PointerEvent | MouseEvent) {
		const b = box!.getBoundingClientRect();
		return within(p.origin + ((e.clientX - b.left) / b.width) * p.span, 0, p.max);
	}
	function handle(target: EventTarget | null) {
		const thumb = (target as Element)?.closest('[data-slot=slider-thumb]');
		if (!thumb?.closest('.bounds')) return;
		return thumb.matches(':last-child') ? 'end' : 'start';
	}
	function down(e: PointerEvent) {
		if (e.button !== 0 || p.dragging || (e.target as Element)?.closest('button')) return;
		const edge = handle(e.target);
		const thumb = box!.querySelector<HTMLElement>('.playhead [data-slot=slider-thumb]');
		(edge ? (e.target as HTMLElement) : thumb)?.focus({ preventScroll: true });
		e.stopPropagation();
		e.preventDefault();
		box!.setPointerCapture(e.pointerId);
		const val = edge ? p[edge]! : time(e);
		drag = {
			kind: edge || (p.rangeMode || e.shiftKey ? 'range' : 'seek'),
			anchor: edge === 'start' ? p.end! : edge === 'end' ? p.start! : val,
			id: e.pointerId,
			resume: p.playing,
			pointer: { x: e.clientX, y: e.clientY, value: val, fine: false }
		};
		p.dragging = true;
		p.pause();
		r.comment = '';
		over = val;
		if (drag.kind === 'range') p.range(val, val);
		if (!edge) p.seek(val, true);
	}
	function move(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) {
			if (!menuOpen && !p.dragging && e.pointerType !== 'touch') over = time(e);
			return;
		}
		drag.pointer = scrub(
			drag.pointer,
			e.clientX,
			e.clientY,
			p.span,
			w,
			p.origin,
			Math.min(p.max, p.origin + p.span)
		);
		fine = drag.pointer.fine;
		let t = fine ? frameTime(drag.pointer.value, r.fps, p.max) : drag.pointer.value;
		if (drag.kind === 'start') t = Math.max(0, Math.min(t, drag.anchor - 0.001));
		if (drag.kind === 'end') t = Math.min(p.max, Math.max(t, drag.anchor + 0.001));
		if (drag.kind !== 'seek') p.range(drag.anchor, t);
		over = t;
		p.seek(t, true);
	}
	function up(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) return;
		if (e.type === 'pointerup') move(e);
		const resume = drag.resume && drag.kind === 'seek';
		p.dragging = false;
		p.seek(drag.kind === 'range' && p.valid ? p.start! : p.clock);
		if (!p.valid) p.clearRange();
		drag = undefined;
		over = null;
		fine = false;
		if (resume) p.play();
	}
	function keydown(e: KeyboardEvent) {
		if (!(e.target as Element)?.closest('[data-slot=slider]')) return;
		const edge = handle(e.target),
			k = e.key;
		const step = (e.shiftKey ? 10 : 1) / r.fps;
		const t = edge ? p[edge]! : p.clock;
		const next =
			k === 'Home'
				? 0
				: k === 'End'
					? p.max
					: k === 'ArrowLeft' || k === 'ArrowDown'
						? t - step
						: k === 'ArrowRight' || k === 'ArrowUp'
							? t + step
							: k === 'PageUp'
								? t + 5
								: k === 'PageDown'
									? t - 5
									: null;
		if (next == null) return;
		e.preventDefault();
		e.stopPropagation();
		p.pause();
		if (edge === 'start') p.start = within(next, 0, p.end! - 0.001);
		if (edge === 'end') p.end = within(next, p.start! + 0.001, p.max);
		p.seek(edge ? p[edge]! : next);
	}
	function wheel(e: WheelEvent) {
		if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
			e.preventDefault();
			p.origin = within(p.origin + ((e.deltaX || e.deltaY) * p.span) / w, 0, p.max - p.span);
		} else if (large || e.ctrlKey) {
			e.preventDefault();
			const b = box!.getBoundingClientRect();
			const fraction = (e.clientX - b.left) / b.width;
			const at = p.origin + fraction * p.span;
			p.setZoom(p.zoom * Math.exp(-e.deltaY * 0.002));
			p.origin = within(at - fraction * p.span, 0, p.max - p.span);
		}
	}
	let contextTime = $state(0);
	let menuOpen = $state(false);
	function jumpToContext() {
		p.pause();
		p.seek(contextTime);
	}
	function noteAtContext() {
		if (!r.accepts(i)) r.target(i);
		p.clearRange();
		jumpToContext();
		r.write();
	}
</script>

<Menu.Root bind:open={menuOpen}>
	<Menu.Trigger class="time-context">
		<div
			class="timeline"
			oncontextmenu={(e) => {
				contextTime = e.clientX ? time(e) : p.clock;
				over = null;
			}}
			class:large
			class:slim
			class:focus
			class:dragging={p.dragging}
			class:marked={points.some(({ c }) => matches(c))}
			data-filter={r.filter}
			bind:this={box}
			bind:clientWidth={w}
			bind:clientHeight={h}
			role="group"
			aria-label={'v' + v.n + ' timeline'}
			onwheel={wheel}
			onpointerdowncapture={down}
			onkeydowncapture={keydown}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
			onlostpointercapture={up}
			onpointerleave={() => {
				if (!drag) over = null;
			}}
			onfocusin={() => (focus = true)}
			onfocusout={() => (focus = false)}
		>
			<div class="clip">
				{#if large && w && bars}
					<svg class="bars" aria-hidden="true" viewBox={'0 0 ' + w + ' 510'} preserveAspectRatio="none">
						<defs>
							<linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" x2={w}>
								<stop offset={within(playPos, 0, 100) + '%'} stop-color="var(--play-color)" />
								<stop offset={within(playPos, 0, 100) + '%'} stop-color="var(--wave-rest)" />
							</linearGradient>
						</defs>
						<path d={bars} fill="none" stroke={'url(#' + gradient + ')'} stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" />
					</svg>
				{:else if !large && !slim}
					<canvas bind:this={wave}></canvas>{/if}
				{#if large}
					{#each ticks as t}
						<span class="tick" style:left={pct(t) + '%'}>{clock(t, p.span < 4)}</span>
					{/each}
					{#if !track.peaks}
						<div class="state">
							{#if track.peakError}{track.peakError}{:else}<TaskProgress label="Building waveform" delay={220} />{/if}
						</div>
					{/if}
				{/if}
				{#if end != null && end < p.origin + p.span - 0.001}
					<div class="after" style:left={Math.max(0, pct(end)) + '%'}>
						<span>End · {clock(track.duration)}</span>
					</div>
				{/if}
				<div class="rail">
					{#if !large && !slim}
						{#each buffer as b}<span class="buffer" style:left={b.start + '%'} style:width={b.size + '%'}
							></span>{/each}
						{#if over != null}<span class="hover-preview" style:width={within(pct(over), 0, 100) + '%'}
							></span>{/if}
					{/if}
				</div>
				<div
					class="viewport"
					style:width={100 * p.zoom + '%'}
					style:left={pct(0) + '%'}
					style:--played={(100 * p.clock) / p.max + '%'}
				>
					<Slider
						type="single"
						class="playhead"
						thumbPositioning="exact"
						min={0}
						max={scale.max}
						value={scale.position(p.clock)}
						thumbLabel={'Seek v' + v.n}
						thumbValueText={clock(p.clock, true) + ' of ' + clock(p.max, true)}
						onValueChange={(unit) => {
							if (!p.dragging) p.seek(scale.seconds(unit));
						}}
					/>
					{#if p.start != null && p.end != null}
						<Slider
							type="multiple"
							class="bounds"
							thumbPositioning="exact"
							min={0}
							max={scale.max}
							value={[scale.position(p.start), scale.position(p.end)]}
							thumbLabel={['Range start v' + v.n, 'Range end v' + v.n]}
							thumbValueText={[clock(p.start, true), clock(p.end, true)]}
							onValueChange={(values) => {
								if (!p.dragging) p.range(scale.seconds(values[0]), scale.seconds(values[1]));
							}}
						/>
					{/if}
				</div>
				{#each points as { c, t, n } (c.id)}
					<Button
						size="room"
						variant="ghost"
						class={'marker' +
							(r.comment === c.id ? ' active' : '') +
							(c.status === 'resolved' ? ' resolved' : '')}
						aria-label={'Note ' + n + ' at ' + clock(c.t, true)}
						title={c.author + ' · ' + clock(c.t, true) + ' ' + c.text}
						style={`${r.author && r.author !== c.author ? 'display:none;' : ''}left:${within(pct(t!), 0.6, 99.4) + '%'};--author:${userColor(c.author)}`}
						onclick={() => r.select(c)}
					>
						{n}
					</Button>
				{/each}
			</div>
			{#if slim}<span class="dot" style:left={within(playPos, 0, 100) + '%'}></span>{/if}
			{#if !large && w > 4}
				<SeekPreview {r} {i} time={over} x={over == null ? 0 : (pct(over) * w) / 100} width={w} {fine} />
			{/if}
			{#if over != null && large}
				<span class="over" style:left={within(pct(over), 9, 91) + '%'}>{clock(over, true)}</span>
			{/if}
		</div>
	</Menu.Trigger>
	<Menu.Content class="pop room-context" collisionPadding={8} preventScroll={false}>
		<Menu.Label class="kicker mono">{clock(contextTime, true)} · v{v.n}</Menu.Label>
		{#if prefs.labContext && large}
			<FileActions pid={r.pid} aid={r.aid} {v} owner={r.owner} time={p.at(i, contextTime)} copyLink={() => r.copy()} />
			<Menu.Separator />
		{/if}
		<Menu.Item onSelect={jumpToContext}><Seek />Seek here</Menu.Item>
		<Menu.Item
			onSelect={() => {
				jumpToContext();
				p.play();
			}}
		>
			<Play />Play from here
		</Menu.Item>
		<Menu.Item onSelect={noteAtContext} disabled={!!p.gap(i, p.at(i, contextTime))}>
			<Note />Add note here
		</Menu.Item>
		<Menu.Separator />
		<Menu.Item
			onSelect={() => {
				jumpToContext();
				p.mark('start');
			}}
		>
			<Start />Set range start<Menu.Shortcut>I</Menu.Shortcut>
		</Menu.Item>
		<Menu.Item
			onSelect={() => {
				jumpToContext();
				p.mark('end');
			}}
		>
			<End />Set range end<Menu.Shortcut>O</Menu.Shortcut>
		</Menu.Item>
		{#if p.valid}
			<Menu.Item onSelect={() => (p.loop = !p.loop)}>
				<Loop />{p.loop ? 'Stop looping' : 'Loop range'}
			</Menu.Item>
			<Menu.Item onSelect={() => p.clearRange()}><Clear />Clear range</Menu.Item>
		{/if}
		<Menu.Separator />
		<Menu.Item
			onSelect={() => {
				jumpToContext();
				p.setZoom(p.zoom * 2);
			}}
		>
			<Zoom />Zoom in here
		</Menu.Item>
		<Menu.Item onSelect={() => p.setZoom(1)}><Fit />Show full timeline</Menu.Item>
	</Menu.Content>
</Menu.Root>

<style>
	:global(.time-context) {
		display: contents;
	}
	.timeline {
		--play-color: var(--video-track);
		--depth: 100%;
		position: relative;
		flex: 1;
		min-width: 1px;
		height: 38px;
		touch-action: none;
		user-select: none;
		line-height: 1.2;
		border-radius: 4px;
		cursor: pointer;
	}
	.timeline:hover,
	.timeline.dragging {
		z-index: 3;
	}
	.large {
		--play-color: var(--iris);
		background: var(--paper);
		width: 100%;
		height: 100%;
		min-height: 50px;
	}
	.clip,
	.viewport,
	canvas,
	.rail,
	.after {
		position: absolute;
		inset: 0;
		height: 100%;
		width: 100%;
	}
	.clip {
		overflow: hidden;
		background: var(--well);
		border-radius: inherit;
		isolation: isolate;
	}
	.bars {
		position: absolute;
		inset: 26px 0 14px;
		width: 100%;
		height: calc(100% - 40px);
		pointer-events: none;
	}
	.large.marked .bars { top: 44px; height: max(6px, calc(100% - 58px)); }
	.timeline.large :global(.playhead [data-slot='slider-range']) { background: none; border: 0; }
	.timeline.large :global(.playhead [data-slot='slider-thumb']) { width: 1px; }
	.timeline.large :global(.playhead [data-slot='slider-thumb']::before) {
		content: '';
		position: absolute;
		top: 1px;
		left: -4px;
		border: 5px solid transparent;
		border-top: 7px solid var(--ink);
	}
	.large .clip {
		background: var(--paper);
	}
	.timeline.focus:has(:focus-visible) {
		background-color: var(--tint);
	}
	canvas,
	.after,
	.rail,
	.hover-preview,
	.buffer,
	.dot {
		pointer-events: none;
	}
	.rail {
		background: transparent;
		top: 50%;
		transform: translateY(-50%);
		height: var(--depth);
		transition: height var(--quick);
	}
	.rail span {
		position: absolute;
		inset-block: 0;
		left: 0;
		background: color-mix(in srgb, var(--ink) 8%, transparent);
	}
	.timeline :global([data-slot='slider']) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.timeline :global([data-slot='slider-track']) {
		height: var(--depth);
		background: transparent;
		border-radius: 0;
		transition: height var(--quick);
	}
	.timeline :global([data-slot='slider-range']) {
		background: color-mix(in srgb, var(--play-color) 17%, transparent);
		height: 100%;
		border-bottom: 2px solid var(--play-color);
	}
	.timeline :global([data-slot='slider-thumb']) {
		height: 100%;
		width: 2px;
		background: var(--ink);
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	.timeline :global(.bounds) {
		pointer-events: none;
	}
	.timeline :global(.bounds [data-slot='slider-track']) {
		height: 100%;
	}
	.timeline :global(.bounds [data-slot='slider-range']) {
		background: #c3c3c340;
		border-block: 2px solid #c3c3c3;
	}
	.timeline :global(.bounds [data-slot='slider-thumb']) {
		width: 16px;
		pointer-events: auto;
		cursor: ew-resize;
		background: none;
		display: grid;
		place-items: center;
	}
	.timeline :global(.bounds [data-slot='slider-thumb']:before) {
		content: '';
		width: 4px;
		height: 100%;
		background: #c2c2c2;
		border-radius: 4px;
		box-shadow: 0 0 2px #0009;
	}
	.timeline :global(.bounds [data-slot='slider-thumb']:focus-visible:before) {
		background: var(--ink);
	}
	.timeline.slim {
		--depth: 4px;
		height: 22px;
		cursor: pointer;
		border-radius: 0;
	}
	.slim.marked {
		height: 36px;
	}
	.slim.marked .clip,
	.slim.marked .dot {
		margin-top: 7px;
	}
	.slim .clip {
		background: none;
	}
	.slim:is(:hover, :focus-within, .dragging) {
		--depth: 6px;
	}
	.slim .rail {
		border-radius: 4px;
		background: var(--scrub-track, #ffffff36);
		overflow: hidden;
	}
	.slim :global(.playhead [data-slot='slider-track']) {
		border-radius: 4px;
	}
	.slim :global(.playhead [data-slot='slider-range']) {
		/* Match the exact dot position even between discrete keyboard slider steps. */
		width: var(--played);
		border-bottom: 0;
		background: var(--play-color);
	}
	.slim :global(.playhead [data-slot='slider-thumb']) {
		background: none;
	}
	.dot {
		width: 13px;
		height: 13px;
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		border-radius: 50%;
		background: var(--play-color);
		transition:
			width var(--quick),
			height var(--quick);
		box-shadow: 0 1px 4px #0002;
	}
	.slim:is(:hover, :focus-within, .dragging) .dot {
		width: 18px;
		height: 18px;
	}
	.slim :global(.bounds [data-slot='slider-track']) {
		height: 12px;
	}
	.slim :global(.bounds [data-slot='slider-range']) {
		background: color-mix(in srgb, var(--play-color) 18%, transparent);
		border-color: var(--play-color);
	}
	.slim :global(.bounds [data-slot='slider-thumb']:before) {
		background: var(--play-color);
	}
	.slim :global(.bounds [data-slot='slider-thumb']) {
		height: 19px;
	}
	.large .after {
		top: 23px;
		height: calc(100% - 23px);
		display: grid;
		place-items: center start;
		padding: 0 6px;
		background: var(--shelf);
	}
	.after {
		background: repeating-linear-gradient(130deg, var(--edge) 0 3px, transparent 3px 9px);
		border-left: 1px dashed var(--hint);
		font-size: 10px;
		color: var(--second);
		padding: 5px;
		white-space: nowrap;
	}
	/* Filtering status should not rebuild every marker and tooltip. */
	.timeline[data-filter="open"] :global(.marker.resolved),
	.timeline[data-filter="resolved"] :global(.marker:not(.resolved)) { display: none; }
	.timeline :global(.marker) {
		position: absolute;
		top: 2px;
		transform: translateX(-50%);
		height: 18px;
		min-width: 18px;
		padding: 0 3px;
		font-size: 10px;
		line-height: 1;
		background: var(--author);
		color: #171717;
		border-radius: 4px 4px 4px 1px;
		font-weight: 670;
		border: 1px solid #ffffff9a;
	}
	.large :global(.marker) {
		top: 21px;
	}
	.slim :global(.marker) {
		top: 0;
		height: 15px;
		min-width: 15px;
	}
	.timeline.large :global(.marker.active) { outline: 2px solid var(--iris); outline-offset: 2px; }
	.timeline :global(.marker.active),
	.timeline :global(.marker:hover) {
		scale: 1.15;
		z-index: 2;
	}
	.timeline :global(.marker.resolved) {
		opacity: 0.6;
	}
	.tick,
	.over,
	.state {
		position: absolute;
		font-size: 10px;
		color: var(--second);
		pointer-events: none;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.tick {
		top: 0;
		padding: 6px;
	}
	.over {
		bottom: 4px;
		background: var(--ink);
		color: var(--paper);
		border-radius: 4px;
		padding: 4px 7px;
		transform: translateX(-50%);
	}
	.state {
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		font-size: 13px;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.timeline {
			min-height: 44px;
		}
		.timeline.slim {
			min-height: 34px;
		}
		.timeline :global(.bounds [data-slot='slider-thumb']) {
			width: 30px;
		}
	}
</style>
