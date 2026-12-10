<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { ago, media } from '#lib/client/util.js';
	import type { Asset, Project } from '#lib/types.js';
	import FilmIcon from '@lucide/svelte/icons/film';
	import MessageIcon from '@lucide/svelte/icons/message-square';
	import LayersIcon from '@lucide/svelte/icons/layers';

	let { data } = $props();
	// svelte-ignore state_referenced_locally
	let project = $state<Project>(data.project);
	$effect(() => {
		project = data.project;
	});
	$effect(() => {
		app.crumbs = [{ label: project.title }];
	});
	$effect(() => subscribe(data.project.id, (p) => (project = p)));

	const openCount = (aid: string) => project.comments.filter((c) => c.asset === aid && c.status === 'open').length;
	const latest = (a: Asset) => a.versions[a.versions.length - 1];
</script>

<div class="mx-auto grid max-w-7xl gap-6 p-6">
	<div class="flex flex-wrap items-baseline gap-3">
		<h1 class="text-3xl font-semibold tracking-tight">{project.title}</h1>
		<span class="text-muted-foreground">{project.assets.length} video{project.assets.length === 1 ? '' : 's'}</span>
	</div>

	{#if project.assets.length}
		<div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5">
			{#each project.assets as a (a.id)}
				{@const v = latest(a)}
				<a href="/p/{project.id}/a/{a.id}" class="group">
					<Card.Root class="gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20">
						<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat" style={v.poster ? `background-image:url('${media(project.id, a.id, v.poster)}')` : ''}>
							{#if !v.poster}<FilmIcon class="text-muted-foreground size-9" />{/if}
							<Badge variant="secondary" class="absolute top-2.5 left-2.5 text-sm"><LayersIcon />v{v.n}</Badge>
							{#if openCount(a.id)}<Badge class="absolute top-2.5 right-2.5 text-sm"><MessageIcon />{openCount(a.id)} open</Badge>{/if}
						</div>
						<Card.Header class="py-4">
							<Card.Title class="truncate text-lg">{a.title}</Card.Title>
							<Card.Description class="flex flex-wrap items-center gap-2 text-sm">
								<StatusBadge status={v.status} />{#if v.dur}<span>{v.dur.toFixed(1)} s</span>{/if}<span>{ago(v.created)}</span>
							</Card.Description>
						</Card.Header>
					</Card.Root>
				</a>
			{/each}
		</div>
	{:else}
		<Empty.Root class="border border-dashed">
			<Empty.Header>
				<Empty.Media variant="icon"><FilmIcon /></Empty.Media>
				<Empty.Title>No videos yet</Empty.Title>
				<Empty.Description>The AI adds them with MCP <code>add_video</code>, or the CLI <code>add</code> command.</Empty.Description>
			</Empty.Header>
		</Empty.Root>
	{/if}
</div>
