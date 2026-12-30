<script lang="ts">
	import Empty from '@lucide/svelte/icons/circle-dashed';
	import Waiting from '@lucide/svelte/icons/clock-3';
	import Progress from '@lucide/svelte/icons/circle-dot-dashed';
	import Changes from '@lucide/svelte/icons/message-square-diff';
	import Approved from '@lucide/svelte/icons/circle-check';
	import Rejected from '@lucide/svelte/icons/circle-x';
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
	[data-status='in-progress'] { color: #59aaff; }
	[data-status='changes'] { color: var(--note-color); }
	[data-status='approved'] { color: var(--green); }
	[data-status='rejected'] { color: var(--red); }
</style>
