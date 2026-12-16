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
		flyoutOnHover = false,
		side = 'top',
		class: className = '',
		children,
		...rest
	}: {
		onclick?: (event: MouseEvent) => void;
		onpointerenter?: (event: PointerEvent) => void;
		onfocus?: (event: FocusEvent) => void;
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
		flyoutOnHover?: boolean;
		side?: 'top' | 'bottom' | 'left' | 'right';
		children: Snippet;
		class?: string;
	} = $props();

	// A hover flyout owns the pointer. A delayed tooltip scheduled before
	// it opens can fire after the trigger is disabled and miss pointerleave.
	// Keep keyboard focus, blur and click handling on the same button.
	function hintTrigger<T extends Record<string, unknown>>(props: T) {
		if (!flyoutOnHover) return props;
		const { onpointerenter, onpointermove, ...focusProps } = props;
		return focusProps;
	}
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			<Button
				{...mergeProps(hintTrigger(props), rest)}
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
