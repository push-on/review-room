<script lang="ts">
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot, Peaks } from '#lib/client/playback.svelte.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { media } from '#lib/client/util.js';
	import { adaptive } from '#lib/client/adaptive.js';
	import { untrack } from 'svelte';
	let { r, i }: { r: Review; i: Slot } = $props();
	const p = $derived(r.player),
		track = $derived(p.tracks[i]);
	const v = $derived(r.versionAt(i));
	const src = $derived(v.unavailable ? undefined : media(r.pid, r.aid, v.file));
	const peakUrl = $derived(media(r.pid, r.aid, v.peaks || 'v' + v.n + '.peaks.json'));
	const poster = $derived(!v.unavailable && v.poster ? media(r.pid, r.aid, v.poster) : undefined);
	let element = $state<HTMLMediaElement>();
	let layer = $state<HTMLDivElement>();
	let status = $state('');
	$effect(() => {
		const el=element, target=layer, version=v, player=p, index=i, compare=r.comparing;
		if (!r.owner || !target || !(el instanceof HTMLVideoElement) || !src || !el.getVideoPlaybackQuality) return;
		return untrack(()=>adaptive(el,target,
			(height,start,fast)=>media(r.pid,r.aid,'v'+version.n+(fast?'.fast.':'.play.')+height+'.'+start+'.mp4')+(compare?'?compare':''),
			version.fps || 30, ()=>player.canProxy(index) && !r.probing && !r.grayscale && r.display!=='difference',
			text=>status=text, compare ? undefined : player.tracks[index], !!version.channels));
	});
	$effect(() => {
		const file = src,
			el = element,
			t = track,
			player = p,
			index = i;
		void r.retry;
		if (!el || !file) return;
		return untrack(() => {
			t.el = el;
			t.waiting = true;
			t.error = '';
			const buffer = () => t.readBuffer();
			const onLoad = () => {
				player.loaded(index);
				buffer();
			};
			const waiting = () => (t.waiting = true);
			const ready = () => (t.waiting = false);
			const failed = () => {
				if (!el.getAttribute('src')) return;
				t.error = 'This file could not play. Check the source or try another format.';
				t.waiting = false;
			};
			el.addEventListener('loadedmetadata', onLoad);
			el.addEventListener('progress', buffer);
			el.addEventListener('seeked', buffer);
			el.addEventListener('waiting', waiting);
			el.addEventListener('canplay', ready);
			el.addEventListener('playing', ready);
			el.addEventListener('error', failed);
			el.src = file;
			player.mix();
			return () => {
				el.removeEventListener('progress', buffer);
				el.removeEventListener('seeked', buffer);
				el.removeEventListener('loadedmetadata', onLoad);
				el.removeEventListener('error', failed);
				el.removeEventListener('waiting', waiting);
				el.removeEventListener('canplay', ready);
				el.removeEventListener('playing', ready);
				t.unload();
			};
		});
	});
	$effect(() => {
		const t = track,
			file = peakUrl;
		void r.retry;
		if (v.unavailable || (!r.audio && (!prefs.wave || (!v.peaks && v.kind === 'video')))) return;
		const controller = new AbortController();
		t.peakError = '';
		fetch(file, { signal: controller.signal })
			.then(async (res) => {
				if (!res.ok) throw Error('No waveform');
				const data: Peaks = await res.json();
				if (!controller.signal.aborted) t.peaks = data;
			})
			.catch(() => {
				if (!controller.signal.aborted) t.peakError = 'Waveform unavailable';
			});
		return () => controller.abort();
	});
</script>

{#if r.audio}<audio bind:this={element} preload="auto"></audio>
{:else}
	<!-- svelte-ignore a11y_media_has_caption -->
	<video data-probe-source bind:this={element} playsinline preload="auto" {poster}
		style:filter={r.aids && r.grayscale ? 'grayscale(1)' : undefined}></video>
	{#if r.owner}
		<div bind:this={layer} class="playback-copy" hidden></div>
		{#if status}<span class="playback-status" role="status">{status}</span>{/if}
	{/if}
	{#if track.showCaptions && track.captions}
		{#await import('./Captions.svelte') then { default: Captions }}
			<Captions data={track.captions} time={p.at(i) ?? 0} raised={r.overlay && r.visible('transport')} />
		{:catch}
			<span role="status">Captions unavailable</span>
		{/await}
	{/if}
{/if}

<style>
	.playback-copy {position:absolute;inset:0;pointer-events:none;}
	.playback-status {position:absolute;top:8px;left:8px;background:rgba(0,0,0,.75);color:white;font-size:12px;
		padding:4px 8px;border-radius:5px;pointer-events:none;z-index:2;}
	.playback-copy :global(video[hidden]) {display:none}
	.playback-copy :global(video), video {
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: fill;
	}
	audio {
		display: none;
	}
</style>
