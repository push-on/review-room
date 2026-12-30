<script lang="ts">
	import { app, prefs } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import Safe from 'phosphor-svelte/lib/BoundingBoxIcon';
	import Ruler from 'phosphor-svelte/lib/RulerIcon';
	import QuickTools from './QuickTools.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import InspectionTools from './InspectionTools.svelte';

	let { r, horizontal = false }: { r: Review; horizontal?: boolean } = $props();
	const side = $derived(app.device !== 'narrow' && horizontal ? 'left' : 'top');
	const names = { narratives: 'Social - Vertical posts', instagram: 'Social ads', both: '5% and 10%', action: '5% action', title: '10% title', custom: 'Custom' };
</script>

<QuickTools label="Safe zone presets" {horizontal}>
	{#snippet children(held, open, id)}
		<ToolButton class="tool" label="Safe zones" {side} aria-pressed={r.margins}
			flyoutOnHover={app.device !== 'narrow'}
			aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined}
			hint={'Safe zones · ' + names[prefs.labGuides.preset]}
			onclick={(e) => { if (!held || e.detail === 0) r.toggleAid('margins'); }}>
			<Safe />
		</ToolButton>
	{/snippet}
	{#snippet items(close)}<InspectionTools {r} {close} kind="safe" {horizontal} />{/snippet}
</QuickTools>
<QuickTools label="Ruler and grid options" {horizontal}>
	{#snippet children(held, open, id)}
		<ToolButton class="tool" label="Rulers" {side} aria-pressed={r.rulers}
			flyoutOnHover={app.device !== 'narrow'}
			aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined}
			hint="Rulers · Drag from the top or left for a guide"
			onclick={(e) => { if (!held || e.detail === 0) r.toggleAid('rulers'); }}>
			<Ruler />
		</ToolButton>
	{/snippet}
	{#snippet items(close)}<InspectionTools {r} {close} kind="rulers" {horizontal} />{/snippet}
</QuickTools>
