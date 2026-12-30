<script lang="ts">
	import SpeedControl from './SpeedControl.svelte';
	import * as Context from '#lib/components/ui/context-menu/index.js';
	import TransportMenu from './TransportMenu.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import Palette from 'phosphor-svelte/lib/PaletteIcon';
	import { toast } from '#lib/client/notices.js';
	import Disclosure from '../app/Disclosure.svelte';
	import Timer from '@lucide/svelte/icons/timer';
	import ReviewTools from '@lucide/svelte/icons/pencil-ruler';
	import Sliders from '@lucide/svelte/icons/sliders-horizontal';
	import Info from '@lucide/svelte/icons/info';
	import ColorPicker from '../app/ColorPicker.svelte';
	import WatchControls from './WatchControls.svelte';
	import Settings from 'phosphor-svelte/lib/GearSixIcon';
	import Captions from 'phosphor-svelte/lib/ClosedCaptioningIcon';
	import Speech from '@lucide/svelte/icons/file-text';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';

	import Choice from '../app/Choice.svelte';
	import { speedOptions, volumeLabel } from '#lib/client/options.js';
	import Range from '../app/Range.svelte';
	import { type Review } from '#lib/client/review.svelte.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { clock, imageResolution, tcode } from '#lib/client/util.js';
	import { askText } from '#lib/client/prompts.svelte.js';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Left from 'phosphor-svelte/lib/SkipBackIcon';
	import Right from 'phosphor-svelte/lib/SkipForwardIcon';
	import Volume from 'phosphor-svelte/lib/SpeakerHighIcon';
	import Mute from 'phosphor-svelte/lib/SpeakerSlashIcon';
	import Repeat from '@lucide/svelte/icons/repeat';
	import RangeIcon from '@lucide/svelte/icons/between-vertical-start';
	import Plus from '@lucide/svelte/icons/plus';
	import Minus from '@lucide/svelte/icons/minus';
	import Fit from '@lucide/svelte/icons/scan';
	import More from '@lucide/svelte/icons/ellipsis';
	import Note from 'phosphor-svelte/lib/NotePencilIcon';
	import Wave from 'phosphor-svelte/lib/WaveformIcon';
	import X from '@lucide/svelte/icons/x';
	import Menu from '../app/Menu.svelte';
	import PinToggle from './PinToggle.svelte';
	import Timeline from './Timeline.svelte';

	let { r }: { r: Review } = $props();
	const p = $derived(r.player),
		view = $derived(r.getView(r.slot));
	const resolution = $derived.by(() => {
		if (!r.still) return '';
		const source = r.slot && r.external ? r.comparisonSize : r.versionAt(r.slot);
		return imageResolution(source?.w, source?.h);
	});
	const percent = $derived(Math.round(view.dpr * view.scale * 1000) / 10);
	const captionTrack = $derived(p.tracks[r.slot]);
	// An open notes panel can narrow the audio controls without resizing the waveform.
	let rowWidth = $state(0);
	const directTranscript = $derived(r.owner && !r.still && (r.audio ? rowWidth >= 940 : r.width >= 880));
	const transcriptOpen = $derived(r.visible('notes') && r.tab === 'transcript');
	let captionInput = $state<HTMLInputElement | null>(null);
	const step = (n: number) => p.step(n, r.fps);
	async function seek() {
		const raw = await askText('Go to time', 'Enter seconds, mm:ss or hh:mm:ss.', 'Go', clock(p.clock, true), {
			limit: 18
		});
		if (raw == null || !raw.trim()) return;
		const value = raw
			.split(':')
			.map(Number)
			.reduce((a, b) => a * 60 + b, 0);
		if (/^\d+(?::\d{1,2}){0,2}(?:\.\d+)?$/.test(raw.trim()) && Number.isFinite(value)) {
			p.pause();
			p.seek(value);
		} else toast.error('Enter a time such as 01:23.500.');
	}
</script>

