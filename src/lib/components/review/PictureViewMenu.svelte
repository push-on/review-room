<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import FileActions from '../app/FileActions.svelte';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Snippet } from 'svelte';
	import Fit from '@lucide/svelte/icons/scan';
	import Link from '@lucide/svelte/icons/link-2';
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
</Menu.Content>
