<script lang="ts">
	import Originals from './Originals.svelte';
	import FolderSearch from '@lucide/svelte/icons/folder-search';
	import MediaIcon from './MediaIcon.svelte';
	import type { Kind } from '#lib/types.js';
	import { reclaimable } from '#lib/reclaim.js';
	import { Progress } from '#lib/components/ui/progress/index.js';
	import TaskProgress from './TaskProgress.svelte';
	import Disclosure from '../app/Disclosure.svelte';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import Choice from '../app/Choice.svelte';
	import { modeOptions, kindOptions, volumeLabel } from '#lib/client/options.js';
	import Range from '../app/Range.svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount, untrack } from 'svelte';
	import { app, protect } from '#lib/client/state.svelte.js';
	import { api, bytes, stamp, errorText, STATUS } from '#lib/client/util.js';
	import { kinds, type Inventory, type Settings, type StorageRow, type Target, type Status } from '#lib/types.js';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Shield from '@lucide/svelte/icons/shield';
	import Lock from '@lucide/svelte/icons/shield-check';
	import Refresh from '@lucide/svelte/icons/refresh-cw';
	import HardDrive from '@lucide/svelte/icons/hard-drive';
	import Layers from '@lucide/svelte/icons/layers';
	import Clock from '@lucide/svelte/icons/clock-3';
	import Play from '@lucide/svelte/icons/play';
	import Check from '@lucide/svelte/icons/check';
	import Search from '@lucide/svelte/icons/search';
	import SettingsIcon from '@lucide/svelte/icons/settings-2';

	let { tab }: { tab: 'storage' | 'trash' | 'cleanup' } = $props();
	let data = $state.raw<Inventory>(),
		config = $state<Settings>(),
		busy = $state(false),
		progressLabel = $state(''),
		message = $state(''),
		error = $state('');
	let query = $state(''),
		kind = $state(''),
		age = $state(0),
		sort = $state('size'),
		group = $state<'project' | 'asset' | 'version'>('project');
	let pendingVersion = $state.raw<StorageRow>();
	let selection = $state<string[]>([]),
		confirm = $state<'trash-version' | 'trash' | 'purge' | 'restore' | 'cache' | 'run' | ''>('');
	let preview = $state.raw<{ token: string; report: Inventory; policy: string }>();
	let body: HTMLDivElement;
	let scope = $state<Target | null>(null);
	const admin = <T = unknown,>(action: string, params: object = {}) =>
		api<T>('POST', '/api/storage', { action, ...params });
	const changed = $derived(JSON.stringify(config) !== JSON.stringify(data?.policy));
	const valid = $derived(preview && JSON.stringify(config) === preview.policy ? preview : null);
	const validNumbers = $derived(
		config &&
			[config.limitGB, config.cacheGB, config.freeGB, config.warning, config.days, config.trashDays].every(
				(v) => Number.isFinite(v) && v >= 0
			) &&
			Number.isInteger(config.days) &&
			Number.isInteger(config.trashDays) &&
			config.days >= 1 &&
			config.days <= 36500 &&
			config.trashDays >= 1 &&
			config.trashDays <= 36500 &&
			config.warning >= 1 &&
			config.warning <= 100
	);
	const needsPreview = $derived(
		config &&
			data &&
			(config.cleanup || config.purge) &&
			(config.cleanup !== data.policy.cleanup ||
				config.purge !== data.policy.purge ||
				config.inactive !== data.policy.inactive ||
				config.days !== data.policy.days ||
				config.trashDays !== data.policy.trashDays)
	);
	const categories = [
		{ key: 'media', text: 'Media', color: 'var(--iris)' },
		{ key: 'previews', text: 'Previews', color: '#9f9f9f' },
		{ key: 'trash', text: 'Trash', color: '#a6a6a6' },
		{ key: 'temporary', text: 'Temporary', color: '#898989' },
		{ key: 'records', text: 'Records', color: 'var(--hint)' }
	] as const;
	type Row = {
		id: string;
		target: Target;
		name: string;
		detail: string;
		bytes: number;
		last: number;
		keep: boolean;
		protectedBy: string;
		open: number;
		comments: number;
		versions: StorageRow[];
		skip: string;
		due: number | null;
	};
	const rows = $derived.by(() => {
		if (!data) return [];
		const map = new Map<string, Row>();
		for (const v of data.rows) {
			if (
				scope &&
				(v.pid !== scope.pid || (scope.aid && scope.aid !== v.aid) || (scope.v && scope.v !== v.v))
			)
				continue;
			const project = group === 'project',
				asset = group === 'asset';
			const id = project ? v.pid : asset ? v.pid + '/' + v.aid : v.key;
			if (!map.has(id))
				map.set(id, {
					id,
					target: project
						? { pid: v.pid }
						: asset
							? { pid: v.pid, aid: v.aid }
							: { pid: v.pid, aid: v.aid, v: v.v },
					name: project ? v.project : asset ? v.asset : v.asset + ' · v' + v.v,
					detail: project
						? ''
						: asset
							? v.project
							: v.project + ' / ' + v.name + (v.linked ? v.recoveryCopy ? ' · linked with backup' : ' · linked' : ''),
					bytes: 0,
					last: 0,
					keep: project ? v.projectKeep : asset ? v.assetKeep : v.keep,
					protectedBy: v.projectKeep
						? 'project'
						: !project && v.assetKeep
							? 'asset'
							: !project && !asset && v.keep
								? 'version'
								: '',
					open: 0,
					comments: 0,
					versions: [],
					skip: project ? data.projects.find((p) => p.pid === v.pid)?.skip || '' : asset ? '' : v.skip,
					due: project ? v.projectDue : asset ? null : v.due
				});
			const row = map.get(id)!;
			row.versions.push(v);
			row.bytes += v.bytes;
			row.comments += v.comments;
			row.open += v.open;
			row.last = Math.max(row.last, v.last || 0);
		}
		for (const p of data.projects) {
			if (group === 'project' && !map.has(p.pid) && (!scope || scope.pid === p.pid))
				map.set(p.pid, {
					id: p.pid,
					target: { pid: p.pid },
					name: p.title,
					detail: '',
					bytes: 0,
					last: 0,
					keep: p.keep,
					protectedBy: p.keep ? 'project' : '',
					open: 0,
					comments: 0,
					versions: [],
					skip: p.skip,
					due: p.due
				});
		}
		return [...map.values()]
			.filter(
				(row) =>
					(!kind || row.versions.some((v) => v.kind === kind)) &&
					(!age || row.last <= Date.now() - age * 86400000) &&
					(row.name + ' ' + row.detail).toLowerCase().includes(query.trim().toLowerCase())
			)
			.sort((a, b) =>
				sort === 'size'
					? b.bytes - a.bytes
					: sort === 'age'
						? a.last - b.last
						: a.name.localeCompare(b.name)
			);
	});
	const selected = $derived(rows.filter((r) => selection.includes(r.id)));
	const selectedVersions = $derived(selected.flatMap((row) => row.versions));
	const count = (n: number, noun: string) => n + ' ' + noun + (n === 1 ? '' : 's');
	const trashed = $derived(data?.trash.filter((r) => selection.includes(r.id)) || []);
	const candidates = $derived(valid?.report.rows.filter((r) => r.eligible || r.whole) || []);
	const expiring = $derived(valid?.report.trash.filter((r) => r.eligible) || []);
	const projectSelection = $derived(group === 'project' && !scope?.aid);
	const projectTrash = $derived(data?.trash.filter((t) => t.whole) || []);
	const retiring = $derived(valid?.report.projects.filter((p) => p.eligible) || []);
	const canRemove = (row: Row) => !row.protectedBy && !row.versions.some((v) => !!v.protectedBy);
	const nextGroup = (g: typeof group) => {
		group = g;
		selection = [];
		scope = null;
	};
	const toggle = (id: string) =>
		(selection = selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id]);
	const fmt = (t: number | null) => stamp(t);
	async function run(fn: () => Promise<void>, label = '') {
		if (busy) return;
		busy = true;
		progressLabel = label;
		error = '';
		message = '';
		try {
			await fn();
		} catch (e) {
			error = errorText(e);
		} finally {
			busy = false;
			progressLabel = '';
		}
	}
	async function refresh(reset = true) {
		const next = await api<Inventory>('GET', '/api/storage');
		data = next;
		if (reset) config = { ...next.policy };
		selection = [];
		confirm = '';
		preview = undefined;
	}
	async function storageUpdated(text: string) {
		app.generation++;
		await refresh(false);
		message = text;
		await invalidateAll();
	}
	function focusProject(pid: string) {
		nextGroup('project');
		scope = { pid };
		query = kind = '';
		age = 0;
		body?.parentElement?.scrollTo(0, 0);
	}
	function showScope() {
		scope = app.destination;
		if (scope) {
			group = scope.v ? 'version' : scope.aid ? 'asset' : 'project';
			selection = [];
		}
	}
	onMount(() =>
		run(async () => {
			await refresh();
			showScope();
		})
	);
	$effect(() => {
		void tab;
		untrack(() => {
			selection = [];
			confirm = '';
			query = '';
			kind = '';
			age = 0;
			error = '';
			message = '';
			showScope();
			body?.parentElement?.scrollTo(0, 0);
		});
	});
	async function inspect() {
		const r = await admin<{ token: string; report: Inventory }>('preview', { options: config });
		preview = { ...r, policy: JSON.stringify(config) };
	}
	async function save() {
		await admin('save', { options: config, token: valid?.token });
		app.generation++;
		await refresh();
		message = 'Library settings saved';
	}
	async function execute() {
		const task = confirm;
		if (task === 'trash-version') {
			if (!pendingVersion) return;
			const { pid, aid, v, rev } = pendingVersion;
			await admin(task, { target: { pid, aid, v, rev } });
			message = 'V' + v + ' moved to Trash. Restore it from Settings > Trash.';
		} else if (task === 'run') {
			const result = await admin<Inventory['log'][number]>('run', { token: valid?.token });
			message = `${result.moved.length} moved to Trash · ${result.skipped.length} skipped · ${bytes(result.freed)} freed`;
			error = result.errors.join(' · ');
		} else if (task === 'cache') {
			const result = await admin<{ freed: number }>('cache');
			message = bytes(result.freed) + ' freed from cache';
		} else {
			if (task === 'trash' && (!projectSelection || selected.some((r) => r.target.aid || !canRemove(r)))) return;
			if (task === 'purge' && trashed.some((t) => !t.manualPurge)) return;
			const items = task === 'trash'
				? selected.map((r) => ({ ...r.target, rev: data!.projects.find((p) => p.pid === r.id)?.rev }))
				: trashed.map((r) => r.id);
			const result = await admin<{ done: number; failures: string[]; freed: number }>(task, {
				items,
				confirm: task === 'purge' ? 'permanently-delete' : undefined
			});
			message = `${result.done} ${task === 'trash' ? 'moved to Trash' : task === 'restore' ? 'restored' : 'deleted · ' + bytes(result.freed) + ' freed'}`;
			error = result.failures.join(' · ');
		}
		app.generation++;
		await refresh(!changed);
		const { pid, aid } = page.params;
		if (pid && !data?.projects.some((p) => p.pid === pid)) {
			app.dialog = null;
			await goto('/');
		} else if (pid && aid && !data?.rows.some((r) => r.pid === pid && r.aid === aid)) {
			app.dialog = null;
			await goto('/p/' + pid);
		} else await invalidateAll();
	}
	$effect(() => {
		if (confirm || message || error) body?.parentElement?.scrollTo(0, 0);
	});
	const actionTitle = {
		'trash-version': 'Move rejected version to Trash',
		trash: 'Move projects to Trash',
		restore: 'Restore',
		purge: 'Delete permanently',
		cache: 'Clear cache',
		run: 'Run cleanup'
	};
	const dateOf = (v: StorageRow) =>
		v.skip || (!v.last ? 'Unknown' : v.latest ? 'Latest version' : 'Previous version');
