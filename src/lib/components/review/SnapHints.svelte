<script lang="ts">
	import { guideAxis, type PictureView } from '#lib/client/review-aids.js';
	import type { SmartSnap } from '#lib/client/smart-snap.svelte.js';

	let { snap, view }: { snap: SmartSnap; view: PictureView } = $props();
	const x = $derived(guideAxis(view, 'x'));
	const y = $derived(guideAxis(view, 'y'));
	const a = $derived(snap.x && x.origin + snap.x.at * x.length);
	const b = $derived(snap.y && y.origin + snap.y.at * y.length);
</script>

{#if a != null || b != null}
	<svg width="100%" height="100%" aria-hidden="true" data-snap-hints
		data-snap-x={snap.x?.kind} data-snap-y={snap.y?.kind}>
		{#each ['#1c160c99', '#ffcf67'] as stroke, i}
			<g {stroke} stroke-width={i ? 1.25 : 2.5} stroke-dasharray="5 3">
				{#if a != null}<line x1={a} x2={a} y1={y.from} y2={y.to} />{/if}
				{#if b != null}<line x1={x.from} x2={x.to} y1={b} y2={b} />{/if}
			</g>
		{/each}
		{#if a != null && b != null}
			<circle cx={a} cy={b} r="3.5" fill="#ffcf67" stroke="#382b10" />
		{/if}
	</svg>
{/if}

<style>
	svg { position: absolute; inset: 0; z-index: 3; pointer-events: none; overflow: hidden; }
</style>
