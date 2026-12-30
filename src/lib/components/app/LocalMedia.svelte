<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate, goto, invalidateAll } from '$app/navigation';
	import { toast } from '#lib/client/notices.js';
	import { app, type LocalRequest } from '#lib/client/state.svelte.js';
	import { api, bytes, errorText, projectWrites } from '#lib/client/util.js';
	import type { Kind } from '#lib/types.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import Link from '@lucide/svelte/icons/link-2';
	import Copy from '@lucide/svelte/icons/copy';
	import MediaIcon from './MediaIcon.svelte';
	import Choice from './Choice.svelte';
	import TaskProgress from './TaskProgress.svelte';
	import { modeOptions } from '#lib/client/options.js';

	type Selection = {
		ticket: string;
		mode: 'copy' | 'link';
		files: { name: string; kind: Kind; size: number }[];
	};
	type Result = { pid: string; results: ({ asset: string; v: number } | { error: string; name: string })[] };
	let { request }: { request: LocalRequest } = $props();
	let selected = $state.raw<Selection>();
	let project = $state(''), mode = $state<'copy' | 'link'>('link'), pair = $state(false);
	let busy = $state(false), picking = $state(true), percent = $state<number | null>(null);
	let stopped = false;
	const total = $derived(selected?.files.reduce((n, f) => n + f.size, 0) || 0);
	const pairable = $derived(!request.referenceFor && !request.relink &&
		selected?.files.length === 2 && selected.files.every((f) => /\.png$/i.test(f.name)));
	const title = $derived(request.relink ? 'Relink original' : request.asset ? 'Add a version' :
		request.referenceFor ? 'Pin a reference' : 'Open media');
	const send = <T,>(data: object) => api<T>('POST', '/api/local-media', data);

	function close() {
		if (!busy && selected) void send({ action: 'cancel', ticket: selected.ticket }).catch(() => {});
		stopped = true;
		app.localRequest = null;
	}
	beforeNavigate(() => close());
	onMount(() => {
		void choose();
		return () => { stopped = true; };
	});
	async function choose() {
		const { pid, files } = request;
		try {
			const choice = await send<Selection | { cancelled: true }>({ action: files ? 'drop' : 'pick', pid, files });
			if (stopped || 'cancelled' in choice) { if (!stopped) close(); return; }
			if (request.relink && choice.files.length !== 1) throw Error('Choose one file to reconnect.');
			if (request.referenceFor && (choice.files.length !== 1 || choice.files[0].kind === 'audio'))
				throw Error('Choose one video or image for the reference.');
			selected = choice;
			mode = request.relink ? 'link' : choice.mode;
			project = request.project || choice.files[0].name.replace(/\.[^.]+$/, '').slice(0, 120);
			pair = !!request.asset && !!pairable;
			picking = false;
			// The picker is already an explicit choice. A stable single-file link
			// needs no second dialog in an existing project.
			if (request.relink || (pid && !request.options && app.device !== 'narrow' && !files && mode === 'link' && choice.files.length === 1))
				await submit();
		} catch (e) {
			if (stopped) return;
			toast.error(errorText(e), files ? {
				action: { label: 'Choose files', onClick: () => { app.localRequest = { ...request, files: undefined }; } }
			} : undefined);
			close();
		}
	}

	async function submit() {
		if (busy || !selected || (!request.pid && !project.trim())) return;
		const { pid, asset, referenceFor, relink } = request;
		const ticket = selected.ticket;
		busy = true;
		let poll: ReturnType<typeof setTimeout> | undefined;
		const track = async () => {
			if (stopped || !busy) return;
			try {
				percent = (await send<{ percent: number | null }>({ action: 'progress', ticket })).percent;
			} catch { /* Progress is optional. The original request reports failures. */ }
			if (!stopped && busy) poll = setTimeout(track, 350);
		};
		poll = setTimeout(track, 350);
		try {
			let href = '';
			if (relink) {
				await send({ action: 'relink', ticket, pid, asset, v: relink.version, reference: relink.reference });
				if (!stopped) relink.connected?.();
				toast.success('Original reconnected');
			} else {
				const result = await send<Result>({ action: 'open', ticket, pid, folder: request.folder,
					project: pid ? undefined : project.trim(), mode, asset, referenceFor, pair });
				const good = result.results.filter((item) => 'asset' in item);
				const bad = result.results.filter((item) => 'error' in item);
				if (bad.length) toast.error(bad.length + ' failed · ' + bad[0].name, { description: bad[0].error });
				if (referenceFor) toast.success('Reference attached');
				else if (good.length && !stopped) {
					href = '/p/' + result.pid;
					if (request.folder && result.results.length !== 1) href += '?folder=' + request.folder;
					if (result.results.length === 1) href += '/a/' + good[0].asset + '?v=' + good[0].v;
					toast.success(mode === 'link' ? 'Linked · original stays in place' : 'Snapshot saved');
				}
			}
			app.generation++;
			if (pid) projectWrites.dispatchEvent(new Event(pid));
			if (stopped) return;
			close();
			if (href) await goto(href, { refreshAll: true });
			else await invalidateAll();
		} catch (e) {
			toast.error(errorText(e));
			if (!stopped) close();
		} finally {
			clearTimeout(poll);
			busy = false;
		}
	}
