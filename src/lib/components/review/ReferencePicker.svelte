<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import type { Review, ReferenceSource } from '#lib/client/review.svelte.js';
	import { still, type AttachedReference } from '#lib/types.js';
	import { thumbnail } from '#lib/history.js';
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { toast } from '#lib/client/notices.js';
	import Pin from 'phosphor-svelte/lib/PushPinIcon';
	import PinOff from 'phosphor-svelte/lib/PushPinSlashIcon';
	import Missing from '@lucide/svelte/icons/file-question-mark';
	import { api, media } from '#lib/client/util.js';
	import Menu from '../app/Menu.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import Reference from '../app/ReferenceGlyph.svelte';
	import FilePlus from 'phosphor-svelte/lib/FilePlusIcon';
	import Exit from '@lucide/svelte/icons/panel-right-close';
	import Check from '@lucide/svelte/icons/check';
	let { r }: { r: Review } = $props();
	let file = $state<HTMLInputElement | null>(null);
	let search = $state('');
	let saving = $state(false);
	type Row = {
		key: string;
		title: string;
		source?: ReferenceSource;
		entry?: AttachedReference;
		group: string;
	};
	const results = $derived.by(() => {
		const attached = new Set(r.attachedReferences.map((row) => row.key));
		const recent = new Set(r.recentReferences);
		const rows: Row[] = r.attachedReferences.map((row) => ({ ...row, group: 'Attached references' }));
		const add = (source: ReferenceSource, group: string) =>
			rows.push({ key: source.key, title: source.title, source, group });
		for (const source of r.localReferences) add(source, 'Recent references');
		for (const key of recent) {
			const source = r.findReference(key);
			if (source && !attached.has(key)) add(source, 'Recent references');
		}
		for (const source of r.availableReferences) {
			if (!attached.has(source.key) && !recent.has(source.key)) add(source, 'This project');
		}
		const terms = search.trim().toLowerCase().split(/\s+/);
		return rows.filter(({ title, source, entry, group }) => {
			const version = entry?.version ?? source?.version?.n;
			const text = [
				title,
				source?.version?.name,
				group,
				source ? (source.video ? 'video' : source.version?.pair ? 'image pair' : 'image') : 'unavailable',
				version ? 'v' + version : 'local'
			]
				.join(' ')
				.toLowerCase();
			return terms.every((term) => text.includes(term));
		});
	});
	async function toggle(row: Row, close: () => void) {
		if (!r.owner || saving) return;
		const { source, entry } = row;
		if (!entry && !source?.version) return;
		saving = true;
		try {
			const path = '/api/projects/' + r.pid + '/assets/' + r.aid + '/references';
			if (entry) {
				await api('DELETE', path, { reference_id: entry.id });
				toast.success('Reference detached. Source kept.');
			} else if (source?.version) {
				await api('POST', path, { reference_asset: source.aid, reference_version: source.version.n });
				search = '';
				close();
				toast.success('Reference attached to all versions');
			}
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Could not update the reference.');
		} finally {
			saving = false;
		}
	}
</script>

<Input
	type="file"
	class="hidden"
	aria-label="Choose reference file"
	accept="image/*,video/*"
	bind:ref={file}
	onchange={(e) => {
		const f = e.currentTarget.files?.[0];
		if (f) r.openLocalReference(f);
		e.currentTarget.value = '';
	}}
