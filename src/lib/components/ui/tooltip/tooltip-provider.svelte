<script lang="ts">
	import { Tooltip as TooltipPrimitive } from "bits-ui";
	import Root from './tooltip.svelte';
	import Content from './tooltip-content.svelte';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import { provideHints } from './hints.js';

	let { delayDuration = 0, children, ...restProps }: TooltipPrimitive.ProviderProps = $props();
	const tether = provideHints();
</script>

<TooltipPrimitive.Provider {delayDuration} disableHoverableContent ignoreNonKeyboardFocus {...restProps}>
	<Root {tether}>
		{#snippet children({ payload })}
			<Content class="room-tip" sideOffset={7} collisionPadding={10} hideWhenDetached>
				{payload?.text}{#if payload?.key}<Kbd>{payload.key}</Kbd>{/if}
			</Content>
		{/snippet}
	</Root>
	{@render children?.()}
</TooltipPrimitive.Provider>
