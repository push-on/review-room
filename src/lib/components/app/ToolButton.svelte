<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import type { Snippet } from 'svelte';
	import { mergeProps } from 'bits-ui';
	let {
		label,
		shortcut,
		hint,
		side = 'top',
		class: className = '',
		children,
		...rest
	}: {
		onclick?: (event: MouseEvent) => void;
		disabled?: boolean;
		'aria-pressed'?: boolean;
		'aria-description'?: string;
		'aria-haspopup'?: 'dialog' | 'menu';
		'aria-keyshortcuts'?: string;
		'aria-expanded'?: boolean;
		'aria-controls'?: string;
		'data-tool'?: string;
		'data-media'?: string;
		label: string;
		shortcut?: string;
		hint?: string;
		side?: 'top' | 'bottom' | 'left' | 'right';
		children: Snippet;
		class?: string;
	} = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			<Button
				{...mergeProps(props, rest)}
				variant="ghost"
				size="room"
				class={'icon ' + className}
				aria-label={label}
			>
				{@render children()}
			</Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content class="room-tip" {side} sideOffset={7} collisionPadding={10}>
		{hint || label}{#if shortcut}<Kbd>{shortcut}</Kbd>{/if}
	</Tooltip.Content>
</Tooltip.Root>
