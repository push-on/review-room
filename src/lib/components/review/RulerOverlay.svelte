<script lang="ts">
	import { displayScale } from '#lib/client/display-scale.js';
	import { onDestroy, tick, untrack } from 'svelte';
	import ProbeReadout from './ProbeReadout.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Magnet from '@lucide/svelte/icons/magnet';
	import type { SmartSnap } from '#lib/client/smart-snap.svelte.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { arrive } from '#lib/client/ui-motion.js';
	import { rulerTicks } from '#lib/client/review-aids.js';
	import { guideFraction, guideLabel, guidePosition, type Axis, type GuideLine } from '#lib/client/custom-guides.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';

	let { r, i }: { r: Review; i: Slot } = $props();
	const hintId = $props.id();
	const view = $derived(r.getView(i));
	const guides = $derived(r.customGuides);
	const units = $derived(prefs.labGuides.units);
	const scales = $derived(rulerTicks(view, units));
	const size = $derived(r.rulerSize);
	const x = $derived(scales.x);
	const y = $derived(scales.y);
	const drawing = $derived(r.mark.tool !== 'select' || r.probing || r.mark.inline);
	const lines = $derived(guides.visible.map(line => {
		const s = scales[line.axis];
		const at = guidePosition(s, line.fraction) - s.from;
		return { ...line, at, span: s.span, label: guideLabel(line.fraction, s.pixels, units) };
	}).filter(line => line.at >= 0 && line.at <= line.span));
	const names = { x: 'Vertical', y: 'Horizontal' };
	const here = (line: GuideLine) => guidePosition(scales[line.axis], line.fraction);
	let root: HTMLDivElement;
	let hover = $state<number | null>(null);
	let focus = $state<number | null>(null);
	const active = $derived(lines.find(line => line.id === (guides.draft?.id ?? hover ?? focus)));
	const removing = $derived(guides.draft && guides.draft.fraction < 0 &&
		guides.lines.some(line => line.id === guides.draft?.id));
	const coordinate = (e: PointerEvent, axis: Axis, box: DOMRect) =>
		axis === 'x' ? (e.clientX - box.left) * displayScale() : (e.clientY - box.top) * displayScale();
	let snap = $state.raw<SmartSnap | null>(null);
	const lock = $derived(guides.draft && snap?.[guides.draft.axis]);
	let drag: { pointer: number; axis: Axis; offset: number; start: number; existing: boolean; box: DOMRect } | null = null;

	// The rail owns its handles. On the picture, intercept only a Select drag
	// close to a line. Wheel, middle pan, right click and drawing pass through.
	function hit(e: PointerEvent): GuideLine | undefined {
		if (!(e.target instanceof Element)) return;
		const handle = e.target.closest<HTMLElement>('[data-guide-handle]');
		if (handle) return guides.lines.find(line => line.id === Number(handle.dataset.guideHandle));
		if (!guides.lines.length || drawing || e.altKey || e.ctrlKey || e.metaKey ||
			!e.target.closest('.surface,.reference-plane') ||
			e.target.closest('button,textarea,input,[data-label-grip]')) return;
		const box = root.getBoundingClientRect();
		const a = (e.clientX - box.left) * displayScale(), b = (e.clientY - box.top) * displayScale();
		if (a < x.from || a > x.to || b < y.from || b > y.to) return;
		let nearest: GuideLine | undefined;
		let distance = e.pointerType === 'touch' ? 10 : 4;
		for (const line of lines) {
			const d = Math.abs((line.axis === 'x' ? a : b) - here(line));
			if (d <= distance) { nearest = line; distance = d; }
		}
		return nearest;
	}
	function start(e: PointerEvent) {
		if (e.button !== 0 || guides.draft || r.mark.active || r.mark.labelDrag || r.mark.sizing ||
			r.gesturing || r.probe.dragging || r.navigation.drag || r.movingTools || !(e.target instanceof Element)) return;
		const rail = e.target.closest<HTMLElement>('[data-ruler-bar]');
		const line = rail ? undefined : hit(e);
		const axis = line?.axis ?? (rail ? (rail.dataset.rulerBar === 'top' ? 'y' : 'x') : null);
		if (!axis) {
			if (focus && document.activeElement instanceof HTMLElement && root.contains(document.activeElement))
				document.activeElement.blur();
			return;
		}
		e.preventDefault();
		e.stopPropagation();
		r.motion.stop();
		r.probe.clear();
		r.wake();
		const box = root.getBoundingClientRect(), start = coordinate(e, axis, box);
		drag = { pointer: e.pointerId, axis, start, offset: line ? here(line) - start : 0, existing: !!line, box };
		hover = null;
		guides.begin(axis, line);
		snap = r.snapper(i,e,undefined,true);
		root.setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!drag || drag.pointer !== e.pointerId) return;
		e.stopPropagation();
		const { axis, start, offset, box, existing } = drag;
		const at = coordinate(e, axis, box);
		if (existing && at === start) {
			snap?.clear();
			guides.move(guides.lines.find(line => line.id === guides.draft?.id)?.fraction ?? null);
			return;
		}
		const scale = scales[axis];
		const position = at + offset;
		const fraction = guideFraction(scale, position, units, e.shiftKey);
		// Test removal before snapping. Returning to the bar must always work.
		if (fraction == null || e.altKey || e.shiftKey) snap?.clear();
		else snap?.align(axis, [(position - scale.origin) / scale.length]);
		guides.move(snap?.[axis]?.at ?? fraction);
	}
	function finish(e?: PointerEvent, commit = false) {
		if (!drag || (e && drag.pointer !== e.pointerId)) return;
		const id = drag.pointer;
		if (commit && e) move(e);
		drag = null;
		snap = null;
		if (commit) focusHandle(guides.commit());
		else guides.draft = null;
		if (root?.hasPointerCapture?.(id)) root.releasePointerCapture(id);
		hover = null;
		r.wake();
	}
	function escape(e: KeyboardEvent) {
		if (!drag || e.key !== 'Escape') return;
		e.stopImmediatePropagation();
		e.preventDefault();
		finish();
	}
	function listen(node: HTMLElement) {
		const pane = node.parentElement!;
		const inspect = (e: PointerEvent) => {
			if (guides.draft || e.buttons) return;
			hover = hit(e)?.id ?? null;
		};
		const leave = () => { hover = null; };
		pane.addEventListener('pointerdown', start, true);
		pane.addEventListener('pointermove', inspect, true);
		pane.addEventListener('pointerleave', leave);
		return { destroy() {
			pane.removeEventListener('pointerdown', start, true);
			pane.removeEventListener('pointermove', inspect, true);
			pane.removeEventListener('pointerleave', leave);
		}};
	}
	function focusHandle(id?: number) {
		if (id == null) return;
		void tick().then(() => root?.querySelector<HTMLButtonElement>('[data-guide-handle="' + id + '"]')?.focus({preventScroll:true}));
	}
	function addCentered(e: MouseEvent, axis: Axis) {
		if (e.detail || guides.draft) return;
		const s = scales[axis];
		guides.begin(axis);
		guides.move(guideFraction(s, (s.from+s.to)/2, units));
		focusHandle(guides.commit());
	}
	function adjust(e: KeyboardEvent, line: GuideLine) {
		if (guides.draft) return;
		const n = line.axis === 'x' ? scales.x.pixels : scales.y.pixels;
		const step = (e.shiftKey ? 10 : 1) / (units === 'px' ? n : 1000);
		if (e.key === 'Delete' || e.key === 'Backspace') guides.remove(line.id);
		else if (/^Arrow(Left|Right|Down|Up)$/.test(e.key)) {
			const sign = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
			guides.begin(line.axis, line);
			guides.move(Math.max(0, Math.min(1, line.fraction + step * sign)));
			guides.commit();
		} else return;
		e.preventDefault();
		e.stopPropagation();
	}
	$effect(() => {
		// Never apply a pointer coordinate captured in a different layout.
		void view; void r.display; void r.numbers; void r.external; void r.mark.tool;
		untrack(() => finish());
	});
	onDestroy(() => finish());
