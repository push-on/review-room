<script lang="ts">
	import { Progress as ProgressPrimitive } from 'bits-ui';
	import { cn, type WithoutChildrenOrChild } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		max = 100,
		segments,
		value,
		...restProps
	}: WithoutChildrenOrChild<ProgressPrimitive.RootProps> & {
		segments?: { color: string; value: number }[];
	} = $props();
</script>

<ProgressPrimitive.Root
	bind:ref
	data-slot="progress"
	class={cn('bg-muted h-1.5 rounded-full relative flex w-full items-center overflow-x-hidden', className)}
	{value}
	{max}
	{...restProps}
>
	{#if segments}
		{#each segments as segment}
			<span
				data-slot="progress-segment"
				style:background={segment.color}
				style:width={(100 * segment.value) / (max || 1) + '%'}
			></span>
		{/each}
	{:else}
		<div
			data-slot="progress-indicator"
			class="bg-primary size-full flex-1 transition-all"
			style:transform={value == null ? undefined : 'translateX(-' + (100 - (100 * value) / (max ?? 1)) + '%)'}
		></div>
	{/if}
</ProgressPrimitive.Root>