</script>

{#if picking || busy}
	<div class="link-task" role="status">
		<TaskProgress label={picking ? 'Choosing files' : request.relink ? 'Checking original' :
			mode === 'link' ? 'Verifying originals · ' + bytes(total) : 'Saving snapshot · ' + bytes(total)} {percent} delay={250} />
	</div>
{:else if selected}
	<Dialog.Root open onOpenChange={(open) => { if (!open) close(); }}>
		<Dialog.Content class="room-question" showCloseButton={false}>
			<Dialog.Header>
				<Dialog.Title>{title}</Dialog.Title>
				<Dialog.Description>
					{#if request.pid}{request.project || 'Current project'} · {/if}{bytes(total)}
				</Dialog.Description>
			</Dialog.Header>
			<form class="open-files" onsubmit={(event) => { event.preventDefault(); void submit(); }}>
				<ul>
					{#each selected.files as file}
						<li><MediaIcon kind={file.kind} small /><span class="cut" title={file.name}>{file.name}</span></li>
					{/each}
				</ul>
				{#if !request.pid}
					<Label class="project-name">New project
						<Input class="field" required maxlength={120} bind:value={project} />
					</Label>
				{/if}
				{#if pairable}
					<Label class="pick-line">Compare as image pair<Switch bind:checked={pair} /></Label>
				{/if}
				<Label class="pick-line">Storage<Choice label="Media storage" options={modeOptions} bind:value={mode} /></Label>
				<p class="muted" aria-live="polite">
					{#if mode === 'link'}Read-only link. Keep this export in place and use a new filename for revisions.
					{:else}Store a separate copy of up to {bytes(total)} in Review Room. The original stays in place.{/if}
				</p>
				<Dialog.Footer>
					<Button type="button" class="btn" variant="secondary" onclick={close}>Cancel</Button>
					<Button type="submit" class="action" disabled={(!request.pid && !project.trim()) ||
						(!!request.asset && selected.files.length > 1 && !pair)}>
						{#if mode === 'link'}<Link />Link original{selected.files.length === 1 ? '' : 's'}
						{:else}<Copy />Save snapshot{/if}
					</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/if}

<style>
	.open-files, .open-files :global(.project-name) { display: grid; gap: 14px; min-width: 0; }
	.open-files :global(.project-name) { gap: 6px; }
	.open-files :global(.pick-line), li { display: flex; align-items: center; gap: 9px; }
	.open-files :global(.pick-line) { justify-content: space-between; }
	ul { max-height: min(calc(25dvh * var(--display-scale, 1)), 190px); overflow: auto; }
	li { padding-block: 4px; font-size: 14px; }
	.muted { font-size: 13px; line-height: 1.5; }
	.link-task { position: fixed; z-index: 100; left: 50%; bottom: 25px; transform: translateX(-50%); pointer-events: none; }
	.link-task :global(.task:not(:empty)) { background: var(--lift); border: 1px solid var(--line); padding: 12px; border-radius: 7px; }
</style>
