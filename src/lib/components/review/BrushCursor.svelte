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
	const offset = $derived(Math.min(90, Math.max(19, radius + 9)));
	const left = $derived(Math.max(5, Math.min(at[0] - 39, paneWidth - 83)));
	const top = $derived(Math.max(5, Math.min(paneHeight - 33, at[1] > offset + 33
		? at[1] - offset - 28 : at[1] + offset)));
</script>

<!-- Keep a viewport-sized clip even for a highlighter enlarged far beyond the frame. -->
<div class="tip" aria-hidden="true" data-tip={erase ? 'trim' : tip ?? 'round'}>
	<svg width="100%" height="100%" fill="none">
		<g transform={'translate(' + at[0] + ' ' + at[1] + ')'}>
			{#each ['#08090dde', 'white'] as contrast, index}
				<g stroke={contrast} stroke-width={index ? 1 : 3}>
					{#if flat}
						<rect x={-radius} y={-radius} width={diameter} height={diameter}
							fill={color} fill-opacity={size && index ? .18 : 0} />
					{:else}
						<circle r={radius} stroke-dasharray={tip === 'dotted' && diameter > 10 ? '3 2' : undefined}
							fill={color} fill-opacity={size && index && !erase ? .18 : 0} />
					{/if}
					{#if diameter < 9}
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
			<Horizontal size={15} />{size}{erase ? ' px' : ''}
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
	}
	.tip svg { display: block; }
	.readout {
		position: absolute;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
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
</style>
