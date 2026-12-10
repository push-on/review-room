<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { userColor } from '#lib/client/util.js';
	import { cn } from '#lib/utils.js';

	let { name, class: className = '' }: { name: string; class?: string } = $props();
</script>

<Avatar.Root class={cn('size-6', className)}>
	<Avatar.Fallback class="text-[11px] font-bold text-neutral-900" style="background:{userColor(name)}">{(name || '?').trim().charAt(0).toUpperCase()}</Avatar.Fallback>
</Avatar.Root>
