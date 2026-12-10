<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import UserAvatar from '#lib/components/app/UserAvatar.svelte';
	import { app, needName } from '#lib/client/state.svelte.js';
	import { api, ago, tcode } from '#lib/client/util.js';
	import type { Comment } from '#lib/types.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import UndoIcon from '@lucide/svelte/icons/rotate-ccw';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import PenIcon from '@lucide/svelte/icons/pen-line';
	import PinIcon from '@lucide/svelte/icons/map-pin';

	let {
		c, num, fps, pid, selected = false, owner = false, onselect, onupdated, ondeleted, onbusy
	}: {
		c: Comment; num: number | null; fps: number; pid: string; selected?: boolean; owner?: boolean;
		onselect: () => void; onupdated: (c: Comment) => void; ondeleted: (id: string) => void; onbusy?: (b: boolean) => void;
	} = $props();

	let mode = $state<null | 'reply' | 'edit'>(null);
	let text = $state('');
	let confirmDelete = $state(false);
	const canEdit = $derived(owner || c.author === app.name);
	$effect(() => onbusy?.(mode !== null));

	const patch = async (body: object) => onupdated(await api('PATCH', `/api/projects/${pid}/comments/${c.id}`, body));
	async function open(m: 'reply' | 'edit') {
		if (m === 'reply' && !(await needName())) return;
		mode = m;
		text = m === 'edit' ? c.text : '';
	}
	async function save() {
		const t = text.trim();
		if (!t) return;
		try {
			await patch(mode === 'edit' ? { text: t, author: app.name } : { reply: t, author: app.name });
			mode = null;
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	async function toggle() {
		try {
			await patch({ status: c.status === 'open' ? 'resolved' : 'open', author: app.name });
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	async function del() {
		try {
			await api('DELETE', `/api/projects/${pid}/comments/${c.id}`, {});
			ondeleted(c.id);
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	const autofocus = (el: HTMLTextAreaElement) => {
		el.focus();
		el.setSelectionRange(el.value.length, el.value.length);
	};
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	data-comment={c.id}
	class="bg-muted/40 hover:border-border cursor-pointer rounded-lg border p-3 transition {selected ? 'border-primary! bg-primary/5' : 'border-transparent'} {c.status === 'resolved' ? 'opacity-60' : ''} {num === null ? 'border-dashed! border-border' : ''}"
	onclick={(e) => !(e.target as HTMLElement).closest('button,textarea,a') && onselect()}
>
	<div class="flex items-center gap-2 text-sm">
		<UserAvatar name={c.author} />
		<b class="font-medium">{c.author}</b>
		<span class="text-muted-foreground text-xs" title={c.created}>{ago(c.created)}</span>
		<span class="flex-1"></span>
		{#if num === null}<Badge variant="outline" title="Written on version {c.v}">v{c.v}</Badge>{:else}<span class="text-muted-foreground text-xs">#{num}</span>{/if}
	</div>
	<p class="mt-2 text-sm break-words whitespace-pre-wrap">
		<button class="mr-1.5 font-mono text-xs text-amber-400 hover:underline" onclick={onselect}>{tcode(c.t, fps)}</button>
		{#if c.draw?.length}<PenIcon class="text-primary mr-1 inline size-3.5" />{:else if c.x !== null}<PinIcon class="text-primary mr-1 inline size-3.5" />{/if}
		{c.text}{#if c.edited}<span class="text-muted-foreground text-xs"> (edited)</span>{/if}
	</p>
	{#if c.replies?.length}
		<div class="border-border mt-2 ml-2 grid gap-2 border-l-2 pl-3">
			{#each c.replies as r (r.id)}
				<div class="text-sm">
					<div class="flex items-center gap-1.5 text-xs"><UserAvatar name={r.author} class="size-4" /><b class="font-medium">{r.author}</b><span class="text-muted-foreground">{ago(r.created)}</span></div>
					<p class="mt-0.5 break-words whitespace-pre-wrap">{r.text}</p>
				</div>
			{/each}
		</div>
	{/if}
	{#if mode}
		<div class="mt-2 grid gap-2">
			<Textarea
				bind:value={text}
				rows={2}
				placeholder={mode === 'reply' ? 'Write a reply...' : ''}
				{@attach autofocus}
				onkeydown={(e) => {
					e.stopPropagation();
					if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save();
					if (e.key === 'Escape') mode = null;
				}}
			/>
			<div class="flex justify-end gap-2">
				<Button size="sm" variant="ghost" onclick={() => (mode = null)}>Cancel</Button>
				<Button size="sm" onclick={save} disabled={!text.trim()}>{mode === 'reply' ? 'Reply' : 'Save'}</Button>
			</div>
		</div>
	{:else}
		<div class="text-muted-foreground mt-2 flex items-center gap-1">
			<Button size="xs" variant="ghost" onclick={() => open('reply')}>Reply</Button>
			{#if canEdit}<Button size="xs" variant="ghost" onclick={() => open('edit')}>Edit</Button>{/if}
			<span class="flex-1"></span>
			<Button size="xs" variant="ghost" onclick={toggle}>{#if c.status === 'open'}<CheckIcon />Resolve{:else}<UndoIcon />Reopen{/if}</Button>
			{#if owner}<Button size="icon-xs" variant="ghost" onclick={() => (confirmDelete = true)} title="Delete"><TrashIcon /></Button>{/if}
		</div>
	{/if}
</div>

<AlertDialog.Root bind:open={confirmDelete}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete this comment?</AlertDialog.Title>
			<AlertDialog.Description>The comment and its replies are deleted for everyone. This can't be undone.</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action onclick={del}>Delete</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
