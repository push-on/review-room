<script lang="ts">
	import { goto } from '$app/navigation';
	import { prefersReducedMotion } from 'svelte/motion';
	import { titlePrefix } from '#lib/client/channel.js';
	import { prefs, app } from '#lib/client/state.svelte.js';
	import { familyOf, groupedTools } from '#lib/client/tool-groups.js';
	import { tools, symbols } from '#lib/client/tool-icons.js';
	import { toolNames } from '#lib/client/review.svelte.js';
	import { styleMenu } from '#lib/marks.js';
	import type { MarkStyle, Mode } from '#lib/types.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Brand from '#lib/components/app/Brand.svelte';
	import Disclosure from '#lib/components/app/Disclosure.svelte';
	import MediaIcon from '#lib/components/app/MediaIcon.svelte';
	import StyleSample from '#lib/components/review/StyleSample.svelte';
	import ExampleMark from './ExampleMark.svelte';
	import CanvasLesson from './CanvasLesson.svelte';
	import { Slider } from '#lib/components/ui/slider/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Hand from '@lucide/svelte/icons/hand';
	import Brush from '@lucide/svelte/icons/brush';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Folder from '@lucide/svelte/icons/folder-search';
	import Copy from '@lucide/svelte/icons/copy';
	import FolderTree from '@lucide/svelte/icons/folder-tree';
	import File from '@lucide/svelte/icons/file';
	import Time from '@lucide/svelte/icons/timer';
	import Link from '@lucide/svelte/icons/link-2';
	import Check from '@lucide/svelte/icons/check';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Replay from '@lucide/svelte/icons/rotate-ccw';
	import Right from '@lucide/svelte/icons/chevron-right';
	import Left from '@lucide/svelte/icons/chevron-left';
	import Pointer from '@lucide/svelte/icons/mouse-pointer-2';
	import Shapes from '@lucide/svelte/icons/shapes';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import X from '@lucide/svelte/icons/x';

	let { data }: { data: { from: string } } = $props();
	const gestures = [
		{ name: 'Flick', kind: 'glide', icon: Hand, tool: 'select', key: 'Middle', action: 'Drag and release to glide' },
		{ name: 'Size', kind: 'size', icon: Brush, tool: 'pen', key: 'B', action: 'Shift + drag to resize' },
		{ name: 'Guides', kind: 'guides', icon: Grid, tool: 'select', key: 'Esc', action: 'Clear review aids' },
		{ name: 'Inspect', kind: 'inspect', icon: Ruler, tool: 'select', key: 'V', action: 'Alt + click or drag' }
	] as const;
	const older = gestures.length;
	const chapters = [
		...gestures,
		{ name: 'Files', icon: Folder, tool: 'select' },
		{ name: 'Tools', icon: Shapes, tool: 'rect' },
		{ name: 'Brush', icon: symbols.pen, tool: 'pen' },
		{ name: 'Text', icon: symbols.text, tool: 'text' },
		{ name: 'Lines', icon: symbols.arrow, tool: 'arrow' }
	] as const;
	const copies = [
		{ title: 'File path', icon: FolderTree, example: 'Exports / Orbit v2.mp4' },
		{ title: 'Filename', icon: File, example: 'Orbit v2.mp4' },
		{ title: 'View link', icon: Link, example: '… / orbit?v=2' },
		{ title: 'Timecode', icon: Time, example: '00:14.000' }
	];
	// This page has no desktop or clipboard calls. All selections are local to the demo.
	let step = $state(0);
	let phase = $state(1);
	let playing = $state(false);
	let progress = $state(.65);
	let once = $state(false);
	const lesson = $derived(gestures[step]);
	const enabled = $derived(lesson
		? lesson.kind === 'glide' ? prefs.labFlickPan : lesson.kind === 'size' ? prefs.labBrush : prefs.labAids
		: prefs.labContext && prefs.labGroups);
	let hidden = $state(false);
	let tool = $state<Mode>('select');
	let style = $state<MarkStyle>();
	let copy = $state(false);
	let copied = $state('');
	let last = $state<Partial<Record<Mode, Mode>>>({});
	const grouped = $derived(step === older + 1);
	const group = $derived(grouped ? familyOf(tool, true) : undefined);
	const menu = $derived(!grouped ? styleMenu(tool) : undefined);
	const slots = $derived(groupedTools(tools, tool, last, true));
	const target = $derived(group?.members.find((item) => item !== tool));
	const desired = $derived(menu?.choices[step === older + 2 ? 2 : 1]);
	const done = $derived(!playing && (lesson ? progress >= 1 : step === chapters.length - 1 && phase === 3));
	const gesture = $derived(grouped ? 'Right-click a tool' : 'Right-click the picture');
	const platform = globalThis.navigator?.platform || '';
	const reveal = /Mac/.test(platform) ? 'Show in Finder' : /Win/.test(platform) ? 'Show in File Explorer' : 'Open containing folder';
	const label = $derived(group?.name || menu?.title || (copy ? 'Copy' : reveal));
	let initialized = false;
	$effect(() => {
		if (!app.ready || initialized) return;
		initialized = true;
		hidden = document.hidden;
		if (!prefersReducedMotion.current && prefs.motion) {
			phase = 0;
			progress = 0;
			playing = true;
		}
	});
	$effect(() => {
		if (!playing || hidden || !app.ready) return;
		if (lesson) {
			let last = performance.now();
			let frame = requestAnimationFrame(advance);
			function advance(now: number) {
				progress = Math.min(1, progress + Math.max(0, now - last) / 4400);
				last = now;
				if (progress < 1) frame = requestAnimationFrame(advance);
				else if (once || step === older - 1) playing = false;
				else chapter(step + 1, true);
			}
			return () => cancelAnimationFrame(frame);
		}
		const wait = [950, 1300, 1000, 1850][phase];
		const timer = setTimeout(() => {
			if (phase === 3) {
				if (step === chapters.length - 1) playing = false;
				else chapter(step + 1, true);
			} else if (phase === 2) {
				if (target) member(target);
				else if (desired) style = desired;
				phase = 3;
			} else phase++;
		}, wait);
		return () => clearTimeout(timer);
	});
	function chapter(index: number, autoplay = false, mode?: Mode) {
		step = (index + chapters.length) % chapters.length;
		phase = autoplay ? 0 : 1;
		once = !autoplay && step < older && prefs.motion && !prefersReducedMotion.current;
		playing = autoplay || once;
		progress = playing ? 0 : .65;
		tool = mode ?? chapters[step].tool;
		style = undefined;
		copied = '';
		copy = false;
	}
	function member(mode: Mode) {
		const family = familyOf(mode, true);
		if (family) last[family.members[0]] = mode;
		tool = mode;
	}
	function useTool(mode: Mode, alternatives = false) {
		if (alternatives || ['rect','ellipse','polygon','eraser','trim'].includes(mode)) chapter(older + 1, false, mode);
		else if (mode === 'pen' || mode === 'highlight') chapter(older + 2, false, mode);
		else if (mode === 'text') chapter(older + 3);
		else if (mode === 'arrow' || mode === 'line') chapter(older + 4, false, mode);
		else chapter(older, false, mode);
	}
	function interact(event: MouseEvent) {
		event.preventDefault();
		playing = false;
		phase = 1;
		copy = false;
		copied = '';
	}
	function play() {
		if (lesson) {
			if (!playing && progress >= 1) progress = 0;
			playing = !playing;
		} else if (done) chapter(older, true);
		else if (playing) playing = false;
		else if (copy) chapter(older, true);
		else playing = true;
	}
	function activate() {
		if (lesson?.kind === 'glide') prefs.labFlickPan = true;
		else if (lesson?.kind === 'size') prefs.labBrush = true;
		else if (lesson) prefs.labAids = true;
		else {
			prefs.labContext = true;
			prefs.labGroups = true;
		}
		void goto(data.from);
	}
