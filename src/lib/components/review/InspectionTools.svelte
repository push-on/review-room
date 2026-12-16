<script lang="ts">
	import type { Review } from '#lib/client/review.svelte.js';
	import ToolButton from '../app/ToolButton.svelte';
	import Thirds from '@lucide/svelte/icons/grid-3x3';
	import Centre from '@lucide/svelte/icons/grid-2x2';
	import Margins from '@lucide/svelte/icons/ratio';
	import Gray from '@lucide/svelte/icons/contrast';
	import Clear from '@lucide/svelte/icons/circle-slash';
	import { Button } from '#lib/components/ui/button/index.js';
	import Ruler from '@lucide/svelte/icons/ruler';

	let { r, close }: { r: Review; close: () => void } = $props();
	const options = [
		['thirds', Thirds, 'Rule of thirds'],
		['centre', Centre, 'Centre lines'],
		['margins', Margins, '5% and 10% margins']
	] as const;
</script>

<span class="kicker">Review aids</span>
<div role="group" aria-label="Review aids" class="aids">
	{#each options.filter(([key]) => key !== 'margins' || !r.visible('tools')) as [key, Icon, name]}
		<ToolButton label={name} aria-pressed={r.guide === key}
			onclick={() => (r.guide = r.guide === key ? 'off' : key)}><Icon /></ToolButton>
	{/each}
	<ToolButton label="Grayscale" shortcut="⇧ D" aria-pressed={r.grayscale}
		onclick={() => (r.grayscale = !r.grayscale)}><Gray /></ToolButton>
	<ToolButton label="Clear review aids" shortcut="Esc" disabled={!r.inspecting}
		onclick={() => r.clearAids()}><Clear /></ToolButton>
</div>
<Button size="room" variant="ghost" class="menu-item" aria-pressed={r.probing}
	title="Click to sample colour or drag to measure" disabled={r.player.playing}
	onclick={() => { r.probe.arm(); close(); }}>
	<Ruler />{r.player.playing ? 'Pause to inspect' : 'Measure or sample colour'}
</Button>

<style>
	.aids {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		padding: 0 5px 6px;
		gap: 3px;
	}
</style>
