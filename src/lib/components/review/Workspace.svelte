<script lang="ts">
	import { lab, titlePrefix } from '#lib/client/channel.js';
	import { arrive, fadeControls, flyPanel } from '#lib/client/ui-motion.js';
	import ToolDock from './ToolDock.svelte';
	import RulerOverlay from './RulerOverlay.svelte';
	import ReferencePane from './ReferencePane.svelte';
	import QuickVersion from './QuickVersion.svelte';
	import * as Resizable from '#lib/components/ui/resizable/index.js';
	import { Slider } from '#lib/components/ui/slider/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { onMount, untrack } from 'svelte';
	import { app, prefs, settings } from '#lib/client/state.svelte.js';
	import { referenceDrop } from '#lib/client/reference-drop.js';
	import { Review } from '#lib/client/review.svelte.js';
	import { within, clock } from '#lib/client/util.js';
	import type { Project } from '#lib/types.js';
	import Header from './Header.svelte';
	import ViewMenu from './ViewMenu.svelte';
	import CompareBar from './CompareBar.svelte';
	import Properties from './Properties.svelte';

	import Surface from './Surface.svelte';
	import AudioStage from './AudioStage.svelte';
	import FloatingNotes from './FloatingNotes.svelte';
	import CommentsPanel from './CommentsPanel.svelte';
	import Transport from './Transport.svelte';
	import Filmstrip from './Filmstrip.svelte';
	import Draft from './Draft.svelte';
	import Pencil from '@lucide/svelte/icons/pencil-ruler';
	import Message from '@lucide/svelte/icons/message-square';
	import Minimize from '@lucide/svelte/icons/minimize';
	import Play from '@lucide/svelte/icons/play';
	import Audio from '@lucide/svelte/icons/audio-lines';
	import Next from '@lucide/svelte/icons/chevron-right';
	import Prev from '@lucide/svelte/icons/chevron-left';
	import X from '@lucide/svelte/icons/x';

	let {
		project,
		aid,
		owner,
		query,
		compare = false
	}: { project: Project; aid: string; owner: boolean; query: URLSearchParams; compare?: boolean } = $props();
	const r = untrack(() => new Review(project, aid, owner, query, compare));
	const p = $derived(r.player);
	$effect(() => {
		if (app.dialog === 'help') untrack(() => r.player.pause());
	});
	let init = false;
	const header = $derived(r.visible('header'));
	const transport = $derived(r.visible('transport'));
	// The layout owns the space for each row. Playback can only change its opacity.
	const reviewVideo = $derived(!r.still && !r.audio && !r.cinema && !r.focus);
	const headerSlot = $derived(r.rowMounted('header'));
	const transportSlot = $derived(r.rowMounted('transport'));
	const tools = $derived(r.visible('tools'));
	const notes = $derived(r.visible('notes'));
	const film = $derived(r.visible('filmstrip'));
	const showCompare = $derived(r.double && !r.cinema && (!r.focus || r.layout.header === 'pinned'));
	const properties = $derived(
		!r.audio &&
			!r.focus &&
			!r.cinema &&
			!['hand', 'zoom', 'pin', 'eraser'].includes(r.mark.tool) &&
			(r.mark.tool !== 'trim' || r.mark.brushEnabled) &&
			(r.mark.tool !== 'select' || r.mark.selected.length > 0) &&
			r.layout.tools !== 'hidden'
	);
	// Video and its transport must stay in the visible part of the workspace.
	const videoNotes = $derived(notes && !r.still && !r.audio);
	const floatingNotes = $derived(!videoNotes && notes && r.tab === 'notes' && r.layout.notes === 'auto' && app.device !== 'narrow');
	const overlaid = $derived(!videoNotes && !floatingNotes && notes && r.layout.notes === 'auto' && app.device !== 'narrow');
	const narrow = $derived(app.device === 'narrow');

	// Retain the dock gutter while tools auto-hide so showing the toolbar
	// never moves a guide or blocks the strip where a drag starts.
	const dockSpace = $derived(tools || (r.rulerSize > 0 && !narrow && !r.focus && !r.cinema && r.layout.tools === 'auto'));

	let workHeight = $state(0);
	let workWidth = $state(0);
	let filmWidth = $state(0);
	let panel = $state<ReturnType<typeof Resizable.Pane>>();
	const available = $derived(
		Math.max(1, workWidth - (film && !narrow ? filmWidth : 0) - 1)
	);
	const docked = $derived(notes && (videoNotes || r.layout.notes === 'pinned') && !narrow && available > 580);
	// Keep a compact player usable when both sidebars are open, without changing the saved notes width.
	const notesLimit = $derived(film && !narrow ? within(available - 320, 290, 600) : 600);
	const notesWidth = $derived(Math.min(r.layout.width, notesLimit));
	const minPanel = $derived(Math.min(48, 29000 / available));
	const maxPanel = $derived(Math.min(56, (notesLimit * 100) / available));
	const wanted = $derived(within((notesWidth * 100) / available, minPanel, maxPanel));
	$effect(() => {
		const pane = panel,
			size = wanted;
		if (!pane || !docked || r.gesturing) return;
		untrack(() => {
			if (Math.abs(pane.getSize() - size) > 0.1) pane.resize(size);
		});
	});
	function resized(percentage: number, previous?: number) {
		if (previous == null || !docked) return;
		if (r.gesturing || document.activeElement?.hasAttribute('data-pane-resizer'))
			r.layout.width = Math.round((percentage * available) / 100);
	}
	// A temporary panel should reveal the current mark without changing the zoom.
	const shift = $derived.by(() => {
		if (!overlaid || !r.selected || !r.revealNote || r.audio || !r.width || r.unavailable) return 0;
		const i = (r.comparing ? r.slot : r.selected.side === 'reference' ? 1 : 0) as 0 | 1;
		// Reveal a note once. Recomputing this offset on each camera tick fights the user's pan.
		const view = untrack(() => r.getView(i)),
			pin = r.selected.pins?.[0],
			end = r.selected.draw[0]?.pts.at(-1);
		const x = (pin?.x ?? end?.[0] ?? 0.5) * view.w;
		const at =
			view.width / 2 +
			(x - view.x) * view.scale +
			r.rulerSize + (r.display === 'split' && !r.stacked && i ? view.width + r.rulerSize + 2 : 0);
		return within(r.width - notesWidth - 72 - at, -notesWidth, 0);
	});
	const stagger = $derived(r.double && r.display === 'split');
	const showHandle = $derived(!r.cinema && !headerSlot);
	let stage = $state<HTMLDivElement>();
	onMount(() => r.connect());
	// iOS can pan the visual viewport without resizing the layout viewport.
	// Follow it only while typing in Notes, never on pinch zoom.
	function fitKeyboard(room: HTMLElement) {
		const viewport = window.visualViewport;
		if (!viewport) return;
		function update() {
			const editing = viewport?.scale === 1 && room.querySelector('.notes :is(input,textarea):focus');
			if (editing && viewport && viewport.height < innerHeight - 60) {
				room.style.height = viewport.height + 'px';
				room.style.top = viewport.offsetTop + 'px';
				room.classList.add('keyboard');
			} else {
				room.style.removeProperty('height');
				room.style.removeProperty('top');
				room.classList.remove('keyboard');
			}
		}
		const controller = new AbortController();
		const options = { signal: controller.signal };
		viewport.addEventListener('resize', update, options);
		viewport.addEventListener('scroll', update, options);
		room.addEventListener('focusin', update, options);
		room.addEventListener('focusout', update, options);
		return { destroy: () => controller.abort() };
	}
	// An inspection is valid only for the same frame, comparison and tool.
	$effect(() => {
		void r.aids;
		void app.dialog;
		void r.display;
		void r.blink;
		void r.mark.tool;
		void r.numbers;
		void r.external;
		if (!p.playing) void p.clock;
		untrack(() => { if (r.probe.active) r.probe.clear(); });
	});
	// A resize or layout change invalidates an animation's screen coordinates.
	$effect(() => {
		void r.paneWidth;
		void r.paneHeight;
		void r.dpr;
		void r.lock;
		void r.display;
		void r.mark.tool;
		void app.dialog;
		untrack(() => r.motion.stop());
	});
	$effect(() => {
		if (app.ready && r.width > 0 && r.height > 0 && !init) {
			init = true;
			untrack(() => r.init());
		}
	});
	// A remote attachment must not interrupt typing, a stroke, a seek or a save.
	$effect(() => {
		if (
			r.pendingReference !== undefined &&
			!r.busy &&
			!r.mark.saving &&
			!r.unavailable &&
			!r.closed &&
			!(r.left.pair && r.mark.dirty)
		) {
			untrack(() => r.applyPendingReference());
		}
	});
	$effect(() => {
		void p.playing;
		void prefs.autoHide;
		void prefs.labHidePaused;
		void r.layout.transport;
		untrack(() => r.wake());
	});
	$effect(() => {
		void p.sound;
		void prefs.volume;
		void prefs.rate;
		void prefs.muted;
		untrack(() => p.mix());
	});
	function key(e: KeyboardEvent) {
		r.keys(e);
	}
