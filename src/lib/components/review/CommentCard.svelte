<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import { REVIEWER } from '#lib/client/state.svelte.js';
	import { api, ago, tcode, userColor } from '#lib/client/util.js';
	import { pinsOf, pinLabel, type Comment } from '#lib/types.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import UndoIcon from '@lucide/svelte/icons/rotate-ccw';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import PenIcon from '@lucide/svelte/icons/pen-line';
	import PinIcon from '@lucide/svelte/icons/map-pin';
	import BotIcon from '@lucide/svelte/icons/bot';

	let {
		c, num, fps, pid, selected = false, owner = false, old = false, tag = false, onselect, onupdated, ondeleted
	}: {
		c: Comment; num: number; fps: number; pid: string; selected?: boolean; owner?: boolean; old?: boolean; tag?: boolean;
		onselect: () => void; onupdated: (c: Comment) => void; ondeleted: (id: string) => void;
	} = $props();

	let mode = $state<null | 'reply' | 'edit'>(null);
	let text = $state('');
	let confirmDelete = $state(false);
	const pins = $derived(pinsOf(c));
	const canEdit = $derived(owner || c.author === REVIEWER);
	const isAI = (n: string) => /claude|ai|bot/i.test(n);

	const patch = async (body: object) => onupdated(await api('PATCH', `/api/projects/${pid}/comments/${c.id}`, body));
	function open(m: 'reply' | 'edit') {
		mode = m;
		text = m === 'edit' ? c.text : '';
	}
	async function save() {
		const t = text.trim();
		if (!t) return;
		try {
			await patch(mode === 'edit' ? { text: t, author: REVIEWER } : { reply: t, author: REVIEWER });
			mode = null;
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	async function toggle() {
		try {
			await patch({ status: c.status === 'open' ? 'resolved' : 'open', author: REVIEWER });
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

{#snippet who(name: string, small = false)}
	<span class="flex items-center justify-center rounded-full font-bold text-neutral-900 {small ? 'size-5 text-[11px]' : 'size-7 text-sm'}" style="background:{userColor(name)}">
		{#if isAI(name)}<BotIcon class={small ? 'size-3' : 'size-4'} />{:else}{name.trim().charAt(0).toUpperCase()}{/if}
	</span>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	data-comment={c.id}
	class="bg-muted/40 hover:border-border cursor-pointer rounded-xl border p-3.5 transition {selected ? 'border-primary! bg-primary/5' : 'border-transparent'} {c.status === 'resolved' ? 'opacity-60' : ''} {old ? 'border-border! border-dashed!' : ''}"
	onclick={(e) => !(e.target as HTMLElement).closest('button,textarea,a') && onselect()}
>
	<div class="flex items-center gap-2.5">
		{@render who(c.author)}
		<b class="font-semibold">{c.author}</b>
		<span class="text-muted-foreground text-sm" title={c.created}>{ago(c.created)}</span>
		<span class="flex-1"></span>
		{#if old || tag}<Badge variant="outline">v{c.v}</Badge>{/if}
		<span class="text-muted-foreground text-sm font-semibold">#{num}</span>
	</div>
	<p class="mt-2.5 leading-relaxed break-words whitespace-pre-wrap">
		<button class="mr-2 font-mono text-sm font-semibold text-amber-400 hover:underline" onclick={onselect}>{tcode(c.t, fps)}</button>
		{#if c.draw?.length}<PenIcon class="text-primary mr-1 inline size-4" />{/if}{#if pins.length}<PinIcon class="text-primary mr-1 inline size-4" />{/if}{c.text}{#if c.edited}<span class="text-muted-foreground text-sm"> (edited)</span>{/if}
	</p>
	{#if pins.some((q) => q.note)}
		<ul class="mt-2 grid gap-1">
			{#each pins as q, i (i)}
				{#if q.note}
					<li class="flex items-start gap-2">
						<span class="mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-bold text-neutral-900" style="background:{userColor(c.author)}">{pinLabel(num, i, pins.length)}</span>
						<span class="break-words">{q.note}</span>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
	{#if c.replies?.length}
		<div class="border-border mt-3 ml-3 grid gap-2.5 border-l-2 pl-3.5">
			{#each c.replies as r (r.id)}
				<div>
					<div class="flex items-center gap-2 text-sm">{@render who(r.author, true)}<b class="font-semibold">{r.author}</b><span class="text-muted-foreground">{ago(r.created)}</span></div>
					<p class="mt-1 break-words whitespace-pre-wrap">{r.text}</p>
				</div>
			{/each}
		</div>
	{/if}
	{#if mode}
		<div class="mt-3 grid gap-2">
			<Textarea
				bind:value={text}
				rows={2}
				class="text-base"
				placeholder={mode === 'reply' ? 'Write a reply...' : ''}
				{@attach autofocus}
				onkeydown={(e) => {
					e.stopPropagation();
					if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save();
					if (e.key === 'Escape') mode = null;
				}}
			/>
			<div class="flex justify-end gap-2">
				<Button variant="ghost" onclick={() => (mode = null)}>Cancel</Button>
				<Button onclick={save} disabled={!text.trim()}>{mode === 'reply' ? 'Reply' : 'Save'}</Button>
			</div>
		</div>
	{:else}
		<div class="text-muted-foreground mt-2.5 flex items-center gap-1">
			<Button size="sm" variant="ghost" onclick={() => open('reply')}>Reply</Button>
			{#if canEdit}<Button size="sm" variant="ghost" onclick={() => open('edit')}>Edit</Button>{/if}
			<span class="flex-1"></span>
			<Button size="sm" variant="ghost" class={c.status === 'open' ? 'hover:text-emerald-400' : ''} onclick={toggle}>{#if c.status === 'open'}<CheckIcon />Resolve{:else}<UndoIcon />Reopen{/if}</Button>
			{#if owner}<Tip text="Delete comment"><Button size="icon-sm" variant="ghost" class="hover:text-red-400" onclick={() => (confirmDelete = true)} aria-label="Delete"><TrashIcon /></Button></Tip>{/if}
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
