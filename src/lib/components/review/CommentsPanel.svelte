<script lang="ts">
	import { matchesVersion } from '#lib/version-search.js';
	import { arrive, changePage } from '#lib/client/ui-motion.js';
	import { stamp } from '#lib/client/util.js';
	import MediaIcon from '../app/MediaIcon.svelte';
	import Details from '@lucide/svelte/icons/info';
	import History from '@lucide/svelte/icons/history';
	import Speech from '@lucide/svelte/icons/file-text';
	import Transcript from './Transcript.svelte';
	import TaskProgress from '../app/TaskProgress.svelte';
	import { localDrop, type FileDrop } from '#lib/client/path-drops.js';
	import LinkFile from './LinkFile.svelte';
	import LocalFiles from './LocalFiles.svelte';
	import Message from '@lucide/svelte/icons/message-square';
	import Search from '@lucide/svelte/icons/search';
	import OpenItem from '@lucide/svelte/icons/arrow-up-right';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import Disclosure from '../app/Disclosure.svelte';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Choice from '../app/Choice.svelte';
	import { statusOptions } from '#lib/client/options.js';
	import { confirmAction } from '#lib/client/prompts.svelte.js';
	import { tick, untrack } from 'svelte';
	import { toast } from '#lib/client/notices.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { api, STATUS, ago, userColor, bytes, clock, errorText, media } from '#lib/client/util.js';
	import { app, prefs, protect, settings } from '#lib/client/state.svelte.js';
	import { kinds, kindOf, pinLabel, pinsOf, type Comment, type Status } from '#lib/types.js';
	import Menu from '../app/Menu.svelte';
	import PinToggle from './PinToggle.svelte';
	import X from '@lucide/svelte/icons/x';
	import Check from '@lucide/svelte/icons/check';
	import Circle from '@lucide/svelte/icons/circle-check';
	import More from '@lucide/svelte/icons/ellipsis';
	import Edit from '@lucide/svelte/icons/pencil';
	import AddVersion from '@lucide/svelte/icons/file-plus-2';
	import Reconnect from '@lucide/svelte/icons/link-2';
	import Drive from '@lucide/svelte/icons/hard-drive';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Download from '@lucide/svelte/icons/download';
	import Shield from '@lucide/svelte/icons/shield-check';
	import Link from '@lucide/svelte/icons/link-2';
	import Arrow from '@lucide/svelte/icons/arrow-up';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Filter from '@lucide/svelte/icons/list-filter';
	import Chevron from '@lucide/svelte/icons/chevron-right';
	import Prev from '@lucide/svelte/icons/chevron-left';

	import Copy from '@lucide/svelte/icons/copy';

	let { r }: { r: Review } = $props();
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
	const shown = $derived(list.filter((c) => r.filter === 'all' || r.filter === c.status));
	const authors = $derived([...new Set(r.notes.map((c) => c.author))]);
	const versions = $derived([...r.asset.versions].reverse());
	const v = $derived(r.version);
	const target = $derived({ pid: r.pid, aid: r.aid, v: v.n });
	const size = $derived(v.w ? v.w + ' × ' + v.h : '');
	const canEdit = (c: Comment) => r.owner || c.author === (prefs.reviewer.trim() || 'Reviewer');
	const speech = $derived(r.owner && !r.still);
	const tabs = $derived(speech ? ['notes', 'changes', 'transcript', 'details'] as const : ['notes', 'changes', 'details'] as const);
	const tabIcon = { notes: Message, changes: History, transcript: Speech, details: Details };
	const tabLabel = { notes: 'Notes', changes: 'Change history', transcript: 'Transcript · Scribe', details: 'Details' };
	let historyQuery = $state(''),
		onlyOpen = $state(false);
	const historyResults = $derived(
		versions.filter(
			(ver) =>
				(!onlyOpen || r.openByVersion.has(ver.n)) &&
				matchesVersion(ver, STATUS[ver.status], historyQuery, stamp(Date.parse(ver.created)))
		)
	);
	let cap = $state(60);

	$effect(() => {
		if (!r.lastFocused) return;
		const id = r.lastFocused,
			index = shown.findIndex((c) => c.id === id);
		if (index >= 0) {
			if (index >= cap) cap = index + 25;
			void tick().then(() =>
				document
					.querySelector('[data-comment="' + CSS.escape(id) + '"]')
					?.scrollIntoView({ block: 'nearest' })
			);
		}
	});
	function edit(c: Comment) {
		if ((c.v !== r.left.n && c.v !== r.right?.n) || (r.comparing && c.side === 'reference')) {
			r.select(c);
			return;
		}
		r.select(c);
		if (r.mark.edit(c)) compose();
	}
	function compose() {
		if (r.layout.notes !== 'pinned' || app.device === 'narrow') r.toggle('notes', false);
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
			r.thread = '';
			return;
		}
		if (
			(r.reply || r.replyPaths.length) &&
			r.thread !== c.id &&
			!(await confirmAction(
				'Discard reply?',
				'Your unsent reply will be lost when you switch notes.',
				'Discard'
			))
		)
			return;
		r.reply = '';
		r.replyPaths = [];
		r.linkHint = null;
		r.thread = c.id;
		void tick().then(() => document.getElementById('reply')?.focus());
	}
	async function dropReply(c: Comment, data: FileDrop) {
		if (r.thread !== c.id) await reply(c);
		if (r.thread === c.id) await r.linkFiles(data, c.id);
	}
	function dropNote(data: FileDrop) {
		if (r.layout.notes !== 'pinned' || app.device === 'narrow') r.toggle('notes', false);
		void r.linkFiles(data);
	}
