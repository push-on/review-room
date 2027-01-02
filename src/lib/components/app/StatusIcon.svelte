<script lang="ts">
	import Empty from '@lucide/svelte/icons/circle-dashed';
	import Waiting from 'phosphor-svelte/lib/ClockIcon';
	import Progress from 'phosphor-svelte/lib/CircleHalfIcon';
	import Changes from 'phosphor-svelte/lib/ChatDotsIcon';
	import Approved from 'phosphor-svelte/lib/CheckCircleIcon';
	import Rejected from 'phosphor-svelte/lib/XCircleIcon';
	import All from '@lucide/svelte/icons/list-filter';
	import type { Status } from '#lib/types.js';

	let { status, all = false }: { status: Status; all?: boolean } = $props();
	const icons = { '': Empty, 'needs-review': Waiting, 'in-progress': Progress,
		changes: Changes, approved: Approved, rejected: Rejected };
	const Icon = $derived(all ? All : icons[status] ?? Empty);
</script>

<span class="status-icon" data-status={status} aria-hidden="true"><Icon /></span>

<style>
	.status-icon { display: inline-flex; flex: none; color: var(--hint); }
	.status-icon :global(svg) { width: var(--status-size, 14px); height: var(--status-size, 14px); }
	[data-status='needs-review'] { color: var(--amber); }
	[data-status='in-progress'] { color: var(--note-color); }
	[data-status='changes'] { color: var(--orange); }
	[data-status='approved'] { color: var(--green); }
	[data-status='rejected'] { color: var(--red); }
</style>
