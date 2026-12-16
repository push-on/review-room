<script lang="ts">
	import Move from '@lucide/svelte/icons/move';
	import Size from '@lucide/svelte/icons/scaling';
	import Turn from '@lucide/svelte/icons/rotate-cw';
	import { Button } from '#lib/components/ui/button/index.js';
	import { boxOf } from '#lib/client/geometry.js';
	import type { LabelAction } from '#lib/client/label-gesture.js';
	import type { Markup } from '#lib/client/markup.svelte.js';
	import type { Shape } from '#lib/types.js';

	let { m, label, W, H, x0, y0, paneWidth, paneHeight, edit, aligned = false }: {
		m: Markup; label: Shape; W: number; H: number; x0: number; y0: number;
		paneWidth: number; paneHeight: number; edit: () => void; aligned?: boolean;
	} = $props();
	const actions = [
		{ id: 'move', icon: Move, title: 'Move text', hint: 'Drag or use arrow keys' },
		{ id: 'size', icon: Size, title: 'Resize text', hint: 'Drag right to enlarge or use arrow keys' },
		{ id: 'turn', icon: Turn, title: 'Rotate text', hint: 'Drag left or right · Shift snaps to 15°' }
	] as const;
	const drag = $derived(m.labelDrag);
	// Freeze the tray during a gesture, even if the label crosses the top edge.
	const corners = $derived(boxOf(drag?.base ?? label, W, H));
	const cx = $derived(x0 + (corners[0][0] + corners[2][0]) * W / 2);
	const above = $derived(y0 + Math.min(...corners.map((p) => p[1])) * H - 48);
	const below = $derived(y0 + Math.max(...corners.map((p) => p[1])) * H + 10);
	const left = $derived(Math.max(4, Math.min(cx - 56, paneWidth - 116)));
	const top = $derived(Math.max(4, Math.min(above >= 4 ? above : below, paneHeight - 44)));

	function key(e: KeyboardEvent, action: LabelAction) {
		if (e.ctrlKey || e.metaKey || e.altKey || m.active) return;
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			edit();
			return;
		}
		const step = e.shiftKey ? (action === 'turn' ? 15 : 10) : 1;
		const x = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
		const y = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
		if (!x && !y) return;
		e.preventDefault();
		e.stopPropagation();
		if (action === 'move') m.stepLabel(action, x, y, W, H);
		else m.stepLabel(action, (x - y) * (action === 'size' ? 2 : 1), 0, W, H);
	}
</script>

<div class="grips" role="group" aria-label="Position text"
	style:transform={'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)'}>
	{#each actions as action (action.id)}
		{@const Icon = action.icon}
		<Button size="room" variant="ghost" class="icon grip" data-label-grip={action.id}
			aria-label={action.title} title={action.title + ' · ' + action.hint}
			data-held={drag?.action === action.id || undefined}
			onkeydown={(e) => key(e, action.id)}>
			<Icon />
		</Button>
	{/each}
	{#if drag && drag.action !== 'move'}
		<span class="mono" class:aligned class:under={top < 30}>
			{drag.action === 'size' ? label.font : (label.angle ?? 0) + '°'}
		</span>
	{/if}
</div>

<style>
	.grips .mono.aligned { background: #4c3711; color: #ffdf8a; }
	.grips {
		position: absolute;
		inset: 0 auto auto 0;
		z-index: 5;
		display: flex;
		width: 112px;
		padding: 2px;
		color: #fff;
		background: #17181df7;
		border: 1px solid #ffffff30;
		border-radius: 12px;
		box-shadow: 0 3px 14px #0004;
		touch-action: none;
	}
	.grips :global(.grip) {
		width: 36px;
		height: 34px;
		padding: 0;
		color: inherit;
		cursor: ew-resize;
	}
	.grips :global(.grip[data-label-grip='move']) { cursor: grab; }
	.grips :global(.grip[data-held]) { background: #ffffff1a; color: var(--iris); }
	.grips :global(svg) { width: 16px; height: 16px; }
	.grips span {
		position: absolute;
		inset: auto 26px calc(100% + 4px);
		pointer-events: none;
		border-radius: 7px;
		background: #13151bee;
		font-size: 12px;
		line-height: 24px;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}
	.grips span.under { top: calc(100% + 4px); bottom: auto; }
</style>