</script>

<div bind:this={body} class="storage">
	{#if busy && data}
		<div class="storage-progress">
			<TaskProgress label={progressLabel || (confirm ? actionTitle[confirm] : 'Updating storage')} delay={240} />
		</div>
	{/if}
	{#if message}<div role="status" class="notice"><Check />{message}</div>{/if}
	{#if error}<div role="alert" class="notice danger">
			{error}<Button size="room" variant="secondary" class="btn mini" onclick={() => run(() => refresh())}>
				Refresh
			</Button>
		</div>{/if}
	{#if !data || !config}
		{#if !error}<TaskProgress label="Measuring library" delay={180} />{/if}
	{:else if confirm}
		<div class="confirmation">
			<h2>{actionTitle[confirm]}?</h2>
			{#if confirm === 'trash-version' && pendingVersion}
				<h3>{pendingVersion.project} / {pendingVersion.asset} / V{pendingVersion.v}</h3>
				<p>{pendingVersion.name}</p>
				<p>Only this version and its {count(pendingVersion.comments, 'note')} will move to Trash.
					You can restore them together. Other versions and linked originals stay in place.</p>
			{:else if confirm === 'trash'}
				<p>These projects, their snapshots and feedback will move to Trash. Original files stay in place.</p>
				<p class="fine">
					Moving to Trash frees 0 B. Permanent deletion could later free {bytes(
						reclaimable(data, selectedVersions)
					)} of media and previews. Shared files stay until the last copy is removed.
				</p>
				{#each selected as row}
					<h3>{row.name} · {bytes(row.bytes)} total · {count(row.comments, 'note')}</h3>
					{#each row.versions as v}<p class="fine">
							<MediaIcon kind={v.kind as Kind} filename={v.name} small /> v{v.v} · {v.name} · {STATUS[
								v.status as Status
							]} · {v.open} open {v.linked ? v.recoveryCopy ? '· linked with backup' : '· link only' : ''}
						</p>{/each}
				{/each}
				{#if data.policy.purge}<p class="danger">
						Automatic deletion after {data.policy.trashDays} days in Trash.
					</p>{/if}
			{:else if confirm === 'cache'}
				<p>
					Remove unused posters, tiles, waveforms and playback copies from this library. Original media and review records stay intact. Up
					to {bytes(data.cache.reclaimable)} can be freed.
				</p>
			{:else if confirm === 'run'}
				<p>
					Move {retiring.length} inactive projects to Trash and permanently delete {expiring.length} expired
					Trash entries. Newly active reviews will be skipped.
				</p>
				{#each retiring as p}<p class="fine">
						{p.title} · {bytes(p.bytes)}
					</p>{/each}
				{#each expiring as item}<p class="danger">
						{item.title} · {item.comments} notes · {bytes(item.reclaim)} · {item.names.join(', ')}
					</p>{/each}
			{:else}
				{#if confirm === 'purge'}<p>
						This permanently removes the selected reviews, snapshots, notes and replies. It cannot be undone.
						External source files stay in place.
					</p>
					<p class="fine">
						{bytes(reclaimable(data, [], trashed))} reclaimable across this selection. Shared files still
						in use are excluded.
					</p>{/if}
				{#each trashed as item}
					<h3>{item.title} · {bytes(item.bytes)} total · {count(item.comments, 'note')}</h3>
					{#each item.names as name}<p class="fine">{name}</p>{/each}
				{/each}
			{/if}
			<div class="buttons sticky-bar">
				<Button size="room" variant="secondary" class="btn" disabled={busy} onclick={() => (confirm = '')}>
					Cancel
				</Button>
				<Button
					size="room"
					variant="default"
					class={'action' +
						(confirm === 'purge' || confirm === 'trash-version' || confirm === 'trash' || (confirm === 'run' && !!expiring.length)
							? ' danger'
							: '')}
					disabled={busy}
					onclick={() => run(execute)}
				>
					{busy ? 'Working…' : actionTitle[confirm]}
				</Button>
			</div>
		</div>
	{:else}
		{@const used = data.used}
		{@const limit = data.policy.limitGB * 1e9}
		<div class="line">
			<h2>{tab === 'storage' ? 'Storage' : tab === 'cleanup' ? 'Automatic cleanup' : 'Trash'}</h2>
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Refresh usage"
				aria-label="Refresh usage"
				disabled={busy}
				onclick={() => run(() => refresh(false))}
			>
				<Refresh />
			</Button>
		</div>
		{#if tab === 'storage'}
			<p class="fine path"><HardDrive />{data.root}</p>
			<div class="usage">
				<div class="line">
					<div><strong>{bytes(used)}</strong> {limit ? 'of ' + bytes(limit) : 'used'}</div>
					<span class="fine">{bytes(data.free)} free on drive</span>
				</div>
				<Progress
					class="track"
					aria-label="Storage in use"
					aria-valuetext={bytes(used) + ' used'}
					value={used}
					max={Math.max(used, limit, 1)}
					segments={categories.map((c) => ({ color: c.color, value: data!.bytes[c.key] }))}
				/>
				<div class="legend">
					{#each categories as category}<span>
							<i style:background={category.color}></i>{category.text}
							<b>{bytes(data.bytes[category.key])}</b>
						</span>{/each}
				</div>
				{#if limit}<p class="fine" class:danger={used >= limit} class:warning={used < limit && (used / limit) * 100 >= data.policy.warning}>
						{used >= limit
							? 'Limit reached. New copies are paused.'
							: ((used / limit) * 100 >= data.policy.warning ? 'Approaching limit. ' : '') +
								bytes(limit - used) + ' remaining in the library'}
					</p>{/if}
				{#if data.reserved}<p class="fine">{bytes(data.reserved)} reserved for active imports</p>{/if}
			</div>
			<div class="group-box">
				<h3>Drive cache</h3>
				{#if data.cache.unknown}
					<p role="alert">Cache accounting unavailable. Playing originals.</p>
				{:else}
					{@const c = data.cache}
					<Progress value={Math.min(100,100*(c.used+c.reserved)/Math.max(1,c.limit))} aria-label="Drive cache" />
					<p class="fine">{bytes(c.used)} used / {bytes(c.limit)} limit · {bytes(c.reserved)} reserved · {bytes(c.remaining)} remaining</p>
					<p class="fine">{bytes(c.proxies)} playback · {bytes(c.other)} other · {bytes(c.reclaimable)} reclaimable here</p>
					{#if c.over}<p role="alert">Over budget by {bytes(c.over)}. New cache writes paused.</p>{/if}
				{/if}
			</div>
			<Disclosure class="prefs" expand={changed}>
				{#snippet title()}<SettingsIcon />Import and storage limits
					<span class="fine">{config?.mode === 'copy' ? 'Snapshot' : 'Link in place'}</span>{/snippet}
				<div class="group-box">
					<Label class="setting">
						Default for local imports<Choice
							label="Default for local imports"
							bind:value={config.mode}
							options={modeOptions}
						/>
					</Label>
					<div class="fine">
						Links read your original in place. Use a separate filename for each cut. A snapshot stores a full copy.
					</div>
					{#if data.projects.length}
						<Disclosure class="project-mode">
							{#snippet title()}Per-project defaults{/snippet}
							{#each data.projects as p}
								<Label class="setting">
									{p.title}
									<Choice
										label={p.title + ' import mode'}
										value={p.mode}
										options={[['', 'Library default'], ...modeOptions]}
										disabled={busy}
										onchange={(mode) =>
											run(async () => {
												await admin('mode', { pid: p.pid, mode });
												await refresh(false);
												message = 'Import preference saved';
											})}
									/>
								</Label>
							{/each}
						</Disclosure>
					{/if}
					<Label class="setting">
						Maximum library size (GB)<Input
							class="field"
							type="number"
							min="0"
							step=".1"
							bind:value={config.limitGB}
						/>
					</Label>
					<Label class="setting">
						Playback<Choice label="Playback" bind:value={config.playback} options={[['auto','Auto'],['original','Original only']]} />
					</Label>
					<Label class="setting">Disk caching<Switch bind:checked={config.cacheEnabled} /></Label>
					<Label class="setting">
						Cache budget (GB)<Input max="10"
							class="field"
							type="number"
							min="0"
							step=".1"
							bind:value={config.cacheGB}
						/>
					</Label>
					<Label class="setting">
						Keep drive space free (GB)<Input
							class="field"
							type="number"
							min="0"
							step=".1"
							bind:value={config.freeGB}
						/>
					</Label>
					<Label class="setting">
						Warn at<Range
							label="Warning threshold"
							min={1}
							bind:value={config.warning}
							format={volumeLabel}
						/>
					</Label>
					<p class="fine">
						A library limit of 0 GB disables that quota. Cache is shared across this drive, up to 10 GB.
						A cache limit of 0 resets to 10 GB. Turn off disk caching to stop new writes. Cache keeps at least 2 GB free.
					</p>
					<div class="buttons">
						<Button
							size="room"
							variant="secondary"
							class="btn"
							disabled={busy || !data.cache.reclaimable}
							onclick={() => (confirm = 'cache')}
						>
							Clear unused cache / {bytes(data.cache.reclaimable)}
						</Button>
						<Button
							size="room"
							variant="default"
							class="action"
							disabled={busy || !validNumbers || !changed || !!needsPreview}
							onclick={() => run(save)}
						>
							Save settings
						</Button>
					</div>
				</div>
			</Disclosure>
			<div class="line">
				<h3>{scope ? scope.aid ? 'Selected item' : 'Project storage' : 'Manage library'}</h3>
				{#if scope}<Button
						size="room"
						variant="secondary"
						class="btn mini"
						onclick={() => nextGroup('project')}
					>
						Show all
					</Button>
				{:else}<Segments
						label="Group storage by"
						value={group}
						onchange={(g) => nextGroup(g as typeof group)}
					>
						{#each ['project', 'asset', 'version'] as g}
							<Segment value={g}>{g[0].toUpperCase() + g.slice(1)}s</Segment>
						{/each}
					</Segments>{/if}
			</div>
			{#if scope && projectSelection}
				{@const project = data.projects.find((p) => p.pid === scope?.pid)}
				{#if project}
					{#key project.pid + '/' + project.rev}
						<Originals {project} versions={rows[0]?.versions || []} {busy} {run} updated={storageUpdated} />
					{/key}
				{/if}
			{/if}
			{#if !scope}
				<div class="filters">
					<Label class="field">
						<Search class="symbol" /><Input
							type="search"
							aria-label="Search storage"
							placeholder="Search"
							bind:value={query}
						/>
					</Label>
					<Choice label="Filter by media" bind:value={kind} options={kindOptions} media />
					<Choice
						label="Filter by age"
						bind:value={age}
						options={[[0, 'Any age'], ...[7, 30, 60, 90].map((n) => [n, n + '+ days'] as const)]}
					/>
					<Choice
						label="Sort storage"
						bind:value={sort}
						options={[
							['size', 'Largest'],
							['age', 'Oldest'],
							['name', 'Name']
						]}
					/>
				</div>
			{/if}
			{#if projectSelection && !scope}
				<div class="line">
					<Label class="toggler">
							<Checkbox
								checked={!!rows.length &&
									selected.length === rows.filter(canRemove).length &&
									!!selected.length}
								onCheckedChange={(e) => (selection = e ? rows.filter(canRemove).map((r) => r.id) : [])}
							/>Select available
						</Label>
					<Button
						size="room"
						variant="destructive"
						class="btn danger"
						disabled={!selected.length || selected.some((row) => !canRemove(row)) || busy}
						onclick={() => (confirm = 'trash')}
					>
						<Trash />Move projects to Trash {selected.length ? '(' + selected.length + ')' : ''}
					</Button>
				</div>
			{/if}
			<p class="fine">
				Use the project grid to remove individual reviews. In Versions, you can move a rejected version to Trash if another version remains. Originals stay in place. Sizes include previews.
			</p>
			<div class="rows">
				{#each rows as r (r.id)}
					<div class="storage-row">
						<Label>
							{#if projectSelection && !scope}
								<Checkbox
									checked={selection.includes(r.id)}
									disabled={!canRemove(r)}
									onCheckedChange={() => toggle(r.id)}
								/>
							{/if}
							<div>
								<strong>
									{#if r.target.aid && r.versions[0]}<MediaIcon
											kind={r.versions[0].kind as Kind}
											filename={r.target.v ? r.versions[0].name : ''}
											small
										/>
									{/if}{r.name}
								</strong>
								<p class="fine">
									{r.detail}{!r.target.v ? ' · ' + r.versions.length + ' versions' : ''}
								</p>
								<p class="fine">
									{fmt(r.last)} · {r.open} open · {r.protectedBy
										? 'Protected ' + r.protectedBy
										: !canRemove(r)
											? 'Has protected items'
											: r.target.v
												? dateOf(r.versions[0])
												: r.skip || r.comments + ' notes'}
								</p>
							</div>
						</Label>
						<span class="mono">{bytes(r.bytes)}</span>
						{#if r.target.v && r.versions[0]?.canTrashVersion}
							<Button size="room" variant="ghost" class="icon" disabled={busy}
								aria-label={'Move rejected ' + r.name + ' to Trash'} title="Move rejected version to Trash"
								onclick={() => {
									pendingVersion = r.versions[0];
									confirm = 'trash-version';
								}}><Trash /></Button>
						{/if}
						{#if !scope && projectSelection && r.versions.some((v) => v.recoveryCopy || (!v.linked && !v.protectedBy))}
							<Button size="room" variant="ghost" class="icon" disabled={busy}
								aria-label={'Manage originals for ' + r.name} title="Manage originals"
								onclick={() => focusProject(r.id)}><FolderSearch /></Button>
						{/if}
						<Button
							size="room"
							variant="ghost"
							class="icon"
							aria-label={r.keep ? 'Remove protection' : 'Protect ' + r.name}
							title={r.keep ? 'Remove protection' : 'Protect from deletion'}
							aria-pressed={r.keep}
							disabled={busy || (!r.keep && !!r.protectedBy)}
							onclick={() =>
								run(async () => {
									await protect(r.target, !r.keep);
									await refresh(false);
									showScope();
								})}
						>
							{#if r.keep || r.protectedBy}<Lock />{:else}<Shield />{/if}
						</Button>
					</div>
				{:else}<p class="fine">No matching items.</p>{/each}
			</div>
		{:else if tab === 'cleanup'}
			<p class="fine">Preview exact dates before enabling a rule. Checks run daily and on server startup.</p>
			<div class="group-box">
				<Label class="setting toggler">
					Move inactive projects to Trash<Switch checked={config.inactive} onCheckedChange={(value) => {
						if (config) { config.inactive = value; if (!value) config.cleanup = false; }
					}} />
				</Label>
				<Label class="setting">
					Days without review activity<Input
						class="field"
						type="number"
						min="1"
						max="36500"
						bind:value={config.days}
					/>
				</Label>
				<Label class="setting toggler">
					Run project cleanup daily<Switch disabled={!config.inactive} bind:checked={config.cleanup} />
				</Label>
				<Label class="setting toggler">
					Permanently delete future trashed projects<Switch bind:checked={config.purge} />
				</Label>
				<Label class="setting">
					Days to keep in Trash<Input
						class="field"
						type="number"
						min="1"
						max="36500"
						bind:value={config.trashDays}
					/>
				</Label>
			</div>
			<p class="fine">
				Moving to Trash frees no space. {config.purge
					? 'With both rules active, space is freed after at least ' +
						(Number(config.days) + Number(config.trashDays)) +
						' days.'
					: 'Trash stays on disk until you permanently remove it.'} Existing Trash stays excluded on first opt-in.
			</p>
			<p class="fine">
				Cleanup skips projects with protected items, recovery copies, approvals, attached references,
				open notes, active reviews or imports. Opening a file does not reset its age.
			</p>
			<div class="buttons">
				<Button
					size="room"
					variant="secondary"
					class="btn"
					disabled={!validNumbers || busy}
					onclick={() => run(inspect)}
				>
					<Clock />Preview cleanup
				</Button>
				<Button
					size="room"
					variant="default"
					class="action"
					disabled={busy || !validNumbers || !changed || !!(needsPreview && !valid)}
					onclick={() => run(save)}
				>
					Save policy
				</Button>
			</div>
			{#if valid}
				<h3>Cleanup preview</h3>
				<p>{retiring.length} projects to Trash · {expiring.length} permanent removals</p>
				<p class="fine">
					{bytes(
						reclaimable(valid.report, candidates, expiring) - reclaimable(valid.report, [], expiring)
					)} potentially reclaimable later · {bytes(reclaimable(valid.report, [], expiring))} reclaimable now
				</p>
				{#if !config.cleanup}<p class="fine">Scheduling is off. Run now applies this preview once.</p>{/if}
				{#if changed}<p class="fine">Save this policy and preview again before running it manually.</p>{/if}
				<Button
					size="room"
					variant="secondary"
					class="btn"
					disabled={busy || changed || (!candidates.length && !expiring.length)}
					onclick={() => (confirm = 'run')}
				>
					<Play />Run now
				</Button>
				<div class="rows">
					{#each expiring as r}<div class="fine danger">
							{r.title} · Delete permanently · {fmt(r.due)}
						</div>{/each}
					{#each valid.report.rows as v}
						{@const due = config.inactive ? v.projectDue : null}
						<div class="storage-row">
							<div>
								<strong>
									<MediaIcon kind={v.kind as Kind} filename={v.name} small />
									{v.project} / {v.asset} · v{v.v}
								</strong>
								<p class="fine">
									{v.whole
										? 'Entire project to Trash'
										: v.skip || (!due ? 'Keep' : 'Not due yet')}
									{#if due}
										· Trash {fmt(due)}{#if config.purge}
											· Delete from {fmt(
												Math.max(Date.now(), due) + config.trashDays * 86400000
											)}{/if}{/if}
								</p>
							</div>
							<span class="mono">{bytes(v.bytes)}</span>
						</div>
					{/each}
				</div>
			{/if}
			<h3>Recent activity</h3>
			{#each data.log as evt}
				<Disclosure class="prefs">
					{#snippet title()}{new Date(evt.time).toLocaleString()} · {evt.moved.length} moved · {evt.purged
							.length} purged · {bytes(evt.freed)} freed{/snippet}
					{#each [...evt.moved, ...evt.purged, ...evt.skipped, ...evt.errors] as entry}<p class="fine">
							{entry}
						</p>{/each}
				</Disclosure>
			{:else}<p class="fine">No cleanup runs yet.</p>{/each}
		{:else}
			<p class="fine">
				{bytes(data.bytes.trash)} on disk. You can restore projects, assets and individual versions. Individual versions are restore-only.
			</p>
			<div class="buttons">
				<Button
					size="room"
					variant="secondary"
					class="btn"
					disabled={busy || !trashed.length || trashed.some((t) => t.legacy || t.phase === 'purging')}
					onclick={() => (confirm = 'restore')}
				>
					<Undo />Restore
				</Button>
				<Button
					size="room"
					variant="destructive"
					class="btn danger"
					disabled={busy || !trashed.length || trashed.some((t) => !t.manualPurge)}
					onclick={() => (confirm = 'purge')}
				>
					Delete permanently
				</Button>
				<Button
					size="room"
					variant="destructive"
					class="btn danger"
					disabled={busy || !projectTrash.length}
					onclick={() => {
						selection = projectTrash.map((i) => i.id);
						confirm = 'purge';
					}}
				>
					Delete all trashed projects
				</Button>
			</div>
			<div class="rows">
				{#each data.trash as t}
					<div class="storage-row">
						<Label>
							<Checkbox checked={selection.includes(t.id)} onCheckedChange={() => toggle(t.id)} />
							<div>
								<strong>{t.title}</strong>
								<p class="fine">
									{t.project} · {count(t.names.length, 'version')} · {count(t.comments, 'note')} · {fmt(
										t.date
									)}
								</p>
								<p class="fine">
									{t.legacy
										? 'Legacy entry. Restore manually from the data folder.'
										: !t.manualPurge ? 'Earlier review · restore only' : t.phase === 'purging'
											? 'Deletion interrupted. Retry permanent deletion.'
											: t.due
												? 'Permanent deletion ' + fmt(t.due)
												: 'Kept until removed'}
								</p>
							</div>
						</Label>
						<span class="mono reclaim" title={bytes(t.bytes) + ' including shared files'}>
							{bytes(t.reclaim)}<small class="fine">reclaimable alone</small>
						</span>
					</div>
				{:else}<div class="fine"><Layers class="symbol" /> Trash is empty.</div>{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.fine.warning { color: var(--amber); }
	.storage-progress {
		position: sticky;
		top: 0;
		height: 0;
		z-index: 4;
		pointer-events: none;
	}
	.storage-progress :global(.task) {
		padding: 8px 10px;
		border-radius: 5px;
		background: var(--lift);
		box-shadow: var(--fade);
	}
	.reclaim {
		text-align: right;
	}
	.reclaim small {
		display: block;
		font-family: var(--font-sans);
		font-size: 10px;
	}
	.storage {
		font-size: 13px;
		line-height: 1.5;
	}
	.line,
	.buttons,
	.filters,
	.legend,
	.path,
	.notice,
	.storage-row,
	.storage-row :global(label) {
		display: flex;
		align-items: center;
		gap: 9px;
	}
	.line,
	.storage-row {
		justify-content: space-between;
	}
	.line,
	.buttons,
	.filters,
	.legend {
		flex-wrap: wrap;
	}
	.buttons,
	.filters,
	.rows {
		margin: 14px 0;
	}
	.filters :global(.field) {
		flex: 1;
		min-width: 120px;
	}
	.filters :global(.pick) {
		flex: auto;
	}
	.storage-row {
		padding: 11px 0;
		border-bottom: 1px solid var(--edge);
		overflow-wrap: anywhere;
	}
	.storage-row :global(label) {
		cursor: pointer;
		flex: 1;
		min-width: 0;
		gap: 14px;
	}
	.storage-row span {
		white-space: nowrap;
	}
	.storage-row div {
		min-width: 0;
	}
	.storage-row strong {
		font-weight: 570;
	}
	.notice {
		border-radius: 6px;
		background: var(--tint);
		padding: 12px;
		margin: 0 0 12px;
		overflow-wrap: anywhere;
	}
	.path {
		overflow-wrap: anywhere;
	}
	.path :global(svg),
	.notice :global(svg) {
		width: 17px;
		height: 17px;
		flex: none;
	}
	.usage {
		padding: 18px 0;
	}
	.usage strong {
		font-size: 24px;
		letter-spacing: -0.04em;
	}
	.storage :global(.track) {
		display: flex;
		border-radius: 5px;
		overflow: hidden;
		height: 12px;
		margin: 10px 0 14px;
		background: var(--well);
	}
	.legend {
		gap: 7px 17px;
		font-size: 11px;
		color: var(--second);
		margin-bottom: 8px;
	}
	.legend i {
		display: inline-block;
		height: 8px;
		width: 8px;
		border-radius: 50%;
		margin-right: 5px;
	}
	.legend b {
		font-weight: 540;
		color: var(--ink);
	}
	:global(.disclosure.prefs) {
		border-top: 1px solid var(--edge);
		border-bottom: 1px solid var(--edge);
	}
	.storage :global(.field[type='number']) {
		width: 110px;
	}
	.group-box .fine {
		padding-bottom: 12px;
	}
	.sticky-bar {
		position: sticky;
		bottom: -1px;
		background: var(--paper);
		padding: 12px 0;
	}
	.confirmation p {
		margin: 8px 0;
		overflow-wrap: anywhere;
	}
	.confirmation h2 {
		margin-bottom: 18px;
	}
</style>
