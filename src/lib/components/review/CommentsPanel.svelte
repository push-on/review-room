<script lang="ts">
	import Draft from './Draft.svelte';
	import { noteText, rowAt } from '#lib/client/note-index.js';
	import Sort from '@lucide/svelte/icons/arrow-down-wide-narrow';
	import Reply from '@lucide/svelte/icons/reply';
	import { matchesVersion } from '#lib/version-search.js';
	import { arrive } from '#lib/client/ui-motion.js';
	import { stamp } from '#lib/client/util.js';
	import MediaIcon from '../app/MediaIcon.svelte';
	import Details from '@lucide/svelte/icons/info';
	import History from '@lucide/svelte/icons/history';
	import TaskProgress from '../app/TaskProgress.svelte';
	import { localDrop, type FileDrop } from '#lib/client/path-drops.js';
	import LinkFile from './LinkFile.svelte';
	import LocalFiles from './LocalFiles.svelte';
	import Message from 'phosphor-svelte/lib/ChatIcon';
	import Search from '@lucide/svelte/icons/search';
	import OpenItem from '@lucide/svelte/icons/arrow-up-right';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import reviewer from './reviewer.png';
	import Disclosure from '../app/Disclosure.svelte';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import StatusOptions from '../app/StatusOptions.svelte';
	import StatusIcon from '../app/StatusIcon.svelte';
	import { confirmAction } from '#lib/client/prompts.svelte.js';
	import { tick, untrack } from 'svelte';
	import { toast } from '#lib/client/notices.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { api, STATUS, ago, bytes, clock, errorText, media } from '#lib/client/util.js';
	import { app, prefs, protect, settings } from '#lib/client/state.svelte.js';
	import { kinds, kindOf, pinLabel, pinsOf, type Comment } from '#lib/types.js';
	import Menu from '../app/Menu.svelte';
	import PinToggle from './PinToggle.svelte';
	import X from '@lucide/svelte/icons/x';
	import Check from '@lucide/svelte/icons/check';
	import Circle from 'phosphor-svelte/lib/CheckCircleIcon';
	import More from '@lucide/svelte/icons/ellipsis';
	import Edit from 'phosphor-svelte/lib/PencilSimpleIcon';
	import AddVersion from 'phosphor-svelte/lib/FilePlusIcon';
	import Reconnect from '@lucide/svelte/icons/link-2';
	import Drive from 'phosphor-svelte/lib/HardDriveIcon';
	import Trash from 'phosphor-svelte/lib/TrashIcon';
	import Download from '@lucide/svelte/icons/download';
	import Shield from '@lucide/svelte/icons/shield-check';
	import Link from '@lucide/svelte/icons/link-2';
	import Arrow from '@lucide/svelte/icons/arrow-up';
	import Note from 'phosphor-svelte/lib/NotePencilIcon';
	import Filter from '@lucide/svelte/icons/list-filter';
	import Chevron from '@lucide/svelte/icons/chevron-right';
	import Prev from '@lucide/svelte/icons/chevron-left';

	import Copy from '@lucide/svelte/icons/copy';

	let { r, floating = false }: { r: Review; floating?: boolean } = $props();
	// Existing notes should stay still when opening or filtering the feed.
	const known = untrack(() => new Set(r.notes.flatMap((c) => [c.id, ...(c.replies || []).map((reply) => reply.id)])));
	function newFeedback(node: HTMLElement, id: string) {
		if (known.has(id)) return;
		known.add(id);
		return arrive(node, 'note');
	}
	const list = $derived(
		r.notes.filter(
			(c) => (r.allVersions || c.v === r.left.n || c.v === r.right?.n) && (!r.author || c.author === r.author)
		)
	);
	const authors = $derived([...new Set(r.notes.map((c) => c.author))]);
	const versions = $derived([...r.asset.versions].reverse());
	const v = $derived(r.version);
	const target = $derived({ pid: r.pid, aid: r.aid, v: v.n });
	const size = $derived(v.w ? v.w + ' × ' + v.h : '');
	const canEdit = (c: Comment) => r.owner || c.author === (prefs.reviewer.trim() || 'Reviewer');
	const tabs = ['notes', 'changes', 'details'] as const;
	const tabIcon = { notes: Message, changes: History, details: Details };
	const tabLabel = { notes: 'Notes', changes: 'Change history', details: 'Details' };
	let historyQuery = $state(''),
		onlyOpen = $state(false);
	const historyResults = $derived(
		versions.filter(
			(ver) =>
				(!onlyOpen || r.openByVersion.has(ver.n)) &&
				matchesVersion(ver, STATUS[ver.status], historyQuery, stamp(Date.parse(ver.created)))
		)
	);
	let feed = $state<HTMLDivElement>();
	let top = $state(untrack(() => r.feedTop)), height = $state(600);
	let revision = $state(0);
	let searching = $state(untrack(() => !!r.noteQuery));
	const term = $derived(r.noteQuery.trim().toLowerCase());
	const text = $derived(new Map(r.notes.map(c => [c.id, noteText(c)])));
	const shown = $derived.by(() => {
		const rows = list.filter(c => (r.filter === 'all' || r.filter === c.status) &&
			(!term || text.get(c.id)?.includes(term)));
		if (r.newestNotes) rows.sort((a,b) => b.created.localeCompare(a.created));
		return rows;
	});
	const parent = $derived(r.thread ? r.notes.find(c => c.id === r.thread) : undefined);
	const writing = $derived(r.mark.writing || r.mark.dirty);
	const offsets = $derived.by(() => {
		void revision;
		const result = [0];
		for (const c of shown) result.push(result[result.length - 1] + (r.rowHeights.get(c.id) ?? 158));
		return result;
	});
	const first = $derived(Math.max(0, rowAt(offsets, top) - 3));
	const limit = $derived(Math.min(shown.length, rowAt(offsets, top + height) + 5));
	// Keep the focused row mounted while scrolling. Neighbours are rendered
	// ahead of the viewport so Tab can move through the full conversation.
	let focused = $state('');
	const rows = $derived.by(() => {
		const indices = Array.from({ length: limit - first }, (_, i) => i + first);
		const at = focused ? shown.findIndex(c => c.id === focused) : -1;
		if (at >= 0 && at < first) indices.unshift(at);
		if (at >= limit && at >= 0) indices.push(at);
		return indices.map((i,j) => ({
			c: shown[i], i, gap: offsets[i] - offsets[j ? indices[j - 1] + 1 : 0]
		}));
	});
	function measure(node: HTMLElement, id: string) {
		const observer = new ResizeObserver(() => {
			const h = node.offsetHeight;
			if (h && r.rowHeights.get(id) !== h) {
				r.rowHeights.set(id, h);
				revision++;
			}
		});
		observer.observe(node);
		return { destroy: () => observer.disconnect() };
	}
	function moveFeed(y: number) {
		if (!feed) return;
		top = r.feedTop = Math.max(0, y);
		feed.scrollTop = top;
	}
	function search() {
		searching = !searching;
		if (searching) void tick().then(() => document.getElementById('find-notes')?.focus());
		else {
			r.noteQuery = '';
			document.getElementById('search-notes')?.focus();
		}
	}
	$effect(() => {
		if (!feed) return;
		feed.scrollTop = r.feedTop;
	});
	let previous = untrack(() => [r.filter, r.author, r.allVersions, r.newestNotes, term].join('|'));
	$effect(() => {
		const next = [r.filter, r.author, r.allVersions, r.newestNotes, term].join('|');
		if (previous !== next) {
			previous = next;
			untrack(() => moveFeed(0));
		}
	});
	$effect(() => {
		void r.focusRequest;
		const id = r.lastFocused;
		if (!id || !feed) return;
		untrack(() => {
			const index = shown.findIndex(c => c.id === id);
			if (index < 0) return;
			if (index < first || index >= limit) moveFeed(offsets[index]);
			void tick().then(() => {
				feed?.querySelector('[data-comment="' + CSS.escape(id) + '"]')?.scrollIntoView({ block: 'nearest' });
			});
		});
	});
	function collapseReply(c: Comment) {
		r.thread = '';
		void tick().then(() => feed?.querySelector<HTMLButtonElement>('[data-comment="' + CSS.escape(c.id) + '"] .reply-link')?.focus({preventScroll:true}));
	}
	function edit(c: Comment) {
		if ((c.v !== r.left.n && c.v !== r.right?.n) || (r.comparing && c.side === 'reference')) {
			r.select(c);
			return;
		}
		r.select(c);
		if (r.mark.edit(c)) compose();
	}
	function compose() {
		r.write();
	}
	async function protection() {
		try {
			await protect(target, !v.keep);
			toast.success(v.keep ? 'Protection removed' : 'Version protected');
		} catch (e) {
			toast.error(errorText(e));
		}
	}

	async function reply(c: Comment) {
		if (r.sendingReply || r.linking) return;
		if (r.thread === c.id) {
			collapseReply(c);
			return;
		}
		if (
			(r.reply || r.replyPaths.length) &&
			r.replyTarget !== c.id &&
			!(await confirmAction(
				'Discard reply?',
				'Your unsent reply will be lost when you switch notes.',
				'Discard'
			))
		)
			return;
		if (r.replyTarget !== c.id) {
			r.reply = '';
			r.replyPaths = [];
			r.linkHint = null;
		}
		r.mark.writing = false;
		r.replyTarget = c.id;
		r.thread = c.id;
		void tick().then(() => document.getElementById('reply')?.focus());
	}
	async function dropReply(c: Comment, data: FileDrop) {
		if (r.thread !== c.id) await reply(c);
		if (r.thread === c.id) await r.linkFiles(data, c.id);
	}
	function dropNote(data: FileDrop) {
		void r.linkFiles(data);
	}
