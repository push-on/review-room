<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { STATUS_STYLE } from '#lib/components/review/Pickers.svelte';
	import type { Status } from '#lib/types.js';

	let { status }: { status: Status } = $props();
	const s = $derived(STATUS_STYLE[status || '']);
</script>

<Badge variant="outline" class="gap-1.5 text-sm font-normal {status ? s.on : ''}">
	<span class="size-2 rounded-full {s.dot}"></span>{status ? s.label : 'No status'}
</Badge>
