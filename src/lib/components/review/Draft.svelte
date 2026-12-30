<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { toast } from '#lib/client/notices.js';
	import TaskProgress from '../app/TaskProgress.svelte';
	import { localDrop } from '#lib/client/path-drops.js';
	import { arrive } from '#lib/client/ui-motion.js';
	import LocalFiles from './LocalFiles.svelte';
	import LinkFile from './LinkFile.svelte';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import { clock } from '#lib/client/util.js';
	import Send from '@lucide/svelte/icons/arrow-up';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Minus from '@lucide/svelte/icons/minus';
	import X from '@lucide/svelte/icons/x';
	let { r, docked = false, visible = true }: { r: Review; docked?: boolean; visible?: boolean } = $props();
	const m = $derived(r.mark),
		d = $derived(m.data);
	const count = $derived(d.draw.length + d.pins.length);
	const canPost = $derived(!!(d.text.trim() || count || d.localPaths?.length) && !m.saving && !m.active && r.linking !== 'note');
	function note(i: number, value: string) {
		m.change({ pins: d.pins.map((q, j) => (j === i ? { ...q, note: value } : q)) });
	}
	$effect(() => {
		if (docked) return;
		const target = m.undoTarget;
		if (!target || r.closed || r.linking === 'note') return;
		const dismiss = () => m.dismissUndo(target);
		const id = toast(target.edit ? 'Draft replaced' : 'Draft discarded', {
			duration: 6000,
			onDismiss: dismiss,
			onAutoClose: dismiss,
			action: {
				label: 'Undo',
				onClick: () => {
					if (!r.closed && r.linking !== 'note' && m.undoTarget === target) m.undo();
				}
			}
		});
		return () => {
			dismiss();
			toast.dismiss(id);
		};
	});
</script>

