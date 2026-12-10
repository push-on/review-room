<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { STATUS, STATUS_DOT } from '#lib/client/util.js';
	import type { Status } from '#lib/types.js';

	let { status }: { status: Status } = $props();
</script>

<Badge variant="outline" class="gap-1.5 font-normal">
	<span class="size-2 rounded-full {STATUS_DOT[status || '']}"></span>{STATUS[status || '']}
</Badge>
