<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import Choice from '../app/Choice.svelte';
	import Range from '../app/Range.svelte';
	import type { Review } from '#lib/client/review.svelte.js';
	import SourceRecovery from './SourceRecovery.svelte';
	import Player from './Player.svelte';
	import Timeline from './Timeline.svelte';
	import Zoom from '@lucide/svelte/icons/zoom-in';
	import { clock } from '#lib/client/util.js';
	let { r }: { r: Review } = $props();
	const p = $derived(r.player);
	const i = $derived(r.slot);
	const v = $derived(r.versionAt(i));
	const track = $derived(p.tracks[i]);
	const gap = $derived(p.gap(i));
	// The transport owns the shared clock. A/B offsets and unequal cuts need local clocks.
	const separateClocks = $derived(
		!r.rowMounted('transport') ||
		(r.comparing && (p.aligned || p.offset !== 0 || Math.abs(p.tracks[0].duration - p.tracks[1].duration) >= 0.001))
	);
</script>

<div class="sound">
	<!-- Keep both audio elements mounted so switching never resets the shared clock. -->
	{#key r.left.n}<Player {r} i={0} />{/key}
	{#if r.comparing && r.right}
		{#key r.right.n}<Player {r} i={1} />{/key}
	{/if}
	<section>
		<div class="row">
			{#if r.comparing}
				<div class="switcher" role="group" aria-label="Listen and comment on version">
					{#each [0, 1] as index}
						{@const slot = index as 0 | 1}
						{@const version = r.versionAt(slot)}
						<Button size="room" variant="ghost" aria-pressed={slot === r.slot}
							aria-label={'Listen to v' + version.n} title={'Listen and comment on v' + version.n + ' · S'}
							disabled={r.mark.saving} onclick={() => { if (slot !== r.slot) r.target(slot); }}>
							{slot ? 'B' : 'A'} · v{version.n}
						</Button>
					{/each}
				</div>
			{:else if !r.rowMounted('header')}<strong>v{v.n}</strong>{/if}
			<span class="cut name">{v.name}</span>
			<span class="spacer"></span>
			{#if separateClocks || gap}
				<span class="mono time">{gap || clock(p.at(i) ?? 0, true) + ' / ' + clock(track.duration)}</span>
			{/if}
			{#if v.channels === 2}
				<Choice
					label={'Listen to channels for v' + v.n}
					value={track.channel}
					options={[
						['mix', 'Stereo'],
						['left', 'Left'],
						['right', 'Right']
					]}
					onchange={(n) => track.setChannel(n as 'mix' | 'left' | 'right')}
				/>
			{/if}
		</div>
		{#if v.unavailable || track.error}
			<div class="error">
				<p>{v.unavailable ? 'Source missing or changed' : track.error}</p>
				<SourceRecovery {r} {i} />
			</div>
		{:else}
			{#key i}<Timeline {r} {i} large />{/key}
			{#if track.peakError}<Button
					size="room"
					variant="secondary"
					class="btn mini"
					onclick={() => r.retry++}
				>
					Retry waveform
				</Button>{/if}
		{/if}
	</section>
	{#if p.zoom > 1}
		<div class="foot fine">
			<Range
				label="Scroll waveform"
				max={p.max - p.span}
				step={0.001}
				bind:value={p.origin}
				format={(n) => clock(n, true)}
				compact
			/>
			<span class="wave-zoom" title="Waveform zoom"><Zoom size={13} />{Number(p.zoom.toFixed(2))}×</span>
		</div>
	{/if}
</div>

<style>
	.sound {
		position: absolute;
		inset: 0;
		padding: clamp(8px, calc(2vw * var(--display-scale, 1)), 26px);
		padding-inline: clamp(52px, 4vw, 80px);
		display: flex;
		flex-direction: column;
		gap: 12px;
		overflow: auto;
		background: var(--paper);
		justify-content: safe center;
	}
	section {
		display: flex;
		flex: 0 1 320px;
		min-height: 150px;
		flex-direction: column;
		gap: 10px;
		padding: 12px 14px;
		background: var(--paper);
		border: 1px solid var(--edge);
		border-radius: 9px;
	}
	.name { min-width: 0; }
	.switcher { flex: none; }
	.row { flex-wrap: wrap; }
	.row,
	.foot {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 13px;
		white-space: nowrap;
	}
	.row :global(.pick) {
		padding: 3px 7px;
	}
	.foot {
		font-size: 11px;
		gap: 8px;
		padding-left: 30px;
	}
	.foot :global(.range-control) {
		flex: 1;
	}
	.wave-zoom {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-variant-numeric: tabular-nums;
	}
	.error {
		margin: auto;
		text-align: center;
		font-size: 14px;
	}
	.error p {
		margin: 10px;
	}
	@media (max-width: 860px) {
		.sound { padding-inline: 8px; }
		.name { flex: 1 1 110px; }
		.row {
			gap: 6px;
		}
		.row .time {
			font-size: 11px;
		}
	}
	@media (max-width: 550px) {
		.sound {
			gap: 6px;
		}
		section {
			padding: 6px;
			gap: 4px;
		}
		.foot { padding-left: 0; }
		.row .time {
			margin-left: auto;
			font-size: 10px;
		}
		.row :global(.pick) {
			font-size: 12px;
		}
		.row {
			gap: 4px;
		}
	}
	@media (max-height: 500px) {
		section {
			min-height: 108px;
			padding: 4px;
			gap: 4px;
		}
		.sound {
			gap: 6px;
			padding: 6px;
		}
		.foot { padding-left: 0; }
	}
</style>
