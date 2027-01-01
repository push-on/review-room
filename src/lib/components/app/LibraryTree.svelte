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
					<span class="symbol" aria-hidden="true">
						{#if n.kind === 'project'}
							<Stack />
						{:else}
							<svg viewBox="0 0 48 40" fill="none">
								<path fill="#bf8433" d="M2 9a5 5 0 0 1 5-5h11c3 0 4 5 8 5h15a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z"/>
								{#if count}<rect x="6" y="11" width="36" height="17" rx="3" fill="#fff5de" />{/if}
								<path class="front" fill="#efbb65" d="M2 18a4 4 0 0 1 4-4h36a4 4 0 0 1 4 4v14a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z"/>
							</svg>
						{/if}
					</span>
					<span class="description">
						<span class="name">{n.title}</span>
						<small>{n.kind === 'project' ? 'Subproject' : count === 0 ? 'Empty' : count === 1 ? '1 item' : count + ' items'}</small>
					</span>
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
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 278px), 1fr));
		gap: 12px;
		margin-bottom: 18px;
	}
	.branch, .branch a { display: flex; align-items: center; min-width: 0; }
	.branch {
		background: var(--shelf);
		border: 1px solid var(--edge2);
		border-radius: 10px;
		padding-right: 9px;
	}
	.branch:is(:hover, :focus-within) { background: var(--well); border-color: var(--hint); }
	.branch a { flex: 1; padding: 18px 8px 18px 16px; gap: 14px; align-self: stretch; border-radius: inherit; }
	.symbol { flex: none; display: grid; width: 40px; color: var(--second); }
	.symbol :global(svg) { width: 100%; height: auto; }
	.description { display: grid; gap: 4px; min-width: 0; }
	.name { overflow-wrap: anywhere; font-size: 14px; font-weight: 600; line-height: 1.35; }
	small { color: var(--second); font-size: 12px; line-height: 1.3; }
	.branch a:is(:hover, :focus-visible) .front { transform: translateY(2px) scaleY(.93); transform-origin: center; }
	@media (prefers-reduced-motion: no-preference) {
		.front { transition: transform 140ms ease; }
	}
	.branches.list { grid-template-columns: 1fr; gap: 4px; }
	.list .branch { border-radius: 6px; }
	.list .branch a { padding: 9px 12px; min-height: 48px; }
	.list .symbol { width: 24px; }
	.list .description { display: flex; align-items: center; justify-content: space-between; flex: 1; gap: 14px; }
	.list small { flex: none; }
	@media (max-width: 640px) {
		.branches { grid-template-columns: 1fr; gap: 8px; }
		.branch a { padding: 12px; gap: 12px; }
		.symbol { width: 32px; }
		.branch :global(button.icon) { min-width: 44px; min-height: 44px; }
	}
	.destinations { overflow:auto; max-height:50dvh; }
	.destinations span { white-space:normal; text-align:left; overflow-wrap:anywhere; }
</style>
