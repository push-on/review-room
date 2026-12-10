<script lang="ts">
	import { goto } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import PromptDialog from '#lib/components/app/PromptDialog.svelte';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import Uploads from '#lib/components/app/Uploads.svelte';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { createUploader } from '#lib/client/uploader.svelte.js';
	import { api, ago, media } from '#lib/client/util.js';
	import type { Asset, Project } from '#lib/types.js';
	import UploadIcon from '@lucide/svelte/icons/upload';
	import MoreIcon from '@lucide/svelte/icons/ellipsis-vertical';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import FilmIcon from '@lucide/svelte/icons/film';
	import MessageIcon from '@lucide/svelte/icons/message-square';
	import LayersIcon from '@lucide/svelte/icons/layers';

	let { data } = $props();
	let project = $state<Project>(data.project);
	$effect(() => {
		project = data.project;
	});
	const owner = $derived(data.role === 'owner');
	const up = createUploader(() => project.id);
	let input = $state<HTMLInputElement>();
	let over = $state(false), overAsset = $state<string | null>(null);
	let renaming = $state<null | { kind: 'project' } | { kind: 'asset'; a: Asset }>(null);
	let renameOpen = $state(false);
	let removing = $state<Asset | null>(null);
	let removeOpen = $state(false);

	$effect(() => {
		app.crumbs = [{ label: project.title }];
	});
	$effect(() => subscribe(data.project.id, (p) => (project = p)));

	const openCount = (aid: string) => project.comments.filter((c) => c.asset === aid && c.status === 'open').length;
	const latest = (a: Asset) => a.versions[a.versions.length - 1];

	async function rename(t: string) {
		try {
			project = renaming?.kind === 'asset'
				? await api('PATCH', `/api/projects/${project.id}/assets/${renaming.a.id}`, { title: t })
				: await api('PATCH', `/api/projects/${project.id}`, { title: t });
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	async function remove() {
		if (!removing) return;
		try {
			project = await api('DELETE', `/api/projects/${project.id}/assets/${removing.id}`, {});
			toast.success('Moved to data/trash');
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	function drop(e: DragEvent, asset: string | null) {
		e.preventDefault();
		e.stopPropagation();
		over = false;
		overAsset = null;
		if (owner && e.dataTransfer?.files.length) up.add(e.dataTransfer.files, asset);
	}
</script>

<svelte:window
	ondragover={(e) => {
		if (!owner) return;
		e.preventDefault();
		over = true;
	}}
	ondragleave={(e) => {
		if (!e.relatedTarget) over = false;
	}}
	ondrop={(e) => drop(e, null)}
/>

<div class="mx-auto grid max-w-7xl gap-5 p-6">
	<div class="flex flex-wrap items-center gap-3">
		<h1 class="text-2xl font-semibold tracking-tight">{project.title}</h1>
		<span class="text-muted-foreground text-sm">{project.assets.length} video{project.assets.length === 1 ? '' : 's'}</span>
		<span class="flex-1"></span>
		{#if owner}
			<Button variant="ghost" onclick={() => ((renaming = { kind: 'project' }), (renameOpen = true))}><PencilIcon />Rename</Button>
			<Button onclick={() => input?.click()}><UploadIcon />Upload videos</Button>
			<input bind:this={input} type="file" accept="video/*,.mov,.m4v" multiple hidden onchange={(e) => { up.add(e.currentTarget.files!); e.currentTarget.value = ''; }} />
		{/if}
	</div>

	{#if owner}
		<div class="text-muted-foreground rounded-lg border-2 border-dashed p-6 text-center text-sm transition {over ? 'border-primary bg-primary/5 text-foreground' : ''}">
			Drop videos here to add them. Drop onto a video to add a <b>new version</b> of it.
		</div>
	{/if}
	<Uploads jobs={up.jobs} />

	{#if project.assets.length}
		<div class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
			{#each project.assets as a (a.id)}
				{@const v = latest(a)}
				<div
					role="link"
					tabindex="0"
					class="group cursor-pointer"
					onclick={() => goto(`/p/${project.id}/a/${a.id}`)}
					onkeydown={(e) => e.key === 'Enter' && goto(`/p/${project.id}/a/${a.id}`)}
					ondragover={(e) => { if (!owner) return; e.preventDefault(); e.stopPropagation(); overAsset = a.id; }}
					ondragleave={() => (overAsset = null)}
					ondrop={(e) => drop(e, a.id)}
				>
					<Card.Root class="gap-0 overflow-hidden py-0 transition group-hover:-translate-y-0.5 group-hover:border-foreground/20 {overAsset === a.id ? 'ring-primary ring-2' : ''}">
						<div class="relative flex aspect-video items-center justify-center bg-black bg-contain bg-center bg-no-repeat" style={v.poster ? `background-image:url('${media(project.id, a.id, v.poster)}')` : ''}>
							{#if !v.poster}<FilmIcon class="text-muted-foreground size-8" />{/if}
							<Badge variant="secondary" class="absolute top-2 left-2"><LayersIcon />v{v.n}</Badge>
							{#if openCount(a.id)}<Badge class="absolute top-2 right-2"><MessageIcon />{openCount(a.id)}</Badge>{/if}
						</div>
						<Card.Header class="py-3">
							<Card.Title class="truncate">{a.title}</Card.Title>
							<Card.Description class="flex flex-wrap items-center gap-2">
								<StatusBadge status={v.status} />{#if v.dur}<span>{v.dur.toFixed(1)} s</span>{/if}<span>{ago(v.created)}</span>
							</Card.Description>
							{#if owner}
								<Card.Action>
									<DropdownMenu.Root>
										<DropdownMenu.Trigger onclick={(e: MouseEvent) => e.stopPropagation()}>
											{#snippet child({ props })}<Button {...props} variant="ghost" size="icon-sm"><MoreIcon /></Button>{/snippet}
										</DropdownMenu.Trigger>
										<DropdownMenu.Content align="end" onclick={(e: MouseEvent) => e.stopPropagation()}>
											<DropdownMenu.Item onclick={() => ((renaming = { kind: 'asset', a }), (renameOpen = true))}><PencilIcon />Rename</DropdownMenu.Item>
											<DropdownMenu.Separator />
											<DropdownMenu.Item variant="destructive" onclick={() => ((removing = a), (removeOpen = true))}><TrashIcon />Remove</DropdownMenu.Item>
										</DropdownMenu.Content>
									</DropdownMenu.Root>
								</Card.Action>
							{/if}
						</Card.Header>
					</Card.Root>
				</div>
			{/each}
		</div>
	{:else}
		<Empty.Root class="border border-dashed">
			<Empty.Header>
				<Empty.Media variant="icon"><FilmIcon /></Empty.Media>
				<Empty.Title>No videos yet</Empty.Title>
				<Empty.Description>{owner ? 'Drop videos onto this page or press Upload videos.' : 'Nothing has been shared here yet.'}</Empty.Description>
			</Empty.Header>
		</Empty.Root>
	{/if}
</div>

<PromptDialog bind:open={renameOpen} title={renaming?.kind === 'asset' ? 'Rename video' : 'Rename project'} value={renaming?.kind === 'asset' ? renaming.a.title : project.title} onsubmit={rename} />

<AlertDialog.Root bind:open={removeOpen}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Remove "{removing?.title}"?</AlertDialog.Title>
			<AlertDialog.Description>All its versions and comments move to <code>data/trash</code>. Nothing is permanently deleted.</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action onclick={remove}>Remove</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
