<script lang="ts">
	import { dev } from '$app/env';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { prefs } from '#lib/client/state.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Range from './Range.svelte';
	import Folder from '@lucide/svelte/icons/folder-search';
	import Shapes from '@lucide/svelte/icons/shapes';
	import Brush from '@lucide/svelte/icons/pencil';
	import Text from '@lucide/svelte/icons/type';
	import Arrow from '@lucide/svelte/icons/move-up-right';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Replay from '@lucide/svelte/icons/rotate-ccw';
	import Expand from '@lucide/svelte/icons/maximize';
	import Shrink from '@lucide/svelte/icons/minimize';

	let { owner, version }: { owner: boolean; version: string } = $props();
	const clips = [
		{
			id: 'find-file',
			name: 'Files',
			icon: Folder,
			hint: 'Right-click the review to show the current file in its folder.'
		},
		{
			id: 'tool-groups',
			name: 'Tools',
			icon: Shapes,
			hint: 'Click the corner of a tool to see related shapes.'
		},
		{
			id: 'brush',
			name: 'Brush',
			icon: Brush,
			hint: 'With the pen selected, right-click and choose a dotted brush.'
		},
		{
			id: 'text',
			name: 'Text',
			icon: Text,
			hint: 'Choose Label from the text menu, type on the frame and press Enter.'
		},
		{
			id: 'line',
			name: 'Lines',
			icon: Arrow,
			hint: 'Right-click with the arrow tool to switch to a dashed line.'
		}
	];
	const seconds = 6;
	const total = clips.length * seconds;
	// Raw timeupdate samples are fractional. Keep the slider on exact steps so
	// reflecting playback never fires a seek back into the video.
	const stepsPerSecond = 20;
	const clock = (n: number) => '0:' + String(Math.floor(n)).padStart(2, '0');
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
	<h2>What’s new</h2>
	<span>v{version}</span>
	{#if owner && updates}<small role="status">{updates}</small>{/if}
</div>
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
		<Button
			size="room"
			variant="ghost"
			class="icon"
			onclick={toggle}
			aria-label={failed ? 'Retry video' : position >= total ? 'Replay videos' : playing ? 'Pause' : 'Play'}
		>
			{#if failed || position >= total}<Replay />{:else if playing}<Pause />{:else}<Play />{/if}
		</Button>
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
<div role="group" aria-label="Videos" class="clips">
	{#each clips as item, i}
		<Button
			size="room"
			variant="ghost"
			class="chapter"
			aria-pressed={i === index}
			onclick={() => seek(i * seconds, true)}
		>
			<item.icon />{item.name}
		</Button>
	{/each}
</div>
<p class="hint">{clip.hint}</p>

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
		border-radius: 7px;
	}
	small {
		margin-inline-start: auto;
	}
	.player {
		background: var(--shelf);
		overflow: hidden;
		border-radius: 15px;
		border: 1px solid var(--edge);
	}
	.screen {
		position: relative;
		aspect-ratio: 16/9;
		background: #101012;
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
		background: #101012;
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
	.clips {
		gap: 5px;
		margin: 14px 0 10px;
	}
	.clips :global(.chapter) {
		flex: 1;
		min-width: 0;
		min-height: 42px;
		gap: 7px;
		font-size: 13px;
		color: var(--hint);
		border-radius: 10px;
	}
	.clips :global([aria-pressed='true']) {
		background: var(--tint);
		color: var(--iris);
	}
	.hint {
		font-size: 13px;
		text-align: center;
		color: var(--hint);
		text-wrap: balance;
	}
	@media (max-width: 620px) {
		.clips :global(.chapter) {
			flex-direction: column;
			gap: 4px;
			font-size: 11px;
			min-height: 50px;
		}
		.controls {
			padding-inline: 4px;
			gap: 4px;
		}
	}
</style>
