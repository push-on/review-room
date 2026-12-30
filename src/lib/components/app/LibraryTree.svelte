<script lang="ts">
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
	<div class="branches">
		{#each children as n (n.kind + n.id)}
			<div class="branch">
				<a href={n.kind === 'project' ? '/p/'+n.id : url(n.id)} onclick={clear}>
					{#if n.kind === 'project'}<Stack />{:else}<Folder />{/if}
					<span class="cut">{n.title}</span>
					<small>{n.kind === 'project' ? 'Subproject' : 'Folder'}</small>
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
	.branches { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(232px,100%),1fr)); gap:8px; margin-bottom:16px; }
	.branch, .branch a { display:flex; align-items:center; min-width:0; }
	.branch { background:var(--shelf); border-radius:5px; padding-right:5px; }
	.branch:hover { background:var(--well); }
	.branch a { padding:10px; flex:1; gap:9px; min-height:44px; font-weight:600; font-size:13px; }
	.branch :global(a svg) { flex:none; width:19px; height:19px; color:var(--second); }
	small { margin-left:auto; color:var(--second); font-weight:400; }
	.destinations { overflow:auto; max-height:50dvh; }
	.destinations span { white-space:normal; text-align:left; overflow-wrap:anywhere; }
</style>
