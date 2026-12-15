<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import { lab } from '#lib/client/channel.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import FileActions from '../app/FileActions.svelte';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Snippet } from 'svelte';
	import Fit from '@lucide/svelte/icons/scan';
	import Native from '@lucide/svelte/icons/scan-search';
	import Link from '@lucide/svelte/icons/link-2';
	import Eye from '@lucide/svelte/icons/eye';
	import Hide from '@lucide/svelte/icons/eye-off';
	import Play from '@lucide/svelte/icons/play';
	let { r, i, children }: { r: Review; i: Slot; children?: Snippet } = $props();
	const attached = $derived(i === 1 ? r.external : undefined);
	const v = $derived(attached ? attached.version : r.versionAt(i));
</script>

<Menu.Content
	class="pop room-context"
	preventScroll={false}
	collisionPadding={8}
	onCloseAutoFocus={(e) => e.preventDefault()}
>
	{#if lab && prefs.labContext}
		{#if v}
			<FileActions
				pid={r.pid}
				aid={attached?.aid ?? r.aid}
				{v}
				owner={r.owner}
				reference={!!i && r.reference}
				heading
				time={r.still || attached ? null : r.player.at(i)}
				copyLink={() => r.copy()}
			/>
		{:else}
			<Menu.Label class="kicker">Browser-only reference</Menu.Label>
			<Menu.Item onSelect={() => r.copy(attached?.title)}><Link />Copy name</Menu.Item>
		{/if}
		{#if children}
			<Menu.Separator />
			{@render children()}
		{/if}
		{#if r.cameras[r.lock ? 0 : i] || r.detail >= 0}
			<Menu.Item onSelect={() => r.fit()}><Fit />Reset view<Menu.Shortcut>0</Menu.Shortcut></Menu.Item>
		{/if}
	{:else}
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
	{/if}
</Menu.Content>