</script>

<svelte:window onblur={() => finish()} onkeydowncapture={escape}
	onpointermovecapture={move} onpointerupcapture={(e) => finish(e, e.button === 0)}
	onpointercancelcapture={(e) => finish(e)} />
<div class="ruler-layer" bind:this={root} use:listen use:arrive={'guides'}
	role="group" aria-label="Rulers and custom guides" data-rulers={units}
	data-grab={guides.draft?.axis ?? (hover && active ? active.axis : undefined)}
	onlostpointercapture={(e) => { if (e.target === root) finish(e); }}>
	{#if x.span > 0 && y.span > 0}
		<div class="frame" style:left={x.from+'px'} style:top={y.from+'px'}
			style:width={x.span+'px'} style:height={y.span+'px'}>
			<span class="sr-only" id={hintId}>Drag to move. Arrow keys nudge. Delete or drag back to the ruler to remove.</span>
			<Button variant="ghost" size="room" class={removing ? 'unit removing' : 'unit'}
				aria-label={removing ? 'Release to remove guide' : units === 'px' ? 'Use percentage rulers' : 'Use pixel rulers'}
				onclick={() => prefs.labGuides.units = units === 'px' ? '%' : 'px'}>
				{#if removing}<Trash size={14} />{:else}{units}{/if}
			</Button>
			<!-- The bars and handles give inline hints so a floating tooltip never covers the footage. -->
			<Button variant="ghost" size="room" class="bar top" data-ruler-bar="top" data-tooltip-trigger="inline"
				aria-label="Drag down to add a horizontal guide" onclick={(e) => addCentered(e,'y')}>
				<svg class="size-full" aria-hidden="true" width="100%" height="100%">
					{#each x.ticks as tick}
						{@const a = tick.at - x.from}
						<path d={'M'+a+' '+size+(tick.label ? 'v-8' : 'v-4')} />
						{#if tick.label && a < x.span-35}<text x={a+3} y={size-10}>{tick.label}</text>{/if}
					{/each}
				</svg>
				{#if x.span > 125 && !guides.draft}<span class="hint">Drag ↓</span>{/if}
			</Button>
			<Button variant="ghost" size="room" class="bar left" data-ruler-bar="left" data-tooltip-trigger="inline"
				aria-label="Drag right to add a vertical guide" onclick={(e) => addCentered(e,'x')}>
				<svg class="size-full" aria-hidden="true" width="100%" height="100%">
					{#each y.ticks as tick}
						{@const a = tick.at - y.from}
						<path d={'M'+size+' '+a+(tick.label ? 'h-8' : 'h-4')} />
						{#if tick.label && a > 34}<text transform={'translate('+(size-10)+' '+(a-3)+') rotate(-90)'}>{tick.label}</text>{/if}
					{/each}
				</svg>
				{#if y.span > 125 && !guides.draft}<span class="hint">Drag →</span>{/if}
			</Button>
			<div class="guides" aria-hidden="true">
				{#each lines as line (line.id)}
					<span class="line" class:vertical={line.axis==='x'} class:hot={active?.id === line.id}
						class:locked={active?.id === line.id && !!lock}
						data-custom-guide={line.axis} style:--at={line.at+'px'}></span>
				{/each}
			</div>
			{#each lines as line (line.id)}
				<Button variant="ghost" size="room" class={['handle', { vertical: line.axis === 'x', hot: active?.id === line.id }]}
					style={'--at:'+line.at+'px'} data-guide-handle={line.id} data-tooltip-trigger="inline"
					aria-label={names[line.axis] + ' guide · ' + line.label}
					aria-describedby={hintId}
					onfocus={() => focus=line.id} onblur={() => focus=null}
					onkeydown={(e) => adjust(e, line)}
					ondblclick={() => guides.remove(line.id)}>
				</Button>
			{/each}
			{#if active && active.span > 66}
				<output class="readout" class:vertical={active.axis === 'x'} aria-live="off" data-snapped={lock?.kind}
					style:--at={Math.max(34, Math.min(active.span-34, active.at))+'px'}>
					{#if lock}<Magnet size={12} />{/if}{active.label}
				</output>
			{/if}
		</div>
	{/if}
	{#if r.probe.active}<ProbeReadout {r} {i} {view} />{/if}
</div>

<style>
	.ruler-layer {
		position: absolute;
		inset: var(--ruler) 0 0 var(--ruler);
		pointer-events: none;
		user-select: none;
		touch-action: none;
		z-index: 2;
	}
	.frame { position: absolute; --outside: calc(-1 * var(--ruler)); }
	.frame :global(button) {
		position: absolute;
		pointer-events: auto;
		transition: background-color var(--quick), color var(--quick);
		translate: none;
		box-shadow: none;
		padding: 0;
		margin: 0;
		border: 0;
		border-radius: 0;
		background: #191919;
		color: #b0b0b0;
		touch-action: none;
	}
	.frame :global(button:focus-visible) { background-color: var(--tint); z-index: 3; }
	.frame :global(.unit) {
		display: grid;
		place-items: center;
		top: var(--outside);
		left: var(--outside);
		width: var(--ruler);
		height: var(--ruler);
		font: 600 11px ui-monospace, monospace;
		color: var(--iris);
		cursor: pointer;
	}
	.frame :global(.unit:hover) { background: #262626; }
	.frame :global(.unit.removing) { background: #2a2a2a; color: #afafaf; }
	.frame :global(.bar) { overflow: hidden; }
	.frame :global(.bar:hover) { background: #242424; color: #eaeaea; }
	.frame :global(.top) { top: var(--outside); left: 0; width: 100%; height: var(--ruler); cursor: ns-resize; }
	.frame :global(.left) { left: var(--outside); top: 0; width: var(--ruler); height: 100%; cursor: ew-resize; }
	.frame svg { display: block; position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
	path { stroke: currentColor; opacity: .72; shape-rendering: crispEdges; }
	text { fill: currentColor; font: 10px ui-monospace, monospace; font-variant-numeric: tabular-nums; }
	.guides { position: absolute; inset: 0; overflow: hidden; }
	.line {
		position: absolute;
		left: 0;
		top: clamp(0px, var(--at), 100% - 1px);
		width: 100%;
		height: 1px;
		background: #bebebe;
		box-shadow: 0 0 0 1px #12121250;
	}
	.line.vertical { left: clamp(0px, var(--at), 100% - 1px); top: 0; width: 1px; height: 100%; }
	.line.hot { background: #e1e1e1; box-shadow: 0 0 0 1px #868686c9; }
	.line.locked { background: #d2d2d2; box-shadow: 0 0 0 1px #19191980; }
	.frame :global(.handle) {
		top: calc(var(--at) - 6px);
		left: var(--outside);
		height: 12px;
		width: var(--ruler);
		display: grid;
		place-items: center end;
		cursor: ns-resize;
		background: transparent;
	}
	.frame :global(.handle.vertical) {
		left: calc(var(--at) - 6px);
		top: var(--outside);
		width: 12px;
		height: var(--ruler);
		place-items: end center;
		cursor: ew-resize;
	}
	.frame :global(.handle)::before { content: ''; width: 8px; height: 8px; background: #bebebe; clip-path: polygon(10% 0,100% 50%,10% 100%); }
	.frame :global(.handle.vertical)::before { transform: rotate(90deg); }
	.frame :global(.handle.hot)::before { background: white; }
	.readout, .hint {
		position: absolute;
		display: grid;
		place-items: center;
		pointer-events: none;
		font: 600 11px/1 ui-monospace, monospace;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		background: #303030;
		color: #e6e6e6;
		border-radius: 5px;
		overflow: hidden;
	}
	.readout {
		left: calc(var(--outside) + 1px);
		top: calc(var(--at) - 33px);
		width: calc(var(--ruler) - 2px);
		height: 66px;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
	}
	.readout.vertical {
		left: calc(var(--at) - 33px);
		top: calc(var(--outside) + 1px);
		width: 66px;
		height: calc(var(--ruler) - 2px);
		writing-mode: horizontal-tb;
		transform: none;
	}
	.readout[data-snapped] {
		display: flex;
		justify-content: center;
		gap: 3px;
		background: #393939;
		color: #e0e0e0;
		font-size: 10px;
	}
	.readout :global(svg) { width: 12px; height: 12px; }
	.readout:not(.vertical) :global(svg) { transform: rotate(90deg); }
	.hint { inset: 2px 3px 2px auto; width: 54px; opacity: 0; transition: opacity var(--quick); }
	:global(.bar:hover) .hint, :global(.bar:focus-visible) .hint { opacity: 1; }
	:global(.left) .hint { inset: auto 2px 3px; width: auto; height: 54px; writing-mode: vertical-rl; }
	:global(.pane:has(.ruler-layer[data-grab='x']) :is(.surface, .reference-plane)) { cursor: ew-resize !important; }
	:global(.pane:has(.ruler-layer[data-grab='y']) :is(.surface, .reference-plane)) { cursor: ns-resize !important; }
</style>
