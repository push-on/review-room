<script lang="ts">
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot, Peaks } from '#lib/client/playback.svelte.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { media } from '#lib/client/util.js';
	import { untrack } from 'svelte';
	let { r, i }: { r: Review; i: Slot } = $props();
	const p = $derived(r.player),
		track = $derived(p.tracks[i]);
	const v = $derived(r.versionAt(i));
	const useProxy = $derived(r.proxy && !r.audio);
	const src = $derived(media(r.pid, r.aid, useProxy ? 'v' + v.n + '.proxy.mp4' : v.file));
	const peakUrl = $derived(media(r.pid, r.aid, v.peaks || 'v' + v.n + '.peaks.json'));
	const poster = $derived(v.poster ? media(r.pid, r.aid, v.poster) : undefined);
	let element = $state<HTMLMediaElement>();
	$effect(() => {
		const file = src,
			el = element,
			t = track,
			player = p,
			index = i,
			proxy = useProxy;
		void r.retry;
		if (!el) return;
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
				if (proxy) {
					r.proxy = false;
					return;
				}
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
		if (!r.audio && (!prefs.wave || (!v.peaks && v.kind === 'video'))) return;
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
	<video bind:this={element} playsinline preload="auto" {poster}></video>
	{#if track.showCaptions && track.captions}
		{#await import('./Captions.svelte') then { default: Captions }}
			<Captions data={track.captions} time={p.at(i) ?? 0} raised={r.overlay && r.visible('transport')} />
		{:catch}
			<span role="status">Captions unavailable</span>
		{/await}
	{/if}
{/if}

<style>
	video {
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