{#if visible && (m.dirty || m.writing) && !m.active && !m.inline}
	<div class="draft" class:docked data-compose data-chrome="draft" class:expanded={m.writing} use:arrive={'draft'}
		use:localDrop={r.owner ? (input) => r.linkFiles(input) : undefined}>
		{#if m.writing}
			<div class="top">
				<b>
					{d.edit ? 'Edit note' : 'New note'} · v{r.version.n}{r.reference
						? ' · ' + (r.side === 'both' ? 'Both' : r.side === 'render' ? 'A' : 'B')
						: ''}
				</b>
				{#if !r.still}<Button
						size="room"
						variant="ghost"
						class="fine mono"
						title="Go to note time"
						onclick={() => r.restoreTime()}
					>
						{clock(d.start ?? 0, true)}{d.end ? ' – ' + clock(d.end, true) : ''}
					</Button>{/if}
				<span class="spacer"></span>
				{#if r.owner}<LinkFile add={(input) => r.linkFiles(input)} />{/if}
				<Button
					size="room"
					variant="ghost"
					class="icon small"
					title="Minimise draft"
					aria-label="Minimise draft"
					onclick={() => (m.writing = false)}
				>
					<Minus />
				</Button>
			</div>
			<div class="draft-fields">
			<Textarea
				id="comment-draft"
				rows={docked ? 2 : 3}
				class="field"
				aria-label="Note"
				placeholder="Leave feedback…"
				maxlength={5000}
				disabled={m.saving}
				value={d.text}
				oninput={(e) => m.change({ text: e.currentTarget.value })}
				onkeydown={(e) => {
					if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canPost) {
						e.preventDefault();
						void r.post();
					}
				}}
			></Textarea>
			{#if r.owner}
				{#if r.linking === 'note'}
					<TaskProgress label="Finding local paths…" delay={200} />
				{:else if r.linkHint?.target === 'note' && r.linkHint.session === m.draftSession}
					<p class="fine" role="status">{r.linkHint.text}</p>
				{/if}
				<LocalFiles paths={d.localPaths}
					remove={(file) => m.setPaths((d.localPaths ?? []).filter((p) => p !== file))} />
			{/if}
			{#each d.pins as pin, j (pin.id)}
				<Label class="pin">
					<b>{String.fromCharCode(97 + j)}</b>
					<Input
						class="field"
						type="text"
						placeholder={'Pin ' + String.fromCharCode(97 + j) + ' · Optional detail'}
						maxlength={500}
						value={pin.note}
						aria-label={'Pin ' + String.fromCharCode(97 + j) + ' note'}
						oninput={(e) => note(j, e.currentTarget.value)}
					/>
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						aria-label="Remove pin"
						onclick={() => m.remove([pin.id!])}
					>
						<X />
					</Button>
				</Label>
			{/each}
			</div>
		{/if}
		<div class="bottom">
			{#if !m.writing}
				<Button
					size="room"
					variant="secondary"
					class="btn mini"
					onclick={() => r.write()}
					title="Open draft"
					aria-label={'Open draft' + (count ? ' · ' + count + (count === 1 ? ' mark' : ' marks') : '')}
				>
					<Note /><span class="draft-label">{d.text || d.edit || d.localPaths?.length ? 'Draft' : 'Add note'}</span>{count
						? ' · ' + count
						: ''}
				</Button>
				{#if !r.still && d.start != null}<Button
						size="room"
						variant="ghost"
						class="fine mono"
						title="Go to note time"
						onclick={() => r.restoreTime()}
					>
						{clock(d.start, true)}
					</Button>{/if}
			{:else}
				<span class="fine">{count ? count + (count === 1 ? ' mark' : ' marks') : 'Ctrl / ⌘ + Enter'}</span>
			{/if}
			<span class="spacer"></span>
			<Button
				size="room"
				variant="ghost"
				class="icon small danger"
				disabled={m.saving || r.linking === 'note'}
				title="Discard draft"
				aria-label="Discard draft"
				onclick={() => m.discard()}
			>
				<Trash />
			</Button>
			<Button size="room" variant="default" class="action mini" disabled={!canPost} onclick={() => r.post()}>
				<Send />{m.saving ? 'Saving…' : d.edit ? 'Save' : 'Post'}
			</Button>
		</div>
	</div>
{/if}

<style>
	.draft {
		position: absolute;
		left: 50%;
		bottom: 14px;
		transform: translateX(-50%);
		z-index: 6;
		background: var(--lift);
		box-shadow: var(--fade);
		padding: 6px 8px;
		border: 1px solid transparent;
		border-radius: 8px;
		max-width: calc(100% - 12px);
		animation: fade-in 150ms var(--curve);
	}
	.draft.expanded {
		width: 410px;
		padding: 12px;
		max-height: min(410px, calc(100% - 18px));
		overflow: auto;
	}
	.top,
	.bottom,
	.draft :global(.pin) {
		display: flex;
		align-items: center;
		gap: 7px;
		font-size: 12px;
		line-height: 1.3;
	}
	.top {
		margin-bottom: 8px;
	}
	.expanded .bottom,
	.draft :global(.pin) {
		margin-top: 9px;
	}
	.draft :global(textarea.field) {
		width: 100%;
		resize: vertical;
		line-height: 1.5;
		min-height: 76px;
	}
	.draft :global(.pin input) {
		flex: 1;
	}
	.draft :global(.pin b) {
		background: #cecece;
		color: #181818;
		width: 22px;
		height: 22px;
		text-align: center;
		border-radius: 50%;
		line-height: 22px;
	}
	.draft :global(.mono) {
		white-space: nowrap;
	}
	@media (max-width: 767px) {
		.draft {
			bottom: 6px;
		}
		.draft:not(.expanded) :global(.fine) {
			display: none;
		}
		.draft:not(.expanded) .bottom {
			gap: 3px;
		}
		.draft:not(.expanded) .draft-label {
			display: none;
		}
		.draft:not(.expanded) :global(.mini) {
			padding: 6px 9px;
			gap: 4px;
		}
		.draft.expanded {
			padding: 8px;
		}
	}
	.draft.docked {
		position: relative;
		inset: auto;
		transform: none;
		width: 100%;
		max-width: none;
		box-shadow: none;
		border-radius: 7px;
		max-height: min(calc(40dvh * var(--display-scale, 1)), 320px);
		overflow: auto;
		padding: 8px;
	}
	.docked .top, .docked .bottom { flex-wrap: wrap; gap: 4px; }
	.docked .top b { font-size: 12px; }
	.docked :global(textarea.field) { min-height: 60px; }
	.docked:focus-within { background-color: var(--well); }
	:global(.room.composing) .draft.expanded {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: var(--editor-height);
		max-height: var(--editor-height) !important;
		overflow: hidden;
		padding: 4px 8px;
	}
	:global(.room.composing) .draft-fields {
		min-height: 0;
		flex: 1;
		overflow-y: auto;
		overscroll-behavior: contain;
		scroll-padding-block: 4px;
	}
	:global(.room.composing) .draft .draft-fields :global(textarea.field) {
		display: block;
		resize: none;
		min-height: 42px;
		height: 100%;
		padding: 7px 10px;
		line-height: 22px;
		font-size: 16px;
		overflow-y: auto;
		field-sizing: fixed;
	}
	:global(.room.composing) .draft.expanded :is(.top,.bottom) {
		margin: 0;
		flex: none;
		flex-wrap: nowrap;
		gap: 4px;
	}
	:global(.room.composing) .draft.expanded .top { height: 40px; }
	:global(.room.composing) .draft.expanded .bottom { height: 46px; }
	:global(.room.composing) .draft.expanded .top :global(.mono) { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
	:global(.room.composing) .draft.expanded :global(.icon) { width: 40px; height: 40px; }
	:global(.room.composing) .draft.expanded :global(.action) { min-height: 42px; padding-inline: 16px; }
	:global(.room.composing) .draft :global(.pin) { margin: 4px 0; }
	:global(.room.composing) .draft :global(.pin input) { min-width: 0; }
	@media (max-width: 767px), (pointer: coarse) {
		.expanded .bottom > .fine, .expanded .top:has(:global(.mono)) b {display:none}
	}
	:global(.room.short-input) .draft.expanded .top { display: none; }
</style>
