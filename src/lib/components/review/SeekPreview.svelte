<script lang="ts">
	import { Root as Card } from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { clock, within, media, tcode } from '#lib/client/util.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import Up from '@lucide/svelte/icons/chevrons-up';

	let {
		r,
		i,
		time,
		x,
		width,
		fine
	}: { r: Review; i: Slot; time: number; x: number; width: number; fine: boolean } = $props();
	const v = $derived(r.versionAt(i));
	const at = $derived(r.player.at(i, time));
	const gap = $derived(r.player.gap(i, at));
	const src = $derived(media(r.pid, r.aid, r.proxy ? 'v' + v.n + '.proxy.mp4' : v.file));
	const ratio = $derived((v.w || 16) / (v.h || 9));
	const maxWidth = $derived(Math.max(1, Math.min(244, width - 8, ratio * Math.min(164, r.height * 0.42))));
	const inset = $derived(Math.min(width / 2, Math.max(91, maxWidth / 2) + 4));
	const active = $derived(prefs.preview && !gap && !v.unavailable && r.height > 140);
	let video = $state<HTMLVideoElement>();
	let ready = $state(false),
		failed = $state(false);

	// One other paused decoder only while scrubbing. Avoid an unbounded queue of seeks
	// or saving a contact sheet to the library. Do not touch the review clock on hover.
	let target = 0;
	function sync() {
		if (!video || video.readyState === 0 || video.seeking || !Number.isFinite(video.duration)) return;
		const next = within(target, 0, Math.max(0, video.duration - 1 / (v.fps || 30)));
		if (Math.abs(video.currentTime - next) > 0.5 / (v.fps || 30)) video.currentTime = next;
		else if (video.readyState >= 2) ready = true;
	}
	$effect(() => {
		const t = at,
			el = video;
		if (!el || t == null) return;
		target = t;
		const raf = requestAnimationFrame(sync);
		return () => cancelAnimationFrame(raf);
	});
	$effect(() => {
		const el = video,
			file = src;
		if (!el) return;
		failed = ready = false;
		const timer = setTimeout(() => {
			el.src = file;
		}, 75);
		return () => {
			clearTimeout(timer);
			el.removeAttribute('src');
			el.load();
		};
	});
</script>

<div
	class="preview"
	aria-hidden="true"
	style:left={within(x, inset, width - inset) + 'px'}
	style:--width={maxWidth + 'px'}
	style:--aspect={ratio}
>
	{#if active && !failed}
		<span class="guide">
			{#if fine}Precise seeking · ⅛ speed{:else}<Up />Pull up for precise seeking{/if}
		</span>
		<Card class="seek-image">
			<video
				bind:this={video}
				class:ready
				muted
				playsinline
				preload="metadata"
				onloadedmetadata={sync}
				onloadeddata={sync}
				onseeked={sync}
				onerror={() => {
					if (video?.hasAttribute('src')) failed = true;
				}}
			></video>
			{#if !ready}<span class="loading">Loading preview…</span>{/if}
		</Card>
	{/if}
	<Badge class="seek-stamp mono">
		{gap || (fine || prefs.frameClock ? tcode(at ?? time, v.fps || 30) : clock(at ?? time))}
	</Badge>
</div>

<style>
	.preview {
		position: absolute;
		bottom: calc(100% + 6px);
		display: grid;
		justify-items: center;
		gap: 7px;
		transform: translateX(-50%);
		pointer-events: none;
		color: #fff;
		font-weight: 600;
		font-size: 12px;
		z-index: 5;
		white-space: nowrap;
		animation: fade-in var(--quick);
	}
	.preview :global(.seek-image) {
		width: var(--width);
		aspect-ratio: var(--aspect);
		padding: 0;
		display: grid;
		place-items: center;
		position: relative;
		background: #141416;
		border: 1.5px solid #fffe;
		box-shadow: 0 5px 16px #0005;
		overflow: hidden;
		border-radius: 12px;
	}
	video {
		position: absolute;
		inset: 0;
		height: 100%;
		width: 100%;
		object-fit: contain;
		opacity: 0;
	}
	video.ready {
		opacity: 1;
	}
	.guide {
		display: flex;
		align-items: center;
		text-shadow:
			0 1px 5px #000b,
			0 0 8px #000;
		gap: 2px;
	}
	.guide :global(svg) {
		width: 14px;
		height: 14px;
	}
	.preview :global(.seek-stamp) {
		background: #101015de;
		color: white;
		font-size: 12px;
		padding: 5px 11px;
		border-radius: 100px;
		box-shadow: 0 2px 8px #0002;
		line-height: 1.45;
	}
	.loading {
		color: #ccc;
		font-size: 10px;
	}
	@media (max-height: 510px) {
		.guide {
			display: none;
		}
		.preview {
			gap: 3px;
		}
	}
</style>
