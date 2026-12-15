<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Snippet } from 'svelte';
	import Fit from '@lucide/svelte/icons/scan';
	import Native from '@lucide/svelte/icons/scan-search';
	import Link from '@lucide/svelte/icons/link-2';
	import Eye from '@lucide/svelte/icons/eye';
	import Hide from '@lucide/svelte/icons/eye-off';
	import Play from '@lucide/svelte/icons/play';
	let { r, children }: { r: Review; children?: Snippet } = $props();
</script>

<Menu.Content
	class="pop room-context"
	preventScroll={false}
	collisionPadding={8}
	onCloseAutoFocus={(e) => e.preventDefault()}
>
	{@render children?.()}
	{#if !r.still}<Menu.Item onSelect={() => r.player.toggle()}>
			<Play />Play<Menu.Shortcut>Space</Menu.Shortcut>
		</Menu.Item>{/if}
	<Menu.Item onSelect={() => r.fit()}><Fit />Fit to window<Menu.Shortcut>0</Menu.Shortcut></Menu.Item>
	<Menu.Item onSelect={() => r.native()}><Native />Actual size<Menu.Shortcut>1</Menu.Shortcut></Menu.Item>
	<Menu.Item onSelect={() => (r.mark.show = !r.mark.show)}>
		{#if r.mark.show}<Hide />Hide marks{:else}<Eye />Show marks{/if}<Menu.Shortcut>M</Menu.Shortcut>
	</Menu.Item>
	<Menu.Separator />
	<Menu.Item onSelect={() => r.copy()}><Link />Copy view link</Menu.Item>
</Menu.Content>
