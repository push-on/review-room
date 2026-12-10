<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import PromptDialog from '#lib/components/app/PromptDialog.svelte';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { api, ago } from '#lib/client/util.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import FolderIcon from '@lucide/svelte/icons/folder-open';
	import FilmIcon from '@lucide/svelte/icons/film';
	import MessageIcon from '@lucide/svelte/icons/message-square';

	let { data } = $props();
	const owner = $derived(data.role === 'owner');
	let creating = $state(false);

	$effect(() => {
		app.crumbs = [];
		return subscribe(null, () => invalidateAll());
	});

	async function create(title: string) {
		try {
			const p = await api('POST', '/api/projects', { title });
			goto(`/p/${p.id}`);
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
</script>

<div class="mx-auto max-w-7xl p-6">
	<div class="mb-6 flex items-center gap-3">
		<h1 class="text-2xl font-semibold tracking-tight">Projects</h1>
		<span class="flex-1"></span>
		{#if owner}<Button onclick={() => (creating = true)}><PlusIcon />New project</Button>{/if}
	</div>

	{#if data.projects.length}
		<div class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
			{#each data.projects as p (p.id)}
				<a href="/p/{p.id}" class="group">
					<Card.Root class="gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20">
						<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat" style={p.poster ? `background-image:url('${p.poster}')` : ''}>
							{#if !p.poster}<FilmIcon class="text-muted-foreground size-8" />{/if}
							{#if p.open}<Badge class="absolute top-2 right-2"><MessageIcon />{p.open}</Badge>{/if}
						</div>
						<Card.Header class="py-3">
							<Card.Title class="truncate">{p.title}</Card.Title>
							<Card.Description>{p.assets} video{p.assets === 1 ? '' : 's'} · updated {ago(p.updated)}</Card.Description>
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
				<Empty.Description>{owner ? 'Create a project, then drop videos into it.' : 'Nothing has been shared here yet.'}</Empty.Description>
			</Empty.Header>
			{#if owner}<Empty.Content><Button onclick={() => (creating = true)}><PlusIcon />New project</Button></Empty.Content>{/if}
		</Empty.Root>
	{/if}
</div>

<PromptDialog bind:open={creating} title="New project" label="Project name" okText="Create" onsubmit={create} />
