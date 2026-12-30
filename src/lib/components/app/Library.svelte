<script lang="ts">
	import { titlePrefix } from '#lib/client/channel.js';
	import { changePage } from '#lib/client/ui-motion.js';
	import { saveGrid, savedGrid } from '#lib/client/review-motion.js';
	import { defaults as motionDefaults, wavePath } from '#lib/client/motion-profile.js';
	import { untrack } from 'svelte';
	import ToolButton from './ToolButton.svelte';
	import * as Context from '#lib/components/ui/context-menu/index.js';
	import MediaIcon from './MediaIcon.svelte';
	import FileActions from './FileActions.svelte';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { dragSelect, pick, type Box } from '#lib/client/library-selection.js';
	import { removeProjects, type LibraryCard } from '#lib/client/library-removal.js';
	import TaskProgress from './TaskProgress.svelte';
	import ControlHint from '../ui/tooltip/control-hint.svelte';
	import { prompts } from '#lib/client/prompts.svelte.js';
	import SelectAll from '@lucide/svelte/icons/square-dashed-mouse-pointer';
	import Shredder from '@lucide/svelte/icons/shredder';
	import Working from '@lucide/svelte/icons/loader-circle';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Choice from '../app/Choice.svelte';
	import StatusIcon from './StatusIcon.svelte';
	import StatusOptions from './StatusOptions.svelte';
	import Decisions from './Decisions.svelte';
	import { kindOptions } from '#lib/client/options.js';
	import { goto, invalidateAll, onNavigate } from '$app/navigation';
	import { toast } from '#lib/client/notices.js';
	import NoticeIndicator from './NoticeIndicator.svelte';
	import { prepareSettings } from '#lib/client/settings-panel.js';
	import { app, prefs, protect, settings, toggleLibraryFavorite } from '#lib/client/state.svelte.js';
	import { STATUS, ago, api, bytes, clock, errorText, media, typing } from '#lib/client/util.js';
	import {
		kindOf,
		kinds,
		still,
		type Kind,
		type Project,
		type Version,
		type Summary,
		type Status
	} from '#lib/types.js';
	import Brand from './Brand.svelte';
	import Menu from './Menu.svelte';
	import Gear from '@lucide/svelte/icons/settings';
	import Help from '@lucide/svelte/icons/circle-question-mark';
	import Grid from '@lucide/svelte/icons/layout-grid';
	import List from '@lucide/svelte/icons/list';
	import AddMedia from '@lucide/svelte/icons/file-plus';
	import AddVersion from '@lucide/svelte/icons/file-plus-2';
	import Snapshot from '@lucide/svelte/icons/archive';
	import Folder from '@lucide/svelte/icons/folder';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import ProjectCover from './ProjectCover.svelte';
	import Clock from '@lucide/svelte/icons/clock-3';
	import Star from '@lucide/svelte/icons/star';
	import Note from '@lucide/svelte/icons/message-square';
	import Drive from '@lucide/svelte/icons/hard-drive';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Check from '@lucide/svelte/icons/check';
	import Search from '@lucide/svelte/icons/search';
	import More from '@lucide/svelte/icons/ellipsis';
	import Film from '@lucide/svelte/icons/film';
	import Photos from '@lucide/svelte/icons/images';
	import Image from '@lucide/svelte/icons/image';
	import Wave from '@lucide/svelte/icons/audio-lines';
	import Shield from '@lucide/svelte/icons/shield-check';
	import Link from '@lucide/svelte/icons/link';
	import Alert from '@lucide/svelte/icons/triangle-alert';
	import Arrow from '@lucide/svelte/icons/chevron-right';
	import Back from '@lucide/svelte/icons/arrow-left';
	import Sort from '@lucide/svelte/icons/arrow-up-down';
	import X from '@lucide/svelte/icons/x';

	let { owner, projects = [], project }: { owner: boolean; projects?: Summary[]; project?: Project } = $props();
	type Entry = LibraryCard & {
		href: string;
		detail: string;
		open: number;
		first?: string;
		poster?: string | null;
		preview?: Summary['preview'];
		updated: string;
		size: number;
		needs: number;
		kind: Kind;
		status?: Status;
		version?: number;
		source?: Version;
		keep?: boolean;
		linked?: boolean;
		missing?: boolean;
		duration?: number;
	};
	const icons = { image: Image, video: Film, audio: Wave, pair: Photos };
	const buckets = [
		{ name: 'All projects', icon: Folder },
		{ name: 'Needs review', icon: Clock },
		{ name: 'Open notes', icon: Note },
		{ name: 'Favourites', icon: Star }
	];
	let meter = $state<{ used: number; free: number; limit: number; warning: number; trash: number }>();
	let search = $state<HTMLInputElement | null>(null);
	const prior = untrack(() => savedGrid(project?.id ?? ''));
	let query = $state(prior?.query ?? ''),
		sort = $state(prior?.sort ?? 'Recent'),
		type = $state(prior?.type ?? ''),
		status = $state(prior?.status ?? ''),
		group = $state(prior?.group ?? 0);
	onNavigate(({ to }) => {
		if (project ? to?.params?.pid === project.id && to.params.aid : to?.params?.pid && !to.params.aid)
			saveGrid({ pid: project?.id ?? '', query, sort, type, status, group });
	});
	const title = $derived(project?.title || ['Projects', 'Needs review', 'Open notes', 'Favourites'][group]);
	const all = $derived.by((): Entry[] => {
		if (!project)
			return projects.map((p) => ({
				label: p.title,
				rev: p.rev || 0,
				versions: p.versions,
				notes: p.notes,
				locked: !!p.keep || p.protectedMedia,
				href: '/p/' + p.id,
				open: p.open,
				first: p.first,
				preview: p.preview,
				updated: p.updated,
				detail: `${p.assets} ${p.assets === 1 ? 'asset' : 'assets'}`,
				favorite: p.id,
				target: { pid: p.id },
				kind: p.kind || 'video',
				size: p.bytes || 0,
				needs: p.needs || 0,
				keep: p.keep
			}));
		const p = project;
		return p.assets.map((a) => {
			const v = a.versions.at(-1)!;
			const note = p.queue?.find((c) => c.asset === a.id);
			const href = '/p/' + p.id + '/a/' + a.id;
			return {
				label: a.title,
				rev: p.rev || 0,
				versions: a.versions.length,
				notes: a.notes || 0,
				locked: !!(a.keep || p.keep || a.versions.some((version) => version.keep)),
				href,
				open: a.open || 0,
				first: note ? href + '?v=' + note.v + '&c=' + note.id + '&queue=1' : '',
				poster: !v.unavailable && v.poster ? media(p.id, a.id, v.poster) : '',
				updated: v.activity || v.created,
				detail: v.w && v.h ? `${v.w} × ${v.h}` : v.rate ? `${v.rate / 1000} kHz` : kinds[kindOf(v)],
				duration: still(v) ? undefined : v.dur,
				version: v.n,
				source: v,
				favorite: p.id + '/' + a.id,
				target: { pid: p.id, aid: a.id },
				kind: kindOf(v),
				status: v.status,
				keep: a.keep || p.keep,
				linked: v.linked,
				missing: v.unavailable,
				size: a.versions.reduce((s, x) => s + (x.linked && !x.recoveryCopy ? 0 : x.size), 0),
				needs: v.status === 'needs-review' ? 1 : 0
			};
		});
	});
	const filter = (item: Entry, g: number) =>
		g === 0 ||
		(g === 1 && !!item.needs) ||
		(g === 2 && !!item.open) ||
		(g === 3 && prefs.favorites.includes(item.favorite));
	const shown = $derived(
		all
			.filter(
				(item) =>
					filter(item, group) &&
					item.label.toLowerCase().includes(query.trim().toLowerCase()) &&
					(!type || item.kind === type || (type === 'image' && item.kind === 'pair')) &&
					(!status || item.status === status)
			)
			.sort((a, b) =>
				sort === 'Name'
					? a.label.localeCompare(b.label)
					: sort === 'Size'
						? b.size - a.size
						: sort === 'Open notes'
							? b.open - a.open
							: b.updated.localeCompare(a.updated)
			)
	);
	const openCount = $derived(all.reduce((n, item) => n + item.open, 0));
	const nearLimit = $derived(!!meter?.limit && (meter.used / meter.limit) * 100 >= meter.warning);
	const space = $derived(meter
		? (nearLimit ? 'Near limit · ' : '') + bytes(meter.used) +
			(meter.limit ? ' of ' + bytes(meter.limit) : ' used') + ' · ' + bytes(meter.free) + ' free on drive'
		: '');
	const trashSize = $derived(meter ? bytes(meter.trash) : '');
	const queue = $derived(project?.queue?.[0]);
	let selection = $state.raw(new Set<string>());
	let anchor = '';
	let box = $state.raw<Box | null>(null);
	let removing = $state(false);
	const selectable = $derived(owner && !project);
	const order = $derived(selectable ? shown.filter((item) => !item.locked).map((item) => item.favorite) : []);
	const chosen = $derived(shown.filter((item) => selectable && !item.locked && selection.has(item.favorite)));
	const full = $derived(order.length > 0 && chosen.length === order.length);
	// Filtering, a live edit or changing projects must never leave hidden targets selected.
	$effect(() => {
		if (!order.includes(anchor)) anchor = '';
		if (selection.size !== chosen.length) selection = new Set(chosen.map((item) => item.favorite));
	});
	function select(keys: Set<string>) {
		selection = keys;
		anchor = keys.values().next().value || '';
	}
	function selectAll() {
		select(new Set(order));
		if (shown.length > order.length) toast.info((shown.length - order.length) + ' protected · skipped');
	}
	function toggle(item: Entry, event?: MouseEvent) {
		if (!selectable || removing || item.locked) return;
		selection = pick(order, selection, anchor, item.favorite, !!event?.shiftKey, !!(event?.ctrlKey || event?.metaKey));
		if (!event?.shiftKey || !anchor) anchor = item.favorite;
	}
	function openOrSelect(event: MouseEvent, item: Entry) {
		if (!selectable || event.button !== 0) return;
		if (!selection.size && !event.ctrlKey && !event.metaKey && !event.shiftKey && !removing) return;
		event.preventDefault();
		if (item.locked) toast.info('Protected from deletion. Manage protection in Storage.');
		else toggle(item, event);
	}
	const marquee = (node: HTMLElement) => dragSelect(node, {
		read: () => selectable && order.length && !removing && !app.dialog && !prompts.current ? selection : null,
		paint: (rect, ids) => {
			box = rect;
			if (rect) selection = ids;
			else select(ids);
		}
	});
	async function remove(permanent: boolean, cards = chosen) {
		if (!selectable || removing || box || !cards.length) return;
		removing = true;
		try {
			const removed = new Set(await removeProjects(cards, permanent));
			if (removed.size) select(new Set([...selection].filter((key) => !removed.has(key))));
		} finally {
			removing = false;
		}
	}
	$effect(() => {
		void app.generation;
		void projects;
		void project?.rev;
		if (!owner) return;
		let stale = false;
		api('GET', '/api/storage?meter=1')
			.then((r) => { if (!stale) meter = r; })
			.catch(() => { if (!stale) meter = undefined; });
		return () => { stale = true; };
	});
	function keys(e: KeyboardEvent) {
		if (app.dialog || app.localRequest || prompts.current || box || typing(e) || e.defaultPrevented || e.isComposing ||
			document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]')) return;
		if (selectable && !e.altKey && !removing) {
			if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'a') {
				e.preventDefault();
				if (!e.repeat) selectAll();
				return;
			}
			if (chosen.length && e.key === 'Escape') {
				e.preventDefault();
				select(new Set());
				return;
			}
			if (chosen.length && e.key === 'Delete' && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				if (!e.repeat) void remove(e.shiftKey);
				return;
			}
		}
		if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) {
			e.preventDefault();
			search?.focus();
		}
	}
	function chooseOriginal(asset?: string, options = false) {
		if (owner && !app.localRequest)
			app.localRequest = { pid: project?.id, project: project?.title, asset, options };
	}
	function dropFiles(e: DragEvent) {
		if (!owner || !e.dataTransfer?.types.includes('Files')) return;
		e.preventDefault();
		if (e.type !== 'drop' || app.localRequest || app.dialog || prompts.current || removing) return;
		const files = Array.from(e.dataTransfer.files, ({ name, size, lastModified }) => ({ name, size, lastModified }));
		if (files.length) app.localRequest = { pid: project?.id, project: project?.title, files };
	}
	function clear() {
		query = '';
		type = '';
		status = '';
		group = 0;
	}
	let saving = $state<Record<string, boolean>>({});
	async function decide(item: Entry, next: Status, expected: Status = item.status || '') {
		const { pid, aid } = item.target;
		const key = item.favorite;
		if (!aid || !item.version || saving[key]) return;
		saving[key] = true;
		try {
			await api('PATCH', '/api/projects/' + pid + '/assets/' + aid + '?compact=1', {
				status: next || 'none', v: item.version, expected
			});
			toast.success(item.label + ' · ' + STATUS[next], {
				id: 'status:' + pid + ':' + aid + ':' + item.version,
				action: { label: 'Undo', onClick: () => void decide(item, expected, next) }
			});
		} catch (e) {
			toast.error(errorText(e));
		} finally {
			try { await invalidateAll(); } finally { delete saving[key]; }
		}
	}
	async function keep(item: Entry) {
		try {
			await protect(item.target, !item.keep);
			await invalidateAll();
			toast.success(item.keep ? 'Protection removed' : 'Protected from cleanup');
		} catch (e) {
			toast.error(errorText(e));
		}
	}
