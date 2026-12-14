<script lang="ts">
	import { Root } from '#lib/components/ui/toggle-group/index.js';
	import type { Snippet } from 'svelte';
	let {
		label,
		value,
		onchange,
		children
	}: { label: string; value: string; onchange: (value: string) => void; children: Snippet } = $props();
	// Segmented controls always retain one selected item, even on a second click.
	function choose(next: string) {
		if (next && next !== value) onchange(next);
	}
</script>

<Root type="single" size="sm" aria-label={label} class="switcher" bind:value={() => value, choose}>
	{@render children()}
</Root>
