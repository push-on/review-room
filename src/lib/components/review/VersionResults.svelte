<script lang="ts">
	import StatusIcon from '../app/StatusIcon.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import { kindOf } from '#lib/types.js';
	import * as Command from '#lib/components/ui/command/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { matchesVersion } from '#lib/version-search.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { toast } from '#lib/client/notices.js';
	import { api, errorText, stamp, STATUS } from '#lib/client/util.js';
	import Comment from '@lucide/svelte/icons/message-square';
	import Check from '@lucide/svelte/icons/check';
	let {
		r,
		current,
		exclude,
		select
	}: { r: Review; current?: number; exclude?: number; select: (n: number) => void } = $props();
	let input = $state<HTMLInputElement | null>(null);
	export function focus() {
		input?.focus({ preventScroll: true });
	}
	let onlyOpen = $state(false);
	let search = $state('');
	let hidden = $state(false);
	let selected = $state<number[]>([]);
	let busy = $state(false);
	let failure = $state('');
	type Plan = ReturnType<typeof import('#lib/server/retention.js').trashVersions>;
	let plan = $state.raw<Plan>();
	const manage = $derived(r.owner && current !== undefined && !r.comparing);
	const choices = $derived([...r.asset.versions].reverse().filter(v =>
		v.n !== exclude && (!onlyOpen || r.openByVersion.has(v.n)) && (!hidden || v.status !== 'rejected') &&
		matchesVersion(v, STATUS[v.status], search, stamp(Date.parse(v.created)))
	));
	const rejected = $derived(choices.filter(v => v.status === 'rejected').map(v => v.n));
	$effect(() => {
		void r.pid; void r.aid; void search; void hidden; void onlyOpen;
		selected = [];
		plan = undefined;
		failure = '';
	});
	const visible = $derived(choices.filter(v => selected.includes(v.n)));
	async function setCover(cover: number | null) {
		if (busy) return;
		busy = true;
		failure = '';
		try {
			await api('PATCH', '/api/projects/' + r.pid + '/assets/' + r.aid, { cover, rev: r.project.rev });
			toast.success(cover === null ? 'Grid will use the latest version.' : 'Grid cover set to V' + cover);
		} catch (e) { failure = errorText(e); }
		finally { busy = false; }
	}
	async function review(dry_run: boolean) {
		if (busy || !visible.length || (!dry_run && (!plan?.ok || plan.rev !== r.project.rev))) return;
		const items = dry_run ? visible.map(v => ({asset:r.aid, version:v.n})) :
			plan!.targets.map(({asset,version}) => ({asset,version}));
		const rev = dry_run ? r.project.rev : plan!.rev;
		busy = true;
		failure = '';
		try {
			const result = await api<Plan>('POST', '/api/storage', {
				action:'trash-versions', project:r.pid, rev, items, dry_run
			});
			if (dry_run || !result.ok) plan = result;
			else {
				selected = [];
				plan = undefined;
				toast.success('Moved to Trash. Restore versions in Settings > Trash.');
			}
		} catch (e) { failure = errorText(e); }
		finally { busy = false; }
	}
</script>

