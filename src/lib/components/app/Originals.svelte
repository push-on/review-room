<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { api, bytes } from '#lib/client/util.js';
	import type { Inventory, StorageRow } from '#lib/types.js';
	import Folder from '@lucide/svelte/icons/folder-search';
	import Link from '@lucide/svelte/icons/link-2';
	import Undo from '@lucide/svelte/icons/undo-2';

	type Match = { title: string; n: number; bytes: number };
	type Result = { matches: Match[]; ticket?: string; cancelled?: boolean };
	type Action = 'find' | 'link' | 'restore' | 'release';
	let { project, versions, busy, run, updated }: {
		project: Inventory['projects'][number];
		versions: StorageRow[];
		busy: boolean;
		run: (fn: () => Promise<void>, label: string) => Promise<void>;
		updated: (message: string) => Promise<void>;
	} = $props();
	const snapshots = $derived(versions.filter((v) => !v.linked && !v.protectedBy));
	const backups = $derived(versions.filter((v) => v.recoveryCopy));
	const backupSize = $derived(backups.reduce((total, v) => total + v.sourceBytes, 0));
	const protectedCopy = $derived(backups.some((v) => v.protectedBy));
	let result = $state.raw<Result>();
	let confirming = $state(false);
	const labels = {
		find: 'Checking originals against saved snapshots',
		link: 'Verifying links',
		restore: 'Checking saved snapshots',
		release: 'Rechecking both copies before freeing space'
	};
	function action(type: Action) {
		const { pid, rev } = project;
		const ticket = result?.ticket;
		return run(async () => {
			result = undefined;
			confirming = false;
			const url = '/api/originals';
			if (type === 'find') {
				const found = await api<Result>('POST', url, { pid, rev, action: type });
				if (!found.cancelled) result = found;
				return;
			}
			const { freed } = await api<{ freed?: number }>('POST', url, {
				pid, rev, action: type, ticket: type === 'link' ? ticket : undefined,
				confirm: type === 'release' ? 'release-verified-copies' : undefined
			});
			await updated(type === 'link' ? 'Originals linked. Test playback before freeing space.' :
				type === 'restore' ? 'Project switched back to snapshots.' : bytes(freed || 0) + ' freed. Originals and feedback kept.');
		}, labels[type]);
	}
</script>

{#if backups.length || snapshots.length}
	<section aria-label="Original media" class="originals">
		<h3><Link />{backups.length ? 'Recovery copies' : 'Link existing snapshots'}</h3>
		{#if backups.length}
			<p>{backups.length} linked with {bytes(backupSize)} in recovery copies. Keep each original under a separate filename.</p>
			{#if protectedCopy}
				<p>A recovery copy is protected. No changes will be made.</p>
			{:else if confirming}
				<p role="alert">Free {bytes(backupSize)} for this project? Review Room will verify every match again. You’ll need the originals for playback. You can’t undo this step.</p>
				<div class="actions">
					<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => confirming = false}>Cancel</Button>
					<Button size="room" variant="destructive" class="btn danger" disabled={busy} onclick={() => action('release')}>Free verified copies</Button>
				</div>
			{:else}
				<div class="actions">
					<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => action('restore')}><Undo />Restore snapshots</Button>
					<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => confirming = true}>Free {bytes(backupSize)}</Button>
				</div>
			{/if}
		{:else if result?.ticket}
			<p role="status">Exact matches · {bytes(result.matches.reduce((sum, match) => sum + match.bytes, 0))}</p>
			<ul>
				{#each result.matches as match}
					<li><span>{match.title} · v{match.n}</span><span>{bytes(match.bytes)}</span></li>
				{/each}
			</ul>
			<p>Use stable exports that won’t be overwritten. We’ll keep recovery copies until you decide to free space.</p>
			<div class="actions">
				<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => result = undefined}>Cancel</Button>
				<Button size="room" variant="default" class="action" disabled={busy} onclick={() => action('link')}><Link />Link matches</Button>
			</div>
		{:else}
			<p role="status">{result ? 'No unique, identical originals found. Snapshots are unchanged.' :
				'Choose an export folder to check for exact matches. Missing, shared or ambiguous files stay as snapshots.'}</p>
			<div class="actions">
				<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => action('find')}><Folder />Find originals</Button>
			</div>
		{/if}
	</section>
{/if}

<style>
	.originals { display: grid; gap: 10px; padding-block: 14px; border-block: 1px solid var(--edge); }
	h3, .actions, li { display: flex; gap: 8px; align-items: center; }
	h3, li { overflow-wrap: anywhere; }
	h3 :global(svg) { color: var(--iris); flex: none; }
	.actions { flex-wrap: wrap; }
	p, ul { color: var(--second); font-size: 13px; line-height: 1.5; }
	ul { max-height: 180px; overflow-y: auto; }
	li { justify-content: space-between; padding: 4px 0; }
	li span:last-child { flex: none; font-variant-numeric: tabular-nums; }
</style>
