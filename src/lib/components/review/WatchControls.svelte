<script lang="ts">
	import SpeedControl from './SpeedControl.svelte';
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	import { Separator } from '#lib/components/ui/separator/index.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { clock, tcode } from '#lib/client/util.js';
	import { volumeLabel } from '#lib/client/options.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import Menu from '../app/Menu.svelte';
	import Range from '../app/Range.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import PinToggle from './PinToggle.svelte';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Replay from '@lucide/svelte/icons/rotate-ccw';
	import Left from '@lucide/svelte/icons/step-back';
	import Right from '@lucide/svelte/icons/step-forward';
	import Volume from '@lucide/svelte/icons/volume-2';
	import Mute from '@lucide/svelte/icons/volume-x';
	import Fullscreen from '@lucide/svelte/icons/maximize';
	import Collapse from '@lucide/svelte/icons/minimize';
	import Theater from '@lucide/svelte/icons/rectangle-horizontal';
	import Panels from '@lucide/svelte/icons/panels-top-left';
	import Captions from '@lucide/svelte/icons/captions';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Check from '@lucide/svelte/icons/check';

	let {
		r,
		seek,
		options,
		range,
		openCaptions
	}: { r: Review; seek: () => void; openCaptions: () => void; options: Snippet; range: Snippet } = $props();
	const p = $derived(r.player);
	const track = $derived(p.tracks[r.slot]);
	const muted = $derived(prefs.muted || !prefs.volume);
	const atEnd = $derived(!p.playing && p.clock >= p.max - 0.001);
	const quality = $derived(r.version.h && r.version.w ? Math.min(r.version.h, r.version.w) : 0);
	const proxyHeight = $derived(
		quality
			? Math.floor((quality * Math.min(1, 1280 / (r.version.w || 1280), 720 / (r.version.h || 720))) / 2) * 2
			: 720
	);

	function toggleMute() {
		prefs.muted = !muted;
		if (!prefs.volume) prefs.volume = 60;
	}
</script>

