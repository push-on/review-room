<script lang="ts">
	// Minimal tooltip around any control: <Tip text="Play (Space)"><Button .../></Tip>
	import type { Snippet } from 'svelte';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';

	let { text, side = 'top', children }: { text: string; side?: 'top' | 'bottom' | 'left' | 'right'; children: Snippet } = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			<span {...props} class="inline-flex">{@render children()}</span>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content {side} sideOffset={6} class="px-2 py-1 text-sm">{text}</Tooltip.Content>
</Tooltip.Root>
