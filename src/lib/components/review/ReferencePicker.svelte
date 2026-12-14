<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import type { Review, ReferenceSource } from '#lib/client/review.svelte.js';
	import { media } from '#lib/client/util.js';
	import Menu from '../app/Menu.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import Reference from '@lucide/svelte/icons/gallery-horizontal-end';
	import FilePlus from '@lucide/svelte/icons/file-plus-2';
	import Exit from '@lucide/svelte/icons/panel-right-close';
	import Check from '@lucide/svelte/icons/check';
	let { r }: { r: Review } = $props();
	let file = $state<HTMLInputElement | null>(null);
	let search = $state('');
	const sources = $derived.by(() => {
		const recent = r.recentReferences
			.map((key) => r.findReference(key))
			.filter((v): v is ReferenceSource => !!v);
		return [
			...r.localReferences,
			...recent,
			...r.availableReferences.filter((item) => !r.recentReferences.includes(item.key))
		];
	});
	const results = $derived(
		sources.filter((item) => {
			const haystack = [
				item.title,
				item.version?.name,
				item.video ? 'video' : 'image',
				item.version ? 'v' + item.version.n : 'local'
			]
				.join(' ')
				.toLowerCase();
			return search
				.trim()
				.toLowerCase()
				.split(/\s+/)
				.every((term) => haystack.includes(term));
		})
	);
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
	{#snippet trigger()}<Reference />{/snippet}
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
			<p class="fine">Local files stay in this review tab. No upload or copy.</p>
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
				{#each results as item, i (item.key)}
					{@const recent = !item.version || r.recentReferences.includes(item.key)}
					{#if !i || (!recent && r.recentReferences.includes(results[i - 1]?.key)) || (!recent && !results[i - 1]?.version)}
						<div class="kicker">{recent ? 'Recent references' : 'This project'}</div>
					{/if}
					<Button
						size="room"
						variant="ghost"
						class={'menu-item source' + (r.external?.key === item.key ? ' chosen' : '')}
						aria-pressed={r.external?.key === item.key}
						onclick={() => {
							r.setReference(item);
							search = '';
							close();
						}}
					>
						{#if item.version?.poster}<img
								loading="lazy"
								alt=""
								src={media(r.pid, item.aid, item.version.poster)}
							/>{/if}
						<span class="info">
							<span class="cut">{item.title}</span>
							<span class="meta">
								<MediaIcon kind={item.video ? 'video' : 'image'} small />
								{#if item.version}v{item.version.n}<span class="cut">
										{item.version.name}
									</span>{:else}Local file{/if}
							</span>
						</span>
						{#if r.external?.key === item.key}<Check />{/if}
					</Button>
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
		min-height: 50px;
		text-align: left;
		white-space: normal;
	}
	.reference-list :global(.field) {
		width: 100%;
		min-height: 34px;
	}
	.results {
		max-height: min(330px, 40dvh);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.info {
		display: grid;
		gap: 3px;
		min-width: 0;
		flex: 1;
	}
	.meta {
		font-size: 11px;
		color: var(--second);
	}
	img {
		width: 48px;
		height: 36px;
		object-fit: cover;
		border-radius: 6px;
	}
	p {
		padding: 4px 8px;
	}
</style>
