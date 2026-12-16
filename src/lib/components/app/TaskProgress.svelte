<script lang="ts">
	import { Progress } from '#lib/components/ui/progress/index.js';
	import { onMount } from 'svelte';

	let { label, percent = null, delay = 0, quiet = false }: {
		label: string;
		percent?: number | null;
		delay?: number;
		quiet?: boolean;
	} = $props();
	let ready = $state(false);
	const value = $derived(percent == null ? null : Math.max(0, Math.min(100, Math.round(percent))));
	onMount(() => {
		if (!delay) { ready = true; return; }
		const timer = setTimeout(() => { ready = true; }, delay);
		return () => clearTimeout(timer);
	});
</script>

{#if ready}
	<div class="task" class:unknown={value === null}>
		{#if !quiet}
			<div class="caption"><span role="status">{label}</span>{#if value !== null}<span>{value}%</span>{/if}</div>
		{/if}
		<Progress aria-label={label} {value} class="task-bar" />
	</div>
{/if}

<style>
	.task { display: grid; gap: 6px; width: 100%; min-width: 0; }
	.caption { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; font-variant-numeric: tabular-nums; }
	.task :global(.task-bar) { height: 4px; background: color-mix(in srgb, currentColor 15%, transparent); }
	.task :global([data-slot='progress-indicator']) { background: var(--iris); }
	.unknown :global([data-slot='progress-indicator']) {
		flex: none;
		width: 40%;
		transform: translateX(75%);
		background: linear-gradient(90deg, transparent, var(--iris), transparent);
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not(.still-ui)) .unknown :global([data-slot='progress-indicator']) {
			animation: travel 1.4s ease-in-out infinite;
		}
	}
	@keyframes travel { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
</style>
