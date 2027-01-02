<script lang="ts">
	import { prefs } from '#lib/client/state.svelte.js';
	import { goto, invalidateAll } from '$app/navigation';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { api, errorText } from '#lib/client/util.js';
	import { toast } from '#lib/client/notices.js';
	import { askText, confirmAction } from '#lib/client/prompts.svelte.js';
	import type { Project, Summary } from '#lib/types.js';
	import Folder from 'phosphor-svelte/lib/FolderIcon';
	import Stack from 'phosphor-svelte/lib/StackIcon';
	import More from 'phosphor-svelte/lib/DotsThreeIcon';
	import Move from '@lucide/svelte/icons/folder-input';
	import Rename from 'phosphor-svelte/lib/PencilSimpleIcon';
	import Trash from 'phosphor-svelte/lib/TrashIcon';
	import ProjectCover from './ProjectCover.svelte';
	import { folderPreviews } from '#lib/project-preview.js';
	import FolderOpen from 'phosphor-svelte/lib/FolderOpenIcon';
	import Menu from './Menu.svelte';

	type Node = { id: string; title: string; parent?: string };
	type Kind = 'project' | 'folder' | 'asset';
	let { project, projects, owner, folder, query, clear }: {
		project?: Project; projects: Pick<Summary,'id'|'parent'|'title'>[]; owner: boolean;
		folder: string; query: string; clear: () => void;
	} = $props();
	const folders = $derived(project?.folders ?? []);
	const path = $derived('/p/' + project?.id);
	const url = (id: string) => path + (id ? '?folder=' + id : '');
	function trail(nodes: Node[], id = '') {
		const result: Node[] = [];
		const seen = new Set<string>();
		while (id && !seen.has(id)) {
			seen.add(id);
			const node = nodes.find(n => n.id === id);
			if (!node) break;
			result.unshift(node);
			id = node.parent || '';
		}
		return result;
	}
	const projectPath = $derived(trail(projects, project?.id));
	const folderPath = $derived(trail(folders, folder));
	const term = $derived(query.toLowerCase().trim());
	const current = $derived(folders.find(f => f.id === folder));
	const children = $derived(project ? [
		...projects.filter(p => !folder && p.parent === project?.id).map(p => ({ ...p, kind: 'project' as const })),
		...folders.filter(f => f.parent === folder || term).map(f => ({ ...f, kind: 'folder' as const }))
	].filter(n => n.title.toLowerCase().includes(term)).sort((a,b) => a.title.localeCompare(b.title)) : []);
	const previews = $derived(project ? folderPreviews(project) : undefined);
	const counts = $derived.by(() => {
		const items = new Map<string, number>();
		for (const asset of project?.assets ?? []) {
			if (asset.folder) items.set(asset.folder, (items.get(asset.folder) ?? 0) + 1);
		}
		for (const child of folders) {
			if (child.parent) items.set(child.parent, (items.get(child.parent) ?? 0) + 1);
		}
		return items;
	});
	let moving = $state<{kind: Kind; node: Node}>();
	const choices = $derived.by(() => {
		if (!moving) return [];
		const { node, kind } = moving;
		const nodes = kind === 'project' ? projects : folders;
		const options = nodes.flatMap(n => {
			const chain = trail(nodes, n.id);
			if (kind !== 'asset' && chain.some(c => c.id === node.id)) return [];
			return [{ id: n.id, title: chain.map(c => c.title).join(' / ') }];
		});
		return [{ id: '', title: kind === 'project' ? 'All projects' : project!.title + ' (root)' },
			...options.sort((a,b) => a.title.localeCompare(b.title))];
	});
	export function move(kind: Kind, node: Node) {
		moving = { kind, node };
	}
	async function change(pid: string, action: string, data: object) {
		try {
			await api('PATCH','/api/projects/' + pid, { action, ...data });
			moving = undefined;
			await invalidateAll();
			return true;
		} catch (e) { toast.error(errorText(e)); return false; }
	}
	export async function create(kind: 'folder' | 'project') {
		const p = project;
		const name = await askText(kind === 'folder' ? 'New folder' : p ? 'New subproject' : 'New project',
			kind === 'folder' ? 'Organize assets inside ' + (current?.title ?? p?.title) :
			p ? 'Separate assets and feedback inside ' + p.title : 'Name your project', 'Create', '', { limit: 120 });
		if (!name?.trim()) return;
		clear();
		if (kind === 'folder' && p) {
			await change(p.id, 'create-folder', { title: name, parent: folder });
		} else {
			try {
				const child = await api<Project>('POST','/api/projects',{ title: name, parent: p?.id });
				await goto('/p/' + child.id);
			} catch (e) { toast.error(errorText(e)); }
		}
	}
	async function rename(node: Node) {
		const title = await askText('Rename folder', 'Folder name', 'Rename', node.title, { limit: 120 });
		if (title?.trim()) await change(project!.id, 'rename-folder', {id: node.id, title});
	}
	async function remove(node: Node) {
		if (await confirmAction('Remove empty folder?', node.title, 'Remove'))
			await change(project!.id, 'remove-folder', {id: node.id});
	}
</script>

