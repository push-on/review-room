<script lang="ts">
	import Library from 'phosphor-svelte/lib/StackIcon';
	import type { Kind } from '#lib/types.js';
	import { kinds } from '#lib/types.js';
	import Video from 'phosphor-svelte/lib/FilmStripIcon';
	import Audio from 'phosphor-svelte/lib/WaveformIcon';
	import Image from 'phosphor-svelte/lib/ImageIcon';
	import Pair from 'phosphor-svelte/lib/ImagesIcon';
	const icons = { '': Library, video: Video, audio: Audio, image: Image, pair: Pair };
	let {
		kind,
		filename = '',
		small = false,
		tile = false,
		format = false
	}: { kind: Kind | ''; filename?: string; small?: boolean; tile?: boolean; format?: boolean } = $props();
	const Icon = $derived(icons[kind]);
	const ext = $derived(filename.match(/\.([a-z0-9]{2,6})$/i)?.[1].toUpperCase());
	const name = $derived((kind ? kinds[kind] : 'All media') + (ext ? ' · ' + ext : ''));
</script>

<span
	class="media-icon"
	class:small
	class:tile
	class:format={format && !!ext}
	data-media={kind}
	role="img"
	aria-label={name}
	title={name}
>
	<Icon aria-hidden="true" />
	{#if format && ext}<span aria-hidden="true">{ext}</span>{/if}
</span>

<style>
	.media-icon {
		flex: none;
		display: inline-grid;
		place-items: center;
		color: var(--media, currentColor);
		vertical-align: middle;
	}
	.media-icon :global(svg) {
		width: 18px;
		height: 18px;
		stroke-width: 1.95;
		color: inherit;
	}
	.media-icon.small :global(svg) {
		width: 14px;
		height: 14px;
	}
	.media-icon.format {
		gap: 3px;
		min-width: 32px;
		font-size: 9px;
		letter-spacing: 0.02em;
		font-weight: 660;
		line-height: 1;
	}
	.tile {
		background: color-mix(in srgb, var(--media) 13%, transparent);
		border-radius: 5px;
		width: 32px;
		height: 32px;
	}
	.tile.small {
		width: 25px;
		height: 25px;
		border-radius: 4px;
	}
	@media (max-width: 767px) {
		.tile {
			width: 25px;
			height: 25px;
			border-radius: 4px;
		}
		.tile :global(svg) {
			width: 16px;
			height: 16px;
		}
	}
</style>