/>
<Menu label="Reference" class="icon reference-picker" active={!!r.external} width={350}>
	{#snippet trigger()}<Reference />{#if r.attachedReferences.length}<span class="count" aria-hidden="true">
				{r.attachedReferences.length > 9 ? '9+' : r.attachedReferences.length}
			</span>{/if}{/snippet}
	{#snippet children(close)}
		<div class="reference-list">
			<div class="row">
				<strong>Compare with reference</strong>
				{#if r.external}<Button
						size="room"
						variant="ghost"
						class="icon small"
						title="Close reference"
						aria-label="Close reference"
						onclick={() => {
							r.setReference();
							close();
						}}
					>
						<Exit />
					</Button>{/if}
			</div>
			<Button
				size="room"
				variant="ghost"
				class="menu-item local-ref"
				onclick={() => {
					file?.click();
					close();
				}}
			>
				<FilePlus />Open image or video
			</Button>
			<p class="fine">Drop an image or video on the canvas. This tab only. No upload or copy.</p>
			{#if r.owner}
				<Button size="room" variant="ghost" class="menu-item" onclick={() => {
					close();
					app.localRequest = { pid: r.pid, project: r.project.title, referenceFor: r.aid };
				}}>
					<Pin />Pin original across versions
				</Button>
			{/if}
			<Separator class="hr" />
			{#if r.left.pair}
				<Button
					size="room"
					variant="ghost"
					class="menu-item"
					onclick={() => {
						r.setReference();
						close();
					}}
				>
					<MediaIcon kind="pair" small />Paired reference<span class="spacer"
					></span>{#if r.reference}<Check />{/if}
				</Button>
			{/if}
			<Input
				class="field"
				type="search"
				placeholder="Search references or project files"
				aria-label="Search references"
				bind:value={search}
			/>
			<div class="results">
				{#each results as row, i (row.key)}
					{@const item = row.source}
					{@const n = row.entry?.version ?? item?.version?.n}
					{#if row.group !== results[i - 1]?.group}<div class="kicker">{row.group}</div>{/if}
					<div class="source-row">
						<Button
							size="room"
							variant="ghost"
							class={'menu-item source' + (r.external?.key === row.key ? ' chosen' : '')}
							aria-pressed={r.external?.key === row.key}
							disabled={!item}
							onclick={() => {
								if (!item) return;
								r.setReference(item);
								search = '';
								close();
							}}
						>
							{#if item?.version?.poster}<img
									loading="lazy"
									alt=""
									style:background={still(item.version) ? prefs.background : undefined}
									src={media(r.pid, item.aid, thumbnail(item.version))}
								/>{/if}
							<span class="info">
								<span class="cut">{row.title}</span>
								<span class="meta">
									{#if !item}<Missing />v{n} · Unavailable
									{:else}
										<MediaIcon
											kind={item.video ? 'video' : item.version?.pair ? 'pair' : 'image'}
											filename={item.version?.name}
											small
										/>
										{#if item.version}v{n}<span class="cut" title={item.version.name}>
												{item.version.name}
											</span>{:else}Local file{/if}
									{/if}
								</span>
							</span>
							{#if r.external?.key === row.key}<Check />{/if}
						</Button>
						{#if r.owner && n}
							{@const label = (row.entry ? 'Detach ' : 'Attach ') + row.title + ' v' + n}
							<Button
								size="room"
								variant="ghost"
								class="icon small"
								disabled={saving}
								aria-label={label}
								title={row.entry ? 'Detach reference and keep source' : 'Attach to all versions'}
								onclick={() => toggle(row, close)}
							>
								{#if row.entry}<PinOff />{:else}<Pin />{/if}
							</Button>
						{/if}
					</div>
				{:else}
					<p class="fine">
						{search ? 'No matching references' : 'No other images or videos in this project.'}
					</p>
				{/each}
			</div>
		</div>
	{/snippet}
</Menu>

<style>
	:global(.reference-picker) {
		position: relative;
	}
	.count {
		position: absolute;
		right: -1px;
		top: 0;
		font-size: 9px;
		font-weight: 700;
		line-height: 13px;
		background: var(--solid);
		color: white;
		border-radius: 4px;
		min-width: 13px;
		padding: 0 2px;
	}
	.source-row {
		display: flex;
		min-width: 0;
		align-items: center;
		gap: 3px;
	}
	.reference-list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 4px;
		padding: 4px;
	}
	.row,
	.meta {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.row {
		justify-content: space-between;
		padding: 3px 7px;
		font-size: 14px;
	}
	.reference-list :global(.local-ref) {
		color: var(--iris);
		background: var(--tint);
	}
	.reference-list :global(.source) {
		min-width: 0;
		flex: 1;
		min-height: 50px;
		text-align: left;
		white-space: normal;
	}
	.reference-list :global(.field) {
		width: 100%;
		min-height: 34px;
	}
	.results {
		max-height: min(330px, calc(40dvh * var(--display-scale, 1)));
		overflow: auto;
		overscroll-behavior: contain;
	}
	/* Let the popover do the scrolling when there is little room under the header. */
	@media (max-height: 580px) {
		.results {
			max-height: none;
			overflow: visible;
		}
	}
	.info {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 3px;
		min-width: 0;
		flex: 1;
	}
	.meta {
		min-width: 0;
		font-size: 11px;
		color: var(--second);
	}
	@media (max-width: 480px) {
		.source-row :global(.icon.small) {
			width: 40px;
			min-height: 44px;
		}
	}
	img {
		width: 48px;
		height: 36px;
		object-fit: cover;
		border-radius: 4px;
	}
	p {
		padding: 4px 8px;
	}
</style>
