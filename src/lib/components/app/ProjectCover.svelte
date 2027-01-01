<script lang="ts">
	import { prefs } from '#lib/client/state.svelte.js';
	import type { Summary } from '#lib/types.js';
	import Folder from '@lucide/svelte/icons/folder-open';
	import MediaIcon from './MediaIcon.svelte';
	import { wavePath } from '#lib/client/motion-profile.js';

	let { tiles = [] }: { tiles?: Summary['preview'] } = $props();
</script>

<div class="mosaic" data-count={tiles.length} aria-hidden="true">
	{#each tiles as tile (tile.id)}
		<div class="tile" data-preview-asset={tile.id} data-media={tile.kind}>
			{#if tile.kind === 'audio'}
				<svg viewBox="0 0 120 36" preserveAspectRatio="none"><path d={wavePath} /></svg>
			{:else}
				<MediaIcon kind={tile.kind} />
			{/if}
			{#if tile.poster}
				{#key tile.poster}
					<img style:background={tile.kind === 'image' || tile.kind === 'pair' ? prefs.background : undefined} src={tile.poster} loading="lazy" decoding="async" alt="" draggable="false"
						onerror={(event) => event.currentTarget.setAttribute('hidden', '')} />
				{/key}
			{/if}
		</div>
	{:else}
		<Folder />
	{/each}
</div>

<style>
	.mosaic {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-rows: 1fr;
		gap: clamp(1px, .55cqw, 3px);
		background: var(--shelf);
	}
	.mosaic[data-count='0'], .mosaic[data-count='1'] { grid-template-columns: 1fr; }
	.mosaic[data-count='0'] { place-items: center; background: var(--well); color: var(--iris); }
	.mosaic :global(> svg) { width: 18%; height: auto; stroke-width: 1.4; }
	.mosaic[data-count='3'] .tile:first-child { grid-row: span 2; }
	.tile {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 0;
		overflow: hidden;
		background: #131313;
	}
	.tile[data-media='audio'] { background: linear-gradient(125deg,#2d2d2d,#222222); }
	.tile > svg { width: 100%; height: 62%; stroke: var(--iris); stroke-width: 1.1; stroke-linecap: round; }
	img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #111111; }
	.mosaic[data-count='1'] img { object-fit: contain; }
</style>
