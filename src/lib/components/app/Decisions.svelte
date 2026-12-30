<script lang="ts">
	import ToolButton from './ToolButton.svelte';
	import StatusIcon from './StatusIcon.svelte';
	import type { Status, Version } from '#lib/types.js';

	let { version, label = '', pending, change, small = false }: {
		version: Version; label?: string; pending: boolean; change: (next: Status) => void; small?: boolean
	} = $props();
	const decisions = ['approved', 'rejected'] as const;
</script>

<div class="decisions" class:small role="group" aria-label={'Review v' + version.n} aria-busy={pending}>
	{#each decisions as decision}
		{@const approve = decision === 'approved'}
		{@const active = version.status === decision}
		{@const previous = approve ? version.beforeApproval : version.beforeRejection}
		{@const action = approve ? active ? 'Undo approval of' : 'Approve' : active ? 'Undo rejection of' : 'Reject'}
		<ToolButton label={action + ' ' + (label ? label + ' ' : '') + 'v' + version.n}
			class={decision} aria-pressed={active} disabled={pending} side={small ? 'top' : 'bottom'}
			onclick={() => change(active ? previous ?? 'needs-review' : decision)}>
			<StatusIcon status={decision} />
		</ToolButton>
	{/each}
</div>

<style>
	.decisions { display: flex; align-items: center; gap: 2px; --status-size: 18px; }
	.small { --status-size: 17px; }
	.small :global(.icon) { width: 30px; min-width: 30px; min-height: 30px; height: 30px; padding: 0; }
	.decisions :global(.approved) { --decision: var(--green); }
	.decisions :global(.rejected) { --decision: var(--red); }
	.decisions :global(.icon:hover:not(:disabled)),
	.decisions :global(.icon[aria-pressed='true']) {
		background: color-mix(in srgb, var(--decision) 15%, transparent);
	}
	.decisions :global(.icon[aria-pressed='true'] svg) { fill: var(--decision); stroke: var(--paper); }
	@media (pointer: coarse), (max-width: 767px) {
		.small :global(.icon) { width: 42px; height: 42px; }
	}
</style>
