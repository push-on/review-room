<script lang="ts">
	import type { Snippet } from 'svelte';
	import { lab } from '#lib/client/channel.js';
	import QuickTools from './QuickTools.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import ToolSlot from './ToolSlot.svelte';
	import * as Dropdown from '#lib/components/ui/dropdown-menu/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import { app } from '#lib/client/state.svelte.js';
	import { toolNames } from '#lib/client/review.svelte.js';
	import { symbols } from '#lib/client/tool-icons.js';
	import type { Mode } from '#lib/types.js';
	import Check from '@lucide/svelte/icons/check';

	let { family, tool, toolKey, choose, children, horizontal = false }: {
		family: { name: string; members: Mode[] };
		tool: Mode;
		toolKey: (tool: Mode) => string | undefined;
		choose: (tool: Mode) => void;
		children: Snippet<[boolean]>;
		horizontal?: boolean;
	} = $props();
	let open = $state(false);
</script>

{#if lab}
	<QuickTools label={family.name} {horizontal} {children}>
		{#snippet items(close)}
			{#each family.members as member}
				{@const Icon = symbols[member]}
				<ToolButton label={toolNames[member]} shortcut={toolKey(member)}
					side={app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right'}
					aria-pressed={member === tool}
					onclick={() => { choose(member); close(); }}>
					<Icon />
				</ToolButton>
			{/each}
		{/snippet}
	</QuickTools>
{:else}
	<ToolSlot label={family.name} bind:open {children}>
		{#snippet flyout(corner)}
			<Dropdown.Root bind:open>
				<Dropdown.Trigger class="family-corner" aria-label={family.name} title={'Choose from ' + family.name.toLowerCase()}>
					{@render corner()}
				</Dropdown.Trigger>
				<Dropdown.Content
					class="pop tool-flyout"
					side={app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right'}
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
		{/snippet}
	</ToolSlot>
{/if}

<style>
	:global(.pop.tool-flyout) {
		width: min(220px, calc(100vw - 16px));
	}
	:global(.tool-flyout .menu-item[data-highlighted]) {
		background: var(--hover);
	}
</style>