</script>

<svelte:window ondragover={dropFiles} ondrop={dropFiles} onkeydown={keys} />
<svelte:head><title>{titlePrefix}{title} · Review Room</title></svelte:head>

<div class="library"
		class:card-motion={prefs.motion && prefs.cardMotion}
		style:--press-scale={motionDefaults.press}>
		<main use:marquee class:selectable={owner} class:dragging={box !== null}>
			{#if app.libraryTasks.length}
				<div class="library-progress"><TaskProgress label={app.libraryTasks[0].label} delay={240} /></div>
			{/if}
			<header>
				{#if project}
					<a href="/" class="crumb" aria-label="Project library"><Back />Projects</a>
				{:else}
					<Brand compact />
				{/if}
				<div class="navset" role="group" aria-label={project ? 'Asset filters' : 'Project filters'}>
					{#each buckets as bucket, i}
						{@const label = i === 0 && project ? 'All assets' : bucket.name}
						{@const count = i === 2 ? openCount : all.filter((row) => filter(row, i)).length}
						<ToolButton
							class="library-filter"
							{label}
							hint={label + ' · ' + count}
							aria-description={String(count)}
							aria-pressed={i === group}
							side="bottom"
							onclick={() => {
								clear();
								group = i;
							}}
						>
							<bucket.icon class={'tone-' + i} />
						</ToolButton>
					{/each}
				</div>
				<div class="spacer"></div>
				<Label class="field search">
					<Search class="symbol" /><Input
						bind:ref={search}
						aria-label="Search"
						type="search"
						placeholder={project ? 'Search assets' : 'Search projects'}
						bind:value={query}
					/>{#if !query}<Kbd>/</Kbd>{/if}
				</Label>
				<NoticeIndicator />
				<div class="navset desktop-only" role="group" aria-label="Library controls">
					{#if owner}
						<ToolButton
							class={nearLimit ? 'quota warn' : 'quota'}
							label="Storage"
							hint={space ? 'Storage · ' + space : 'Storage'}
							aria-description={space || undefined}
							side="bottom"
							onclick={() => settings('storage')}
						>
							<Drive />
						</ToolButton>
						<ToolButton
							label="Trash"
							hint={trashSize ? 'Trash · ' + trashSize : 'Trash'}
							aria-description={trashSize || undefined}
							side="bottom"
							onclick={() => settings('trash')}
						>
							<Trash />
						</ToolButton>
					{/if}
				</div>
				<Button size="room" variant="ghost" class="icon desktop-only" aria-label="Help"
					aria-keyshortcuts="?" title="Help · ?" onclick={() => settings('help')}>
					<Help />
				</Button>
				<ToolButton label="Settings" side="bottom" onpointerenter={prepareSettings} onfocus={prepareSettings} onclick={() => settings()}><Gear /></ToolButton>
			</header>
			<section class="content">
				<div class="topline">
					<div class="heading">
						{#if project}<Button
								variant="ghost"
								size="room"
								class="icon mobile"
								href="/"
								title="Projects"
								aria-label="All projects"
							>
								<Back />
							</Button>{/if}
						{#if project}<span class="folder-icon" data-project-icon={project.id}><FolderOpen aria-hidden="true" /></span>{/if}
						<h1 title={title}>{title}</h1>
						<span class="total">{shown.length}</span>
						{#if owner && all.length}
							<ToolButton label="Open original" disabled={!!app.localRequest} side="bottom"
								hint="Open original · Shift-click for storage options"
								onclick={(event) => chooseOriginal(undefined, event.shiftKey)}>
								<AddMedia />
							</ToolButton>
						{/if}
						{#if owner && project}
							<Button
								size="room"
								variant="ghost"
								class="icon"
								title="Project storage"
								aria-label="Project storage"
								onclick={() => settings('storage', { pid: project!.id })}
							>
								<More />
							</Button>
						{/if}
					</div>
					{#if project && queue}
						<Button
							variant="default"
							size="room"
							class="action"
							href={'/p/' +
								project.id +
								'/a/' +
								queue.asset +
								'?v=' +
								queue.v +
								'&c=' +
								queue.id +
								'&queue=1'}
						>
							<Note />Review {openCount} open {openCount === 1 ? 'note' : 'notes'}<Arrow />
						</Button>
					{/if}
				</div>
				<div class="toolbar">
					{#if project}
						<Choice label="Media type" bind:value={type} options={kindOptions} media />
						<StatusOptions filter value={status} change={(next) => (status = next)} />
					{:else}
						<span class="muted">
							{all.reduce((s, p) => s + p.needs, 0)} awaiting review <span class="middot">·</span>
							{openCount} open {openCount === 1 ? 'note' : 'notes'}
						</span>
					{/if}
					<div class="spacer"></div>
					{#if selectable && shown.length}
						<div class="bulk" role="group" aria-label="Selection" aria-busy={removing}>
							<span class="sr-only" role="status">{chosen.length} selected</span>
							{#if chosen.length && !full}
								<Button variant="ghost" size="room" class="icon clear-picks" disabled={removing}
									aria-label="Clear selection" title="Clear selection · Esc" aria-keyshortcuts="Escape"
									onclick={() => select(new Set())}>
									{chosen.length}<span>selected</span><X />
								</Button>
							{/if}
							<ToolButton class={full ? 'clear-picks' : ''}
								label={full ? 'Clear selection' : 'Select all visible projects'}
								hint={full ? 'Deselect all' : 'Select all visible · drag to select a group'}
								shortcut={full ? 'Esc' : 'Ctrl / ⌘ A'} aria-pressed={full}
								aria-keyshortcuts={full ? 'Escape' : 'Control+A Meta+A'}
								disabled={removing || !order.length} onclick={() => full ? select(new Set()) : selectAll()}>
								{#if removing}<Working class="working" />{:else if full}
									{chosen.length}<span>selected</span><X />
								{:else}<SelectAll />{/if}
							</ToolButton>
							<span class="divider"></span>
							<ToolButton label="Move to Trash" shortcut="Del" aria-keyshortcuts="Delete"
								disabled={removing || !chosen.length} onclick={() => remove(false)}>
								<Trash />
							</ToolButton>
							<ToolButton label="Delete permanently" class="permanent" shortcut="Shift Del"
								aria-keyshortcuts="Shift+Delete" disabled={removing || !chosen.length} onclick={() => remove(true)}>
								<Shredder />
							</ToolButton>
						</div>
					{/if}
					<Menu label="Sort by" class="btn sort">
						{#snippet trigger()}<Sort /><span>{sort}</span>{/snippet}
						{#snippet children(close)}
							<span class="kicker">Sort by</span>
							{#each ['Recent', 'Name', 'Size', 'Open notes'] as key}
								<Button
									size="room"
									variant="ghost"
									class="menu-item"
									onclick={() => {
										sort = key;
										close();
									}}
								>
									{key}<span class="spacer"></span>{#if sort === key}<Check />{/if}
								</Button>
							{/each}
						{/snippet}
					</Menu>
					<Segments
						label="Layout"
						value={prefs.grid ? 'grid' : 'list'}
						onchange={(v) => (prefs.grid = v === 'grid')}
					>
						<Segment value="grid" aria-label="Grid view" title="Grid view"><Grid /></Segment>
						<Segment value="list" aria-label="List view" title="List view"><List /></Segment>
					</Segments>
				</div>
				<div class="collection" class:rows={!prefs.grid} class:picking={chosen.length > 0} use:changePage={prefs.grid}>
					{#each shown as item (item.favorite)}
						{@const checked = !item.locked && selection.has(item.favorite)}
						{@const KindIcon = icons[item.kind]}
						{@const star = prefs.favorites.includes(item.favorite)}
						<Context.Root>
							<Context.Trigger class="library-trigger">
								<article data-media={item.kind} class:row={!prefs.grid} class:checked
									data-select-key={selectable && !item.locked ? item.favorite : undefined}>
									<a href={item.href} class="item" aria-label={item.label} draggable={selectable ? false : undefined}
										data-review-card={project ? item.favorite : undefined}
										data-project-card={!project ? item.favorite : undefined}
										data-kind={item.kind} data-version={item.version}
										data-w={item.source?.w} data-h={item.source?.h}
										data-offline={item.missing || item.source?.image?.areas?.length || item.source?.pair?.areas?.length ? '' : undefined}
										onclick={(event) => openOrSelect(event, item)}>
										<div class="poster" class:sound={item.kind === 'audio'}>
											{#if !project}
												<ProjectCover tiles={item.preview} />
											{:else if item.poster}
												<img loading="lazy" decoding="async" src={item.poster} alt="" draggable={owner ? false : undefined} />
											{:else if item.missing}<Alert />
											{:else if project && item.kind === 'audio'}
												<svg class="wave-cover" aria-hidden="true" viewBox="0 0 120 36" preserveAspectRatio="none"><path d={wavePath} /></svg>
											{:else}<KindIcon />{/if}
											{#if project && item.version}<span class="tag version">
													<span
														class="item-type"
														role="img"
														aria-label={kinds[item.kind]}
														title={kinds[item.kind]}
													>
														<KindIcon />
													</span>v{item.version}
												</span>{/if}
											{#if item.duration}<span class="tag duration mono">
													{clock(item.duration)}
												</span>{/if}
										</div>
										<div class="copy">
											<div class="name">
												{#if !project}
													<span class="folder-icon" data-project-icon={item.favorite} aria-hidden="true">
														<Folder />
														<FolderOpen />
													</span>
												{/if}
												<strong class="cut">{item.label}</strong>
												{#if item.locked}<Shield aria-label="Protected from deletion" />{/if}
												{#if item.source && owner}
													{@const sourceHint = item.linked ? 'Linked original · read only' : 'Snapshot stored in Review Room'}
													<ControlHint attributes={{ title: sourceHint }}>
														{#snippet render(attributes)}
															<span class="source-state" role="img" aria-label={sourceHint} {...attributes}>
																{#if item.linked}<Link />{:else}<Snapshot />{/if}
															</span>
														{/snippet}
													</ControlHint>
												{/if}
											</div>
											<div class="info">
												{#if item.missing}<span class="danger">Missing source</span>
												{:else if item.status !== undefined}<StatusIcon status={item.status} />{STATUS[item.status]}
												{:else}{item.detail}{/if}
												<span class="cut age">· {ago(item.updated)}</span>
											</div>
										</div>
										{#if !prefs.grid}<span class="list-meta">
												{#if project}<span>
														<MediaIcon kind={item.kind} small /> v{item.version} · {item.detail}
													</span>{/if}
												<span>{item.linked ? 'Linked · ' + bytes(item.source?.size || 0) : bytes(item.size)}</span>
											</span>{/if}
									</a>
									{#if selectable && !item.locked}
										<Checkbox class="card-check" {checked} disabled={removing}
											aria-label={'Select ' + item.label}
											onclick={(event) => {
												if (event.shiftKey) {
													event.preventDefault();
													toggle(item, event);
												}
											}}
											onCheckedChange={() => toggle(item)} />
									{/if}
									{#if item.open}
										<ControlHint attributes={{ title: 'Jump to open notes' }}>
											{#snippet render(attributes)}
												<a class="open-count" href={item.first || item.href} {...attributes}
													aria-label={item.open + (item.open === 1 ? ' open note in ' : ' open notes in ') + item.label}>
													<Note />{item.open}
												</a>
											{/snippet}
										</ControlHint>
									{/if}
									{#if item.source}
										<div class="decide">
											<Decisions small version={item.source} label={item.label}
												pending={!!saving[item.favorite]} change={(next) => decide(item, next)} />
										</div>
									{/if}
									<div class="actions">
										<Button
											size="room"
											variant="ghost"
											class={'icon small fav' + (star ? ' star' : '')}
											title={star ? 'Remove favourite' : 'Favourite'}
											aria-label={'Favourite ' + item.label}
											aria-pressed={star}
											onclick={() => toggleLibraryFavorite(item.favorite)}
										>
											<Star />
										</Button>
										<Menu label={'Options for ' + item.label} class="icon small">
											{#snippet trigger()}<More />{/snippet}
											{#snippet children(close)}
												<Button
													size="room"
													variant="ghost"
													class="menu-item"
													onclick={() => {
														close();
														goto(item.href);
													}}
												>
													<Folder />Open
												</Button>
												<Button
													size="room"
													variant="ghost"
													class="menu-item"
													onclick={() => {
														toggleLibraryFavorite(item.favorite);
														close();
													}}
												>
													<Star />{star ? 'Remove favourite' : 'Add to favourites'}
												</Button>
												{#if owner}
													<span class="hr"></span>
													{#if item.target.aid}
														<Button size="room" variant="ghost" class="menu-item"
															onclick={() => { close(); chooseOriginal(item.target.aid); }}>
															<AddVersion />Add version
														</Button>
													{/if}
													<Button
														size="room"
														variant="ghost"
														class="menu-item"
														disabled={!!project?.keep}
														onclick={() => {
															close();
															keep(item);
														}}
													>
														<Shield />{item.keep
															? 'Remove protection'
															: 'Protect from cleanup'}
													</Button>
													<Button
														size="room"
														variant="ghost"
														class="menu-item"
														onclick={() => {
															close();
															settings('storage', item.target);
														}}
													>
														<Drive />Manage storage
													</Button>
													{#if selectable}
														<Button
															size="room"
															variant="destructive"
															class="menu-item danger"
															disabled={item.locked || removing}
															onclick={() => {
																close();
																void remove(false, [item]);
															}}
														>
															<Trash />Move to Trash
														</Button>
													{/if}
												{/if}
											{/snippet}
										</Menu>
									</div>
								</article>
							</Context.Trigger>
							<Context.Content class="pop room-context" collisionPadding={8} preventScroll={false}>
								<Context.Item onSelect={() => goto(item.href)}>
									{#if project}<KindIcon />{:else}<Folder />{/if}Open
								</Context.Item>
								{#if item.source && item.target.aid}
									<FileActions {owner} pid={item.target.pid} aid={item.target.aid} v={item.source} />
									{#if owner}
										<Context.Item onSelect={() => chooseOriginal(item.target.aid)}>
											<AddVersion />Add version
										</Context.Item>
									{/if}
								{/if}
								{#if item.open}<Context.Item onSelect={() => goto(item.first || item.href)}>
										<Note />Open notes<Context.Shortcut>{item.open}</Context.Shortcut>
									</Context.Item>{/if}
								<Context.Item onSelect={() => toggleLibraryFavorite(item.favorite)}>
									<Star />{star ? 'Remove favourite' : 'Add to favourites'}
								</Context.Item>
								{#if owner}
									<Context.Separator />
									<Context.Item disabled={!!project?.keep} onSelect={() => keep(item)}>
										<Shield />{item.keep ? 'Remove protection' : 'Protect from cleanup'}
									</Context.Item>
									<Context.Item onSelect={() => settings('storage', item.target)}>
										<Drive />Manage storage
									</Context.Item>
									{#if selectable}
										<Context.Item
											variant="destructive"
											disabled={item.locked || removing}
											onSelect={() => remove(false, selection.has(item.favorite) ? chosen : [item])}
										>
											<Trash />{checked && chosen.length > 1 ? 'Move ' + chosen.length + ' to Trash' : 'Move to Trash'}
										</Context.Item>
									{/if}
								{/if}
							</Context.Content>
						</Context.Root>
					{:else}
						<div class="empty">
							{#if !all.length}
								<Folder />
								<h2>{project ? 'No media yet' : 'Your review library is ready'}</h2>
								<p class="muted">
									{owner ? 'Drop files here or choose an original. Linked files stay in place.' : 'New reviews will appear here.'}
								</p>
								{#if owner}
									<Button variant="default" size="room" class="action" aria-label="Open original" disabled={!!app.localRequest}
										onclick={(event) => chooseOriginal(undefined, event.shiftKey)}>
										<AddMedia />Open original
									</Button>
								{/if}
							{:else}
								<Search />
								<h2>No matches</h2>
								<Button size="room" variant="secondary" class="btn" onclick={clear}>
									<X />Clear filters
								</Button>
							{/if}
						</div>
					{/each}
				</div>
			</section>
		</main>
	</div>

{#if box}
	<div class="marquee" aria-hidden="true" style:left={box.left + 'px'} style:top={box.top + 'px'}
		style:width={box.width + 'px'} style:height={box.height + 'px'}></div>
{/if}

<style>
	.source-state {
		display: inline-flex;
		flex-shrink: 0;
		color: var(--hint);
	}
	.source-state :global(svg) { width: 14px; height: 14px; }
	.library-progress {
		position: fixed;
		z-index: 60;
		top: 12px;
		left: 50%;
		transform: translateX(-50%);
		width: min(280px, 88vw);
		pointer-events: none;
	}
	.library-progress :global(.task) {
		background: var(--lift);
		box-shadow: var(--fade);
		padding: 10px 14px;
		border-radius: 10px;
	}
	:global(.library-trigger) {
		display: contents;
	}
	.item-type {
		display: inline-flex;
		color: var(--poster);
	}
	.library {
		position: relative;
		background: var(--paper);
		overflow: hidden;
		height: 100dvh;
		font-size: 13px;
	}
	.navset {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: none;
	}
	.navset :global(.icon) {
		width: 40px;
		min-height: 40px;
		border-radius: 11px;
	}
	.navset :global(.quota.warn) {
		position: relative;
	}
	.navset :global(.quota.warn)::after {
		content: '';
		position: absolute;
		top: 5px;
		right: 5px;
		width: 6px;
		height: 6px;
		background: var(--amber);
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--shelf);
	}
	@media (pointer: coarse), (max-width: 767px) {
		.navset :global(.icon) {
			width: 44px;
			min-height: 44px;
		}
	}
	main {
		height: 100%;
		overflow: auto;
	}
	header,
	.topline,
	.toolbar,
	.name,
	.info,
	.actions,
	.heading,
	.crumb,
	.tag,
	.open-count {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	header {
		height: 68px;
		padding: 0 clamp(18px, 3vw, 54px);
		border-bottom: 1px solid var(--edge);
		gap: clamp(4px, 1vw, 12px);
		color: var(--second);
		font-weight: 510;
	}
	.crumb {
		flex-shrink: 0;
	}
	.crumb:hover {
		color: var(--ink);
	}
	header :global(.search) {
		width: clamp(180px, 24vw, 340px);
		color: var(--second);
		background: var(--shelf);
		min-height: 36px;
	}
	:global(kbd) {
		font-size: 11px;
		border: 1px solid var(--edge2);
		padding: 0 5px;
		border-radius: 5px;
	}
	.content {
		container: library / inline-size;
		max-width: 1750px;
		margin: auto;
		padding: clamp(24px, 3vw, 54px);
	}
	.topline {
		justify-content: space-between;
		flex-wrap: wrap;
		margin-bottom: 16px;
	}
	.heading {
		min-width: 0;
		max-width: 100%;
		gap: 12px;
	}
	h1 {
		font-weight: 670;
		letter-spacing: -0.055em;
		line-height: 1.12;
		font-size: clamp(26px, 2.6vw, 38px);
		overflow-wrap: anywhere;
	}
	.total {
		display: inline-grid;
		place-content: center;
		color: var(--second);
		font-weight: 560;
		background: var(--well);
		height: 23px;
		min-width: 23px;
		padding: 0 6px;
		border-radius: 8px;
		font-size: 12px;
	}
	.toolbar {
		position: sticky;
		top: 0;
		z-index: 2;
		background: var(--paper);
		padding-block: 8px;
		margin: -8px 0 14px;
		flex-wrap: wrap;
	}
	.bulk {
		display: flex;
		align-items: center;
		flex: none;
		gap: 2px;
	}
	.bulk .divider {
		height: 16px;
		width: 1px;
		background: var(--edge2);
		margin-inline: 3px;
	}
	.bulk :global(.clear-picks) {
		width: auto;
		padding: 0 9px;
		gap: 4px;
		color: var(--iris);
		background: var(--tint);
		font-variant-numeric: tabular-nums;
	}
	.bulk :global(.clear-picks svg) {
		width: 14px;
	}
	.bulk :global(.permanent:not(:disabled)) {
		color: var(--red);
	}
	.bulk :global(.permanent:hover:not(:disabled)) {
		background: color-mix(in srgb, var(--red) 12%, transparent);
	}
	.bulk :global(.working) {
		animation: rotate 1s linear infinite;
	}
	@keyframes rotate {
		to { transform: rotate(360deg); }
	}
	.middot {
		margin: 0 4px;
	}
	.toolbar :global(.sort),
	.toolbar :global(.pick) {
		background: transparent;
	}
	.collection {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(268px, 100%), 1fr));
		gap: 22px 18px;
	}
	article {
		container-type: inline-size;
		min-width: 0;
		position: relative;
		background: var(--shelf);
		border: 1px solid var(--edge);
		border-radius: 15px;
		transition:
			border-color var(--quick),
			background var(--quick);
		overflow: hidden;
	}
	article:hover {
		border-color: var(--edge2);
		background: var(--well);
	}
	.selectable .collection,
	.dragging {
		user-select: none;
		-webkit-user-select: none;
	}
	.selectable .item,
	.selectable img {
		-webkit-user-drag: none;
	}
	.dragging,
	.dragging .item {
		cursor: crosshair;
	}
	.marquee {
		position: fixed;
		z-index: 6;
		pointer-events: none;
		border-radius: 3px;
		border: 1px solid var(--iris);
		background: var(--tint);
	}
	.collection article.checked {
		border-color: var(--iris);
		background: color-mix(in srgb, var(--iris) 10%, var(--shelf));
	}
	.collection article.checked::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		border: 1px solid var(--iris);
		border-radius: inherit;
	}
	.collection :global(.card-check) {
		position: absolute;
		top: calc(56.25cqw - 32px);
		left: 11px;
		width: 21px;
		height: 21px;
		border: 1px solid #ffffffb3;
		border-radius: 6px;
		color: white;
		background: #121219c9;
		transition: opacity var(--quick), background var(--quick);
	}
	.collection :global(.card-check[data-state='checked']) {
		background: var(--solid);
		border-color: white;
	}
	.row :global(.card-check) {
		top: 50%;
		transform: translateY(-50%);
		left: 16px;
	}
	@media (hover: hover) and (pointer: fine) {
		.collection:not(.picking) article:not(:hover):not(:focus-within) :global(.card-check) {
			opacity: 0;
			pointer-events: none;
		}
	}
	.item {
		display: block;
		min-width: 0;
	}
	.item:focus-visible {
		outline-offset: -3px;
		border-radius: inherit;
	}
	.poster {
		aspect-ratio: 16/9;
		background: #0b0b0d;
		position: relative;
		display: grid;
		place-items: center;
		color: #9797a6;
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		position: absolute;
		inset: 0;
	}
	.poster :global(> svg) {
		width: 42px;
		height: 42px;
		stroke-width: 1.4;
	}
	@media (prefers-reduced-motion: no-preference) {
		.card-motion .item .poster { transition: scale 145ms cubic-bezier(.2,.82,.25,1); }
		.card-motion .item:active .poster { scale: var(--press-scale); transition-duration: 80ms; }
		.card-motion [data-project-card] .folder-icon :global(svg) { transition: opacity 120ms var(--curve); }
	}
	.poster.sound .wave-cover { width: 100%; height: 68%; color: var(--iris); stroke: currentColor; stroke-width: 1.1; stroke-linecap: round; }
	.sound {
		background: linear-gradient(125deg, #2c2a53, #212134);
		color: #bbb1ff;
	}
	.tag,
	.open-count {
		border-radius: 7px;
		background: #121219b8;
		color: white;
		gap: 5px;
		font-size: 11px;
		font-weight: 580;
		padding: 4px 8px;
		position: absolute;
		backdrop-filter: blur(12px);
	}
	.tag :global(svg),
	.open-count :global(svg) {
		width: 13px;
		height: 13px;
	}
	.version {
		top: 10px;
		left: 10px;
	}
	.duration {
		bottom: 10px;
		right: 10px;
	}
	.open-count {
		top: 10px;
		right: 10px;
		background: #f5f4ffeb;
		color: #252338;
		min-height: 25px;
		min-width: 36px;
		justify-content: center;
	}
	.open-count:hover {
		background: var(--solid);
		color: #fff;
	}
	.copy {
		padding: 15px 14px;
		min-width: 0;
	}
	.name {
		color: var(--ink);
		padding-right: 54px;
		gap: 6px;
	}
	.name strong {
		font-size: 14px;
		font-weight: 610;
	}
	.name :global(svg) {
		width: 15px;
		color: var(--second);
	}
	.folder-icon {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 19px;
		height: 19px;
	}
	.heading .folder-icon { width: clamp(24px, 2.5vw, 34px); height: auto; aspect-ratio: 1; }
	[data-project-card] .folder-icon :global(svg:last-child) { opacity: 0; }
	[data-project-card]:is(:hover, :focus-visible) .folder-icon :global(svg:first-child) { opacity: 0; }
	[data-project-card]:is(:hover, :focus-visible) .folder-icon :global(svg:last-child) { opacity: 1; }
	.library .folder-icon :global(svg) {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		color: var(--iris);
		fill: color-mix(in srgb, var(--iris) 20%, transparent);
		stroke-width: 1.8;
	}
	.info {
		font-size: 12px;
		color: var(--second);
		margin-top: 5px;
		flex-wrap: wrap;
		gap: 6px;
	}
	.decide { position: absolute; right: 8px; bottom: 6px; }
	.row .decide { position: static; }
	article:not(.row):has(.decide) .info {
		padding-right: 64px;
		flex-wrap: nowrap;
		white-space: nowrap;
		min-height: 20px;
	}
	article:not(.row):has(.decide) .copy { padding-bottom: 11px; }
	article:not(.row):has(.decide) .actions { bottom: 36px; }
	@media (pointer: coarse), (max-width: 767px) {
		article:not(.row):has(.decide) .copy { padding-block: 12px; }
		article:not(.row):has(.decide) .info { margin-top: 16px; padding-right: 88px; }
		article:not(.row):has(.decide) .actions { bottom: 44px; }
		.decide { bottom: 1px; }
	}
	@container (max-width: 285px) {
		.copy .age { display: none; }
	}
	.actions {
		position: absolute;
		bottom: 35px;
		right: 8px;
		gap: 0;
	}
	.library :global(.fav:not(.star)) {
		opacity: 0;
	}
	article:hover :global(.fav),
	.library :global(.fav:focus-visible) {
		opacity: 1;
	}
	.library :global(.fav.star) {
		color: var(--amber);
		background: none;
	}
	.library :global(.fav.star) :global(svg) {
		fill: currentColor;
		animation: settle 150ms var(--curve);
	}
	.rows {
		display: block;
	}
	.row {
		border-radius: 10px;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 6px;
		border-color: transparent;
		border-bottom-color: var(--edge);
		background: transparent;
	}
	.row .item {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 14px;
	}
	.row .name {
		padding: 0;
	}
	.row .poster {
		width: 96px;
		border-radius: 7px;
		flex: none;
		overflow: hidden;
	}
	.row .copy {
		padding: 0;
		flex: 1;
	}
	.row .actions,
	.row .open-count {
		position: static;
	}
	.row .tag {
		display: none;
	}
	.list-meta {
		display: grid;
		gap: 3px;
		text-align: right;
		color: var(--hint);
		font-size: 12px;
	}
	.empty {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 14px;
		padding: 80px 16px;
		grid-column: 1/-1;
		border: 1px dashed var(--edge2);
		border-radius: 16px;
	}
	.empty h2 {
		font-size: 20px;
		font-weight: 610;
		letter-spacing: -0.04em;
	}
	.empty :global(svg) {
		color: var(--hint);
	}
	.library :global(.mobile) {
		display: none;
	}
	@media (hover: none) {
		.library :global(.fav:not(.star)) {
			opacity: 1;
		}
	}
	@media (max-width: 970px) {
		.list-meta {
			display: none;
		}
		.row .poster {
			width: 70px;
		}
	}
	@media (max-width: 767px) {
		.library :global(.desktop-only),
		.crumb,
		:global(kbd) {
			display: none;
		}
		.library :global(.mobile) {
			display: inline-flex;
		}
		header {
			padding: calc(8px + env(safe-area-inset-top)) clamp(6px, 3vw, 12px) 0;
			gap: 2px;
			height: auto;
			flex-wrap: wrap;
			border: 0;
		}
		header :global(.search) {
			order: 1;
			flex: 0 0 100%;
			min-height: 42px;
		}
		.content {
			padding: 20px 14px calc(30px + env(safe-area-inset-bottom));
		}
		.heading {
			gap: 6px;
		}
		.heading h1 {
			min-width: 0;
			font-size: 23px;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.toolbar {
			gap: 6px;
			margin-bottom: 14px;
			font-size: 12px;
		}
		.toolbar > .muted {
			flex-basis: 100%;
		}
		.toolbar :global(.pick) {
			flex: auto;
			max-width: 48%;
		}
		.collection {
			gap: 14px;
			grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
		}
		.info {
			padding-right: 36px;
		}
		.actions {
			bottom: 26px;
		}
		.name {
			padding-right: 74px;
		}
		.row,
		.row .item {
			gap: 8px;
		}
		.row .info {
			padding: 0;
		}
		.row .poster {
			width: 50px;
			aspect-ratio: 1;
		}
		.row :global(.fav) {
			display: none;
		}
		.open-count {
			min-height: 40px;
			min-width: 44px;
		}
		main {
			overflow: visible;
		}
		.toolbar :global(.icon) {
			min-height: 44px;
			min-width: 40px;
		}
	}
	@container library (max-width: 760px) {
		.bulk :global(.clear-picks span) {
			display: none;
		}
		.toolbar > .muted {
			flex-basis: 100%;
		}
	}
	@container library (max-width: 640px) {
		.toolbar > .spacer {
			display: none;
		}
		.toolbar :global(.pick) {
			flex: 1 1 45%;
			max-width: calc(50% - 4px);
		}
		.bulk {
			margin-right: auto;
		}
		.toolbar :global(.sort) {
			margin-left: auto;
		}
	}
	@container library (max-width: 410px) {
		.toolbar :global(.sort span) {
			display: none;
		}
		.toolbar :global(.sort) {
			min-width: 36px;
			padding-inline: 5px;
		}
		.bulk {
			gap: 0;
		}
		.bulk :global(.clear-picks) {
			padding-inline: 4px;
		}
	}
	@container library (max-width: 350px) {
		.toolbar {
			gap: 4px;
		}
		.bulk .divider {
			display: none;
		}
		.toolbar .bulk :global(.icon) {
			min-width: 36px;
		}
		.bulk :global(.clear-picks svg) {
			display: none;
		}
	}
</style>
