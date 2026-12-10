<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { ago } from '#lib/client/util.js';
	import FolderIcon from '@lucide/svelte/icons/folder-open';
	import FilmIcon from '@lucide/svelte/icons/film';
	import MessageIcon from '@lucide/svelte/icons/message-square';

	let { data } = $props();
	$effect(() => {
		app.crumbs = [];
		return subscribe(null, () => invalidateAll());
	});
</script>

<div class="mx-auto max-w-7xl p-6">
	<h1 class="mb-6 text-3xl font-semibold tracking-tight">Projects</h1>
	{#if data.projects.length}
		<div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5">
			{#each data.projects as p (p.id)}
				<a href="/p/{p.id}" class="group">
					<Card.Root class="gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20">
						<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat" style={p.poster ? `background-image:url('${p.poster}')` : ''}>
							{#if !p.poster}<FilmIcon class="text-muted-foreground size-9" />{/if}
							{#if p.open}<Badge class="absolute top-2.5 right-2.5 text-sm"><MessageIcon />{p.open} open</Badge>{/if}
						</div>
						<Card.Header class="py-4">
							<Card.Title class="truncate text-lg">{p.title}</Card.Title>
							<Card.Description class="text-sm">{p.assets} video{p.assets === 1 ? '' : 's'} · updated {ago(p.updated)}</Card.Description>
						</Card.Header>
					</Card.Root>
				</a>
			{/each}
		</div>
	{:else}
		<Empty.Root class="border border-dashed">
			<Empty.Header>
				<Empty.Media variant="icon"><FolderIcon /></Empty.Media>
				<Empty.Title>No projects yet</Empty.Title>
				<Empty.Description>Videos are added by the AI (MCP <code>add_video</code>) or the CLI: <code>node bin/reviewroom.js add cut.mp4 --project "Name"</code></Empty.Description>
			</Empty.Header>
		</Empty.Root>
	{/if}
</div>