</script>

<div class="notes-panel" class:floating>
	<Tabs.Root class="review-tabs" value={r.tab} onValueChange={(v) => (r.tab = v as typeof r.tab)}>
		<div class="tabs" style:--active-tab={tabs.indexOf(r.tab)}>
			<Tabs.List variant="line" aria-label="Review panel">
				{#each tabs as tab}
					{@const Icon = tabIcon[tab]}
					<Tabs.Trigger
						class="tab"
						value={tab}
						aria-label={tab}
						title={tabLabel[tab]}
					>
						<Icon /><span>{tab}</span>
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
			<PinToggle panel="notes" onToggle={() => r.toggle('notes')} />
			<Button
				size="room"
				variant="ghost"
				class="icon small"
				aria-label="Close panel"
				title="Close panel"
				onclick={() => r.toggle('notes', false)}
			>
				<X />
			</Button>
		</div>
		<Tabs.Content class="review-tab" value="notes">
			<div class="filters">
				<Segments label="Filter notes" value={r.filter} onchange={(v) => (r.filter = v as typeof r.filter)}>
					<Segment value="all">All {list.length}</Segment>
					<Segment value="open">Open {list.filter((c) => c.status === 'open').length}</Segment>
					<Segment value="resolved">Resolved</Segment>
				</Segments>
				<Button size="room" variant="ghost" class="icon small" id="search-notes" aria-label="Search notes"
					aria-expanded={searching} aria-pressed={!!term} onclick={search}><Search /></Button>
				<Menu label="Filter notes and marks" active={!!(r.author || r.allVersions || r.newestNotes)} class="icon small">
					{#snippet trigger()}<Filter />{/snippet}
					{#snippet children(close)}
						<Button size="room" variant="ghost" class="menu-item" aria-pressed={r.newestNotes}
							onclick={() => {r.newestNotes = !r.newestNotes;close();}}>
							<Sort />{r.newestNotes ? 'Sort by timecode' : 'Newest first'}
						</Button>
						<Label class="menu-item"><Checkbox bind:checked={r.allVersions} />All versions</Label>
						<Separator class="hr"></Separator>
						<span class="kicker">Notes and marks by</span>
						{#each ['', ...authors] as author}
							<Button
								size="room"
								variant="ghost"
								class={'menu-item' + (r.author === author ? ' chosen' : '')}
								onclick={() => {
									r.author = author;
									close();
								}}
							>
								{author || 'Everyone'}
							</Button>
						{/each}
					{/snippet}
				</Menu>
			</div>
			{#if searching}
				<div class="find" use:arrive={'note'}>
					<Input class="field" id="find-notes" aria-label="Search feedback" placeholder="Find notes, replies or pins"
						bind:value={r.noteQuery} onkeydown={(e) => {if (e.key === 'Escape') search();}} />
					<span class="fine mono" role="status">{shown.length}</span>
					<Button size="room" variant="ghost" class="icon small" aria-label="Close search" onclick={search}><X /></Button>
				</div>
			{/if}
			{#if r.queue || r.queueItems.length}
				{@const queueLabel = r.queueItems.length
					? 'Project queue · ' + (r.index >= 0
						? r.index + 1 + ' of ' + r.queueItems.length
						: r.queueItems.length + ' open')
					: 'All notes resolved'}
				<div class="queue" class:in-header={r.queue && r.rowMounted('header')}>
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						aria-label="Previous open note"
						disabled={!r.queueItems.length}
						onclick={() => r.navigateQueue(-1)}
					>
						<Prev />
					</Button>
					{#if r.queue}
						<Button size="room" variant="ghost" class="queue-name" title="Exit review queue"
							aria-label="Exit review queue" onclick={() => (r.queue = false)}>
							{queueLabel}<X />
						</Button>
					{:else}
						<span class="queue-name">{queueLabel}</span>
					{/if}
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						aria-label="Next open note"
						disabled={!r.queueItems.length}
						onclick={() => r.navigateQueue(1)}
					>
						<Chevron />
					</Button>
				</div>
			{/if}
			<div class="scroll" role="feed" bind:this={feed} bind:clientHeight={height}
				onscroll={(e) => { top = r.feedTop = e.currentTarget.scrollTop; }}
				onfocusin={(e) => { focused = (e.target as HTMLElement).closest('article')?.dataset.comment || ''; }}
				onfocusout={() => { focused = ''; }} aria-label="Feedback" use:localDrop={r.owner ? dropNote : undefined}>
				{#each rows as {c, i, gap} (c.id)}
					{#if gap}<div aria-hidden="true" style:height={gap+'px'}></div>{/if}
					{@const n = r.num(c)}
					{@const pins = pinsOf(c)}
					{@const fixes = versions.filter((v) => v.addresses?.includes(c.id))}
					<article
						data-comment={c.id} use:measure={c.id}
						aria-posinset={i+1} aria-setsize={shown.length}
						class:resolved={c.status === 'resolved'} class:responding={r.thread === c.id}
						use:newFeedback={c.id}
						use:localDrop={r.owner ? (input) => dropReply(c, input) : undefined}
						class:active={r.comment === c.id}
						aria-label={'Note ' + n + ' by ' + c.author}
					>
						<div class="who">
							<img class="avatar" src={reviewer} width="24" height="24" alt="" />
							<b class="cut">{c.author}</b><time title={c.created}>{ago(c.created)}</time>
							<span class="spacer"></span>
							<Button
								size="room"
								variant="ghost"
								class={'icon small' + (c.status === 'resolved' ? ' done' : '')}
								aria-label={c.status === 'open' ? 'Resolve' : 'Reopen'}
								title={c.status === 'open' ? 'Resolve' : 'Reopen'}
								onclick={() => r.change(c, { status: c.status === 'open' ? 'resolved' : 'open' })}
							>
								<Circle />
							</Button>
							{#if r.owner}
								{@const busy = r.mark.data.edit === c.id || (r.replyTarget === c.id &&
									(r.reply.trim() || r.replyPaths.length || r.sendingReply || r.linking === c.id))}
								<Button size="room" variant="ghost" class="icon small delete-note"
									aria-label={'Delete note ' + n}
									title={busy ? 'Finish editing or replying first' : 'Delete note and replies'}
									disabled={!!busy || r.deleting.includes(c.id)}
									onclick={() => void r.deleteNote(c)}>
									<Trash />
								</Button>
							{/if}
							<Menu label={'Actions for note ' + n} class="icon small">
								{#snippet trigger()}<More />{/snippet}
								{#snippet children(close)}
									<Button
										size="room"
										variant="ghost"
										class="menu-item"
										onclick={() => {
											void r.copy(r.link(c));
											close();
										}}
									>
										<Link />Copy note link
									</Button>
									{#if canEdit(c)}
										<Button
											size="room"
											variant="ghost"
											class="menu-item"
											onclick={() => {
												close();
												edit(c);
											}}
										>
											<Edit />Edit note and marks
										</Button>
									{/if}

								{/snippet}
							</Menu>
						</div>
						<Button size="room" variant="ghost" class="body" onclick={() => r.select(c, undefined, 'feed')}>
							<span class="meta mono stamp">
								#{n} · v{c.v}{r.still
									? ''
									: ' · ' +
										clock(c.t, true) +
										(c.end ? ' – ' + clock(c.end, true) : '')}{c.side && c.side !== 'both'
									? ' · ' + c.side
									: ''}
							</span>
							{#if c.text}<span>{c.text}</span>{/if}
							{#if c.draw.length}<span class="fine">
									{c.draw.length}
									{c.draw.length === 1 ? 'drawing' : 'drawings'}
								</span>{/if}
						</Button>
						{#if r.owner}<LocalFiles paths={c.localPaths} />{/if}
						{#each pins as pin, j}
							<Button size="room" variant="ghost" class="pin" onclick={() => r.select(c, j, 'feed')}>
								<b>{pinLabel(n, j, pins.length)}</b>{pin.note || 'Show pin'}
							</Button>
						{/each}
						{#each fixes as fix}
							<Button size="room" variant="ghost" class="fix" onclick={() => r.goVersion(fix.n, c.t)}>
								Check proposed fix · v{fix.n}<Chevron />
							</Button>
						{/each}
						{#if c.history?.length}
							<Disclosure class="edits">
								{#snippet title()}Edited · {c.history?.length} earlier {c.history?.length === 1
										? 'entry'
										: 'entries'}{/snippet}
								{#each [...c.history].reverse() as h}
									<p class="fine">
										{h.text || 'No text'} · {h.pins?.length || 0} pins · {h.draw?.length || 0} drawings
									</p>
								{/each}
							</Disclosure>
						{/if}
						{#each c.replies as rep}
							<div class="reply" use:newFeedback={rep.id}>
								<img class="avatar" src={reviewer} width="18" height="18" alt="" />
								<b>{rep.author}</b> <time>{ago(rep.created)}</time>
								{#if rep.text}<p>{rep.text}</p>{/if}
								{#if r.owner}<LocalFiles paths={rep.localPaths} />{/if}
							</div>
						{/each}
						<Button size="room" variant="ghost" class="reply-link" aria-expanded={r.thread === c.id}
							onclick={() => reply(c)}><Reply />{r.replyTarget === c.id && (r.reply || r.replyPaths.length) ? 'Continue reply' : 'Reply'}</Button>
					</article>
				{:else}
					<div class="empty" use:arrive={'note'}>
						<Note /><b>{list.length ? 'No matching notes' : 'No notes here yet'}</b>
						<span class="fine">
							{list.length ? 'Check your filters.' : r.owner ? 'Press C or drop files to link them.' : 'Press C to leave feedback.'}
						</span>
					</div>
				{/each}
				{#if rows.length}<div aria-hidden="true" style:height={(offsets[shown.length]-offsets[rows[rows.length-1].i+1])+'px'}></div>{/if}
			</div>
			<div class="foot" use:localDrop={r.owner && !writing ? (input) => parent ? dropReply(parent,input) : dropNote(input) : undefined}>
				{#if parent && !r.mark.writing}
					{@const c = parent}
					<div class="reply-to">
						<Reply /><b class="cut">Reply to {c.author} · #{r.num(c)}</b><span class="spacer"></span>
						<Button size="room" variant="ghost" class="icon small" aria-label="Minimise reply"
							disabled={r.sendingReply || !!r.linking} onclick={() => collapseReply(c)}><X /></Button>
					</div>
					<form
						use:arrive={'draft'}
						onsubmit={(e) => {
							e.preventDefault();
							void r.sendReply(c);
						}}
					>
						<Input
							class="field"
							id="reply"
									onkeydown={(e) => { if (e.key === 'Escape' && !r.sendingReply && !r.linking) collapseReply(c); }}
							type="text"
							bind:value={r.reply}
							disabled={r.sendingReply}
							maxlength={5000}
							aria-label="Reply"
							placeholder={r.owner ? 'Reply or drop files…' : 'Write a reply…'}
						/>
						{#if r.owner}<LinkFile add={(input) => dropReply(c, input)} />{/if}
						<Button
							size="room"
							variant="default"
							type="submit"
							class="action mini"
							aria-label="Post reply"
							disabled={r.sendingReply || !!r.linking || (!r.reply.trim() && !r.replyPaths.length)}
						>
							<Arrow />
						</Button>
					</form>
					{#if r.owner}
						{#if r.linking === c.id}
							<TaskProgress label="Finding local paths…" delay={200} />
						{:else if r.linkHint?.target === c.id}
							<p class="fine" role="status">{r.linkHint.text}</p>
						{/if}
						<LocalFiles paths={r.replyPaths} remove={r.sendingReply ? undefined :
							(file) => { r.replyPaths = r.replyPaths.filter((path) => path !== file); }} />
					{/if}
				{:else if writing && !r.mark.active && !r.mark.inline}
					<Draft {r} docked />
				{:else}
					<Button size="room" variant="secondary" class="btn compose" onclick={compose}>
						<Note />Add comment<span class="spacer"></span>
						{#if !r.still}<span class="mono">{clock(r.player.clock)}</span>{/if}<Kbd>C</Kbd>
					</Button>
				{/if}
			</div>
		</Tabs.Content>
		<Tabs.Content class="review-tab" value="changes">
			<div class="history-filters">
				<Label class="field history-query">
					<Search class="symbol" /><Input
						aria-label="Search change history"
						type="search"
						placeholder="Search versions"
						bind:value={historyQuery}
					/>
				</Label>
				<Button
					variant="ghost"
					size="room"
					class="icon"
					title="Only versions with open comments"
					aria-label="Only versions with open comments"
					aria-pressed={onlyOpen}
					onclick={() => (onlyOpen = !onlyOpen)}
				>
					<Filter />
				</Button>
			</div>
			<div class="scroll">
				{#each historyResults as ver}
					<article class:active={v.n === ver.n}>
						<div class="who">
							<MediaIcon kind={kindOf(ver)} filename={ver.name} small /><b>v{ver.n}</b><span title={STATUS[ver.status]} role="img" aria-label={STATUS[ver.status]}><StatusIcon status={ver.status} /></span><time title={stamp(Date.parse(ver.created))}>{ago(ver.created)}</time>
							{#if r.openByVersion.has(ver.n)}<Message size={13} />{r.openByVersion.get(
									ver.n
								)}{/if}<span class="spacer"></span>
							<Button
								size="room"
								variant="secondary"
								class="icon small"
								title={'Open v' + ver.n}
								aria-label={'Open v' + ver.n}
								onclick={() => r.goVersion(ver.n)}
							>
								<OpenItem />
							</Button>
						</div>
						<p>{ver.summary || ver.name}</p>
						{#each ver.changes || [] as change}
							<Button
								size="room"
								variant="ghost"
								class="item"
								onclick={() => {
									if (ver.n !== v.n) {
										r.goVersion(ver.n, change.from);
										return;
									}
									r.pointNote(change.from, change.to);
									if (change.to) r.player.loop = true;
								}}
							>
								<span class="meta mono">
									{change.kind} · {clock(change.from, true)}{change.removed
										? ' · −' + change.removed + 's'
										: ''}
								</span>{change.text}
							</Button>
						{/each}
						{#each ver.addresses || [] as id}
							{@const c = r.notes.find((n) => n.id === id)}
							{#if c}<Button size="room" variant="ghost" class="item" onclick={() => r.select(c)}>
									<span class="meta">Original note · v{c.v}</span>{c.text || 'View annotation'}
								</Button>{/if}
						{/each}
						{#if v.n !== ver.n}<Button
								size="room"
								variant="ghost"
								class="fix"
								onclick={() => r.compare(Math.min(v.n, ver.n), Math.max(v.n, ver.n))}
							>
								Compare with v{v.n}<Chevron />
							</Button>{/if}
					</article>
				{:else}<p class="fine">No matching versions</p>{/each}
			</div>
		</Tabs.Content>
		<Tabs.Content class="review-tab" value="details">
			<div class="scroll detail">
				<span class="kicker">
					<MediaIcon kind={kindOf(v)} filename={v.name} small />
					{kinds[kindOf(v)]} · v{v.n}
				</span>
				<h3>{v.name}</h3>
				{#if v.unavailable}<p class="danger">
						The original moved or changed. Relink an identical file to keep these notes in place.
					</p>{/if}
				<div class="line">Status <strong>{STATUS[v.status]}</strong></div>
				<StatusOptions value={v.status} pending={r.statusPending} change={(next) => r.status(next)} />
				{#each Object.entries( { Storage: v.linked ? v.recoveryCopy ? 'Original · backup kept' : 'Original · read-only link' : 'Snapshot', Size: bytes(v.size), Dimensions: size, Duration: !r.still && v.dur ? clock(v.dur, true) : '', Codec: v.codec?.toUpperCase(), Rate: !r.still && v.fps ? v.fps + ' fps' : '', Audio: v.rate ? v.rate / 1000 + ' kHz · ' + v.channels + ' ch' : '', Added: ago(v.created) } ) as [name, value]}
					{#if value}<div class="line"><span>{name}</span><strong>{value}</strong></div>{/if}
				{/each}
				{#if !v.unavailable}
					<Button
						variant="ghost"
						size="room"
						class="menu-item"
						href={media(r.pid, r.aid, v.file)}
						download={v.name}
					>
						<Download />{v.linked ? 'Download original' : 'Download snapshot'}
					</Button>
					{#if v.pair}<Button
							variant="ghost"
							size="room"
							class="menu-item"
							href={media(r.pid, r.aid, v.pair.reference)}
							download={v.pair.name}
						>
							<Download />Download reference
						</Button>{/if}
				{/if}
				<Button size="room" variant="ghost" class="menu-item" onclick={() => r.copy()}>
					<Link />Copy view link
				</Button>
				{#if r.owner}
					<Separator class="hr"></Separator>
					<Button size="room" variant="ghost" class="menu-item" onclick={() => r.chooseVersion()}>
						<AddVersion />Add version
					</Button>
					{#if v.linked}
						<Button size="room" variant="ghost" class="menu-item" onclick={() => r.chooseVersion(v)}>
							<Reconnect />{v.pair ? 'Relink render' : 'Relink original'}
						</Button>
						{#if v.pair}
							<Button size="room" variant="ghost" class="menu-item" onclick={() => r.chooseVersion(v, true)}>
								<Reconnect />Relink reference
							</Button>
						{/if}
					{/if}
					<Button
						size="room"
						variant="ghost"
						class="menu-item"
						disabled={!!(r.asset.keep || r.project.keep)}
						onclick={protection}
					>
						<Shield />{r.asset.keep || r.project.keep
							? 'Protected by parent'
							: v.keep
								? 'Remove protection'
								: 'Protect version'}
					</Button>
					<Button
						size="room"
						variant="ghost"
						class="menu-item"
						onclick={() => settings('storage', target)}
					>
						<Drive />Storage details
					</Button>
				{/if}
			</div>
		</Tabs.Content>
	</Tabs.Root>
</div>

<style>
	.history-filters {
		display: flex;
		align-items: center;
		gap: 5px;
		padding: 10px 12px 4px;
	}
	.history-filters :global(.history-query) {
		display: flex;
		flex: 1;
		gap: 8px;
		align-items: center;
		min-width: 0;
	}
	.history-filters :global(.history-query input) {
		min-width: 0;
		width: 100%;
	}
	.tabs :global(.tab svg) {
		width: 17px;
		height: 17px;
	}
	.notes-panel {
		container-type: inline-size;
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		background: var(--paper);
		color: var(--ink);
		line-height: 1.45;
		font-size: 13px;
	}
	.notes-panel :global(.review-tabs),
	.notes-panel :global(.review-tab) {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		gap: 0;
	}
	.tabs :global([data-slot='tabs-list']),
	.filters :global(.switcher) {
		display: grid;
		flex: 1;
		min-width: 0;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 2px;
	}
	.tabs :global([data-slot='tabs-list']) {
		position: relative;
		isolation: isolate;
		height: 100%;
		padding: 0;
	}
	/* Follow the selected third of the list without moving its hit targets. */
	.tabs :global([data-slot='tabs-list'])::before {
		content: '';
		position: absolute;
		z-index: -1;
		pointer-events: none;
		inset: clamp(1px, 50% - 16px, 4px) auto clamp(1px, 50% - 16px, 4px) 0;
		width: calc((100% - 4px) / 3);
		border-radius: 4px;
		background: var(--tint);
		transform: translateX(calc(var(--active-tab) * (100% + 2px)));
	}
	@media (prefers-reduced-motion: no-preference) {
		.tabs :global([data-slot='tabs-list'])::before {
			transition: transform 160ms cubic-bezier(.2,.8,.2,1);
		}
	}
	.tabs :global(.tab:after) {
		display: none;
	}
	.tabs,
	.filters,
	.queue,
	.who,
	.notes-panel :global(.pin),
	form,
	.line,
	.notes-panel :global(.fix) {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.tabs {
		height: 47px;
		flex: none;
		padding: 0 6px;
		border-bottom: 1px solid var(--edge);
		gap: 2px;
	}
	.notes-panel :global(.tab) {
		min-width: 0;
		height: 100%;
		padding: 0;
		gap: 4px;
		font-weight: 550;
		transition-property: color, background-color;
		color: var(--second);
		text-transform: capitalize;
		font-size: 12px;
		border: 0;
	}
	.notes-panel :global(.tab:focus-visible) {
		outline: 2px solid transparent;
		box-shadow: inset 0 -2px var(--iris);
	}
	.notes-panel :global(.tab[data-state='active']) {
		color: var(--iris);
	}
	.filters {
		padding: 6px;
		gap: 2px;
	}
	.filters :global(.switcher button) {
		min-width: 0;
		width: 100%;
		padding-inline: 0;
		font-variant-numeric: tabular-nums;
	}
	.filters :global(.switcher button[data-state='on']:not(:focus-visible)) { box-shadow: none; }
	/* Use the panel width, since desktop panels can be narrower than phones. */
	@container (max-width: 372px) {
		.tabs :global(.tab) { flex-direction: column; gap: 1px; font-size: 11px; line-height: 1.15; }
		.tabs :global(.tab svg) { width: 15px; height: 15px; }
	}
	@container (max-width: 319px) {
		.filters :global(.switcher button) { font-size: 11px; }
		.tabs, .filters { padding-inline: 2px; }
		.notes-panel :global(.icon.small) { min-width: 32px; width: 32px; }
	}
	.queue {
		padding: 0 12px 6px;
		justify-content: space-between;
	}
	/* The header queue collapses at 870px. Leave a single set of arrows in view. */
	@media (min-width: 871px) {
		.queue.in-header {
			display: none;
		}
	}
	.notes-panel :global(.queue-name),
	.notes-panel :global(.reply-link) {
		color: var(--iris);
		font-size: 12px;
	}
	.scroll {
		overflow: auto;
		min-height: 0;
		flex: 1;
		overscroll-behavior: contain;
		scrollbar-gutter: stable;
		padding: 4px 8px;
	}
	article {
		border-radius: 7px;
		border: 1px solid transparent;
		border-bottom-color: var(--edge);
		padding: 12px;
		overflow-wrap: anywhere;
	}
	article:hover {
		background: var(--shelf);
	}
	article.active {
		border-color: color-mix(in srgb, var(--iris) 33%, transparent);
		background: var(--tint);
	}
	.avatar {
		display: inline-block;
		vertical-align: middle;
		flex: none;
		border-radius: 50%;
		background: #303640;
		box-shadow: 0 0 0 1px var(--edge2);
	}
	.reply .avatar { margin-right: 3px; }
	.who b,
	.reply b {
		font-size: 12px;
		font-weight: 620;
	}
	.who :global(.delete-note:is(:hover, :focus-visible)) {
		color: var(--red);
	}
	.who :global(svg) {
		height: 16px;
		width: 16px;
	}
	time,
	article :global(.edits) {
		font-size: 11px;
		color: var(--hint);
		white-space: nowrap;
	}
	article :global(.edits) {
		margin: 8px 0;
		white-space: normal;
	}
	.notes-panel :global(.done) {
		color: var(--green);
		background: color-mix(in srgb, var(--green) 10%, transparent);
	}
	.notes-panel :global(.body),
	.notes-panel :global(.item) {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: 4px;
		padding: 7px 0;
		width: 100%;
		text-align: left;
		font-weight: 430;
		line-height: 1.5;
		white-space: pre-wrap;
	}
	.meta {
		font-size: 11px;
		font-weight: 580;
		color: var(--iris);
	}
	.notes-panel :global(.pin) {
		font-size: 12px;
		color: var(--second);
		text-align: left;
		margin: 4px 0;
	}
	article :global(.pin b) {
		display: grid;
		place-items: center;
		border-radius: 50%;
		min-width: 23px;
		min-height: 23px;
		padding: 3px;
		background: var(--well);
		font-size: 10px;
	}
	.notes-panel :global(.fix) {
		font-size: 12px;
		margin: 7px 0;
		color: var(--iris);
	}
	.reply {
		padding: 5px 0 5px 10px;
		border-left: 2px solid var(--edge2);
		margin: 7px 0;
	}
	.reply p,
	article p {
		white-space: pre-wrap;
		margin: 4px 0;
	}
	.notes-panel :global(.reply-link) {
		margin-top: 4px;
	}
	form :global(input) {
		flex: 1;
		min-width: 0;
	}
	.empty {
		display: grid;
		justify-items: center;
		gap: 8px;
		padding: 40px 0;
	}
	.empty :global(svg) {
		width: 26px;
		height: 26px;
		color: var(--hint);
		margin-bottom: 6px;
	}
	.foot {
		padding: 10px;
		border-top: 1px solid var(--edge);
	}
	.foot :global(.btn),
	.notes-panel :global(.more) {
		width: 100%;
	}
	:global(kbd) {
		font-size: 11px;
		color: var(--hint);
	}
	.detail {
		padding: 18px 15px;
	}
	.detail h3 {
		font-size: 16px;
		overflow-wrap: anywhere;
		margin: 4px 0 13px;
		font-weight: 620;
	}
	.line {
		justify-content: space-between;
		gap: 14px;
		color: var(--second);
		padding: 8px 0;
		border-bottom: 1px solid var(--edge);
	}
	.line strong {
		color: var(--ink);
		font-weight: 550;
		text-align: right;
	}
	@media (max-width: 767px) {
		.notes-panel :global(.pin),
		.notes-panel :global(.reply-link) {
			min-height: 40px;
		}
		.queue {
			padding: 0 8px;
		}
		.notes-panel :global(.tab) {
			font-size: 13px;
		}
	}
	.find, .reply-to {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.find { padding: 0 12px 6px; }
	.find :global(.field) { min-width: 0; flex: 1; }
	.reply-to { font-size: 12px; margin-bottom: 4px; }
	.reply-to :global(svg), .notes-panel :global(.reply-link svg) {
		width: 14px;
		height: 14px;
		flex: none;
	}
	.notes-panel :global(.reply-link) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--second);
	}
	[role=feed] article {
		padding: 10px 12px;
		transition: background var(--move) var(--curve), border-color var(--move) var(--curve);
	}
	article.responding { background: var(--shelf); border-left-color: var(--iris); }
	article.resolved:not(.active, :hover, :focus-within) :global(.body) { color: var(--second); }
	.stamp {
		background: var(--tint);
		border-radius: 4px;
		padding: 3px 6px;
		transition: background var(--quick) var(--curve);
	}
	article:is(:hover,:focus-within) .stamp { background: var(--well); }
	.notes-panel :global(.body) { gap: 8px; padding: 4px 0; }
	.reply { margin: 6px 0 6px 12px; padding: 4px 0 4px 12px; }
	.foot {
		flex: none;
		background: var(--paper);
		padding-bottom: max(10px, env(safe-area-inset-bottom));
	}
	.foot :global(.compose) { color: var(--second); }
	.foot :global(.compose .mono) { font-size: 12px; color: var(--iris); }
	.foot :global(.docked) { max-height: min(calc(38dvh * var(--display-scale, 1)), 320px); }
	@media (hover: hover) and (pointer: fine) {
		[role=feed] .who :global(button:last-child) { transition: opacity var(--quick) var(--curve); }
		[role=feed] article:not(:hover,:focus-within,.active) .who :global(button:last-child) { opacity: .55; }
		article:is(:hover,:focus-within) :global(.reply-link) { color: var(--iris); }
	}
	:global(.room.keyboard) .notes-panel:has(.foot:focus-within) :is(.queue,.filters) { display: none; }
	@media (max-height: 500px) {
		.tabs { height: 44px; }
		.filters { padding-block: 2px; }
		.foot { padding: 4px 8px; }
		.reply-to { margin: 0; }
		.notes-panel:has(.foot:focus-within) :is(.queue,.filters) { display: none; }
	}
	@media (min-width: 768px) and (pointer: fine) {
		.notes-panel { font-size: 12px; }
		.tabs { height: 32px; padding-inline: 5px; gap: 2px; }
		.notes-panel :global(.tab) { font-size: 11px; }
		.filters { padding: 5px; }
		.queue { padding: 0 8px 4px; }
		.scroll { padding: 2px 5px; }
		article { padding: 8px; border-radius: 3px; }
		.who { gap: 4px; }
	}
	.notes-panel.floating {
		height: auto;
		background: transparent;
		border-radius: 0 0 12px 12px;
		overflow: hidden;
	}
	.floating :global(.review-tabs), .floating :global(.review-tab), .floating .scroll { flex: 0 1 auto; }
	.floating .empty { padding: 16px 0; }
	.floating .filters { padding-block: 6px; }
	.floating .scroll { scrollbar-gutter: auto; padding: 0 7px; }
	[role=feed].scroll article {
		background: var(--shelf);
		border-radius: 9px;
		border: 0;
		border-bottom: 6px solid transparent;
		background-clip: padding-box;
		border-bottom-left-radius: 12px;
		border-bottom-right-radius: 12px;
	}
	[role=feed].scroll article:is(:hover, .active, .responding) { background-color: var(--well); }
	.floating .foot { border: 0; background: transparent; padding: 2px 7px 8px; }
	[role=feed].scroll { flex: 0 1 auto; }
	:global(.videoNotes) [role=feed].scroll { flex: 1; container: video-feed / size; }
	:global(.videoNotes) .empty { min-height: 100%; align-content: center; padding: 8px 0; }
	@container video-feed (max-height: 96px) {
		.empty :global(svg) { display: none; }
		:global(.videoNotes) .empty { padding: 0; gap: 2px; }
	}
	@container video-feed (max-height: 46px) {
		.empty .fine { display: none; }
	}
	@container video-review (max-height: 500px) {
		.notes-panel:has(.foot :global(.docked)) :is(.queue,.filters) { display: none; }
		.foot { padding: 3px 6px; }
		.foot :global(.draft.docked) { max-height: none; padding: 4px; }
		.foot :global(.docked textarea.field) { min-height: 38px; height: 42px; }
	}
	@container video-review (max-height: 360px) {
		.notes-panel:has(.foot :global(.docked)) .tabs { display: none; }
	}
	.foot :global(button.compose) { color: var(--ink); min-height: 34px; border-radius: 7px; }
	@media (pointer: coarse) { .foot :global(button.compose) { min-height: 44px; } }
	@media (max-height: 440px) {
		.floating :is(.filters,.queue) { display: none; }
	}
</style>
