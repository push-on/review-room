<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { measurement, toScreen, type PictureView } from '#lib/client/review-aids.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import Copy from '@lucide/svelte/icons/copy';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Close from '@lucide/svelte/icons/x';
	let { r, i, view }: { r: Review; i: Slot; view: PictureView } = $props();

	const reading = $derived(r.probe.reading?.slot === i ? r.probe.reading : null);
	const start = $derived(reading && toScreen(reading.start, view));
	const end = $derived(reading && toScreen(reading.end, view));
	const distance = $derived(reading?.ruler ? measurement(reading.start, reading.end) : null);
	const value = $derived(distance ? distance.length + ' px · ' + distance.angle + '°' : reading?.color);
	const copy = $derived(distance ? value + ' · ' + distance.width + ' × ' + distance.height + ' px' : value);
	const label = $derived(distance ? 'Copy measurement' : 'Copy colour before grayscale (display estimate)');
	const promptPane = $derived(r.double && r.display === 'blink' ? r.blink :
		r.double && r.display === 'wipe' && r.divider < 50 ? 1 : 0);
	const tracking = $derived(r.probe.dragging);
	const barTop = $derived(r.rulerSize ? Math.max(0, view.height / 2 - view.y * view.scale) - r.rulerSize + 'px' : undefined);
</script>

{#if r.probe.armed && i === promptPane}
	<div class="probe prompt" class:inbar={!!r.rulerSize} style:top={barTop} role="status">
		<Ruler size={15} />Click for colour · Drag to measure
	</div>
{:else if reading && start && end}
	<svg class="probe" aria-hidden="true" width="100%" height="100%" fill="none">
		{#each ['#06080cce', '#fff'] as color, layer}
			<g stroke={color} stroke-width={layer ? 1.25 : 3.25}>
				{#if distance}
					<line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} />
					<circle cx={start[0]} cy={start[1]} r="3.5" />
				{/if}
				<circle cx={end[0]} cy={end[1]} r="4.5" />
			</g>
		{/each}
	</svg>
	{#if distance || !tracking}
		<div class="probe result mono" class:tracking class:inbar={!!r.rulerSize} role="group" aria-label="Frame inspection"
			style:left={r.rulerSize ? '50%' : Math.max(6, Math.min(view.width - 196, end[0] - 92)) + 'px'}
			style:top={barTop ?? Math.max(6, Math.min(view.height - 42, end[1] > 62 ? end[1] - 54 : end[1] + 18)) + 'px'}>
			{#if distance}<Ruler size={15} />
			{:else if reading.color}<span class="swatch" style:background={reading.color}></span>{/if}
			{#if value && !tracking}
				<Button variant="ghost" size="room" class="copy" aria-label={label + ' · ' + copy} title={label}
					onpointerdown={(e) => e.stopPropagation()} onclick={() => r.copy(copy)}>
					{reading.color ? '≈ ' + value : value}<Copy size={14} />
				</Button>
			{:else}
				<span>{value ?? 'Sample unavailable'}</span>
			{/if}
			{#if !tracking}
				<Button variant="ghost" size="room" class="dismiss" title="Dismiss inspection (Esc)" aria-label="Dismiss inspection"
					onpointerdown={(e) => e.stopPropagation()} onclick={() => r.probe.clear()}><Close size={15} /></Button>
			{/if}
		</div>
	{/if}
{/if}

<style>
	.probe {
		position: absolute;
		pointer-events: none;
		z-index: 4;
	}
	svg.probe {
		inset: 0;
		overflow: hidden;
	}
	div.probe {
		display: flex;
		align-items: center;
		gap: 5px;
		background: #121318f2;
		color: #fff;
		padding: 2px 3px 2px 10px;
		border: 1px solid #fff4;
		border-radius: 8px;
		font-size: 12px;
		font-weight: 560;
		line-height: 1.35;
		max-width: calc(100% - 12px);
	}
	div.prompt {
		left: 50%;
		top: 12%;
		transform: translateX(-50%);
		width: max-content;
		padding: 7px 11px;
	}
	div.tracking { padding: 7px 10px; }
	.swatch {
		width: 15px;
		height: 15px;
		border: 1px solid #fffa;
		border-radius: 4px;
	}
	.result :global(button) {
		display: flex;
		align-items: center;
		pointer-events: auto;
		cursor: pointer;
		color: inherit;
		gap: 6px;
		padding: 4px 3px;
		min-height: 28px;
		font-size: inherit;
		font-weight: inherit;
		flex-wrap: wrap;
		white-space: normal;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.result :global(button:hover) { background: #ffffff21; }
	.result :global(.dismiss) { width: 28px; }
	@media (pointer: coarse) {
		.result :global(button) { min-height: 40px; }
		.result :global(.dismiss) { width: 40px; }
	}
	div.probe.inbar {
		width: max-content;
		height: var(--ruler);
		transform: translateX(-50%);
		padding: 0 6px;
		font-size: 11px;
		border-radius: 5px;
		white-space: nowrap;
		overflow: hidden;
		background: #12252a;
		color: #b3f6ff;
	}
	.result.inbar :global(button) {
		padding: 0 3px;
		min-height: 0;
		height: 100%;
		white-space: nowrap;
		flex-wrap: nowrap;
	}
	.result.inbar :global(.dismiss) { width: var(--ruler); flex: none; }
</style>
