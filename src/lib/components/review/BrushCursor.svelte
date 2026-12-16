<script lang="ts">
	import Horizontal from '@lucide/svelte/icons/move-horizontal';
	import type { MarkStyle, Point } from '#lib/types.js';

	let { at, diameter, tip, color, size, paneWidth, paneHeight, erase = false }: {
		at: Point;
		diameter: number;
		tip?: MarkStyle;
		color: string;
		size?: number;
		paneWidth: number;
		paneHeight: number;
		erase?: boolean;
	} = $props();

	const radius = $derived(diameter / 2);
	const flat = $derived(tip === 'flat');
	// Keep this badge on one side of the initial press for the whole gesture.
	const left = $derived(Math.max(5, Math.min(at[0] - 39, paneWidth - 83)));
	const top = $derived(Math.max(5, Math.min(paneHeight - 33, at[1] > 88 ? at[1] - 78 : at[1] + 50)));
</script>

<!-- Keep a viewport-sized clip even for a highlighter enlarged far beyond the frame. -->
<div class="tip" aria-hidden="true" data-tip={erase ? 'trim' : tip ?? 'round'}>
	<svg width="1" height="1" fill="none" overflow="visible"
		style:transform={'translate3d(' + at[0] + 'px,' + at[1] + 'px,0)'}
		class:small={diameter < 384}>
		<g>
			{#each ['#08090dde', 'white'] as contrast, index}
				<g stroke={contrast} stroke-width={index ? 1 : 3}>
					{#if flat}
						<rect x={-radius} y={-radius} width={diameter} height={diameter}
							fill={color} fill-opacity={size && index ? .18 : 0} />
					{:else}
						<circle r={radius} stroke-dasharray={tip === 'dotted' && diameter > 10 ? '3 2' : undefined}
							fill={color} fill-opacity={size && index && !erase ? .18 : 0} />
					{/if}
					{#if size != null}
						<path d="M-3 0h6 M0 -3v6" />
					{:else if diameter < 9}
						<path d="M-10 0h4 M6 0h4 M0 -10v4 M0 6v4" />
					{:else if diameter > 19}
						<path d="M-4 0h8 M0 -4v8" />
					{/if}
				</g>
			{/each}
		</g>
	</svg>
	{#if size != null}
		<span class="readout mono" style:left={left + 'px'} style:top={top + 'px'}>
			<Horizontal size={15} /><span>{size}{erase ? ' px' : ''}</span>
		</span>
	{/if}
</div>

<style>
	.tip {
		position: absolute;
		inset: 0;
		z-index: 3;
		pointer-events: none;
		overflow: hidden;
		contain: strict;
	}
	.tip > svg {
		display: block;
		overflow: visible;
		transition: none;
	}
	.tip > svg.small { will-change: transform; }
	.readout {
		position: absolute;
		display: grid;
		grid-template-columns: 16px 44px;
		align-items: center;
		justify-content: center;
		gap: 3px;
		contain: layout paint;
		transition: none;
		width: 78px;
		height: 28px;
		font-size: 12px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: white;
		background: #121318ee;
		border: 1px solid #ffffff4a;
		border-radius: 7px;
	}
	.readout :global(svg) { color: var(--iris); }
	.readout span { text-align: right; padding-right: 2px; white-space: nowrap; }
</style>
