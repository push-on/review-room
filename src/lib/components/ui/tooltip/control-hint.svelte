<script lang="ts" generics="T extends Record<string, any>">
	import type { Snippet } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import Trigger from './tooltip-trigger.svelte';
	import { controlHint, getHints } from './hints.js';

	let { attributes, render }: { attributes: T; render: Snippet<[T]> } = $props();
	const tether = getHints();
	const hint = $derived(controlHint(attributes.title, attributes['aria-label'], attributes['aria-keyshortcuts']));

	// Forward only the tooltip handlers, attachment and description. The actual
	// control owns its role, pressed/open state, disabled state and roving tabindex.
	function combine(props: Record<string, unknown>, attrs: T) {
		const { type, tabindex, disabled, 'data-slot': slot, 'data-state': state, 'data-disabled': off, ...tip } = props;
		const described = [attrs['aria-describedby'], tip['aria-describedby']].filter(Boolean).join(' ');
		const { title, ...rest } = attrs;
		return mergeProps(tip, rest, {
			'aria-label': attrs['aria-label'] || (!attrs['aria-labelledby'] ? title : undefined),
			'aria-describedby': described || undefined
		}) as T;
	}
</script>

{#if tether && hint.text && !('data-tooltip-trigger' in attributes)}
	<Trigger {tether} payload={hint} id={attributes.id}>
		{#snippet child({ props })}
			{@render render(combine(props, attributes))}
		{/snippet}
	</Trigger>
{:else}
	{@render render(attributes)}
{/if}
