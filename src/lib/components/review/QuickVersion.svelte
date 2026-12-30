<script lang="ts">
	import Previous from '@lucide/svelte/icons/chevron-left';
	import Next from '@lucide/svelte/icons/chevron-right';
	import ToolButton from '../app/ToolButton.svelte';
	import VersionPicker from './VersionPicker.svelte';
	import type { Review } from '#lib/client/review.svelte.js';

	let { r }: { r: Review } = $props();
	const multiple = $derived(r.asset.versions.length > 1);
	const busy = $derived(r.mark.saving || r.mark.active || r.player.dragging);
</script>

{#snippet step(dir: -1 | 1)}
	{@const target = r.adjacent(dir)}
	{@const label = dir < 0 ? 'Previous version' : 'Next version'}
	<ToolButton {label} hint={target == null ? label : label + ' · v' + target} class="step-version"
		shortcut={dir < 0 ? '[' : ']'} side="bottom" disabled={busy || target == null}
		onclick={() => r.stepVersion(dir)}>
		{#if dir < 0}<Previous />{:else}<Next />{/if}
	</ToolButton>
{/snippet}

<div class="sequence" class:multiple role="group" aria-label="Version navigation">
	{#if multiple}{@render step(-1)}{/if}
	<VersionPicker {r} slot={0} />
	{#if multiple}{@render step(1)}{/if}
	<span class="sr-only" aria-live="polite" aria-atomic="true">Viewing version {r.left.n}</span>
</div>

<style>
	.sequence { display: flex; align-items: center; font-variant-numeric: tabular-nums; }
	.multiple { background: var(--well); border-radius: var(--radius); }
	.multiple :global(.version-toggle) { background: transparent; border: 0; padding-inline: 4px; }
	.multiple :global(.version-toggle svg:first-child) { display: none; }
	.multiple :global(.version-toggle:hover) { background: var(--hover); }
	.sequence :global(.step-version) { width: 28px; min-height: 30px; }
	.sequence :global(.step-version:disabled) { opacity: .3; }
	@media (max-width: 767px), (pointer: coarse) {
		.sequence :global(.step-version) { width: 44px; min-height: 44px; }
	}
</style>