<div class="watch">
	<div class="cluster playback">
		<ToolButton
			label={p.playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
			shortcut="Space"
			class="round primary"
			onclick={() => p.toggle()}
		>
			{#if p.playing}<Pause fill="currentColor" />{:else if atEnd}<Replay />{:else}<Play
					fill="currentColor"
				/>{/if}
		</ToolButton>
		<div class="volume-wrap">
			<ToolButton label={muted ? 'Unmute' : 'Mute'} shortcut="⇧ M" class="round" onclick={toggleMute}>
				{#if muted}<Mute />{:else}<Volume />{/if}
			</ToolButton>
			<div class="level">
				<Range
					label="Volume"
					value={muted ? 0 : prefs.volume}
					oninput={(n) => {
						prefs.volume = n;
						prefs.muted = n === 0;
					}}
					format={volumeLabel}
					compact
				/>
			</div>
		</div>
		<Button
			class="timestamp mono"
			variant="ghost"
			size="room"
			aria-label="Go to time"
			onclick={seek}
			title={'Go to time · ' + tcode(p.clock, r.fps)}
		>
			{prefs.frameClock ? tcode(p.clock, r.fps) : clock(p.clock)}
			<span class="length"> / {clock(p.max)}</span>
		</Button>
		<SpeedControl />
	</div>
	<div class="spacer"></div>
	<div class="review cluster">
		<div class="steps">
			<ToolButton label="Step back" shortcut="←" hint="Previous frame" onclick={() => p.step(-1, r.fps)}>
				<Left />
			</ToolButton>
			<ToolButton label="Step forward" shortcut="→" hint="Next frame" onclick={() => p.step(1, r.fps)}>
				<Right />
			</ToolButton>
			<Separator orientation="vertical" class="vr" />
		</div>
		<div class="span-controls">{@render range()}</div>
		<ToolButton label="Add note" class="video-note" shortcut="C" onclick={() => r.write()}><Note /></ToolButton>
		<div class="pin-control"><PinToggle panel="transport" /></div>
	</div>
	<div class="cluster screen">
		<div class="resolution">
			<Menu label="Video quality" class="quality" width={226}>
				{#snippet trigger()}{r.proxy ? proxyHeight + 'p' : quality ? quality + 'p' : 'Original'}{/snippet}
				{#snippet children(close)}
					<span class="kicker">Video quality</span>
					<Button
						variant="ghost"
						size="room"
						class={'menu-item' + (!r.proxy ? ' chosen' : '')}
						onclick={() => {
							r.proxy = false;
							close();
						}}
					>
						Original {quality ? quality + 'p' : ''}<span class="spacer"></span>{#if !r.proxy}<Check
							/>{/if}
					</Button>
					<Button
						variant="ghost"
						size="room"
						class={'menu-item' + (r.proxy ? ' chosen' : '')}
						onclick={() => {
							r.proxy = true;
							close();
						}}
					>
						Proxy · up to 720p<span class="spacer"></span>{#if r.proxy}<Check />{/if}
					</Button>
					<p class="fine">If playback stutters, Proxy saves a smaller copy in the library cache. Your original stays untouched.</p>
				{/snippet}
			</Menu>
		</div>
		<div class="caption-toggle">
			<ToolButton
				label="Captions"
				class="cc"
				aria-pressed={track.showCaptions}
				hint={track.captions
					? track.showCaptions
						? 'Hide captions'
						: 'Show captions'
					: 'Load captions · VTT or SRT'}
				onclick={() => {
					if (track.captions) track.showCaptions = !track.showCaptions;
					else openCaptions();
				}}
			>
				<Captions />
			</ToolButton>
		</div>
		{@render options()}
		<div class="theater">
			<ToolButton
				label={r.theater ? 'Exit theater mode' : 'Theater mode'}
				shortcut="⇧ T"
				aria-pressed={r.theater}
				onclick={() => r.toggleTheater()}
			>
				{#if r.theater}<Panels />{:else}<Theater />{/if}
			</ToolButton>
		</div>
		<ToolButton label={r.full ? 'Exit fullscreen' : 'Fullscreen'} shortcut="F" onclick={() => r.fullscreen()}>
			{#if r.full}<Collapse />{:else}<Fullscreen />{/if}
		</ToolButton>
	</div>
</div>

<style>
	.watch,
	.cluster,
	.volume-wrap,
	.steps,
	.span-controls {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.watch {
		gap: 10px;
		--player-well: var(--well);
		--player-hover: var(--hover);
		color: var(--ink);
	}
	.cluster,
	.volume-wrap {
		flex: none;
		gap: 2px;
	}
	.playback {
		gap: 7px;
	}
	.review,
	.screen,
	.volume-wrap,
	.watch :global(.round),
	.watch :global(.timestamp) {
		border-radius: 99px;
		background: var(--player-well);
	}
	.review,
	.screen {
		padding: 1px 5px;
	}
	.watch :global(.icon),
	.watch :global(.quality),
	.watch :global(.timestamp) {
		border-radius: 99px;
		background: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: inherit;
		height: 38px;
		min-height: 38px;
		width: 38px;
		min-width: 0;
		line-height: 1;
		flex: none;
	}
	.watch :global(.primary) {
		background: var(--player-well);
		width: 40px;
		height: 40px;
	}
	.watch :global(.icon svg) {
		width: 20px;
		height: 20px;
		stroke-width: 2.1;
	}
	.watch :global(.primary svg) {
		width: 21px;
		height: 21px;
	}
	.watch :global(.cc svg) {
		width: 24px;
		height: 24px;
	}
	.watch :global(.quality) {
		font-size: 12px;
		font-weight: 650;
		letter-spacing: -0.012em;
		width: auto;
		padding: 0 11px;
	}
	.watch :global(.timestamp) {
		font-size: 13px;
		font-weight: 610;
		line-height: 1.3;
		gap: 4px;
		width: auto;
		background: var(--player-well);
		padding: 0 14px;
	}
	.length {
		opacity: 0.85;
	}
	.watch :global(button:hover:not(:disabled)),
	.watch :global(button[data-state='open']) {
		background: var(--player-hover);
		color: inherit;
	}
	.watch :global(.icon[aria-pressed='true']) {
		color: var(--iris);
		background: var(--tint);
	}
	.volume-wrap {
		position: relative;
	}
	.level {
		display: flex;
		width: 0;
		opacity: 0;
		pointer-events: none;
		transition:
			width var(--move) var(--curve),
			opacity var(--quick);
	}
	.level :global(.range-control) {
		min-width: 72px;
		width: 82px;
		max-width: none;
	}
	.volume-wrap:is(:hover, :focus-within, :has(:global(.active))) .level {
		width: 98px;
		opacity: 1;
		pointer-events: auto;
	}
	.pin-control :global(.icon) {
		width: 30px;
	}
	.pin-control :global(.icon svg) {
		width: 15px;
		height: 15px;
	}
	:global(.watch-overlay) .watch {
		color: white;
		--player-well: rgba(12, 12, 14, 0.43);
		--player-hover: rgba(255, 255, 255, 0.16);
		--solid: #fff;
		--ink: #fff;
		--paper: #111113;
		--second: #fffe;
		--iris: #fff;
		--tint: #fff3;
		--edge2: #ffffff38;
	}
	:global(.watch-overlay) .cluster:not(.playback),
	:global(.watch-overlay) .volume-wrap,
	:global(.watch-overlay) .watch :global(.timestamp),
	:global(.watch-overlay) .watch :global(.primary) {
		backdrop-filter: blur(16px);
		box-shadow: inset 0 1px #ffffff0c;
	}
	:global(.watch-overlay) .level :global([data-slot='slider-track']) {
		background: #fff5;
	}
	:global(.watch-overlay) .watch :global(.cc[aria-pressed='true']) {
		box-shadow: inset 0 -3px var(--video-track);
	}
	p {
		padding: 7px 9px;
	}
	@container (max-width:1070px) {
		.volume-wrap:is(:hover, :focus-within) .level {
			width: 78px;
		}
		.level :global(.range-control) {
			width: 66px;
			min-width: 66px;
		}
	}
	@container (max-width:1020px) {
		.pin-control,
		.steps {
			display: none;
		}
		.watch {
			gap: 6px;
		}
	}
	@container (max-width:866px) {
		.span-controls,
		.resolution {
			display: none;
		}
		.volume-wrap .level {
			display: none;
		}
	}
	@container (max-width:670px) {
		.watch {
			gap: 4px;
		}
		.cluster {
			gap: 0;
		}
		.playback {
			gap: 4px;
		}
		.theater {
			display: none;
		}
		.watch :global(.timestamp) {
			padding: 0 9px;
			font-size: 12px;
		}
	}
	@container (max-width:550px) {
		.caption-toggle {
			display: none;
		}
		.screen,
		.review {
			padding: 0;
		}
		.watch :global(.timestamp) {
			padding: 0 6px;
			font-size: 11px;
		}
	}
	@container (max-width:414px) {
		.length {
			display: none;
		}
		.watch :global(.timestamp) {
			padding: 0 5px;
		}
		.cluster {
			gap: 0;
		}
	}
	@media (max-width: 767px), (pointer: coarse) {
		.watch :global(.icon),
		.watch :global(.timestamp) {
			width: 44px;
			height: 44px;
			min-height: 44px;
		}
		.watch :global(.timestamp) {
			width: auto;
		}
	}
	@container (max-width:341px) {
		.volume-wrap {
			display: none;
		}
		.watch {
			gap: 1px;
		}
	}
	@container (max-width:276px) {
		.review {
			display: none;
		}
	}
</style>
