<script lang="ts">
	import { arrive } from '#lib/client/ui-motion.js';
	import { guideGeometry, guideSettings, rulerTicks, type Guide, type Grid,
		type GuideSettings, type PictureView } from '#lib/client/review-aids.js';
	let { guide, view, grid, showRulers = false, settings = guideSettings() }: {
		guide: Guide; view: PictureView; grid?: Grid; showRulers?: boolean; settings?: GuideSettings;
	} = $props();
	const lines = $derived(grid ?? (guide === 'margins' ? 'off' : guide));
	const geo = $derived(guideGeometry(view, lines, guide === 'margins', settings));
	const rulers = $derived(showRulers ? rulerTicks(view, settings.units) : null);
</script>

{#snippet line(d: string, dash?: string)}
	{#if d}
		<g stroke-dasharray={dash}>
			<path {d} stroke="#000" stroke-opacity=".5" stroke-width="2.5" />
			<path {d} stroke="#fff" stroke-opacity=".86" stroke-width="1" />
		</g>
	{/if}
{/snippet}

<svg aria-hidden="true" width="100%" height="100%" fill="none" data-guide={guide} use:arrive={'guides'}
	data-preset={guide === 'margins' ? settings.preset : undefined} data-grid={lines}>
	{#if geo.shadePath && settings.dim}
		<path d={geo.shadePath} fill="black" fill-opacity={settings.dim / 100} fill-rule="evenodd" />
	{/if}
	{@render line(geo.cropPath)}
	{@render line(geo.gridPath)}
	{#if geo.marginPath && settings.preset === 'narratives'}
		<path d={geo.marginPath} stroke="#071417" stroke-opacity=".46" stroke-width="3" />
		<path d={geo.marginPath} stroke="#42e4dc" stroke-opacity=".96" stroke-width="1.5" />
	{:else}
		{@render line(geo.marginPath, '6 4')}
	{/if}
	{#if rulers && rulers.x.to - rulers.x.from > 32 && rulers.y.to - rulers.y.from > 32}
		{@const a = rulers.x}
		{@const b = rulers.y}
		<g data-rulers={settings.units}>
			<rect x={a.from} y={b.from} width={a.to - a.from} height="18" fill="#080a0dd6"/>
			<rect x={a.from} y={b.from + 18} width="18" height={b.to - b.from - 18} fill="#080a0dd6"/>
			{#each a.ticks as tick}
				{#if tick.at > a.from + 18}
					<path stroke="#fffc" d={'M' + tick.at + ' ' + (b.from+18) + (tick.label ? 'v-8' : 'v-3')} />
					{#if tick.label && tick.at < a.to - 40}
						<text x={tick.at+3} y={b.from+11}>{tick.label}</text>
					{/if}
				{/if}
			{/each}
			{#each b.ticks as tick}
				{#if tick.at > b.from + 18}
					<path stroke="#fffc" d={'M' + (a.from+18) + ' ' + tick.at + (tick.label ? 'h-8' : 'h-3')} />
					{#if tick.label && tick.at > b.from + 58}
						<text transform={'translate('+(a.from+11)+' '+(tick.at-3)+') rotate(-90)'}>{tick.label}</text>
					{/if}
				{/if}
			{/each}
			<text x={a.from+9} y={b.from+11} text-anchor="middle" class="unit">{settings.units}</text>
		</g>
	{/if}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
		user-select: none;
	}
	text { fill: #fffe; font: 10px ui-monospace, monospace; font-variant-numeric: tabular-nums; }
	text.unit { fill: #7feaff; font-weight: 650; }
</style>
