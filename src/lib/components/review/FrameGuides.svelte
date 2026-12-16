<script lang="ts">
	import { guidePath, type Guide } from '#lib/client/review-aids.js';
	import type { Viewport } from '#lib/client/image-tiles.js';
	let { guide, view }: { guide: Guide; view: Viewport & { w: number; h: number } } = $props();
	const path = $derived(guidePath(guide, view));
</script>

<svg aria-hidden="true" width="100%" height="100%" fill="none" data-guide={guide}
	stroke-dasharray={guide === 'margins' ? '6 4' : undefined}>
	<path d={path} stroke="#000" stroke-opacity=".42" stroke-width="2.5" />
	<path d={path} stroke="#fff" stroke-opacity=".81" stroke-width="1" />
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
	}
</style>
