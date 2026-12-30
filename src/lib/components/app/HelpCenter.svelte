<script lang="ts">
	import ReleaseNotice from './ReleaseNotice.svelte';
	import { dev } from '$app/env';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { prefs } from '#lib/client/state.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Range from './Range.svelte';
	import Choice from './Choice.svelte';
	import { Input } from '#lib/components/ui/input/index.js';
	import { lab } from '#lib/client/channel.js';
	import { lessonSeconds as seconds, lessonTime as clock, guideSteps, matchLesson, videoGuide } from '#lib/help.js';
	import Search from '@lucide/svelte/icons/search';
	import Clear from '@lucide/svelte/icons/x';
	import Current from '@lucide/svelte/icons/audio-lines';
	import Back from '@lucide/svelte/icons/skip-back';
	import Next from '@lucide/svelte/icons/skip-forward';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Replay from '@lucide/svelte/icons/rotate-ccw';
	import Expand from '@lucide/svelte/icons/maximize';
	import Shrink from '@lucide/svelte/icons/minimize';

	let { owner, version }: { owner: boolean; version: string } = $props();
	const clips = $derived(videoGuide(lab, owner));
	const total = $derived(clips.length * seconds);
	let query = $state(''), topic = $state('');
	const subjects = $derived([...new Set(clips.map((item) => item.topic))]);
	const options = $derived<[string, string][]>([['', 'All topics'], ...subjects.map((s): [string, string] => [s, s])]);
	const matches = $derived(clips.map((item, i) => ({ item, i })).filter(({item}) => matchLesson(item, query, topic)));
	let chapters: HTMLDivElement;
	function reset() {
		query = topic = '';
		if (chapters) chapters.scrollTop = 0;
	}
	$effect(() => {
		void index;
		void topic;
		void query;
		const active = chapters?.querySelector<HTMLElement>('[aria-pressed="true"]');
		if (!chapters || chapters.matches(':hover,:focus-within')) return;
		if (!active) { chapters.scrollTop = 0; return; }
		const y = active.offsetTop;
		if (y < chapters.scrollTop || y + active.offsetHeight > chapters.scrollTop + chapters.clientHeight)
			chapters.scrollTop = Math.max(0, y - 3);
	});
	// Raw timeupdate samples are fractional. Keep the slider on exact steps so
	// reflecting playback never fires a seek back into the video.
	// Stay inside Range's 2,000-step budget as the guide grows.
	const stepsPerSecond = $derived(guideSteps(total));
	let index = $state(0);
	let clip = $derived(clips[index]);
	let position = $state(0);
	let video = $state<HTMLVideoElement>(null!);
	let player: HTMLDivElement;
	let playing = $state(false);
	let failed = $state(false);
	let expanded = $state(false);
	let expandable = $state(false);
	let updates = $state('');
	let request = 0;

	function syncFullscreen() {
		expanded = document.fullscreenElement === player;
	}
	async function fullscreen() {
		try {
			if (expanded) await document.exitFullscreen();
			else await player.requestFullscreen();
		} catch {
			expandable = false;
		}
	}
	async function play() {
		try {
			await video.play();
		} catch {
			/* A browser may require a click to start. */
		}
	}
	async function seek(n: number, resume: boolean) {
		const token = ++request;
		const target = Math.min(clips.length - 1, Math.floor(n / seconds));
		const changed = target !== index;
		const retry = failed && !changed;
		position = n;
		index = target;
		failed = playing = false;
		await tick();
		if (token !== request || !video) return;
		if (retry) video.load();
		if (n >= total || !resume) video.pause();
		video.currentTime = n - target * seconds;
		if (resume && n < total && (video.paused || changed)) {
			await play();
			if (token === request && video) playing = !video.paused;
		} else playing = !video.paused;
	}
	function toggle() {
		if (failed || position >= total) void seek(failed ? index * seconds : 0, true);
		else if (video.paused) void play();
		else video.pause();
	}
	function advance() {
		if (index + 1 < clips.length) void seek((index + 1) * seconds, true);
		else {
			position = total;
			playing = false;
		}
	}
	onMount(() => {
		expandable = document.fullscreenEnabled;
		if (location.pathname === '/whats-new') {
			const selected = new URLSearchParams(location.search).get('lesson');
			const at = clips.findIndex((clip) => clip.id === selected);
			if (at > 0) void seek(at * seconds, prefs.motion && !prefersReducedMotion.current);
		}
		void tick().then(() => {
			if (video && !request && prefs.motion && !prefersReducedMotion.current) void play();
		});
		const controller = new AbortController();
		async function status() {
			try {
				const res = await fetch('/api/info', { signal: controller.signal, cache: 'no-store' });
				if (res.ok) updates = (await res.json()).updates || '';
			} catch {
				/* Help works offline. */
			}
		}
		if (owner && !dev) void status();
		const timer = owner && !dev ? setInterval(status, 30000) : undefined;
		return () => {
			request++;
			controller.abort();
			clearInterval(timer);
			video?.pause();
		};
	});
