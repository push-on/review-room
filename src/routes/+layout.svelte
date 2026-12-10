<script lang="ts">
	import './layout.css';
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import * as Breadcrumb from '#lib/components/ui/breadcrumb/index.js';
	import { app } from '#lib/client/state.svelte.js';

	let { children } = $props();
</script>

<svelte:head>
	<title>Review Room</title>
	<link rel="icon" href="/icon.svg" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#0a0a0a" />
</svelte:head>

<ModeWatcher defaultMode="dark" />
<Toaster position="bottom-center" richColors />

<Tooltip.Provider delayDuration={250}>
	<div class="flex h-dvh flex-col">
		<header class="bg-background/95 flex h-14 shrink-0 items-center gap-3 border-b px-5">
			<a href="/" class="flex items-center gap-2 text-base font-semibold"><img src="/icon.svg" alt="" class="size-7" />Review Room</a>
			{#if app.crumbs.length}
				<Breadcrumb.Root class="min-w-0">
					<Breadcrumb.List class="flex-nowrap text-base">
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
		</header>
		<main class="min-h-0 flex-1 overflow-auto">{@render children()}</main>
	</div>
</Tooltip.Provider>