{#if project && (projectPath.length > 1 || folder)}
	<nav aria-label="Project path">
		<a href="/" onclick={clear}>Projects</a>
		{#each projectPath as n}
			<a href={'/p/'+n.id} onclick={clear}>{n.title}</a>
		{/each}
		{#each folderPath as n}
			<a href={url(n.id)} onclick={clear}>{n.title}</a>
		{/each}
	</nav>
{/if}
{#if children.length}
	<div class="branches" class:list={!prefs.grid}>
		{#each children as n (n.kind + n.id)}
			{@const count = counts.get(n.id) ?? 0}
			<div class="branch">
				<a href={n.kind === 'project' ? '/p/'+n.id : url(n.id)} onclick={clear}>
					<div class="poster">
						<ProjectCover tiles={n.kind === 'folder' ? previews?.get(n.id) : undefined} />
					</div>
					<div class="description">
						<div class="name">
							<span class="symbol" aria-hidden="true">
								{#if n.kind === 'project'}<Stack />{:else}<Folder /><FolderOpen />{/if}
							</span>
							<strong>{n.title}</strong>
						</div>
						<small>{n.kind === 'project' ? 'Subproject' : count === 0 ? 'Empty' : count === 1 ? '1 item' : count + ' items'}</small>
					</div>
				</a>
				{#if owner}
					<Menu label={'Organize ' + n.title} class="icon small">
						{#snippet trigger()}<More />{/snippet}
						{#snippet children(close)}
							<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); move(n.kind,n); }}><Move />Move to…</Button>
							{#if n.kind === 'folder'}
								<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); void rename(n); }}><Rename />Rename</Button>
								<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); void remove(n); }}><Trash />Remove empty folder</Button>
							{/if}
						{/snippet}
					</Menu>
				{/if}
			</div>
		{/each}
	</div>
{/if}
{#if moving}
	{@const target = moving}
	<Dialog.Root open onOpenChange={open => { if (!open) moving = undefined; }}>
		<Dialog.Content class="room-question">
			<Dialog.Header>
				<Dialog.Title>Move {target.kind}</Dialog.Title>
				<Dialog.Description>{target.node.title} · Choose destination</Dialog.Description>
			</Dialog.Header>
			<div class="destinations">
				{#each choices as n}
					<Button variant="ghost" size="room" class="menu-item" disabled={n.id === (target.node.parent || '')}
						onclick={() => change(target.kind === 'project' ? target.node.id : project!.id,
							'move-' + target.kind, {id: target.node.id, parent: n.id})}>
						<Folder /><span>{n.title}</span>
					</Button>
				{/each}
			</div>
		</Dialog.Content>
	</Dialog.Root>
{/if}

<style>
	nav { display:flex; flex-wrap:wrap; gap:8px; font-size:12px; color:var(--second); margin-bottom:12px; }
	nav a { overflow-wrap: anywhere; }
	nav a + a::before { content:'›'; margin-right:8px; color:var(--hint); }
	nav a:is(:hover,:last-child) { color:var(--ink); }
	.branches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(268px, 100%), 1fr));
		gap: 14px 12px;
		margin-bottom: 18px;
	}
	.branch {
		position: relative;
		container-type: inline-size;
		min-width: 0;
		overflow: hidden;
		background: var(--shelf);
		border-radius: 9px;
		transition: background var(--quick);
	}
	.branch:is(:hover, :focus-within) { background: var(--well); }
	.branch a { display: block; height: 100%; outline-offset: -3px; border-radius: inherit; }
	.poster { position: relative; aspect-ratio: 16/9; }
	.description { padding: 15px 14px; }
	.name { display: flex; gap: 6px; align-items: flex-start; padding-right: 38px; }
	strong { overflow-wrap: anywhere; font-size: 14px; font-weight: 610; }
	.symbol { display: grid; flex: none; width: 19px; height: 19px; }
	.symbol :global(svg) {
		grid-area: 1 / 1; width: 100%; height: 100%; color: var(--second);
		fill: color-mix(in srgb, var(--second) 20%, transparent);
	}
	.symbol :global(svg + svg), a:is(:hover,:focus-visible) .symbol :global(svg:first-child:not(:only-child)) { opacity: 0; }
	a:is(:hover,:focus-visible) .symbol :global(svg + svg) { opacity: 1; }
	small { display: block; color: var(--second); font-size: 12px; margin-top: 5px; }
	.branch :global(button.icon) { position: absolute; right: 6px; top: calc(56.25cqw + 8px); }
	.branches.list { grid-template-columns: 1fr; gap: 4px; }
	.list .branch a { display: flex; align-items: center; padding: 8px 50px 8px 10px; gap: 12px; }
	.list .poster { width: 64px; flex: none; }
	.list .description { display: flex; align-items: center; justify-content: space-between; flex: 1; gap: 12px; padding: 0; }
	.list .name { padding: 0; }
	.list small { flex: none; margin: 0; }
	.list .branch :global(button.icon) { top: 50%; transform: translateY(-50%); }
	@media (max-width: 767px), (pointer: coarse) {
		.branches { grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 14px; }
		.branch :global(button.icon) { min-width: 44px; min-height: 44px; }
	}
	@media (min-width: 768px) and (pointer: fine) {
		.branches:not(.list) { gap: 10px; }
		.branch { border-radius: 5px; }
		.description { padding: 8px 10px; }
		strong { font-size: 12px; }
		small { margin-top: 3px; font-size: 11px; }
		.branch :global(button.icon) { top: 56.25cqw; right: 5px; }
	}
	.destinations { overflow:auto; max-height:50dvh; }
	.destinations span { white-space:normal; text-align:left; overflow-wrap:anywhere; }
</style>