</script>

<svelte:head>
	<title>{titlePrefix}{r.asset?.title || 'Review'} · {r.project.title} · Review Room</title>
</svelte:head>
<svelte:window onkeydown={key} onpointermove={() => r.wake()} onpointerdown={() => r.wake()}
	onfocusin={() => r.wake()} />
{#if r.closed || r.unavailable}
	<main class="missing">
		<h1>
			{r.closed
				? 'Project unavailable'
				: !r.asset
					? 'Asset unavailable'
					: 'This version is no longer available'}
		</h1>
		<p>Check Trash or select another review.</p>
		<div>
			<Button variant="secondary" size="room" href="/" class="btn">Library</Button>
			{#if r.asset && !r.closed}<Button
					variant="secondary"
					size="room"
					href={r.path + '?v=' + r.asset.versions.at(-1)!.n}
					class="btn"
				>
					Latest version
				</Button>{/if}
			{#if r.owner}<Button size="room" variant="default" class="action" onclick={() => settings('trash')}>
					Check Trash
				</Button>{/if}
		</div>
	</main>
{:else}
	<main
		class="room" use:fitKeyboard
		data-review-player={lab && !r.comparing && (!r.external || stagger) && !r.left.unavailable && !r.cameras[0] && r.detail < 0
			? r.pid + '/' + r.aid : undefined}
		data-version={lab ? r.left.n : undefined}
		class:review-video={reviewVideo}
		class:starting={!app.ready}
		class:focused={r.focus}
		class:quiet={p.playing && r.idle && prefs.autoHide}
		style:--panel={notesWidth + 'px'}
	>
		{#if headerSlot}<div
				class="head"
				use:fadeControls={header}
				class:asleep={!header}
				inert={!header}
				data-chrome="header"
			>
				<Header {r} {showCompare} {properties} />
			</div>{/if}
		{#if header && r.focus}
			<Button
				size="room"
				variant="ghost"
				class="icon exit-pinned float"
				title="Exit focus"
				aria-label="Exit focus"
				onclick={() => (r.focus = false)}
			>
				<Minimize />
			</Button>
		{/if}
		{#if r.cinema && transport && r.alternate != null}
			<div class="escape float" data-chrome="transport"><QuickVersion {r} /></div>
		{/if}
		{#if showHandle}
			<div class="escape float" data-chrome="header">
				<QuickVersion {r} />
				{#if r.focus}<Button
						size="room"
						variant="ghost"
						class="icon"
						aria-label="Exit focus"
						title="Exit focus"
						onclick={() => (r.focus = false)}
					>
						<Minimize />
					</Button>{/if}
				<ViewMenu {r} />
			</div>
		{/if}
		<div
			class="work"
			bind:clientWidth={workWidth}
			bind:clientHeight={workHeight}
			class:overlaid
			class:sheet={notes && narrow && !videoNotes}
			class:videoNotes
		>
			{#if film}
				<aside
					id="project-filmstrip"
					use:arrive={'tools'}
					class="film"
					data-chrome="filmstrip"
					aria-label="Project filmstrip"
					bind:offsetWidth={filmWidth}
				>
					<Filmstrip {r} />
				</aside>
			{/if}
			<Resizable.PaneGroup direction="horizontal" class="review-area" keyboardResizeBy={1}>
				<Resizable.Pane order={1} class="main-pane" minSize={42}>
					<div class="center" style:--ruler={r.rulerSize+'px'} class:measuring={r.rulerSize > 0}
						class:dockTop={dockSpace && prefs.labDock === 'top'}
						class:dockLeft={dockSpace && prefs.labDock === 'left'}>
						{#if !headerSlot && (showCompare || properties)}
							<div class="properties floating" data-chrome="header">
								{#if showCompare}<CompareBar {r} />{/if}
								{#if properties}<Properties {r} />{/if}
							</div>
						{/if}
						<div class="screen-area" class:cinema={r.cinema} class:hasrange={p.valid}>
							<div class="canvas-area" use:referenceDrop={r} style:background={r.still ? prefs.background : '#0d0d0d'}>
								{#if tools}<ToolDock {r} />{/if}
								<div
									class="stage"
									style:transform={shift ? 'translateX(' + shift + 'px)' : undefined}
									bind:this={stage}
									bind:clientWidth={r.width}
									bind:clientHeight={r.height}
									style:background={r.still ? prefs.background : '#0d0d0d'}
									class:split={stagger}
									class:stacked={r.stacked}
								>
									{#if r.audio}
										<AudioStage {r} />
									{:else}
										{#each [0, 1] as index}
											{#if !index || r.double}
												{@const i = index as 0 | 1}
												{@const ver = r.versionAt(i)}
												<div
													class="pane"
													class:diff={i === 1 && r.display === 'difference'}
													class:off={r.double && r.display === 'blink' && i !== r.blink}
													style:clip-path={i === 1 && r.display === 'wipe'
														? 'inset(0 0 0 calc(' + r.divider + '% + ' + r.rulerSize * (1 - r.divider/100) + 'px))'
														: undefined}
													style:background={r.still ? prefs.background : '#0d0d0d'}
												>
													<div class="picture">
														{#if i && r.external}
															{#key r.external.key}<ReferencePane {r} source={r.external} />{/key}
														{:else}
															<Surface {r} {i} />
														{/if}
													</div>
													{#if r.rulerSize}
														<RulerOverlay {r} {i} />
													{/if}
													{#if r.double && r.display !== 'difference'}
														<span class="tag" class:right={!!i && r.display === 'wipe'}>
															<b>{i ? 'B' : 'A'}</b>{#if i && r.external}
																<span class="cut">
																	Ref · {r.external.title}{r.external.version
																		? ' · v' + r.external.version.n
																		: ''}
																</span>
															{:else}{r.reference
																	? i
																		? r.left.pair?.right
																		: r.left.pair?.left
																	: 'v' +
																		ver.n +
																		(r.still && !r.sameSize
																			? ' · ' + ver.w + ' × ' + ver.h
																			: '')}
																{#if !r.still && !p.gap(i)}<span class="mono">
																		{clock(p.at(i) ?? 0, true)}
																	</span>{/if}{/if}
														</span>
													{/if}
												</div>
											{/if}
										{/each}
										{#if r.double && r.display === 'wipe'}
											<Slider
												type="single"
												class="wipe"
												thumbPositioning="exact"
												thumbLabel="Wipe divider"
												thumbValueText={Math.round(r.divider) + '%'}
												min={0}
												max={100}
												step={0.1}
												bind:value={r.divider}
												onpointerdown={() => (r.gesturing = true)}
												onValueCommit={() => (r.gesturing = false)}
												onpointercancel={() => (r.gesturing = false)}
											/>
										{/if}
									{/if}
								</div>
								{#if !r.focus && !r.cinema}
									{#if !tools && r.layout.tools === 'auto'}
										<Button
											size="room"
											variant="ghost"
											class="icon float tools-handle"
											data-chrome="tools"
											title="Show tools"
											aria-label="Show tools"
											onclick={() => r.toggle('tools')}
											onpointerenter={(e) => {
												if (e.pointerType === 'mouse' && !narrow) r.toggle('tools');
											}}
										>
											{#if r.audio}<Audio />{:else}<Pencil />{/if}
										</Button>
									{/if}
									{#if !notes && r.layout.notes === 'auto' && !narrow}
										<Button
											size="room"
											variant="ghost"
											class="icon float note-handle"
											data-chrome="notes"
											title="Show notes"
											aria-label="Show notes"
											onclick={() => r.open()}
											onpointerenter={(e) => {
												if (e.pointerType === 'mouse') r.open();
											}}
										>
											<Message />
										</Button>
									{/if}
									{#if r.queue && (!notes || r.tab !== 'notes')}
										<div class="small-queue float" class:no-header={!headerSlot} data-chrome="queue">
											<Button
												size="room"
												variant="ghost"
												class="icon"
												aria-label="Previous open note"
												onclick={() => r.navigateQueue(-1)}
											>
												<Prev />
											</Button>
											<span class="fine">{r.queueItems.length} open</span>
											<Button
												size="room"
												variant="ghost"
												class="icon"
												aria-label="Next open note"
												onclick={() => r.navigateQueue(1)}
											>
												<Next />
											</Button>
											<Button
												size="room"
												variant="ghost"
												class="icon"
												aria-label="Exit review queue"
												onclick={() => (r.queue = false)}
											>
												<X />
											</Button>
										</div>
									{/if}
								{/if}
								{#if !r.focus}<Draft {r} visible={!(notes && r.tab === 'notes')} />{/if}
							</div>
							{#if transportSlot}
								<div
									class="transport"
									use:fadeControls={transport}
									class:overlay={r.overlay}
									class:sleeping={!transport}
									inert={!transport}
									data-chrome="transport"
								>
									<Transport {r} />
								</div>
							{:else if !r.still && !r.focus && !p.playing}
								<Button
									size="room"
									variant="ghost"
									class="icon float play-handle"
									aria-label="Play"
									onclick={() => p.play()}
								>
									<Play />
								</Button>
							{/if}
						</div>
					</div>
				</Resizable.Pane>
				{#if docked}
					<Resizable.Handle
						class="panel-edge"
						aria-label="Notes width"
						onDraggingChange={(active) => (r.gesturing = active)}
					/>
					<Resizable.Pane
						order={2}
						bind:this={panel}
						defaultSize={wanted}
						minSize={minPanel}
						maxSize={maxPanel}
						onResize={resized}
					>
						<aside class="notes" aria-label="Review panel" data-chrome="notes" use:arrive={'panel'}>
							<CommentsPanel {r} />
						</aside>
					</Resizable.Pane>
				{/if}
			</Resizable.PaneGroup>
			{#if floatingNotes}
				<FloatingNotes {r} width={workWidth} height={workHeight} />
			{:else if videoNotes && !docked}
				<aside class="notes video-panel" aria-label="Review panel" data-chrome="notes">
					<CommentsPanel {r} />
				</aside>
			{:else if notes && !docked}
				<aside
					class="notes temporary"
					transition:flyPanel={'right'}
					aria-label="Review panel"
					data-chrome="notes"
					onpointerenter={() => r.enter('notes')}
					onpointerleave={() => r.leave('notes')}
				>
					<CommentsPanel {r} />
				</aside>
			{/if}
		</div>
	</main>
{/if}

<style>
	.room {
		position: fixed;
		inset: 0;
		width: 100%;
		height: calc(100dvh * var(--display-scale, 1));
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
			env(safe-area-inset-left);
		font-size: 13px;
		background: var(--paper);
		color: var(--ink);
	}
	/* The server cannot know desktop zoom, touch mode or saved panel positions.
	   Keep media loading and allow measurement before painting the controls. */
	@media (scripting: enabled) {
		.room.starting :global([data-chrome]) { visibility: hidden; }
	}
	.room.review-video {
		background: #0d0d0d;
	}
	.head {
		z-index: 8;
		border-bottom: 1px solid var(--edge);
		background: var(--paper);
		flex: none;
		transition: opacity var(--move) var(--curve);
	}
	.head.asleep {
		opacity: 0;
		pointer-events: none;
	}
	.work,
	.center,
	.screen-area,
	.canvas-area {
		min-width: 0;
		min-height: 0;
		position: relative;
		display: flex;
		flex: 1;
	}
	.center {
		flex-direction: column;
		height: 100%;
		width: 100%;
	}
	.work :global(.review-area) {
		flex: 1;
		min-width: 0;
		min-height: 0;
	}
	.work :global(.panel-edge) {
		z-index: 8;
		outline-offset: 0;
	}
	.work :global(.panel-edge:after) {
		width: 12px;
	}
	.work :global(.panel-edge:before) { content: ""; position: absolute; width: 4px; height: 36px; background: var(--hint); border-radius: 4px; opacity: .65; }
	.work :global(.panel-edge:hover),
	.work :global(.panel-edge:focus-visible) {
		background: var(--iris);
	}
	.properties,
	.transport,
	.film {
		position: relative;
		flex: none;
		background: var(--paper);
		z-index: 3;
		min-width: 0;
	}
	.properties {
		display: flex;
		align-items: center;
		gap: 2px;
		background: var(--shelf);
		border-bottom: 1px solid var(--edge);
	}
	.properties :global(.bar) {
		max-width: 100%;
	}
	.properties:has(:global(.props)) :global(.bar) {
		max-width: 47%;
		border-right: 1px solid var(--edge);
	}
	.screen-area {
		flex-direction: column;
	}
	.transport {
		border-top: 1px solid var(--edge);
		transition: opacity var(--move) var(--curve);
	}
	.transport.overlay {
		position: absolute;
		z-index: 5;
		inset: auto 0 0;
		background: none;
		border: none;
	}
	.overlay:before {
		content: '';
		position: absolute;
		inset: -66px 0 0;
		pointer-events: none;
		background: linear-gradient(0deg, #000a 0%, #0005 48%, transparent);
	}
	.transport.sleeping {
		opacity: 0;
		pointer-events: none;
	}
	.cinema .transport.overlay {
		padding-inline: clamp(0px, calc(1vw * var(--display-scale, 1)), 30px);
		padding-bottom: clamp(2px, calc(1.1vh * var(--display-scale, 1)), 16px);
	}
	.screen-area:has(.overlay) :global(.draft) {
		bottom: 94px;
	}
	.screen-area.hasrange:has(.overlay) :global(.draft) {
		bottom: 142px;
	}
	.screen-area:has(.overlay) :global(.loading) {
		bottom: 102px;
	}
	.canvas-area {
		overflow: hidden;
	}
	.properties.floating {
		position: absolute;
		inset: 8px 8px auto;
		width: max-content;
		max-width: calc(100% - 16px);
		margin-inline: auto;
		border: 1px solid var(--edge);
		border-radius: var(--radius-xl);
		box-shadow: var(--fade);
		background: color-mix(in srgb, var(--shelf) 94%, transparent);
	}
	.dockTop .properties.floating { top: 64px; }
	.dockLeft .properties.floating { left: 64px; max-width: calc(100% - 72px); }
	.screen-area:has(.overlay) :global(.reach) { bottom: min(94px, 28%); }
	.screen-area.hasrange:has(.overlay) :global(.reach) { bottom: min(142px, 32%); }
	.overlaid .canvas-area :global(.reach) { right: calc(min(var(--panel), calc(56vw * var(--display-scale, 1))) + 8px); }
	.properties {
		height: 44px;
	}
	.overlaid .transport {
		margin-right: min(var(--panel), calc(56vw * var(--display-scale, 1)));
	}
	.quiet :global(.float:not(.escape)) {
		opacity: 0;
		pointer-events: none;
	}
	.stage {
		position: absolute;
		inset: 0;
		isolation: isolate;
		overflow: hidden;
	}
	.picture { display: contents; }
	.measuring .picture {
		display: block;
		position: absolute;
		inset: var(--ruler) 0 0 var(--ruler);
		overflow: hidden;
	}
	.measuring.dockLeft .stage { left: 60px; }
	.measuring.dockTop .stage { top: 60px; }
	.measuring .tag { top: calc(var(--ruler) + 8px); }
	.measuring .tag:not(.right) { left: calc(var(--ruler) + 8px); }
	.measuring .properties.floating { top: calc(var(--ruler) + 8px); }
	.measuring.dockTop .properties.floating { top: calc(68px + var(--ruler)); }
	.split {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: 100%;
		gap: 2px;
	}
	.stacked {
		grid-template-columns: 100%;
		grid-template-rows: repeat(2, minmax(0, 1fr));
	}
	.pane {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.split .pane {
		position: relative;
	}
	.off {
		visibility: hidden;
		pointer-events: none;
	}
	.diff {
		mix-blend-mode: difference;
	}
	.tag {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		position: absolute;
		top: 10px;
		left: 11px;
		background: #151515dd;
		border-radius: 4px;
		color: white;
		font-size: 11px;
		line-height: 1.4;
		pointer-events: none;
		padding: 5px 8px;
		max-width: calc(100% - 24px);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.dockLeft:not(.measuring) .stacked .tag:not(.right),
	.dockLeft:not(.measuring) .pane:first-child .tag {
		left: calc(var(--rail-size, 48px) + 16px);
		max-width: calc(100% - var(--rail-size, 48px) - 26px);
	}
	.dockTop:not(.measuring) .tag { top: calc(var(--rail-size, 48px) + 16px); }
	.tag.right {
		left: auto;
		right: 11px;
	}
	.tag b {
		color: #d5d5d5;
	}
	.tag .mono {
		opacity: 0.8;
	}
	.stage :global(.wipe) {
		position: absolute;
		inset: var(--ruler) 0 0 var(--ruler);
		width: calc(100% - var(--ruler));
		height: calc(100% - var(--ruler));
		pointer-events: none;
	}
	.stage :global(.wipe [data-slot='slider-track']) {
		opacity: 0;
	}
	.stage :global(.wipe [data-slot='slider-thumb']) {
		width: 26px;
		height: 100%;
		border: none;
		cursor: ew-resize;
		display: grid;
		place-items: center;
		pointer-events: auto;
		touch-action: none;
		box-shadow: none;
		background: none;
		border-radius: 0;
	}
	.stage :global(.wipe [data-slot='slider-thumb']:before) {
		content: '';
		position: absolute;
		width: 2px;
		inset-block: 0;
		background: white;
		box-shadow: 0 0 3px #11111180;
	}
	.stage :global(.wipe [data-slot='slider-thumb']:after) {
		content: '‹ ›';
		position: absolute;
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: white;
		box-shadow: 0 1px 8px #0003;
		font-size: 17px;
		color: #171717;
		font-weight: 620;
	}
	.notes {
		z-index: 7;
		flex: none;
		position: relative;
		background: var(--paper);
		min-height: 0;
	}
	.notes:not(.temporary) {
		height: 100%;
		width: 100%;
	}
	.work.videoNotes { container: video-review / size; }
	.notes.video-panel {
		flex: 0 0 min(46%, 360px);
		min-width: 0;
		overflow: auto;
		border-left: 1px solid var(--edge);
	}
	@media (max-width: 767px) {
		.work.videoNotes { flex-direction: column; }
		.work.videoNotes .film { order: 1; max-height: 14%; overflow: auto; }
		.work.videoNotes .video-panel {
			flex: 0 0 48%;
			height: auto;
			border: 0;
			border-top: 1px solid var(--edge);
		}
		@container video-review (max-height: 500px) {
			.videoNotes:has(:global(.foot .docked)) .transport :global(.watch) { display: none; }
			.videoNotes:has(:global(.foot .docked)) .video-panel { flex-basis: 56%; }
		}
		.work.videoNotes :global(.review-area) { height: auto !important; }
	}
	@media (min-width: 560px) and (max-width: 767px) and (orientation: landscape) {
		.work.videoNotes:not(:has(.film)) { flex-direction: row; }
		.work.videoNotes:not(:has(.film)) .video-panel { width: auto; flex-basis: 44%; border: 0; border-left: 1px solid var(--edge); }
	}
	.notes.temporary {
		width: min(var(--panel), calc(56vw * var(--display-scale, 1)));
		border-left: 1px solid var(--edge);
	}
	.temporary {
		position: absolute;
		box-shadow: var(--fade);
		animation: appear var(--move) var(--curve);
	}
	.notes.temporary {
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 9;
	}
	.film {
		width: clamp(190px, calc(18vw * var(--display-scale, 1)), 248px);
		container: filmstrip / inline-size;
		min-height: 0;
		border-right: 1px solid var(--edge);
		animation: appear var(--move) var(--curve);
	}
	:global(.room .float) {
		position: absolute;
		display: flex;
		align-items: center;
		background: color-mix(in srgb, var(--lift) 92%, transparent);
		border: 1px solid var(--edge);
		box-shadow: 0 2px 8px #12121217;
		z-index: 4;
		border-radius: 6px;
	}
	.room :global(.exit-pinned) {
		right: 10px;
		top: 62px;
		z-index: 15;
	}
	.escape {
		position: fixed;
		right: 10px;
		top: max(8px, env(safe-area-inset-top));
		z-index: 12;
	}
	.room :global(.tools-handle) {
		top: 50%;
		left: 7px;
		transform: translateY(-50%);
	}
	.measuring.dockTop :global(.tools-handle) {
		top: 8px;
		left: 50%;
		transform: translateX(-50%);
	}
	.measuring:not(.dockTop, .dockLeft) :global(.tools-handle) {
		left: calc(var(--ruler) + 7px);
	}
	.room :global(.note-handle) {
		top: 50%;
		right: 7px;
		transform: translateY(-50%);
		opacity: 0.62;
	}
	.room :global(.play-handle) {
		bottom: 6px;
		left: 50%;
	}
	.room .small-queue {
		display: none;
		top: 7px;
		right: 8px;
	}
	.room .small-queue.no-header {
		display: flex;
	}
	.missing {
		display: grid;
		place-content: center;
		justify-items: center;
		height: calc(100dvh * var(--display-scale, 1));
		gap: 14px;
	}
	.missing h1 {
		font-size: 23px;
		font-weight: 620;
	}
	@media (min-width: 768px) and (max-width: 940px) {
		.work:has(.notes) .film {
			width: 100px;
		}
	}
	@media (max-width: 870px) {
		.room .small-queue {
			display: flex;
		}
	}
	@media (max-width: 767px) {
		.work {
			flex-direction: column-reverse;
		}
		.properties {
			height: 54px;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.film {
			width: 100%;
			border-right: 0;
			border-top: 1px solid var(--edge);
		}
		.notes.temporary {
			left: 0;
			top: auto;
			width: 100%;
			height: var(--sheet-height, calc(56dvh * var(--display-scale, 1)));
			border-radius: 9px 9px 0 0;
			overflow: hidden;
			border: 1px solid var(--edge);
		}
		.stage :global(.wipe [data-slot='slider-thumb']) {
			width: 44px;
		}
	}
	@media (max-height: 500px) {
		.tag {
			top: 4px;
			left: 5px;
			padding: 2px 5px;
		}
		.properties {
			max-height: 44px;
		}
	}
	@media (max-width: 767px) {
		.work.sheet {
			--sheet-height: calc(56dvh * var(--display-scale, 1));
			padding-bottom: 0;
		}
		.room:global(.keyboard) .work.sheet { --sheet-height: 100%; padding-bottom: 0; }
	}
	@media (max-width: 767px) and (max-height: 540px) and (orientation: portrait) {
		.work.sheet { --sheet-height: 100%; padding-bottom: 0; }
	}
	@media (max-height: 500px) and (orientation: landscape) {
		.notes.temporary { top: 0; left: auto; width: min(var(--panel), calc(56vw * var(--display-scale, 1))); height: 100%; }
	}
	@media (min-width: 768px) and (pointer: fine) {
		.properties { height: var(--options-height); }
		.properties.floating { border: 0; border-radius: 4px; }
		.dockTop .properties.floating { top: calc(var(--rail-size) + 10px); }
		.dockLeft .properties.floating { left: calc(var(--rail-size) + 10px); max-width: calc(100% - var(--rail-size) - 18px); }
		.measuring.dockLeft .stage { left: calc(var(--rail-size) + 8px); }
		.measuring.dockTop .stage { top: calc(var(--rail-size) + 8px); }
		.measuring.dockTop .properties.floating { top: calc(var(--rail-size) + 16px + var(--ruler)); }
	}
	.canvas-area:global([data-reference-drop])::after {
		content: 'Drop to compare';
		position: absolute;
		inset: 8px 8px 8px 50%;
		display: grid;
		place-items: center;
		z-index: 40;
		pointer-events: none;
		background: rgb(0 0 0 / 64%);
		color: white;
		border: 2px dashed rgb(255 255 255 / 70%);
		border-radius: 6px;
		font-size: 15px;
		font-weight: 600;
	}
</style>
