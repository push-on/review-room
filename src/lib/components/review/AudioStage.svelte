<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import Choice from '../app/Choice.svelte';
	import Range from '../app/Range.svelte';
	import type { Review } from '#lib/client/review.svelte.js';
	import Player from './Player.svelte';
	import Timeline from './Timeline.svelte';
	import Headphones from '@lucide/svelte/icons/headphones';
	import Zoom from '@lucide/svelte/icons/zoom-in';
	import { clock } from '#lib/client/util.js';
	let { r }: { r: Review } = $props();
	const p = $derived(r.player);
	// The transport owns the shared clock. A/B offsets and unequal cuts need local clocks.
	const separateClocks = $derived(
		!r.rowMounted('transport') ||
		(r.comparing && (p.aligned || p.offset !== 0 || Math.abs(p.tracks[0].duration - p.tracks[1].duration) >= 0.001))
	);
</script>

<div class="sound" class:double={r.double}>
	{#each [0, 1] as index}
		{#if !index || r.comparing}
			{@const i = index as 0 | 1}
			{@const track = p.tracks[i]}
			{@const v = r.versionAt(i)}
			{@const gap = p.gap(i)}
			<section class:audible={p.sound === i}>
				{#key v.n}<Player {r} {i} />{/key}
				<div class="row">
					{#if r.comparing}
						<Button
							size="room"
							variant="secondary"
							class="btn mini"
							aria-pressed={i === p.sound}
							aria-label={'Listen to v' + v.n}
							onclick={() => (p.sound = i)}
						>
							<Headphones />{i ? 'B' : 'A'}
						</Button>
					{/if}
					{#if r.comparing || !r.rowMounted('header')}<strong>v{v.n}</strong>{/if}
					<span class="cut name">{v.name}</span>
					<span class="spacer"></span>
					{#if separateClocks || gap}
						<span class="mono time">{gap || clock(p.at(i) ?? 0, true)} / {clock(track.duration)}</span>
					{/if}
					{#if track.peaks}<span
							class="fine loud"
							title="Mean square level of the waveform preview, not integrated LUFS"
						>
							{track.peaks.rms} dBFS RMS
						</span>{/if}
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
						<Button size="room" variant="secondary" class="btn" onclick={() => r.open('details')}>
							Details
						</Button>
						<Button size="room" variant="secondary" class="btn" onclick={() => r.retry++}>Retry</Button>
					</div>
				{:else}
					<Timeline {r} {i} large />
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
		{/if}
	{/each}
	<div class="foot fine">
		<span>{p.rangeMode ? 'Drag to select a range' : 'Click to seek · Shift-drag for a range'}</span>
		{#if p.zoom > 1}
			<Range
				label="Scroll waveform"
				max={p.max - p.span}
				step={0.001}
				bind:value={p.origin}
				format={(n) => clock(n, true)}
				compact
			/>
			<span class="wave-zoom" title="Waveform zoom"><Zoom size={13} />{Number(p.zoom.toFixed(2))}×</span>
		{/if}
	</div>
</div>

<style>
	.sound {
		position: absolute;
		inset: 0;
		padding: clamp(8px, 2vw, 26px);
		display: flex;
		flex-direction: column;
		gap: 12px;
		overflow: auto;
		background: var(--well);
	}
	section {
		display: flex;
		flex: 1;
		min-height: 136px;
		flex-direction: column;
		gap: 10px;
		padding: 12px 14px;
		background: var(--paper);
		border: 1px solid var(--edge);
		border-radius: 15px;
	}
	.double section.audible {
		border-color: var(--iris);
	}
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
		.loud,
		.double .name {
			display: none;
		}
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
		.foot {
			display: none;
		}
		.row .time {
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
		.foot {
			display: none;
		}
	}
</style>
