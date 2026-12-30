<script lang="ts">
	import { STATUS } from '#lib/client/util.js';
	import type { Status } from '#lib/types.js';
	import ToolButton from './ToolButton.svelte';
	import StatusIcon from './StatusIcon.svelte';
	let { value, change, filter = false, pending = false }: {
		value: string; change: (next: Status) => void; filter?: boolean; pending?: boolean
	} = $props();
	const statuses = Object.keys(STATUS) as Status[];
</script>

<div class="statuses" role="group" aria-label={filter ? 'Filter by status' : 'Review status'}>
	{#each (filter ? ['', 'approved', 'rejected'] as Status[] : statuses) as key}
		<ToolButton label={filter && !key ? 'All statuses' : STATUS[key]} aria-pressed={value === key}
			disabled={pending} onclick={() => { if (key !== value) change(key); }}>
			<StatusIcon status={key} all={filter && !key} />
		</ToolButton>
	{/each}
</div>

<style>
	.statuses {
		display: flex; align-items: center; gap: 2px; flex-wrap: wrap;
		--status-size: 16px;
	}
	.statuses :global(.icon) { width: 32px; min-height: 32px; padding: 0; }
	@media (pointer: coarse) {
		.statuses :global(.icon) { width: 42px; min-height: 42px; }
	}
</style>
