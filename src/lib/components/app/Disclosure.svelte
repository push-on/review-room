<script lang="ts">
	import * as Collapsible from '#lib/components/ui/collapsible/index.js';
	import Chevron from '@lucide/svelte/icons/chevron-right';
	import type { Snippet } from 'svelte';
	let {
		title,
		children,
		class: className = '',
		expand = false
	}: { title: Snippet; children: Snippet; class?: string; expand?: boolean } = $props();
	let open = $state(false);
	$effect(() => {
		if (expand) open = true;
	});
</script>

<Collapsible.Root bind:open class={'disclosure ' + className}>
	<Collapsible.Trigger class="disclosure-title">{@render title()}<Chevron class="arrow" /></Collapsible.Trigger>
	<Collapsible.Content>{@render children()}</Collapsible.Content>
</Collapsible.Root>

<style>
	:global(.disclosure .disclosure-title) {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 8px;
		padding: 12px 0;
		text-align: left;
		font-weight: 560;
	}
	:global(.disclosure .arrow) {
		width: 15px;
		height: 15px;
		margin-left: auto;
		color: var(--hint);
		transition: transform var(--move) var(--curve);
	}
	:global(.disclosure .disclosure-title[aria-expanded='true'] .arrow) {
		transform: rotate(90deg);
	}
</style>
