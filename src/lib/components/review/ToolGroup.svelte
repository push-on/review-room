<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import * as Dropdown from '#lib/components/ui/dropdown-menu/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import { app } from '#lib/client/state.svelte.js';
	import { toolNames } from '#lib/client/review.svelte.js';
	import { symbols } from '#lib/client/tool-icons.js';
	import type { Mode } from '#lib/types.js';
	import Check from '@lucide/svelte/icons/check';

	let { family, tool, toolKey, choose, children }: {
		family: { name: string; members: Mode[] };
		tool: Mode;
		toolKey: (tool: Mode) => string | undefined;
		choose: (tool: Mode) => void;
		children: Snippet<[boolean]>;
	} = $props();
	let open = $state(false);
	let held = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	function cancel() {
		clearTimeout(timer);
	}
	function press(e: PointerEvent) {
		held = false;
		cancel();
		if (e.button !== 0 || !(e.target as Element).closest('[data-tool]')) return;
		timer = setTimeout(() => {
			held = true;
			open = true;
		}, 360);
	}
	onDestroy(cancel);
</script>

<div
	class="family"
	role="group"
	aria-label={family.name}
	onpointerdown={press}
	onpointerleave={cancel}
	onpointercancel={cancel}
	onpointerup={cancel}
	oncontextmenu={(e) => {
		e.preventDefault();
		cancel();
		open = true;
	}}
>
	{@render children(open || held)}
	<Dropdown.Root bind:open>
		<Dropdown.Trigger class="family-corner" aria-label={family.name} title={'Choose from ' + family.name.toLowerCase()}>
			<span class="fold" aria-hidden="true"></span>
		</Dropdown.Trigger>
		<Dropdown.Content
			class="pop tool-flyout"
			side={app.device === 'narrow' ? 'top' : 'right'}
			sideOffset={8}
			align="end"
			collisionPadding={8}
			preventScroll={false}
		>
			<Dropdown.Label class="kicker">{family.name}</Dropdown.Label>
			{#each family.members as member}
				{@const Icon = symbols[member]}
				{@const key = toolKey(member)}
				<Dropdown.Item
					class={'menu-item' + (member === tool ? ' chosen' : '')}
					onSelect={() => choose(member)}
				>
					<Icon />{toolNames[member]}
					<span class="spacer"></span>
					{#if member === tool}<Check />{/if}
					{#if key}<Kbd>{key}</Kbd>{/if}
				</Dropdown.Item>
			{/each}
		</Dropdown.Content>
	</Dropdown.Root>
</div>

<style>
	.family {
		display: flex;
		position: relative;
	}
	.family :global(.family-corner) {
		position: absolute;
		inset: auto -1px -1px auto;
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
		width: 16px;
		height: 16px;
		padding: 0 4px 4px 0;
		border-radius: 6px;
		color: var(--hint);
		cursor: pointer;
	}
	/* Separate the small group indicator from the mouse and touch target sizes. */
	.fold {
		width: 6px;
		height: 6px;
		flex: none;
		background: currentColor;
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
	}
	.family :global(.family-corner:is(:hover, :focus-visible, [data-state='open'])) {
		color: var(--iris);
		background: var(--hover);
	}
	.family :global(.tool[data-tool] .tool-key) {
		inset: 0 0 auto auto;
	}
	.family :global(.tool[data-tool]:has(.tool-key) svg) {
		translate: -4px 1px;
	}
	:global(.pop.tool-flyout) {
		width: min(220px, calc(100vw - 16px));
	}
	:global(.tool-flyout .menu-item[data-highlighted]) {
		background: var(--hover);
	}
	@media (pointer: coarse), (max-width: 767px) {
		.family :global(.family-corner) {
			width: 20px;
			height: 20px;
		}
	}
</style>