</script>

<div class="notes-panel" use:changePage={r.tab}>
	<Tabs.Root class="review-tabs" value={r.tab} onValueChange={(v) => (r.tab = v as typeof r.tab)}>
		<div class="tabs" class:speech>
			<Tabs.List variant="line" aria-label="Review panel">
				{#each tabs as tab}
					{@const Icon = tabIcon[tab]}
					<Tabs.Trigger
						class="tab"
						value={tab}
						aria-label={tab}
						title={tabLabel[tab]}
					>
						<Icon />{#if tab === r.tab}<span>{tab}</span>{/if}
					</Tabs.Trigger>
				{/each}
			</Tabs.List>
			<span class="spacer"></span>
			<PinToggle panel="notes" />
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
				<span class="spacer"></span>
				<Menu label="Filter notes and marks" active={!!(r.author || r.allVersions)} class="icon small">
					{#snippet trigger()}<Filter />{/snippet}
					{#snippet children(close)}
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
			<div class="scroll" role="feed" aria-label="Feedback" use:localDrop={r.owner ? dropNote : undefined}>
				{#each shown.slice(0, cap) as c (c.id)}
					{@const n = r.num(c)}
					{@const pins = pinsOf(c)}
					{@const fixes = versions.filter((v) => v.addresses?.includes(c.id))}
					<article
						data-comment={c.id}
						use:newFeedback={c.id}
						use:localDrop={r.owner ? (input) => dropReply(c, input) : undefined}
						class:active={r.comment === c.id}
						aria-label={'Note ' + n + ' by ' + c.author}
					>
						<div class="who">
							<Avatar.Root class="avatar">
								<Avatar.Fallback style={'background:' + userColor(c.author)}>
									{c.author.slice(0, 1).toUpperCase()}
								</Avatar.Fallback>
							</Avatar.Root>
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
									{#if r.owner}<Button
											size="room"
											variant="destructive"
											class="menu-item danger"
											onclick={() => {
												close();
												void r.change(c, null);
											}}
										>
											<Trash />Delete note
										</Button>{/if}
								{/snippet}
							</Menu>
						</div>
						<Button size="room" variant="ghost" class="body" onclick={() => r.select(c)}>
							<span class="meta mono">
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
							<Button size="room" variant="ghost" class="pin" onclick={() => r.select(c, j)}>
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
								<b>{rep.author}</b> <time>{ago(rep.created)}</time>
								{#if rep.text}<p>{rep.text}</p>{/if}
								{#if r.owner}<LocalFiles paths={rep.localPaths} />{/if}
							</div>
						{/each}
						{#if r.thread === c.id}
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
						{:else}
							<Button size="room" variant="ghost" class="reply-link" onclick={() => reply(c)}>
								Reply
							</Button>
						{/if}
					</article>
				{:else}
					<div class="empty">
						<Note /><b>{list.length ? 'No matching notes' : 'No notes here yet'}</b>
						<span class="fine">
							{list.length ? 'Check your filters.' : r.owner ? 'Press C or drop files to link them.' : 'Press C to leave feedback.'}
						</span>
					</div>
				{/each}
				{#if shown.length > cap}<Button
						size="room"
						variant="secondary"
						class="btn more"
						onclick={() => (cap += 60)}
					>
						Show more
					</Button>{/if}
			</div>
			{#if !r.noteOnRail || app.device === 'narrow'}
				<div class="foot" use:localDrop={r.owner ? dropNote : undefined}>
					<Button size="room" variant="secondary" class="btn" onclick={compose}>
						<Note />{r.mark.dirty ? 'Continue draft' : 'Add note'}<span class="spacer"></span><Kbd>C</Kbd>
					</Button>
				</div>
			{/if}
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
							<MediaIcon kind={kindOf(ver)} filename={ver.name} small /><b>v{ver.n}</b><span
								class="status-dot"
								title={STATUS[ver.status]}
								data-status={ver.status}
							></span><time title={stamp(Date.parse(ver.created))}>{ago(ver.created)}</time>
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
		{#if speech}
			<Tabs.Content class="review-tab" value="transcript">
				{#if r.tab === 'transcript'}
					{#key r.pid + '/' + r.aid + '/' + v.n}
						<Transcript {r} />
					{/key}
				{/if}
			</Tabs.Content>
		{/if}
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
				<Label class="line">
					Status
					<Choice
						label="Status"
						value={v.status}
						options={statusOptions}
						status
						onchange={(s) => r.status(s as Status)}
					/>
				</Label>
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
	.tabs :global(.tab) {
		min-width: 40px;
		gap: 6px;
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
	.tabs :global([data-slot='tabs-list']) {
		height: 100%;
		padding: 0;
		gap: 0;
	}
	.tabs :global(.tab:after) {
		display: none;
	}
	@container (max-width: 322px) {
		.tabs.speech :global(.tab span) { display: none; }
		.tabs.speech :global(.tab) { min-width: 34px; }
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
		padding: 0 10px;
		border-bottom: 1px solid var(--edge);
		gap: 3px;
	}
	.notes-panel :global(.tab) {
		flex: 0 0 auto;
		min-width: 36px;
		height: 100%;
		padding: 0 6px;
		color: var(--second);
		text-transform: capitalize;
		font-size: 12px;
		border-bottom: 2px solid transparent;
	}
	.notes-panel :global(.tab:focus-visible) {
		outline-offset: -3px;
	}
	@media (max-width: 767px), (pointer: coarse) {
		.notes-panel :global(.tab) {
			min-width: 44px;
		}
	}
	.notes-panel :global(.tab[data-state='active']) {
		border-color: var(--iris);
		color: var(--iris);
		font-weight: 640;
	}
	.filters {
		padding: 10px 12px 7px;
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
		border-radius: 12px;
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
	.who :global(.avatar) {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		color: #101116;
		border-radius: 50%;
		font-size: 11px;
		font-weight: 630;
		flex: none;
	}
	.who b,
	.reply b {
		font-size: 12px;
		font-weight: 620;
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
		.tabs {
			gap: 0;
		}
		.filters {
			padding: 4px;
		}
		.filters :global(.switcher button) {
			padding: 5px;
		}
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
</style>
