<script lang="ts">
	import ReleaseNotice from './ReleaseNotice.svelte';
	import { page } from '$app/state';
	import LibraryTree from './LibraryTree.svelte';
	import NewFolder from 'phosphor-svelte/lib/FolderPlusIcon';
	import Subproject from 'phosphor-svelte/lib/TreeStructureIcon';
	import Move from '@lucide/svelte/icons/folder-input';
	import { mediaZoomKey } from '#lib/client/util.js';
	import { lab, titlePrefix } from '#lib/client/channel.js';
	import { changePage } from '#lib/client/ui-motion.js';
	import { saveGrid, savedGrid } from '#lib/client/review-motion.js';
	import Flask from '@lucide/svelte/icons/flask-conical';
	import { wavePath } from '#lib/client/motion-profile.js';
	import { untrack } from 'svelte';
	import ToolButton from './ToolButton.svelte';
	import * as Context from '#lib/components/ui/context-menu/index.js';
	import MediaIcon from './MediaIcon.svelte';
	import FileActions from './FileActions.svelte';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { dragSelect, pick, type Box } from '#lib/client/library-selection.js';
	import { removeCards, type LibraryCard } from '#lib/client/library-removal.js';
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
	import { coverVersion, thumbnail } from '#lib/history.js';
	import Brand from './Brand.svelte';
	import Menu from './Menu.svelte';
	import Gear from 'phosphor-svelte/lib/GearSixIcon';
	import Help from 'phosphor-svelte/lib/QuestionIcon';
	import Grid from 'phosphor-svelte/lib/SquaresFourIcon';
	import List from '@lucide/svelte/icons/list';
	import AddMedia from '@lucide/svelte/icons/file-plus';
	import AddVersion from 'phosphor-svelte/lib/FilePlusIcon';
	import Snapshot from '@lucide/svelte/icons/archive';
	import Folder from 'phosphor-svelte/lib/FolderIcon';
	import FolderOpen from 'phosphor-svelte/lib/FolderOpenIcon';
	import ProjectCover from './ProjectCover.svelte';
	import Star from 'phosphor-svelte/lib/StarIcon';
	import Note from 'phosphor-svelte/lib/ChatIcon';
	import Drive from 'phosphor-svelte/lib/HardDriveIcon';
	import Trash from 'phosphor-svelte/lib/TrashIcon';
	import Check from '@lucide/svelte/icons/check';
	import Search from '@lucide/svelte/icons/search';
	import More from '@lucide/svelte/icons/ellipsis';
	import Film from 'phosphor-svelte/lib/FilmStripIcon';
	import Photos from 'phosphor-svelte/lib/ImagesIcon';
	import Image from 'phosphor-svelte/lib/ImageIcon';
	import Wave from 'phosphor-svelte/lib/WaveformIcon';
	import Shield from '@lucide/svelte/icons/shield-check';
	import Link from '@lucide/svelte/icons/link';
	import Alert from '@lucide/svelte/icons/triangle-alert';
	import Filter from '@lucide/svelte/icons/list-filter';
	import Back from '@lucide/svelte/icons/arrow-left';
	import Sort from '@lucide/svelte/icons/arrow-up-down';
	import X from '@lucide/svelte/icons/x';

	let { owner, projects = [], project, directory = [] }: { directory?: Pick<Summary,'id'|'title'|'parent'>[]; owner: boolean; projects?: Summary[]; project?: Project } = $props();
	type Entry = LibraryCard & {
		href: string;
		detail: string;
		open: number;
		first?: string;
		poster?: string | null;
		coverKind?: Kind;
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
	let search = $state<HTMLInputElement | null>(null);
	const prior = untrack(() => savedGrid(project?.id ?? ''));
	let query = $state(prior?.query ?? ''),
		sort = $state(prior?.sort ?? 'Recent'),
		type = $state(prior?.type ?? ''),
		status = $state(prior?.status ?? '');
	onNavigate(({ to }) => {
		if (project ? to?.params?.pid === project.id && to.params.aid : to?.params?.pid && !to.params.aid)
			saveGrid({ pid: project?.id ?? '', query, sort, type, status });
	});
	let tree: LibraryTree;
	const folders = $derived(project?.folders || []);
	const folderIds = $derived(new Set(folders.map(f => f.id)));
	const current = $derived(folders.find(f => f.id === page.url.searchParams.get('folder')));
	const folder = $derived(current?.id || '');
	const hasBranches = $derived(!!project && (folders.some(f => f.parent === folder) ||
		(!folder && directory.some(p => p.parent === project?.id))));
	const parent = $derived(directory.find(n => n.id === project?.parent));
	const up = $derived(current ? '/p/' + project!.id + (current.parent ? '?folder=' + current.parent : '')
		: parent ? '/p/' + parent.id : '/');
	const upName = $derived(current ? folders.find(n => n.id === current.parent)?.title || project!.title : parent?.title || 'Projects');
	const roots = $derived(new Set(projects.map(p => p.id)));
	const title = $derived(current?.title || project?.title || 'Projects');
	const all = $derived.by((): Entry[] => {
		if (!project)
			return projects.filter(p => query.trim() || !p.parent || !roots.has(p.parent)).map((p) => ({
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
		return p.assets.filter(a => query.trim() || (a.folder && folderIds.has(a.folder) ? a.folder : '') === folder).map((a) => {
			const v = a.versions.at(-1)!;
			const cover = coverVersion(a) || v;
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
				poster: !cover.unavailable && cover.poster ? media(p.id, a.id, thumbnail(cover)) : '',
				coverKind: kindOf(cover),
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
	const shown = $derived(
		all
			.filter(
				(item) =>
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
	const noteCount = $derived(project?.queue?.length ?? 0);
	const queue = $derived(project?.queue?.[0]);
	let selection = $state.raw(new Set<string>());
	let anchor = '';
	let box = $state.raw<Box | null>(null);
	let removing = $state(false);
	const selectable = $derived(owner);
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
			const removed = new Set(await removeCards(cards, permanent));
			if (removed.size) select(new Set([...selection].filter((key) => !removed.has(key))));
		} finally {
			removing = false;
		}
	}
	function keys(e: KeyboardEvent) {
		if (mediaZoomKey(e)) { e.preventDefault(); return; }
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
			app.localRequest = { pid: project?.id, project: project?.title, folder: asset ? undefined : folder || undefined, asset, options };
	}
	function dropFiles(e: DragEvent) {
		if (!owner || !e.dataTransfer?.types.includes('Files')) return;
		e.preventDefault();
		if (e.type !== 'drop' || app.localRequest || app.dialog || prompts.current || removing) return;
		const files = Array.from(e.dataTransfer.files, ({ name, size, lastModified }) => ({ name, size, lastModified }));
		if (files.length) app.localRequest = { pid: project?.id, project: project?.title, folder: folder || undefined, files };
	}
	function clear() {
		query = '';
		type = '';
		status = '';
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
	function moveItem(item: Entry) {
		const aid = item.target.aid;
		if (aid) tree.move('asset', {id: aid, title: item.label, parent: project?.assets.find(a => a.id === aid)?.folder});
		else tree.move('project', {id: item.target.pid, title: item.label, parent: projects.find(p => p.id === item.target.pid)?.parent});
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

{#snippet sortChoices(close: () => void)}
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

<svelte:window ondragover={dropFiles} ondrop={dropFiles} onkeydown={keys} />
<svelte:head><title>{titlePrefix}{title} · Review Room</title></svelte:head>

<div class="library"
		class:card-motion={lab && prefs.motion && prefs.labTravel}
		style:--press-scale={lab ? prefs.labTiming.press : undefined}>
		<main use:marquee class:selectable={owner} class:dragging={box !== null}>
			{#if app.libraryTasks.length}
				<div class="library-progress"><TaskProgress label={app.libraryTasks[0].label} delay={240} /></div>
			{/if}
			<header>
				{#if project}
					<a href={up} class="crumb" onclick={clear} aria-label={up === '/' ? 'Project library' : 'Back to ' + upName}><Back /><span class="cut">{upName}</span></a>
				{:else}
					<Brand compact />
				{/if}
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
				{#if lab}
					<Button
						size="room"
						variant="secondary"
						class="btn lab-trigger"
						aria-label="Open experiments"
						aria-haspopup="dialog"
						title="Experiments"
						onclick={() => settings('lab')}
					>
						<Flask />Lab
					</Button>
				{/if}
				<Button size="room" variant="ghost" class="icon desktop-only" aria-label="Help"
					aria-keyshortcuts="?" title="Help · ?" onclick={() => settings('help')}>
					<Help />
				</Button>
				<ToolButton label="Settings" side="bottom" onpointerenter={prepareSettings} onfocus={prepareSettings} onclick={() => settings()}><Gear /></ToolButton>
			</header>
			<section class="content">
				<ReleaseNotice />
				{#if !project}
					<div class="topline">
						<div class="heading">

							<h1 title={title}>{title}</h1>
							<span class="total">{shown.length}</span>
							{#if owner}
								<ToolButton label="New project" side="bottom" onclick={() => tree.create('project')}><Subproject /></ToolButton>
							{/if}
							{#if owner && all.length}
								<ToolButton label="Open original" disabled={!!app.localRequest} side="bottom"
									hint="Open original · Shift-click for storage options"
									onclick={(event) => chooseOriginal(undefined, event.shiftKey)}>
									<AddMedia />
								</ToolButton>
							{/if}
						</div>
					</div>
				{/if}
				<div class="toolbar" class:project-bar={!!project} class:selecting={!!chosen.length}>
					{#if project}
						<div class="heading">
							<span class="folder-icon" data-project-icon={project.id}><FolderOpen aria-hidden="true" /></span>
							<h1 title={title}>{title}</h1>
							{#if shown.length}<span class="total">{shown.length}</span>{/if}
							{#if owner}
								<Menu label="Project options" class="icon" align="left">
									{#snippet trigger()}<More />{/snippet}
									{#snippet children(close)}
										{#if all.length}
											<div class="compact-actions">
												<Button variant="ghost" size="room" class="menu-item" disabled={!!app.localRequest} onclick={(event) => { close(); chooseOriginal(undefined, event.shiftKey); }}><AddMedia />Open original</Button>
												{#if selectable && shown.length}
													<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); selectAll(); }}><SelectAll />Select all visible assets</Button>
												{/if}
											</div>
										{/if}
										<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); tree.create('folder'); }}><NewFolder />New folder</Button>
										{#if !folder}
											<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); tree.create('project'); }}><Subproject />New subproject</Button>
										{/if}
										<Button variant="ghost" size="room" class="menu-item" onclick={() => { close(); settings('storage', { pid: project!.id }); }}><Gear />Project storage</Button>
									{/snippet}
								</Menu>
								{#if all.length}
									<ToolButton class="project-add" label="Open original" disabled={!!app.localRequest} side="bottom"
										hint="Open original · Shift-click for storage options"
										onclick={(event) => chooseOriginal(undefined, event.shiftKey)}><AddMedia /></ToolButton>
								{/if}
							{/if}
						</div>
						<div class="spacer"></div>
						{#if queue}
							<Button
								variant="ghost"
								size="room"
								class="btn project-notes"
								aria-label={'Review ' + noteCount + ' open ' + (noteCount === 1 ? 'note' : 'notes')}
								title="Review open notes"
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
								<Note />{noteCount}<span>{noteCount === 1 ? 'note' : 'notes'}</span>
							</Button>
						{/if}
						{#if all.length || type || status}
							<div class="inline-filters">
								<Choice label="Media type" bind:value={type} options={kindOptions} media />
								<StatusOptions filter value={status} change={(next) => (status = next)} />
							</div>
							<div class="compact-filters">
								<Menu label="Media options" active={!!(type || status)}>
									{#snippet trigger()}<Filter />{/snippet}
									{#snippet children(close)}
										<div class="compact-sort">{@render sortChoices(close)}</div>
										<span class="kicker">Status</span>
										<StatusOptions filter value={status} change={(next) => (status = next)} />
										<span class="kicker">Media type</span>
										{#each kindOptions as [key, label]}
											<Button size="room" variant="ghost" class="menu-item" onclick={() => { type = key; close(); }}>
												{label}{#if type === key}<span class="spacer"></span><Check />{/if}
											</Button>
										{/each}
									{/snippet}
								</Menu>
							</div>
						{/if}
					{:else}
						<span class="muted">
							{all.reduce((s, p) => s + p.needs, 0)} awaiting review <span class="middot">·</span>
							{openCount} open {openCount === 1 ? 'note' : 'notes'}
						</span>
						<div class="spacer"></div>
					{/if}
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
								label={full ? 'Clear selection' : project ? 'Select all visible assets' : 'Select all visible projects'}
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
					{#if !project || all.length}
						<Menu label="Sort by" class="btn sort">
							{#snippet trigger()}<Sort /><span>{sort}</span>{/snippet}
							{#snippet children(close)}
								{@render sortChoices(close)}
							{/snippet}
						</Menu>
					{/if}
					<Segments
						label="Layout"
						value={prefs.grid ? 'grid' : 'list'}
						onchange={(v) => (prefs.grid = v === 'grid')}
					>
						<Segment value="grid" aria-label="Grid view" title="Grid view"><Grid /></Segment>
						<Segment value="list" aria-label="List view" title="List view"><List /></Segment>
					</Segments>
				</div>
				<LibraryTree bind:this={tree} {project} projects={project ? directory : projects} {owner} {folder} {query} {clear} />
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
										<div class="poster" style:background={item.poster && (item.coverKind === 'image' || item.coverKind === 'pair') ? prefs.background : undefined} class:sound={item.coverKind === 'audio'}>
											{#if !project}
												<ProjectCover tiles={item.preview} />
											{:else if item.poster}
												<img loading="lazy" decoding="async" src={item.poster} alt="" draggable={owner ? false : undefined} />
											{:else if item.missing}<Alert />
											{:else if lab && project && item.coverKind === 'audio'}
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
											<Star weight={star ? 'fill' : 'regular'} />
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
													<Star weight={star ? 'fill' : 'regular'} />{star ? 'Remove favourite' : 'Add to favourites'}
												</Button>
												{#if owner}
													<span class="hr"></span>
													<Button size="room" variant="ghost" class="menu-item"
														onclick={() => { close(); moveItem(item); }}><Move />Move to…</Button>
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
								{#if prefs.labContext && item.source && item.target.aid}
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
									<Star weight={star ? 'fill' : 'regular'} />{star ? 'Remove favourite' : 'Add to favourites'}
								</Context.Item>
								{#if owner}
									<Context.Separator />
									<Context.Item onSelect={() => moveItem(item)}><Move />Move to…</Context.Item>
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
						{#if hasBranches && !all.length && !query.trim()}
							{#if owner}
								<div class="folder-drop">
									<span>Drop files here or open a folder to add media inside it.</span>
									<Button variant="secondary" size="room" class="action" aria-label="Open original" disabled={!!app.localRequest}
										onclick={(event) => chooseOriginal(undefined, event.shiftKey)}>
										<AddMedia />Open original
									</Button>
								</div>
							{/if}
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
						{/if}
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
		width: min(280px, calc(88vw * var(--display-scale, 1)));
		pointer-events: none;
	}
	.library-progress :global(.task) {
		background: var(--lift);
		box-shadow: var(--fade);
		padding: 10px 14px;
		border-radius: 6px;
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
		height: calc(100dvh * var(--display-scale, 1));
		font-size: 13px;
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
		height: 54px;
		padding: 0 clamp(14px, calc(2vw * var(--display-scale, 1)), 36px);
		border-bottom: 1px solid var(--edge);
		gap: clamp(4px, calc(1vw * var(--display-scale, 1)), 12px);
		color: var(--second);
		font-weight: 510;
	}
	.crumb {
		max-width: 32%;
		flex-shrink: 0;
	}
	.crumb:hover {
		color: var(--ink);
	}
	header :global(.search) {
		width: clamp(180px, calc(24vw * var(--display-scale, 1)), 340px);
		color: var(--second);
		background: var(--shelf);
		min-height: 36px;
	}
	:global(kbd) {
		font-size: 11px;
		background: var(--well);
		padding: 0 5px;
		border-radius: 5px;
	}
	.content {
		container: library / inline-size;
		max-width: 1750px;
		margin: auto;
		padding: clamp(16px, calc(2vw * var(--display-scale, 1)), 36px);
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
		font-size: clamp(22px, calc(2vw * var(--display-scale, 1)), 28px);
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
		border-radius: 5px;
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
		gap: 14px 12px;
	}
	article {
		container-type: inline-size;
		min-width: 0;
		position: relative;
		background: var(--shelf);
		border: 0;
		border-radius: 9px;
		transition: background var(--quick);
		overflow: hidden;
	}
	article:hover {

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
		background: color-mix(in srgb, var(--iris) 18%, var(--shelf));
	}
	.collection :global(.card-check) {
		position: absolute;
		top: calc(56.25cqw - 32px);
		left: 11px;
		width: 21px;
		height: 21px;
		border: 1px solid #ffffffb3;
		border-radius: 4px;
		color: white;
		background: #121212c9;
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
		background: #0b0b0b;
		position: relative;
		display: grid;
		place-items: center;
		color: #989898;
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
		background: linear-gradient(125deg, #2d2d2d, #222222);
		color: #b9b9b9;
	}
	.tag,
	.open-count {
		border-radius: 4px;
		background: #121212b8;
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
		background: #f5f5f5eb;
		color: #252525;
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
	.heading .folder-icon { width: clamp(20px, calc(2vw * var(--display-scale, 1)), 26px); height: auto; aspect-ratio: 1; }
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
		border-radius: 6px;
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
		border-radius: 4px;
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
	.folder-drop {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 12px;
		border: 1px dashed var(--edge2);
		border-radius: 9px;
		padding: 16px;
		color: var(--second);
		font-size: 13px;
		text-align: center;
	}
	.empty {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 14px;
		padding: 80px 16px;
		grid-column: 1/-1;
		border: 1px dashed var(--edge2);
		border-radius: 9px;
	}
	.empty h2 {
		font-size: 20px;
		font-weight: 610;
		letter-spacing: -0.04em;
	}
	.empty :global(svg) {
		color: var(--hint);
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
		:global(kbd) {
			display: none;
		}
		.crumb {
			min-height: 44px; max-width: 60%;
		}
		header {
			padding: calc(8px + env(safe-area-inset-top)) clamp(6px, calc(3vw * var(--display-scale, 1)), 12px) 0;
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
			gap: 3px;
		}
		.heading .folder-icon { display: none; }
		.heading h1 {
			min-width: 0;
			font-size: clamp(16px,5vw,23px);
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
	@media (min-width: 768px) and (pointer: fine) {
		header { height: 38px; padding-inline: 12px; gap: 5px; }
		header :global(.search) { min-height: 27px; }
		header :global(.search input) { font-size: 12px; }
		.content { padding: 14px clamp(12px, calc(1.4vw * var(--display-scale, 1)), 24px); }
		.topline { margin-bottom: 8px; }
		.heading { gap: 7px; }
		.heading .folder-icon { width: 18px; }
		h1 { font-size: 19px; letter-spacing: -.03em; }
		.toolbar { gap: 5px; padding-block: 5px; margin: -5px 0 7px; }
		.collection:not(.rows) { gap: 10px; }
		article:not(.row) { border-radius: 5px; }
		article:not(.row) .copy { padding: 8px 10px; }
		.name strong { font-size: 12px; }
		.info { margin-top: 3px; font-size: 11px; gap: 4px; }
		article:not(.row) .actions, article:not(.row):has(.decide) .actions { right: 5px; bottom: 28px; }
		.decide { right: 5px; bottom: 3px; }
	}

	.compact-actions, .compact-sort { display: none; }
	@media (max-width: 700px) {
		.compact-actions, .compact-sort { display: grid; }
		.project-bar:not(.selecting) .bulk, .project-bar :global(.project-add), .project-bar :global(.sort) { display: none; }
	}
	.project-bar { flex-wrap: nowrap; gap: 6px; }
	.project-bar .heading { flex: 0 1 auto; gap: 5px; }
	.project-bar h1 { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
	.project-bar .heading > :global(:not(h1)), .project-bar > :global(:not(.heading, .spacer)) { flex-shrink: 0; }
	.project-bar .total { color: var(--second); background: transparent; padding: 0; }
	.project-bar :global(.project-notes) { color: var(--second); gap: 5px; }
	.inline-filters { display: flex; align-items: center; gap: 3px; }
	.inline-filters :global(.statuses) { flex-wrap: nowrap; }
	.compact-filters, .project-bar:not(.selecting) .bulk .divider,
	.project-bar:not(.selecting) .bulk :global(button:disabled) { display: none; }
	@container library (max-width: 920px) {
		.inline-filters, .project-bar :global(.project-notes span), .project-bar :global(.sort span) { display: none; }
		.compact-filters { display: flex; }
		.project-bar :global(.sort) { margin-left: 0; padding-inline: 6px; min-width: 36px; }
		.project-bar .heading h1 { font-size: 17px; }
	}
	@container library (max-width: 640px) {
		.project-bar, .project-bar .heading { gap: 1px; }
		.project-bar .heading { flex: 1; }
		.project-bar .total, .project-bar .folder-icon { display: none; }
		.project-bar :global(.project-notes) { padding-inline: 4px; }
		.project-bar .bulk { margin: 0; }
		.project-bar.selecting > :global(:not(.bulk, .heading)) { display: none; }
		.project-bar.selecting .heading > :global(:not(h1)) { display: none; }
	}
</style>