</script>

<svelte:document onfullscreenchange={syncFullscreen} />
<div class="heading">
	<h2>Video guide</h2>
	<span>{clips.length} lessons · v{version}</span>
	{#if owner && updates}<small role="status">{updates}</small>{/if}
</div>
<ReleaseNotice history />
<div class="player" bind:this={player}>
	<div class="screen">
		{#key index}
			<video
				bind:this={video}
				src={'/help/' + clip.id + '.webm'}
				muted
				playsinline
				preload="metadata"
				aria-label={clip.hint}
				onplay={() => (playing = true)}
				onpause={() => (playing = false)}
				ontimeupdate={(e) => {
					const el = e.currentTarget;
					if (el === video && !el.seeking && !failed)
						position = index * seconds + Math.min(seconds, el.currentTime);
				}}
				onended={advance}
				onerror={() => {
					failed = true;
					playing = false;
				}}
			></video>
		{/key}
		{#if failed}
			<div class="failure">
				<p>{clip.hint}</p>
				<Button variant="secondary" size="sm" onclick={toggle}><Replay />Retry video</Button>
			</div>
		{/if}
	</div>
	<div class="controls">
		<Button size="room" variant="ghost" class="icon skip" disabled={!index}
			aria-label="Previous lesson" onclick={() => seek((index - 1) * seconds, true)}><Back /></Button>
		<Button
			size="room"
			variant="ghost"
			class="icon"
			onclick={toggle}
			aria-label={failed ? 'Retry video' : position >= total ? 'Replay videos' : playing ? 'Pause' : 'Play'}
		>
			{#if failed || position >= total}<Replay />{:else if playing}<Pause />{:else}<Play />{/if}
		</Button>
		<Button size="room" variant="ghost" class="icon skip" disabled={index === clips.length - 1}
			aria-label="Next lesson" onclick={() => seek((index + 1) * seconds, true)}><Next /></Button>
		<Range
			compact
			label="Video progress"
			max={total * stepsPerSecond}
			value={Math.round(position * stepsPerSecond)}
			format={(step) => clock(step / stepsPerSecond)}
			oninput={(step) => seek(step / stepsPerSecond, !video.paused)}
		/>
		<span class="mono">{clock(position)} / {clock(total)}</span>
		{#if expandable}
			<Button
				size="room"
				variant="ghost"
				class="icon"
				onclick={fullscreen}
				aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
			>
				{#if expanded}<Shrink />{:else}<Expand />{/if}
			</Button>
		{/if}
	</div>
</div>
<div class="caption">
	<strong>{clip.name}</strong>
	<span>{clip.hint}</span>
</div>
<div class="filter">
	<div class="find">
		<Search size={16} />
		<Input type="search" class="guide-search" aria-label="Search videos" placeholder="Search videos"
			bind:value={query} oninput={() => { if (chapters) chapters.scrollTop = 0; }} />
	</div>
	<Choice label="Filter videos" {options} bind:value={topic} />
</div>
<div role="group" aria-label="Videos" class="clips" bind:this={chapters}>
	{#each matches as {item, i} (item.id)}
		<Button size="room" variant="ghost" class="chapter" aria-pressed={i === index}
			title={item.hint} onclick={() => seek(i * seconds, true)}>
			<span class="number">{#if i === index}<Current size={16} />{:else}{String(i + 1).padStart(2, '0')}{/if}</span>
			<span class="section"><small>{item.topic}</small>{item.name}</span>
		</Button>
	{:else}
		<Button size="room" variant="ghost" class="empty" onclick={reset}><Clear />Clear filters</Button>
	{/each}
</div>
<style>
	.heading,
	.controls,
	.clips {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.heading {
		margin-bottom: 14px;
		flex-wrap: wrap;
	}
	.heading h2 {
		margin: 0;
		font-weight: 650;
		font-size: 23px;
		letter-spacing: -0.045em;
	}
	.heading span,
	small {
		font-size: 12px;
		color: var(--hint);
	}
	.heading span {
		background: var(--hover);
		padding: 3px 7px;
		border-radius: 4px;
	}
	small {
		margin-inline-start: auto;
	}
	.player {
		background: var(--shelf);
		overflow: hidden;
		border-radius: 9px;
		border: 1px solid var(--edge);
	}
	.screen {
		position: relative;
		aspect-ratio: 16/9;
		background: #101010;
	}
	video {
		display: block;
		object-fit: contain;
		width: 100%;
		height: 100%;
	}
	.failure {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 14px;
		text-align: center;
		color: white;
		background: #101010;
		padding: 16px;
	}
	.controls {
		padding: 5px 9px;
		font-size: 12px;
	}
	.controls :global(.range-control) {
		flex: 1;
		min-width: 0;
		margin: 0 6px;
	}
	.controls :global(.range-control [data-slot='slider-range']),
	.controls :global(.range-control [data-slot='slider-thumb']) {
		background: var(--video-track);
	}
	.player:fullscreen {
		border: 0;
		border-radius: 0;
		display: flex;
		flex-direction: column;
	}
	.player:fullscreen .screen {
		flex: 1;
		min-height: 0;
		aspect-ratio: auto;
	}
	.caption {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 10px;
		margin: 10px 1px 14px;
		font-size: 13px;
		line-height: 1.45;
	}
	.caption strong { color: var(--ink); }
	.caption span { color: var(--second); }
	.filter {
		display: flex;
		gap: 7px;
		margin-bottom: 8px;
		align-items: center;
	}
	.find { position: relative; min-width: 0; flex: 1; }
	.find > :global(svg) { color: var(--hint); position: absolute; left: 11px; top: 50%; translate: 0 -50%; }
	.find :global(.guide-search) { padding-left: 35px; width: 100%; }
	.clips {
		position: relative;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(186px, 100%), 1fr));
		gap: 4px;
		max-height: min(calc(29dvh * var(--display-scale, 1)), 239px);
		min-height: 56px;
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		padding: 3px;
	}
	.clips :global(.chapter) {
		width: 100%;
		justify-content: flex-start;
		height: auto;
		min-height: 52px;
		gap: 9px;
		font-size: 13px;
		font-weight: 550;
		padding: 7px 9px;
		text-align: left;
		border-radius: 6px;
		white-space: normal;
		line-height: 1.3;
	}
	.number {
		flex: none;
		width: 19px;
		display: grid;
		place-items: center;
		color: var(--hint);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.section { display: grid; gap: 2px; }
	.section small { margin: 0; color: var(--hint); font-size: 11px; font-weight: 450; }
	.clips :global([aria-pressed='true']) { background: var(--tint); color: var(--iris); }
	.clips :global([aria-pressed='true'] .number) { color: inherit; }
	.clips :global(.empty) { grid-column: 1 / -1; }
	@media (max-width: 620px) {
		.controls :global(.skip) { display: none; }
		.controls {
			padding-inline: 4px;
			gap: 4px;
		}
	}
</style>