</script>

<svelte:head><title>{titlePrefix}What's new · Review Room</title></svelte:head>
<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />

{#snippet cursor()}
	<span class="pointer" aria-hidden="true"><Pointer /></span>
{/snippet}

<main class="tour">
	<header>
		<Brand />
		<span class="spacer"></span>
		<Button variant="ghost" size="room" class="action" disabled={!app.ready} onclick={activate}>
			{enabled ? 'Open Lab' : 'Try in Lab'} <ArrowRight />
		</Button>
		<Button variant="ghost" size="room" class="icon" href={data.from} aria-label="Close walkthrough" title="Close walkthrough"><X /></Button>
	</header>
	<section aria-label="What's new in Lab" aria-roledescription="carousel">
		<div class="heading">
			<h1>What’s new</h1>
			<div class="controls">
				<Button size="room" variant="ghost" class="icon" aria-label="Previous feature" onclick={() => chapter(step-1)}><Left /></Button>
				<Button size="room" variant="ghost" class="btn" aria-label={playing ? 'Pause walkthrough' : done ? 'Replay walkthrough' : 'Play walkthrough'} onclick={play}>
					{#if playing}<Pause />{:else if done}<Replay />{:else}<Play />{/if}
					<span class="mono">{step + 1} / {chapters.length}</span>
				</Button>
				<Button size="room" variant="ghost" class="icon" aria-label="Next feature" onclick={() => chapter(step+1)}><Right /></Button>
			</div>
		</div>
		<div class="viewer">
			<div class="filename"><MediaIcon kind="video" small />Orbit<span class="version">v2</span>
				<span class="spacer"></span><span class="demo">{lesson ? 'Canvas gestures' : 'Interactive demo'}</span>
			</div>
			<div class="workspace">
				<div class="dock" role="group" aria-label="Sample toolbar">
					{#each slots as slot}
						{@const Icon = symbols[slot.tool]}
						<div class="slot">
							<Button variant="ghost" size="room" class="icon" aria-pressed={slot.tool === tool}
								aria-label={toolNames[slot.tool]} title={slot.family?.name || toolNames[slot.tool]}
								onclick={() => useTool(slot.tool)}
								oncontextmenu={(e) => { e.preventDefault(); useTool(slot.tool, !!slot.family); }}>
								<Icon />
							</Button>
							{#if slot.family}
								<Button variant="ghost" size="room" class="triangle" aria-label={slot.family.name}
									onclick={() => useTool(slot.tool, true)}><span></span></Button>
							{/if}
							{#if phase === 0 && grouped && slot.tool === tool}{@render cursor()}{/if}
						</div>
					{/each}
				</div>
				<div class="picture" class:grouped>
					{#if lesson}
						<CanvasLesson kind={lesson.kind} t={progress}>
							<span class="sky">
								<span class="planet"><span class="ring"></span></span>
								<span class="hills"></span>
							</span>
						</CanvasLesson>
					{:else}
						<Button size="room" variant="ghost" class="sky" aria-label="Try the sample menu"
							oncontextmenu={interact} onclick={interact}>
							<span class="planet"><span class="ring"></span></span>
							<span class="hills"></span>
							<span class="drawing"><ExampleMark {tool} {style} /></span>
						</Button>
						{#if phase === 0 && !grouped}
							<span class="aim">{@render cursor()}</span>
						{/if}
						{#if phase !== 0}
							{#key step + ':' + copy}
								<div class="pop tour-menu" role="group" aria-label={label}
									oncontextmenu={(e) => e.preventDefault()}>
									{#if group}
										<span class="kicker">{group.name}</span>
										{#each group.members as item}
											{@const Icon = symbols[item]}
											<Button size="room" variant="ghost" class="menu-item" aria-pressed={item === tool}
												data-aim={item === target && phase === 2}
												onclick={() => { playing = false; member(item); phase = 3; }}>
												<Icon />{toolNames[item]}<span class="spacer"></span>{#if tool === item}<Check />{/if}
												{#if item === target && phase === 2}{@render cursor()}{/if}
											</Button>
										{/each}
									{:else if menu}
										<span class="kicker">{menu.title}</span>
										{#each menu.choices as choice}
											<Button size="room" variant="ghost" class="menu-item" aria-pressed={(style ?? menu.choices[0]) === choice}
												data-aim={choice === desired && phase === 2}
												onclick={() => { playing = false; style = choice; phase = 3; }}>
												<StyleSample kind={menu.id} value={choice} />{choice[0].toUpperCase() + choice.slice(1)}
												<span class="spacer"></span>{#if (style ?? menu.choices[0]) === choice}<Check />{/if}
												{#if choice === desired && phase === 2}{@render cursor()}{/if}
											</Button>
										{/each}
									{:else if phase === 3}
										{#if copied}
											<span class="kicker">Sample clipboard</span>
											<div class="selected"><Check />{copied}</div>
										{:else}
											<span class="kicker">Exports</span>
											<div class="file"><MediaIcon kind="video" small />Orbit v1.mp4</div>
											<div class="selected"><MediaIcon kind="video" small />Orbit v2.mp4<Check /></div>
										{/if}
										<Button size="room" variant="ghost" class="menu-item" onclick={interact}><Left />Back to menu</Button>
									{:else if copy}
										<Button variant="ghost" size="room" class="menu-item" onclick={interact}><Left />Copy</Button>
										{#each copies as option}
											<Button variant="ghost" size="room" class="menu-item" onclick={() => { copied = option.example; phase = 3; }}>
												<option.icon />{option.title}
											</Button>
										{/each}
									{:else}
										<span class="file"><MediaIcon kind="video" small />Orbit v2.mp4</span>
										<Button size="room" variant="ghost" class="menu-item" data-aim={phase === 2}
											onclick={() => { playing = false; phase = 3; }}>
											<Folder />{reveal}
											{#if phase === 2}{@render cursor()}{/if}
										</Button>
										<Button size="room" variant="ghost" class="menu-item" onclick={() => { playing = false; copy = true; }}>
											<Copy />Copy<span class="spacer"></span><Right />
										</Button>
									{/if}
								</div>
							{/key}
						{/if}
					{/if}
				</div>
			</div>
			{#if lesson}
				<div class="scrub">
					<Slider type="single" min={0} max={500} step={1} value={Math.round(progress * 500)}
						thumbLabel="Seek canvas walkthrough" thumbValueText={Math.round(progress * 100) + '%'}
						onValueChange={(value) => { playing = false; progress = value / 500; }} />
				</div>
			{/if}
			<div class="caption" aria-live={playing ? 'off' : 'polite'}>
				{#if lesson}
					<Kbd>{lesson.key}</Kbd><Right /><strong>{lesson.kind === 'size' ? prefs.labSizeKey + ' + drag to resize' : lesson.action}</strong>
				{:else}
					<svg aria-hidden="true" viewBox="0 0 20 28" width="20" height="28">
						<rect x="2" y="1" width="16" height="26" rx="8" stroke="currentColor" fill="none" stroke-width="1.7"/>
						<path d="M11 3Q16 4 16 10V12H11Z" fill="var(--iris)" />
					</svg>
					{gesture}<Right /><strong>{label}</strong>
				{/if}
			</div>
		</div>
		<nav aria-label="Features">
			{#each chapters as item, i}
				<Button variant="ghost" size="room" class="chapter" aria-pressed={step === i} onclick={() => chapter(i)}>
					<item.icon />{item.name}
				</Button>
			{/each}
		</nav>
		<Disclosure class="ideas">
			{#snippet title()}<Shapes size={17} />Canvas plan{/snippet}
			<dl>
				<dt>Try now</dt>
				<dd>Flick across a frame, resize a brush, check framing or contrast, then measure a gap.</dd>
				<dt>Already here</dt>
				<dd>Pressure, smoothing, brush presets, focus mode, references, version comparison and frame stepping.</dd>
				<dt>Next candidates</dt>
				<dd>A navigator at high zoom and a faint neighbouring frame for motion checks.</dd>
				<dt>Later</dt>
				<dd>Mirror view, a pixel grid, saved reference sets and named views.</dd>
			</dl>
			<a href="https://docs.krita.org/en/reference_manual.html" target="_blank" rel="noreferrer">Krita manual <ArrowRight size={14} /></a>
		</Disclosure>
	</section>
</main>

<style>
	.tour { height: 100dvh; overflow: auto; padding: 0 clamp(14px, 4vw, 54px) 14px; }
	header, .heading, .controls, .workspace, .filename, .caption, .file, .selected, nav {
		display: flex; align-items: center; gap: 10px;
	}
	header { height: clamp(58px, 9dvh, 82px); }
	section { max-width: min(960px, 148dvh); margin: clamp(8px, 4dvh, 46px) auto 0; }
	.heading { justify-content: space-between; margin-bottom: 16px; }
	h1 { font-size: clamp(23px, 4dvh, 34px); letter-spacing: -0.055em; font-weight: 670; }
	.controls { gap: 4px; }
	.viewer { background: var(--shelf); border: 1px solid var(--edge2); box-shadow: var(--fade); border-radius: 17px; overflow: hidden; }
	.filename { padding: 12px 16px; font-weight: 590; letter-spacing: -0.025em; font-size: 14px; }
	.version, .demo { font-size: 12px; font-weight: 500; color: var(--second); }
	.version { padding: 2px 7px; background: var(--well); border-radius: 7px; }
	.workspace { align-items: stretch; gap: 0; border-block: 1px solid var(--edge); }
	.dock { display: flex; flex-direction: column; gap: 3px; padding: 9px 6px; justify-content: center; border-right: 1px solid var(--edge); }
	.slot { position: relative; }
	.slot :global(.icon) { width: 38px; height: 38px; }
	.slot :global(.triangle) { position: absolute; width: 16px; height: 16px; bottom: 0; right: 0; padding: 2px; justify-content: end; align-items: end; }
	.slot :global(.triangle span) { width: 7px; height: 7px; background: var(--hint); clip-path: polygon(100% 0,100% 100%,0 100%); }
	.picture {
		position: relative; flex: 1; min-width: 0; min-height: clamp(310px, 52dvh, 490px);
		--center: 29%; --altitude: 48%; --diameter: min(24vw, 30dvh, 245px); --panel: 72%;
	}
	.picture.grouped { --center: 68%; --panel: 21%; }
	.picture :global(.sky) {
		position: absolute; inset: 0; width: 100%; height: 100%; overflow: hidden;
		background: radial-gradient(ellipse at var(--center) 93%, #ffbb7a 0%, #de6958 27%, #5e3a75 58%, #181c40 86%, #0b1029 105%);
		border: 0; padding: 0; border-radius: 0;
	}
	.picture :global(.sky:focus-visible) { outline-offset: -4px; }
	.planet, .drawing { position: absolute; left: var(--center); top: var(--altitude); translate: -50% -50%; aspect-ratio: 1; }
	.planet { width: var(--diameter); border-radius: 50%; background: linear-gradient(148deg, #ffebbd 12%, #ffab76 39%, #e05f67 65%, #97506b 95%); box-shadow: 0 0 65px #ff915961; }
	.ring { position: absolute; inset: 34% -31%; rotate: -19deg; border: 3px solid #ffedc4b3; border-radius: 50%; clip-path: polygon(0 0,21% 0,21% 59%,80% 59%,80% 0,100% 0,100% 100%,0 100%); }
	.hills, .hills::after { position: absolute; inset: 54% 0 0; background: linear-gradient(170deg,#5b355c,#1a183a); clip-path: polygon(0 33%,12% 47%,21% 43%,40% 55%,56% 38%,65% 42%,82% 20%,86% 23%,100% 5%,100% 100%,0 100%); }
	.hills::after { content: ''; inset: 18% 0 0; transform: scaleX(-1); background: linear-gradient(20deg,#0a0d25 25%,#251d40); }
	.drawing { width: calc(var(--diameter) * 1.65); }
	.tour-menu {
		position: absolute; z-index: 1; top: 50%; left: clamp(114px, var(--panel), 100% - 114px);
		translate: -50% -50%; width: min(218px, 94%); animation: reveal 170ms var(--curve);
		box-shadow: 0 14px 42px #0a0a2270; overflow: visible;
	}
	.tour-menu :global(.menu-item) { position: relative; min-height: 39px; font-size: 13px; }
	.tour-menu :global([aria-pressed=true]), .selected { color: var(--iris); background: var(--tint); }
	.tour-menu :global([data-aim=true]) { background: var(--hover); }
	.file, .selected { font-size: 13px; padding: 9px; border-radius: 7px; }
	.file { color: var(--second); }
	.selected :global(svg:last-child) { margin-left: auto; width: 16px; }
	.aim { position: absolute; left: 54%; top: 50%; }
	.pointer { position: absolute; z-index: 2; top: 60%; left: 75%; pointer-events: none; }
	.pointer :global(svg) { width: 30px; height: 30px; stroke: #121321; fill: white; filter: drop-shadow(1px 3px 3px #0006); }
	.pointer::before { content: ''; position: absolute; width: 48px; height: 48px; left: -18px; top: -18px; border: 2px solid #fff; border-radius: 50%; animation: tap 900ms var(--curve) both; }
	.caption { justify-content: center; min-height: 54px; padding: 8px 12px; color: var(--second); font-weight: 500; font-size: 14px; }
	.caption strong { color: var(--ink); font-weight: 610; }
	.caption :global(svg) { flex-shrink: 0; }
	.scrub { margin: -6px 10px -5px; height: 14px; position: relative; z-index: 5; }
	.scrub :global([data-slot='slider']) { height: 14px; }
	.scrub :global([data-slot='slider-track']) { height: 4px; background: var(--edge2); }
	.scrub :global([data-slot='slider-range']) { background: var(--iris); }
	.scrub :global([data-slot='slider-thumb']) { width: 11px; height: 11px; background: var(--iris); border: none; }
	.caption :global(kbd) { min-height: 23px; font-size: 13px; background: var(--well); color: var(--ink); }
	nav { justify-content: center; margin: 18px auto 0; gap: 4px; flex-wrap: wrap; }
	nav :global(.chapter) { gap: 7px; padding: 10px 11px; color: var(--second); font-size: 13px; border-radius: 9px; }
	nav :global(.chapter svg) { width: 17px; height: 17px; }
	nav :global(.chapter[aria-pressed=true]) { background: var(--tint); color: var(--iris); }
	.tour :global(.ideas) { margin: 18px auto 0; max-width: 720px; border-top: 1px solid var(--edge); font-size: 13px; }
	dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px 24px; line-height: 1.55; }
	dt { font-weight: 580; }
	dd { margin: 0; color: var(--second); }
	.tour a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--iris);
		padding-block: 14px;
	}
	@media (max-width: 520px) {
		dl { grid-template-columns: 1fr; gap: 0; }
		dd { margin-bottom: 12px; }
	}
	@keyframes tap { from { opacity: 1; scale: 0.32; } to { opacity: 0; scale: 1.3; } }
	@keyframes reveal { from { opacity: 0; scale: 0.96; } }
	@media (max-width: 860px), (max-height: 560px) {
		nav :global(.chapter) { flex-direction: column; gap: 4px; flex: 1; padding: 9px 4px; }
	}
	@media (max-width: 690px) {
		section { margin-top: 8px; }
		nav { margin-top: 10px; gap: 1px 0; }
		nav :global(.chapter) { padding: 8px 2px; font-size: 12px; flex: 1 0 20%; }
		nav :global(.chapter:nth-child(-n+4)) { flex-basis: 25%; }
		.caption { gap: 6px; font-size: 12px; }
		.caption :global(svg) { width: 16px; }
		.picture, .picture.grouped {
			--center: 50%; --panel: 50%; --altitude: 25%; --diameter: min(37vw, 19dvh); min-height: max(399px, 51dvh);
		}
		.tour-menu { top: auto; bottom: 12px; translate: -50% 0; }
		.dock { gap: 7px; padding: 8px 3px; }
		header { gap: 6px; }
	}
	@media (max-width: 365px) {
		header :global(.wordmark span:last-child) { display: none; }
		.caption { font-size: 11px; }
	}
	@media (max-height: 750px) and (max-width: 690px) {
		header { height: 52px; }
		.heading { margin-bottom: 7px; }
		.filename { padding: 6px 10px; }
		.caption { min-height: 40px; padding: 5px 9px; }
		nav { margin-top: 6px; }
		.picture, .picture.grouped { min-height: 345px; --altitude: 23%; --diameter: min(31vw, 17dvh); }
		.tour-menu { bottom: 6px; }
		.tour-menu :global(.menu-item) { min-height: 34px; padding-block: 4px; }
	}
	@media (max-height: 710px) and (min-width: 691px) {
		section { margin-top: 0; }
		.heading { margin-bottom: 10px; }
		nav { margin-top: 12px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.tour-menu, .pointer::before { animation: none; }
	}
</style>
