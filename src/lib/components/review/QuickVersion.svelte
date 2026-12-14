<script lang="ts">
	import Swap from '@lucide/svelte/icons/arrow-left-right';
	import ToolButton from '../app/ToolButton.svelte';
	import type { Review } from '#lib/client/review.svelte.js';
	let { r }: { r: Review } = $props();
	const target = $derived(r.alternate);
</script>

{#if target != null}
	<ToolButton
		label={'Switch to v' + target}
		hint={'Switch v' + r.left.n + ' ↔ v' + target}
		side="bottom"
		shortcut={r.reference ? '⇧ S' : 'S'}
		class="quick-version"
		disabled={r.mark.saving}
		onclick={() => r.switchVersion(target)}
	>
		<Swap /><span>v{target}</span>
	</ToolButton>
	<span class="sr-only" aria-live="polite" aria-atomic="true">Viewing version {r.left.n}</span>
{/if}

<style>
	:global(.room .icon.quick-version) {
		color: var(--iris);
		background: var(--tint);
		font-variant-numeric: tabular-nums;
		font-size: 12px;
		font-weight: 620;
		width: auto;
		min-width: 56px;
		min-height: 28px;
		border-radius: 8px;
		padding: 4px 8px;
		gap: 6px;
	}
	:global(.room .icon.quick-version:hover) {
		background: color-mix(in srgb, var(--iris) 22%, transparent);
	}
	:global(.room .icon.quick-version svg) {
		width: 15px;
		height: 15px;
	}
	@media (max-width: 767px), (pointer: coarse) {
		:global(.room .icon.quick-version) {
			min-width: 44px;
			min-height: 44px;
			gap: 3px;
			padding-inline: 5px;
			font-size: 11px;
		}
	}
</style>
