<script lang="ts">
	import './layout.css';
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import * as Breadcrumb from '#lib/components/ui/breadcrumb/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import PromptDialog from '#lib/components/app/PromptDialog.svelte';
	import UserAvatar from '#lib/components/app/UserAvatar.svelte';
	import { app, nameAnswered } from '#lib/client/state.svelte.js';
	import UserIcon from '@lucide/svelte/icons/user';

	let { children } = $props();
	let nameOpen = $state(false);
	let answered = false;
	// the name dialog opens from the header button, or when someone comments before setting a name
	$effect(() => {
		if (app.askName) {
			answered = false;
			nameOpen = true;
		}
	});
	$effect(() => {
		if (!nameOpen && app.askName && !answered) nameAnswered('');
	});
</script>

<svelte:head>
	<title>Review Room</title>
	<link rel="icon" href="/icon.svg" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#0a0a0a" />
</svelte:head>

<ModeWatcher defaultMode="dark" />
<Toaster position="bottom-center" richColors />

<div class="flex h-dvh flex-col">
	<header class="bg-background/95 flex h-13 shrink-0 items-center gap-3 border-b px-4">
		<a href="/" class="flex items-center gap-2 font-semibold"><img src="/icon.svg" alt="" class="size-6" />Review Room</a>
		{#if app.crumbs.length}
			<Breadcrumb.Root class="min-w-0">
				<Breadcrumb.List class="flex-nowrap">
					{#each app.crumbs as c, i (i)}
						<Breadcrumb.Separator />
						<Breadcrumb.Item class="min-w-0">
							{#if c.href && i < app.crumbs.length - 1}
								<Breadcrumb.Link href={c.href} class="truncate">{c.label}</Breadcrumb.Link>
							{:else}
								<Breadcrumb.Page class="truncate">{c.label}</Breadcrumb.Page>
							{/if}
						</Breadcrumb.Item>
					{/each}
				</Breadcrumb.List>
			</Breadcrumb.Root>
		{/if}
		<span class="flex-1"></span>
		<span class="size-2 rounded-full {app.live ? 'bg-emerald-500' : 'bg-red-500'}" title={app.live ? 'Live: changes appear instantly' : 'Reconnecting...'}></span>
		<Button variant="ghost" size="sm" onclick={() => (nameOpen = true)} title="Your name on comments">
			{#if app.name}<UserAvatar name={app.name} class="size-5" />{app.name}{:else}<UserIcon />Set your name{/if}
		</Button>
	</header>
	<main class="min-h-0 flex-1 overflow-auto">{@render children()}</main>
</div>

<PromptDialog
	bind:open={nameOpen}
	title="Your name"
	description="Shown on your comments and replies."
	value={app.name}
	onsubmit={(v) => {
		answered = true;
		nameAnswered(v);
	}}
/>
