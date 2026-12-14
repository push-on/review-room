<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	let {
		label,
		trigger,
		children,
		align = 'right',
		class: className = 'icon',
		active = false,
		width = 232
	}: {
		label: string;
		trigger: Snippet;
		children: Snippet<[() => void]>;
		align?: 'left' | 'right';
		class?: string;
		active?: boolean;
		width?: number;
	} = $props();
	let open = $state(false);
	function close() {
		open = false;
	}
	function navigate(e: KeyboardEvent) {
		if (e.defaultPrevented || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
		const el = e.target as HTMLElement;
		if (el.closest('input,textarea,[role=slider],[role=combobox]')) return;
		const items = Array.from(
			(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
				'button:not(:disabled),a[href],input,[role=slider]'
			)
		).filter((node) => node.tabIndex >= 0 && node.offsetWidth);
		if (!items.length) return;
		e.preventDefault();
		e.stopPropagation();
		const at = items.indexOf(el);
		const index =
			e.key === 'Home'
				? 0
				: e.key === 'End'
					? items.length - 1
					: e.key === 'ArrowDown'
						? (at + 1) % items.length
						: (at - 1 + items.length) % items.length;
		items[index].focus();
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				size="room"
				variant="ghost"
				class={className + (active || open ? ' chosen' : '')}
				title={label}
				aria-label={label}
			>
				{@render trigger()}
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content
		aria-label={label}
		class="pop"
		align={align === 'right' ? 'end' : 'start'}
		sideOffset={7}
		collisionPadding={9}
		style={'width:' + width + 'px'}
		onkeydown={navigate}
	>
		{@render children(close)}
	</Popover.Content>
</Popover.Root>
