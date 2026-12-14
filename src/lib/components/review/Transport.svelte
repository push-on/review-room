<script lang="ts">
	import SpeedControl from './SpeedControl.svelte';
	import * as Context from '#lib/components/ui/context-menu/index.js';
	import TransportMenu from './TransportMenu.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import Palette from '@lucide/svelte/icons/palette';
	import Native from '@lucide/svelte/icons/scan-search';
	import Scissors from '@lucide/svelte/icons/scissors';
	import Graphics from '@lucide/svelte/icons/layers';
	import Voice from '@lucide/svelte/icons/mic';
	import Music from '@lucide/svelte/icons/music';
	import Other from '@lucide/svelte/icons/dot';
	import { toast } from 'svelte-sonner';
	import Disclosure from '../app/Disclosure.svelte';
	import Timer from '@lucide/svelte/icons/timer';
	import ReviewTools from '@lucide/svelte/icons/pencil-ruler';
	import Sliders from '@lucide/svelte/icons/sliders-horizontal';
	import Info from '@lucide/svelte/icons/info';
	import Screen from '@lucide/svelte/icons/rectangle-horizontal';
	import ColorPicker from '../app/ColorPicker.svelte';
	import WatchControls from './WatchControls.svelte';
	import Settings from '@lucide/svelte/icons/settings';
	import Captions from '@lucide/svelte/icons/captions';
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
	import { clock, tcode, within } from '#lib/client/util.js';
	import { askText } from '#lib/client/prompts.svelte.js';
	import { lanes } from '#lib/history.js';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Left from '@lucide/svelte/icons/step-back';
	import Right from '@lucide/svelte/icons/step-forward';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Volume from '@lucide/svelte/icons/volume-2';
	import Mute from '@lucide/svelte/icons/volume-x';
	import Repeat from '@lucide/svelte/icons/repeat';
	import RangeIcon from '@lucide/svelte/icons/between-vertical-start';
	import Plus from '@lucide/svelte/icons/plus';
	import Minus from '@lucide/svelte/icons/minus';
	import Fit from '@lucide/svelte/icons/scan';
	import More from '@lucide/svelte/icons/ellipsis';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Wave from '@lucide/svelte/icons/audio-lines';
	import X from '@lucide/svelte/icons/x';
	import Menu from '../app/Menu.svelte';
	import PinToggle from './PinToggle.svelte';
	import Timeline from './Timeline.svelte';

	let { r }: { r: Review } = $props();
	const p = $derived(r.player),
		view = $derived(r.getView(r.slot));
	const percent = $derived(Math.round(view.dpr * view.scale * 1000) / 10);
	const captionTrack = $derived(p.tracks[r.slot]);
	let captionInput = $state<HTMLInputElement | null>(null);
	const changes = $derived(r.version.changes || []);
	const populated = $derived(lanes.filter((l) => changes.some((c) => c.kind === l)));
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
	const laneIcons: Record<string, typeof Captions> = {
		captions: Captions,
		graphics: Graphics,
		voice: Voice,
		music: Music,
		cut: Scissors,
		other: Other
	};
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
			title="100% · One screen pixel per source pixel"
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
		class="icon"
		aria-label="Fit to window"
		title="Fit (0)"
		onclick={() => r.fit()}
	>
		<Fit />
	</Button>
{/snippet}
{#snippet range()}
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
{#snippet options()}
	<Menu label="Playback options" width={296}>
		{#snippet trigger()}{#if r.audio}<More />{:else}<Settings />{/if}{/snippet}
		{#snippet children(close)}
			<div class="playback-menu">
				<Label class="menu-item">
					<Timer />Speed <Choice label="Speed" bind:value={prefs.rate} options={speedOptions} />
				</Label>
				{#if !r.audio}
					<Label class="menu-item">
						<Screen />Quality <Choice
							label="Quality"
							value={r.proxy ? 'proxy' : 'original'}
							options={[
								['original', 'Original'],
								['proxy', '720p proxy']
							]}
							onchange={(v) => (r.proxy = v === 'proxy')}
						/>
					</Label>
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
				{#if populated.length}<Label class="menu-item">
						Show change lanes<span class="spacer"></span><Switch bind:checked={prefs.showChanges} />
					</Label>{/if}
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
		<div class="transport" class:video={!r.audio && !r.still} class:watch-overlay={r.overlay}>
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
				{#if prefs.showChanges && populated.length && !r.cinema}
					<div class="changes">
						{#each populated as k}
							{@const Icon = laneIcons[k]}
							<div class="change" data-lane={k}>
								<span role="img" aria-label={k} title={k}><Icon size={14} /></span>
								<div class="segments">
									{#each changes.filter((c) => c.kind === k) as c}
										{@const from = p.onClock(r.slot, c.from)}
										{@const until = p.onClock(r.slot, c.to ?? c.from)}
										{#if from != null && until != null && until >= p.origin && from <= p.origin + p.span}
											<Button
												size="room"
												variant="ghost"
												style={`left:${(100 * (from - p.origin)) / p.span + '%'};width:${(100 * (until - from)) / p.span + '%'}`}
												title={c.text}
												aria-label={'Review ' + c.kind + ' · ' + c.text}
												onclick={() => {
													r.pointNote(c.from, c.to);
													if (c.to) p.loop = true;
													p.play();
												}}
											>
												{c.text}
											</Button>
										{/if}
									{/each}
								</div>
							</div>
						{/each}
					</div>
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
				<WatchControls {r} {seek} {range} {options} openCaptions={() => captionInput?.click()} />
			{:else}
				<div class="row">
					{#if r.still}
						<div class="group previous">
							<Button
								size="room"
								variant="ghost"
								class="icon"
								title="Previous asset"
								aria-label="Previous asset"
								disabled={r.project.assets.length <= 1}
								onclick={() => r.stepAsset(-1)}
							>
								<ChevronLeft />
							</Button>
							<span class="fine mono">
								{r.project.assets.indexOf(r.asset) + 1} / {r.project.assets.length}
							</span>
							<Button
								size="room"
								variant="ghost"
								class="icon"
								title="Next asset"
								aria-label="Next asset"
								disabled={r.project.assets.length <= 1}
								onclick={() => r.stepAsset(1)}
							>
								<ChevronRight />
							</Button>
						</div>
						{#if r.areas.length}
							<Choice
								class="details"
								label="Saved detail"
								value={r.detail}
								options={[[-1, 'Full frame'], ...r.areas.map((a, i) => [i, a.label] as const)]}
								onchange={(n) => r.fit(n)}
							/>
						{/if}
						<div class="spacer"></div>
						{@render zoom()}
						<ToolButton
							label="100%"
							hint="Actual pixels"
							shortcut="1"
							class="native"
							onclick={() => r.native()}
						>
							<Native />
						</ToolButton>
						<div class="spacer"></div>
						{#if r.cursor}<span class="fine mono coords">
								{Math.round(r.cursor[0] * view.w)}, {Math.round(r.cursor[1] * view.h)}
							</span>{/if}
						<Menu label="Canvas background" class="icon backdrop">
							{#snippet trigger()}<Palette /><span
									class="tint-dot"
									style:background={prefs.background}
								></span>{/snippet}
							{#snippet children(close)}
								<span class="kicker">Viewing background</span>
								{#each Object.entries( { Pearl: '#e6e5e3', White: '#ffffff', Grey: '#989898', Charcoal: '#262629', Black: '#000000' } ) as [name, c]}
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
							title="Go to time"
							onclick={seek}
						>
							{r.audio ? clock(p.clock, true) : tcode(p.clock, r.fps)}
							<span class="muted total"> / {clock(p.max)}</span>
						</Button>
						<SpeedControl />
						<span class="spacer"></span>
						<div class="group extras">
							{@render range()}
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
						{@render options()}
					{/if}
					<ToolButton label="Add note" class="add" shortcut="C" onclick={() => r.write()}>
						<Note />
					</ToolButton>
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
	.change[data-lane='music'] {
		--iris: var(--audio-color);
	}
	.change[data-lane='cut'] {
		--iris: var(--video-color);
	}
	.change[data-lane='graphics'] {
		--iris: var(--image-color);
	}
	.change[data-lane='captions'] {
		--iris: var(--violet);
	}
	.change[data-lane='voice'] {
		--iris: var(--note-color);
	}
	.change > span {
		color: var(--iris);
	}
	.video {
		--scrub-track: var(--edge2);
		--scrub-buffer: color-mix(in srgb, var(--ink) 20%, transparent);
		--scrub-preview: var(--edge);
	}
	.transport.video {
		padding: 3px clamp(12px, 1.45vw, 26px) 10px;
		gap: 1px;
	}
	.transport.watch-overlay {
		--scrub-track: #ffffff38;
		--scrub-buffer: #ffffff58;
		--scrub-preview: #ffffff40;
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
	.selection,
	.change {
		display: flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}
	.row {
		min-width: 0;
		overflow: auto;
		scrollbar-width: none;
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
		border-radius: 9px;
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
		min-width: 48px;
		color: var(--second);
		padding: 5px;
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
	.changes {
		display: grid;
		gap: 3px;
		max-height: 86px;
		overflow: auto;
	}
	.change {
		font-size: 10px;
		text-transform: capitalize;
		font-weight: 550;
		color: var(--second);
	}
	.change span {
		width: 22px;
	}
	.segments {
		position: relative;
		flex: 1;
		height: 16px;
		overflow: hidden;
		background: var(--shelf);
		border-radius: 4px;
	}
	.segments :global(button) {
		min-width: 12px;
		position: absolute;
		overflow: hidden;
		padding: 1px 3px;
		background: var(--tint);
		color: var(--iris);
		border-radius: 4px;
		text-align: left;
		height: 16px;
	}
	@container (max-width:760px) {
		.extras :global(.volume),
		.coords,
		.total {
			display: none;
		}
	}
	@container (max-width:660px) {
		.extras,
		.previous,
		.transport :global(.native),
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
		.changes {
			display: none;
		}
		.transport {
			padding-block: 3px;
			gap: 2px;
		}
	}
</style>
