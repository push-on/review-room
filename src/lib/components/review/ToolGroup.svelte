<script lang="ts">
	import type { Snippet } from 'svelte';
	import QuickTools from './QuickTools.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import { app } from '#lib/client/state.svelte.js';
	import { toolNames } from '#lib/client/review.svelte.js';
	import { symbols } from '#lib/client/tool-icons.js';
	import type { Mode } from '#lib/types.js';

	let { family, tool, toolKey, choose, children, horizontal = false }: {
		family: { name: string; members: Mode[] };
		tool: Mode;
		toolKey: (tool: Mode) => string | undefined;
		choose: (tool: Mode) => void;
		children: Snippet<[boolean, boolean, string]>;
		horizontal?: boolean;
	} = $props();
</script>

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
