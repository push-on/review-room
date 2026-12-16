<script lang="ts">
	import { arrive } from '#lib/client/ui-motion.js';
	import { guideGeometry, guideSettings, type Guide, type Grid,
		type GuideSettings, type PictureView } from '#lib/client/review-aids.js';
	let { guide, view, grid, settings = guideSettings() }: {
		guide: Guide; view: PictureView; grid?: Grid; settings?: GuideSettings;
	} = $props();
	const lines = $derived(grid ?? (guide === 'margins' ? 'off' : guide));
	const geo = $derived(guideGeometry(view, lines, guide === 'margins', settings));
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
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
		user-select: none;
	}
</style>