{#if failure}<p role="alert">{failure}</p>{/if}
{#if plan}
	<section class="preview" aria-label="Confirm version removal">
		<strong>{r.asset.title}</strong>
		<p>These versions and their feedback will move to recoverable Trash.</p>
		{#each plan.targets as target}
			<b>V{target.version} / {target.comments.length} comments</b>
			{#each target.comments as c}
				<p>{r.project.comments.find(note => note.id === c.id)?.text || c.id} ({c.replies} replies)</p>
			{/each}
		{/each}
		{#each plan.blockers as reason}<p role="alert">{reason}</p>{/each}
		{#if plan.rev !== r.project.rev}<p role="alert">Project changed. Cancel and check the selection again.</p>{/if}
		<div class="controls">
			<Button size="room" class="btn mini" variant="secondary" disabled={busy} onclick={() => plan = undefined}>Cancel</Button>
			<Button size="room" class="btn mini danger" disabled={busy || !plan.ok || plan.rev !== r.project.rev}
				onclick={() => review(false)}>Confirm move to Trash</Button>
		</div>
	</section>
{:else}
<Command.Root class="version-command" label="Search versions" shouldFilter={false} loop>
	<Command.Input bind:ref={input} bind:value={search} disabled={busy} aria-label="Search versions" placeholder="Version, status, date or filename" />
	<div class="controls">
		<Label class="open-only">
			<Checkbox bind:checked={onlyOpen} disabled={busy} aria-label="Only versions with open comments" />
			Open comments only
		</Label>
		<Label class="open-only">
			<Checkbox bind:checked={hidden} disabled={busy} aria-label="Hide rejected" />
			Hide rejected
		</Label>
	</div>
	{#if manage}
		<div class="controls">
			<Button size="room" class="btn mini" variant="secondary" disabled={busy || !rejected.length}
				onclick={() => selected = [...rejected]}>Select rejected</Button>
			<Button size="room" class="btn mini" variant="secondary" disabled={busy || !visible.length}
				onclick={() => review(true)}>Move selected to Trash ({visible.length})</Button>
		</div>
	{/if}
	<Command.List class="version-options">
		{#if !choices.length}<p class="fine">No matching versions</p>{/if}
		{#each choices as version (version.n)}
			{@const count = r.openByVersion.get(version.n) || 0}
			<div class="version-row">
			{#if manage}
				<Label class="pick-version">
					<Checkbox checked={selected.includes(version.n)} aria-label={'Select V' + version.n} disabled={busy}
						onCheckedChange={(on) => selected = on ? [...selected, version.n] : selected.filter(n => n !== version.n)} />
				</Label>
			{/if}
			<Command.Item
				value={'v' + version.n}
				class={'version-option' + (version.n === current ? ' active' : '')}
				onSelect={() => select(version.n)}
				title={version.name}
				aria-label={'v' +
					version.n +
					' · ' +
					STATUS[version.status] +
					' · ' +
					version.name +
					(count ? ' · ' + count + ' open' : '')}
			>
				<MediaIcon kind={kindOf(version)} filename={version.name} format />
				<b>v{version.n}</b>
				{#if r.asset.cover === version.n}<span class="cover">Cover</span>{/if}
				<span class="info">
					<span class="cut">{version.summary || version.name}</span>
					<span class="meta">
						<StatusIcon status={version.status} />{STATUS[version.status]} · {stamp(
							Date.parse(version.created)
						)}
					</span>
				</span>
				{#if count}<span class="open-count" title={count + ' open comments'}><Comment />{count}</span>{/if}
				{#if current === version.n}<span class="check"><Check /></span>{/if}
			</Command.Item>
			</div>
		{/each}
	</Command.List>
</Command.Root>
{#if manage && current !== undefined}
	<div class="controls">
		{#if r.asset.cover !== current}
			<Button size="room" class="btn mini" variant="ghost" disabled={busy} onclick={() => setCover(current!)}>
				Set V{current} as cover
			</Button>
		{/if}
		{#if r.asset.cover}
			<Button size="room" class="btn mini" variant="ghost" disabled={busy} onclick={() => setCover(null)}>
				Clear cover (V{r.asset.cover})
			</Button>
		{/if}
	</div>
{/if}
{/if}

<style>
	.cover { color:var(--iris); font-size:11px; }
	.controls, .version-row { display:flex; align-items:center; gap:4px; }
	.controls { flex-wrap:wrap; justify-content:space-between; }
	.preview { padding:8px; overflow:auto; font-size:13px; overflow-wrap:anywhere; }
	.preview p { margin:6px 0; color:var(--second); }
	[role='alert'] { color:var(--danger); font-size:13px; }
	.version-row :global(.pick-version) { min-width:32px; min-height:42px; justify-content:center; cursor:pointer; }
	.version-row :global(.version-option) { min-width:0; flex:1; }

	:global(.version-command[data-slot='command']) {
		height: auto;
		max-height: 100%;
		min-height: 0;
		background: transparent;
		padding: 0;
		gap: 4px;
	}
	:global(.version-command [data-slot='command-input-wrapper']) {
		padding: 3px;
	}
	:global(.version-command [data-slot='input-group']) {
		background: var(--well);
		height: 35px;
		border-color: transparent;
		color: var(--ink);
	}
	:global(.version-command [data-slot='input-group']:focus-within) {
		background-color: var(--tint);
	}
	:global(.version-command [data-slot='input-group'] input) {
		outline: none;
		font-size: 13px;
		color: var(--ink);
		min-width: 0;
	}
	:global(.version-command .open-only) {
		display: flex;
		gap: 8px;
		align-items: center;
		color: var(--second);
		padding: 7px 4px;
		font-size: 12px;
		cursor: pointer;
	}
	:global(.version-command .version-options) {
		max-height: min(310px, calc(40dvh * var(--display-scale, 1)));
		overflow-y: auto;
		overscroll-behavior: contain;
		min-height: 0;
	}
	:global(.version-command .version-option) {
		display: flex;
		min-height: 51px;
		align-items: center;
		gap: 8px;
		border-radius: 5px;
		padding: 6px 9px;
		cursor: pointer;
		color: var(--ink);
		font-size: 13px;
	}
	:global(.version-command .version-option[data-selected]) {
		background: var(--hover);
	}
	:global(.version-command .version-option[data-selected='true']) {
		background: var(--tint);
	}
	:global(.version-command .version-option.active) b,
	.check {
		color: var(--iris);
	}
	:global(.version-command .version-option > svg:last-child) {
		display: none;
	}
	b {
		min-width: 24px;
		font-weight: 640;
		font-variant-numeric: tabular-nums;
	}
	.info {
		display: grid;
		flex: 1;
		min-width: 0;
		gap: 1px;
	}
	.meta,
	.open-count,
	.check {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.meta {
		font-size: 11px;
		color: var(--second);
		white-space: nowrap;
		overflow: hidden;
	}
	.open-count {
		font-size: 11px;
		color: var(--amber);
	}
	.open-count :global(svg) {
		width: 13px;
		height: 13px;
	}
	@media (max-height: 460px) {
		:global(.version-command .version-options) {
			max-height: calc(30dvh * var(--display-scale, 1));
		}
	}
</style>
