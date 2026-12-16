<script lang="ts">
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { app } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import Guides from '@lucide/svelte/icons/ratio';
	import ToolButton from '../app/ToolButton.svelte';
	import ToolSlot from './ToolSlot.svelte';
	import InspectionTools from './InspectionTools.svelte';

	let { r, horizontal }: { r: Review; horizontal: boolean } = $props();
	let open = $state(false);
	const side = $derived(app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right');
</script>

<ToolSlot label="Guides" bind:open>
	{#snippet children(held)}
		<ToolButton class="tool" label="Toggle guides" {side} shortcut="⇧ G"
			hint="Guides · Click to toggle · Hold or right-click for safe margins and rulers"
			aria-pressed={r.guided} onclick={(e) => { if (!held || e.detail === 0) r.toggleGuides(); }}>
			<Guides />
		</ToolButton>
	{/snippet}
	{#snippet flyout(corner)}
		<Popover.Root bind:open>
			<Popover.Trigger class="family-corner" aria-label="Safe margins and rulers" title="Safe margins and rulers">
				{@render corner()}
			</Popover.Trigger>
			<Popover.Content aria-label="Guides" class="pop guides-menu" {side} sideOffset={8}
				align="center" collisionPadding={10} preventScroll={false}>
				<InspectionTools {r} close={() => (open = false)} />
			</Popover.Content>
		</Popover.Root>
	{/snippet}
</ToolSlot>

<style>
	:global(.pop.guides-menu) {
		width: min(306px, calc(100vw - 20px));
		max-height: min(calc(100dvh - 20px), var(--bits-popover-content-available-height, 100dvh));
		overflow: auto;
		overscroll-behavior: contain;
	}
</style>
