<script lang="ts">
	import Close from '@lucide/svelte/icons/x';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { app } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import Menu from '../app/Menu.svelte';
	import Split from '@lucide/svelte/icons/columns-2';
	import Wipe from '@lucide/svelte/icons/square-split-horizontal';
	import Toggle from '@lucide/svelte/icons/flip-horizontal-2';
	import Diff from '@lucide/svelte/icons/blend';
	import Lock from '@lucide/svelte/icons/link-2';
	import Unlock from '@lucide/svelte/icons/unlink-2';
	import Volume from '@lucide/svelte/icons/volume-2';
	import Pin from '@lucide/svelte/icons/map-pin';
	import Timer from '@lucide/svelte/icons/timer';
	import { within } from '#lib/client/util.js';
	let { r, compact = false }: { r: Review; compact?: boolean } = $props();
	const p = $derived(r.player);
	const views = [
		['split', 'Side by side', Split],
		['wipe', 'Wipe', Wipe],
		['blink', 'Blink', Toggle],
		['difference', 'Difference', Diff]
	] as const;
</script>

{#snippet content()}
	<div class="bar" class:compact={compact || app.device === 'narrow'}>
		{#if !r.audio}
			<Segments
				label="Compare view"
				value={r.display}
				onchange={(mode) => (r.display = mode as typeof r.display)}
			>
				{#each views as [mode, label, Icon]}
					{#if mode !== 'difference' || r.canDifference}
						<Segment value={mode} aria-label={label} title={label}>
							<Icon />
						</Segment>
					{/if}
				{/each}
			</Segments>
			{#if r.display === 'blink'}
				<Button
					size="room"
					variant="secondary"
					class="btn mini"
					title="Swap visible side (S)"
					onclick={() => (r.blink = r.blink ? 0 : 1)}
				>
					Show {r.blink ? 'A' : 'B'}
				</Button>
			{/if}
			{#if r.sameSize}
				<Button
					size="room"
					variant="ghost"
					class="icon small"
					title={r.lock ? 'Unlock pan and zoom' : 'Link pan and zoom'}
					aria-label="Link pan and zoom"
					aria-pressed={r.lock}
					onclick={() => {
						r.navigation.clear();
						if (r.lock) r.cameras[1] = r.cameras[0];
						else r.cameras[0] = r.cameras[r.slot];
						r.lock = !r.lock;
					}}
				>
					{#if r.lock}<Lock />{:else}<Unlock />{/if}
				</Button>
			{:else}<span class="fine">Independent zoom</span>{/if}
			<Separator orientation="vertical" class="vr"></Separator>
		{/if}
		{#if r.external}
			{#if !r.still && r.external.video}
				<Menu label="Reference timing" class="btn mini" width={235}>
					{#snippet trigger()}<Timer />{r.referenceOffset ? r.referenceOffset + 's' : 'Synced'}{/snippet}
					{#snippet children()}
						<Label class="fine offset-label">
							Reference offset in seconds
							<Input
								type="number"
								class="field"
								step=".1"
								aria-label="Reference offset in seconds"
								value={r.referenceOffset}
								onchange={(e) =>
									(r.referenceOffset = within(e.currentTarget.valueAsNumber || 0, -86400, 86400))}
							/>
						</Label>
						<Button
							size="room"
							variant="ghost"
							class="menu-item"
							onclick={() => (r.referenceOffset = 0)}
						>
							Reset offset
						</Button>
					{/snippet}
				</Menu>
			{/if}
			<span class="fine">Reference</span>
			<Button
				size="room"
				variant="ghost"
				class="icon small"
				aria-label="Exit reference comparison"
				title="Exit reference comparison"
				onclick={() => r.setReference()}
			>
				<Close />
			</Button>
		{:else}
			{#if !r.audio}
				<div class="target" title="Annotation target"><Pin size={16} /></div>
				<Segments
					label="Mark on"
					value={r.reference ? r.side : r.slot ? 'reference' : 'render'}
					onchange={(side) => r.target(side === 'reference' ? 1 : 0, side as typeof r.side)}
				>
					<Segment value="render" title="Mark A" aria-label="Mark A">
						A{r.comparing ? ' · v' + r.left.n : ''}
					</Segment>
					<Segment value="reference" title="Mark B" aria-label="Mark B">
						B{r.comparing ? ' · v' + r.right!.n : ''}
					</Segment>
					{#if r.reference}<Segment value="both" title="Mark both">Both</Segment>{/if}
				</Segments>
			{/if}
			{#if !r.still}
				{#if !r.audio}
					<Separator orientation="vertical" class="vr"></Separator>
					<div class="target" title="Monitor audio"><Volume size={16} /></div>
					<Segments
						label="Monitor audio"
						value={String(p.sound)}
						onchange={(v) => (p.sound = v === '1' ? 1 : 0)}
					>
						<Segment value="0" title={'Sound from v' + r.left.n} aria-label="Sound A">A</Segment>
						<Segment value="1" title={'Sound from v' + r.right!.n} aria-label="Sound B">B</Segment>
					</Segments>
				{/if}
				<Menu label="Time alignment" class="btn mini" width={264}>
					{#snippet trigger()}<Timer />{p.aligned
							? 'Cut list'
							: p.offset
								? 'B ' + (p.offset > 0 ? '+' : '') + p.offset + 's'
								: 'Same time'}{/snippet}
					{#snippet children(close)}
						<span class="kicker">Comparison clock</span>
						<Button
							size="room"
							variant="ghost"
							class={'menu-item' + (!p.aligned && !p.offset ? ' chosen' : '')}
							onclick={() => {
								p.setAlignment(false);
								close();
							}}
						>
							Same time
						</Button>
						<Button
							size="room"
							variant="ghost"
							class={'menu-item' + (p.aligned ? ' chosen' : '')}
							disabled={!p.map}
							onclick={() => {
								p.setAlignment(true);
								close();
							}}
						>
							Align using cuts
						</Button>
						{#if !p.map}<p class="fine">No cut map supplied for these versions.</p>{/if}
						<Separator class="hr"></Separator>
						<Label class="fine offset-label">
							Offset B in seconds<Input
								type="number"
								aria-label="Manual offset in seconds"
								class="field"
								step=".01"
								value={p.offset}
								onchange={(e) =>
									p.setAlignment(
										false,
										within(
											e.currentTarget.valueAsNumber || 0,
											-p.tracks[0].duration,
											p.tracks[1].duration
										)
									)}
							/>
						</Label>
					{/snippet}
				</Menu>
			{/if}
		{/if}
	</div>
{/snippet}
{#if compact || app.device === 'narrow'}
	<div class="compact-switcher">
		<Menu label="Comparison options" class="btn mini" align="left" width={342}>
			{#snippet trigger()}<Split />{r.audio ? 'A/B' : r.display}<span class="compact-target">
					{r.reference
						? r.side === 'both'
							? 'Both'
							: r.side === 'render'
								? 'A'
								: 'B'
						: r.slot
							? 'B'
							: 'A'}
				</span>{/snippet}
			{#snippet children()}{@render content()}{/snippet}
		</Menu>
		{#if !r.audio && r.display === 'blink'}
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Switch A/B"
				aria-label="Switch A/B"
				onclick={() => (r.blink = r.blink ? 0 : 1)}
			>
				{r.blink ? 'B' : 'A'}
			</Button>
		{/if}
	</div>
{:else}{@render content()}{/if}

<style>
	.compact-switcher {
		display: flex;
		align-items: center;
		flex: none;
		padding: 4px 8px;
		text-transform: capitalize;
	}
	.compact-switcher :global(.btn) {
		text-transform: capitalize;
	}
	.compact-target {
		font-size: 11px;
		color: var(--iris);
	}
	.compact {
		flex-wrap: wrap;
	}
	.compact :global(.vr) {
		flex-basis: 100%;
		height: 1px;
	}
	.bar,
	.target {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		white-space: nowrap;
	}
	.bar {
		overflow-x: auto;
		scrollbar-width: none;
		padding: 4px 9px;
		min-width: 0;
		flex: none;
	}
	.target {
		font-weight: 550;
		color: var(--second);
	}
	.target :global(svg) {
		width: 15px;
		height: 15px;
	}
	.bar :global(.switcher button svg) {
		width: 15px;
		height: 15px;
	}
	p,
	:global(.pop .offset-label) {
		display: block;
		padding: 5px 9px;
	}
	:global(.pop .offset-label .field) {
		width: 100%;
		margin-top: 6px;
	}
	@media (max-width: 767px) {
		.bar {
			gap: 4px;
		}
	}
</style>