{#snippet zoom()}
	<div class="group">
		<Button
			size="room"
			variant="ghost"
			class="icon small z-step"
			aria-label="Zoom out"
			title="Zoom out (−)"
			onclick={() => r.zoom(0.8)}
		>
			<Minus />
		</Button>
		<Button
			size="room"
			variant="ghost"
			class="scale mono"
			title="Actual pixels · 100% (1)"
			aria-label={'Zoom ' + percent + '% · Reset to 100%'}
			aria-keyshortcuts="1"
			onclick={() => r.native()}
		>
			{percent}%
		</Button>
		<Button
			size="room"
			variant="ghost"
			class="icon small z-step"
			aria-label="Zoom in"
			title="Zoom in (+)"
			onclick={() => r.zoom(1.25)}
		>
			<Plus />
		</Button>
	</div>
	<Button
		size="room"
		variant="ghost"
		class="icon fit-view"
		aria-label="Fit to window"
		title="Fit (0)"
		onclick={() => r.fit()}
	>
		<Fit />
	</Button>
{/snippet}
{#snippet range(withMode = true)}
	{#if withMode}
		<Button
			size="room"
			variant="ghost"
			class="icon"
			title="Drag to select a range"
			aria-label="Range mode"
			aria-pressed={p.rangeMode}
			onclick={() => (p.rangeMode = !p.rangeMode)}
		>
			<RangeIcon />
		</Button>
	{/if}
	<Button
		size="room"
		variant="ghost"
		class="icon"
		aria-label="Loop"
		title={p.valid ? 'Loop selection' : 'Loop track'}
		aria-pressed={p.loop}
		onclick={() => (p.loop = !p.loop)}
	>
		<Repeat />
	</Button>
{/snippet}
{#snippet transcript()}
	{#if directTranscript}
		<ToolButton label="Transcript" hint={transcriptOpen ? 'Back to notes' : 'Transcript · Scribe or API'}
			aria-pressed={transcriptOpen} onclick={() => r.open(transcriptOpen ? 'notes' : 'transcript')}>
			<Speech />
		</ToolButton>
	{/if}
{/snippet}
{#snippet options()}
	<Menu label="Playback options" width={296}>
		{#snippet trigger()}{#if r.audio}<More />{:else}<Settings />{/if}{/snippet}
		{#snippet children(close)}
			<div class="playback-menu">
				<Label class="menu-item">
					<Timer />Speed <Choice label="Speed" bind:value={prefs.rate} options={speedOptions} />
				</Label>
				{#if r.owner && !directTranscript}
					<Button size="room" variant="ghost" class="menu-item" onclick={() => { close(); r.open('transcript'); }}>
						<Speech />Transcript<span class="spacer"></span><span class="fine">Scribe</span>
					</Button>
				{/if}
				{#if !r.audio}
					<Button
						size="room"
						variant="ghost"
						class="menu-item"
						onclick={() => {
							close();
							captionInput?.click();
						}}
					>
						<Captions />{captionTrack.captions ? 'Replace captions' : 'Load captions'}<span
							class="spacer"
						></span><span class="fine">VTT / SRT</span>
					</Button>
					{#if captionTrack.captionName}
						<Label class="menu-item">
							<span class="cut">{captionTrack.captionName}</span><span class="spacer"></span><Switch
								aria-label="Show captions"
								bind:checked={captionTrack.showCaptions}
							/>
						</Label>
					{/if}
					<Label class="menu-item">
						<Wave />Waveform<span class="spacer"></span><Switch bind:checked={prefs.wave} />
					</Label>
				{/if}
				<div class="menu-volume">
					<Button
						variant="ghost"
						size="room"
						class="icon"
						aria-label={prefs.muted ? 'Restore sound' : 'Mute sound'}
						onclick={() => (prefs.muted = !prefs.muted)}
					>
						{#if prefs.muted}<Mute />{:else}<Volume />{/if}
					</Button>
					<Range
						label="Volume level"
						value={prefs.muted ? 0 : prefs.volume}
						oninput={(n) => {
							prefs.volume = n;
							prefs.muted = n === 0;
						}}
						format={volumeLabel}
					/>
				</div>
				<Separator class="hr" />
				<Disclosure>
					{#snippet title()}<ReviewTools />Range and zoom{/snippet}
					<div class="buttons">
						<Button size="room" variant="secondary" class="btn mini" onclick={() => p.mark('start')}>
							In · I
						</Button>
						<Button size="room" variant="secondary" class="btn mini" onclick={() => p.mark('end')}>
							Out · O
						</Button>
						{@render range()}
					</div>
					<span class="kicker">Timeline zoom</span>
					<div class="buttons">
						<Button
							size="room"
							variant="ghost"
							class="icon"
							title="Zoom out timeline"
							aria-label="Zoom out timeline"
							onclick={() => p.setZoom(p.zoom / 2)}
						>
							<Minus />
						</Button>
						<Button size="room" variant="secondary" class="btn mini" onclick={() => p.setZoom(1)}>
							{Number(p.zoom.toFixed(1))}× · Reset
						</Button>
						<Button
							size="room"
							variant="ghost"
							class="icon"
							title="Zoom in timeline"
							aria-label="Zoom in timeline"
							onclick={() => p.setZoom(p.zoom * 2)}
						>
							<Plus />
						</Button>
					</div>
					{#if p.zoom > 1}<Range
							label="Pan timeline"
							max={p.max - p.span}
							step={0.001}
							bind:value={p.origin}
							format={(n) => clock(n, true)}
						/>{/if}
					{#if !r.audio}
						<span class="kicker">Picture zoom</span>
						<div class="buttons">{@render zoom()}</div>
					{/if}
				</Disclosure>
				{#if !r.audio}
					<Disclosure>
						{#snippet title()}<Sliders />Display options{/snippet}
						<Label class="menu-item">
							Frame timecode<span class="spacer"></span><Switch bind:checked={prefs.frameClock} />
						</Label>
						<Label class="menu-item">
							Seek previews<span class="spacer"></span><Switch bind:checked={prefs.preview} />
						</Label>
						<Button
							size="room"
							variant="ghost"
							class="menu-item"
							onclick={() => {
								close();
								r.toggleTheater();
							}}
						>
							{r.cinema ? 'Exit theater' : 'Theater mode'}
						</Button>
					</Disclosure>
				{/if}
				<Button
					size="room"
					variant="ghost"
					class="menu-item"
					onclick={() => {
						r.open('details');
						close();
					}}
				>
					<Info />Playback details
				</Button>
			</div>
		{/snippet}
	</Menu>
{/snippet}
<Context.Root>
	<Context.Trigger class="transport-context">
		<div class="transport" class:still={r.still} class:video={!r.audio && !r.still} class:watch-overlay={r.overlay}>
			{#if !r.still}
				{#if p.valid}
					<div class="selection mono" class:dragging={p.dragging}>
						<Button
							size="room"
							variant="ghost"
							title="Jump to selection"
							onclick={() => p.seek(p.start!)}
						>
							{clock(p.start!, true)} – {clock(p.end!, true)}
						</Button>
						<span>({(p.end! - p.start!).toFixed(2)}s)</span>
						<Button
							size="room"
							variant="ghost"
							class="icon small"
							title="Clear range"
							aria-label="Clear range"
							onclick={() => p.clearRange()}
						>
							<X />
						</Button>
					</div>
				{/if}
				{#if !r.audio}
					{#each [0, 1] as i}
						{#if !i || r.comparing}
							<div class="lane">
								{#if r.comparing}<Button
										size="room"
										variant="ghost"
										aria-label={'Note on v' + r.versionAt(i as 0 | 1).n}
										class="side mono"
										aria-pressed={r.slot === i}
										onclick={() => r.target(i as 0 | 1)}
									>
										{i ? 'B' : 'A'}
									</Button>{/if}
								<Timeline {r} i={i as 0 | 1} />
							</div>
						{/if}
					{/each}
				{/if}
			{/if}
			{#if !r.audio && !r.still}
				<Input
					type="file"
					class="hidden"
					bind:ref={captionInput}
					aria-label="Choose captions"
					accept=".vtt,.srt"
					onchange={(e) => {
						const file = e.currentTarget.files?.[0];
						if (file) void captionTrack.loadCaptions(file);
						e.currentTarget.value = '';
					}}
				/>
				<WatchControls {r} {seek} {range} {options} {transcript} openCaptions={() => captionInput?.click()} />
			{:else}
				<div class="row" bind:clientWidth={rowWidth}>
					{#if r.still}
						{#if r.areas.length}
							<Choice
								class="details"
								label="Saved detail"
								value={r.detail}
								options={[[-1, 'Full frame'], ...r.areas.map((a, i) => [i, a.label] as const)]}
								onchange={(n) => r.fit(n)}
							/>
						{/if}
						<div class="spacer resolution mono" title={resolution || undefined}>
							{resolution}
						</div>
						{@render zoom()}
						<div class="spacer"></div>
						{#if r.reference && r.display === 'split'}<span class="fine mono coords">
								{#if r.cursor}{Math.round(r.cursor[0] * view.w)}, {Math.round(r.cursor[1] * view.h)}{/if}
							</span>{/if}
						<Menu label="Canvas background" class="icon backdrop">
							{#snippet trigger()}<Palette /><span
									class="tint-dot"
									style:background={prefs.background}
								></span>{/snippet}
							{#snippet children(close)}
								<span class="kicker">Viewing background</span>
								{#each Object.entries( { Pearl: '#e6e5e3', White: '#ffffff', Grey: '#989898', Charcoal: '#262626', Black: '#000000' } ) as [name, c]}
									<Button
										size="room"
										variant="ghost"
										class={'menu-item' + (prefs.background === c ? ' chosen' : '')}
										onclick={() => {
											prefs.background = c;
											close();
										}}
									>
										<span class="swatch" style:background={c}></span>{name}
									</Button>
								{/each}
								<Label class="menu-item">
									Custom <ColorPicker label="Image backdrop" bind:value={prefs.background} />
								</Label>
							{/snippet}
						</Menu>
					{:else}
						<div class="group controls">
							<Button
								size="room"
								variant="ghost"
								class="icon"
								title={r.audio ? 'Back 10 ms' : 'Previous frame'}
								aria-label="Step back"
								onclick={() => step(-1)}
							>
								<Left />
							</Button>
							<Button
								size="room"
								variant="ghost"
								class="icon play"
								title="Play / Pause (Space)"
								aria-label={p.playing ? 'Pause' : 'Play'}
								onclick={() => p.toggle()}
							>
								{#if p.playing}<Pause fill="currentColor" />{:else}<Play fill="currentColor" />{/if}
							</Button>
							<Button
								size="room"
								variant="ghost"
								class="icon"
								title={r.audio ? 'Forward 10 ms' : 'Next frame'}
								aria-label="Step forward"
								onclick={() => step(1)}
							>
								<Right />
							</Button>
						</div>
						<Button
							size="room"
							variant="ghost"
							class="code mono"
							aria-label="Go to time"
							title={'Go to time · ' + clock(p.clock, true) + ' / ' + clock(p.max)}
							onclick={seek}
						>
							{r.audio ? clock(p.clock, true) : tcode(p.clock, r.fps)}
							<span class="muted total"> / {clock(p.max)}</span>
						</Button>
						<SpeedControl />
						<span class="spacer"></span>
						<div class="group extras">
							{@render range(!r.visible('tools'))}
							<Separator orientation="vertical" class="vr"></Separator>
							<Button
								size="room"
								variant="ghost"
								class="icon"
								aria-label={prefs.muted ? 'Unmute' : 'Mute'}
								title={prefs.muted ? 'Unmute' : 'Mute'}
								onclick={() => (prefs.muted = !prefs.muted)}
							>
								{#if prefs.muted || !prefs.volume}<Mute />{:else}<Volume />{/if}
							</Button>
							<Range
								class="volume"
								label="Volume"
								bind:value={prefs.volume}
								oninput={() => (prefs.muted = false)}
								format={volumeLabel}
								compact
							/>
						</div>
						{@render transcript()}
						{@render options()}
					{/if}
					{#if !r.noteOnRail}
						<ToolButton label="Add note" class="add" shortcut="C" onclick={() => r.write()}>
							<Note />
						</ToolButton>
					{/if}
					<PinToggle panel="transport" />
				</div>
			{/if}
		</div>
	</Context.Trigger>
	<TransportMenu {r} />
</Context.Root>

<style>
	:global(.transport-context) {
		display: contents;
	}
	:global(.icon.backdrop) {
		position: relative;
	}
	.tint-dot {
		position: absolute;
		bottom: 4px;
		right: 3px;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--well);
		border: 1px solid var(--edge2);
	}
	.video {
		--scrub-track: var(--edge2);
	}
	.transport.video {
		padding: 3px clamp(12px, calc(1.45vw * var(--display-scale, 1)), 26px) 10px;
		gap: 1px;
	}
	.transport.watch-overlay {
		--scrub-track: #ffffff38;
		color: white;
		--iris: #fff;
		--second: #fff;
		--ink: white;
	}
	.transport.watch-overlay .selection {
		gap: 8px;
		color: white;
		align-self: center;
		max-width: 100%;
		padding-inline: 6px;
		min-width: 0;
	}
	.transport.watch-overlay .selection.dragging {
		visibility: hidden;
	}
	@container (max-width:400px) {
		.selection span {
			display: none;
		}
		.transport .selection {
			font-size: 11px;
		}
	}
	.transport.watch-overlay .selection :global(button) {
		color: inherit;
		background: #1117;
		padding: 4px 9px;
	}
	.transport {
		padding: 6px 10px;
		display: flex;
		flex-direction: column;
		gap: 5px;
		container-type: inline-size;
	}
	.row,
	.lane,
	.group,
	.buttons,
	.selection {
		display: flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}
	.row {
		min-width: 0;
		/* The volume readout extends above the controls. Only scroll once it is hidden. */
		overflow: visible;
	}
	.lane {
		font-size: 11px;
	}
	.group {
		gap: 1px;
		flex: none;
	}
	.buttons {
		justify-content: space-around;
	}
	.playback-menu {
		font-size: 13px;
	}
	.playback-menu :global(.disclosure-title) {
		gap: 10px;
		border-radius: 5px;
		font-weight: 500;
		padding: 10px 9px;
	}
	.playback-menu :global(.disclosure-title svg) {
		width: 16px;
		height: 16px;
	}
	.playback-menu :global(.disclosure-title:hover) {
		background: var(--hover);
	}
	.playback-menu :global(.disclosure-title[aria-expanded='true']) {
		background: var(--tint);
		color: var(--iris);
		margin-bottom: 6px;
	}
	.menu-volume {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 4px 9px 3px 0;
	}
	.menu-volume :global(.range-control) {
		flex: 1;
		max-width: none;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.playback-menu :global(.disclosure-title) {
			min-height: 44px;
		}
	}
	.transport :global(.scale) {
		font-size: 12px;
		min-width: calc(7ch + 10px);
		color: var(--second);
		padding: 5px;
	}
	.resolution {
		color: var(--second);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		min-width: max-content;
		padding-inline-start: 4px;
	}
	@container (max-width: 560px) {
		.resolution {
			font-size: 11px;
			min-width: min-content;
			white-space: normal;
			line-height: 1.3;
		}
	}
	.coords {
		width: 12ch;
		text-align: right;
	}
	.swatch {
		height: 16px;
		width: 16px;
		border-radius: 50%;
		border: 1px solid var(--edge2);
	}
	:global(.details) {
		max-width: 170px;
	}
	.transport :global(.play) {
		color: var(--ink);
		background: var(--well);
		border-radius: 50%;
	}
	.transport :global(.code) {
		font-size: 13px;
		font-weight: 580;
		padding: 4px;
	}
	.row :global(.code .total) {
		font-size: 12px;
		font-weight: 430;
	}
	:global(.volume) {
		width: 70px;
		margin-right: 10px;
	}

	.selection {
		font-size: 11px;
		gap: 9px;
		justify-content: center;
		color: var(--iris);
		margin-block: -2px;
	}
	.transport :global(.side) {
		color: var(--hint);
		padding: 3px;
		font-weight: 650;
	}
	.transport :global(.side[aria-pressed='true']) {
		color: var(--iris);
	}
	@container (max-width:760px) {
		.row {
			overflow-x: auto;
			scrollbar-width: none;
			/* Keep the keyboard outline inside the scrollport without moving the controls. */
			padding: 4px;
			margin: -4px;
			scroll-padding: 4px;
		}
		.extras :global(.volume),
		.coords,
		.total {
			display: none;
		}
	}
	@container (max-width:660px) {
		.extras,
		.transport :global(.z-step) {
			display: none;
		}
		.transport :global(.scale) {
			padding: 5px;
			min-height: 44px;
		}
	}
	@container (max-width:410px) {
		:global(.details) {
			max-width: 80px;
		}
		.controls :global(.icon:not(.play)) {
			display: none;
		}
	}
	@media (pointer: coarse) {
		@container (max-width:940px) {
			/* Leave space for the 44px touch targets beside the volume control. */
			.row { gap: 2px; }
			.total { display: none; }
		}
	}
	@media (max-width: 767px) {
		.transport {
			padding: 4px;
		}
		.row {
			gap: 2px;
		}
		.transport :global(.code) {
			font-size: 11px;
		}
		:global(.details) {
			max-width: 100px;
		}
		.coords {
			display: none;
		}
	}
	@media (max-height: 600px) {
		.transport {
			padding-block: 4px;
			gap: 2px;
		}
	}
	@media (min-width: 768px) and (pointer: fine) {
		.transport:not(.watch-overlay) { padding: 3px 6px; gap: 2px; }
		.transport.still { padding: 1px 5px; }
		.still .row, .still .group { gap: 2px; }
		.still .resolution { flex: 0 0 auto; font-size: 11px; margin-inline: 6px; }
		.still .group, .still :global(.fit-view) { order: -1; }
		.still :global(.scale) { padding: 1px 3px; min-height: 24px; min-width: 7ch; font-size: 11px; color: var(--ink); }
		.still .row :global(.icon) { min-height: 24px; width: 24px; }
		.still .row :global(.icon svg) { width: 14px; height: 14px; }
	}
</style>
