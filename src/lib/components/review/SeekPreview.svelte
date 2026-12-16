<script lang="ts">
	import { Root as Card } from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { clock, within, media, tcode } from '#lib/client/util.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { seekPreview } from '#lib/client/seek-preview.js';
	import Up from '@lucide/svelte/icons/chevrons-up';

	let {
		r,
		i,
		time,
		x,
		width,
		fine
	}: { r: Review; i: Slot; time: number | null; x: number; width: number; fine: boolean } = $props();
	const v = $derived(r.versionAt(i));
	const at = $derived(time === null ? null : r.player.at(i, time));
	const gap = $derived(r.player.gap(i, at));
	const src = $derived(media(r.pid, r.aid, r.proxy ? 'v' + v.n + '.proxy.mp4' : v.file));
	const ratio = $derived((v.w || 16) / (v.h || 9));
	const maxWidth = $derived(Math.max(1, Math.min(244, width - 8, ratio * Math.min(164, r.height * 0.42))));
	const enabled = $derived(prefs.preview && !v.unavailable && r.height > 140);
	const inset = $derived(Math.min(width / 2, Math.max(91, enabled ? maxWidth / 2 : 0) + 4));
	let preview = $state.raw<ReturnType<typeof seekPreview>>();
	let frame = $state.raw<HTMLCanvasElement | null>(null);
	let mount = $state<HTMLSpanElement>();

	$effect(() => {
		if (!enabled) return;
		void r.retry;
		const session = seekPreview(src, v.fps || 30, (image) => (frame = image));
		preview = session;
		return () => {
			session.destroy();
			preview = undefined;
		};
	});
	$effect(() => {
		const track = r.player.dragging ? r.player.tracks[i].el : undefined;
		preview?.request(gap ? null : at, track instanceof HTMLVideoElement ? track : undefined);
	});
	$effect(() => {
		if (mount && frame) mount.replaceChildren(frame);
	});
</script>

{#if time !== null}
	<div
		class="preview"
		aria-hidden="true"
		style:--x={within(x, inset, width - inset) + 'px'}
		style:--width={maxWidth + 'px'}
		style:--aspect={ratio}
	>
		{#if enabled && !gap && frame}
			{#if width >= 194}
				<span class="guide">
					{#if fine}Precise seeking · ⅛ speed{:else}<Up />Pull up for precise seeking{/if}
				</span>
			{/if}
			<Card class="seek-image"><span class="frame" bind:this={mount}></span></Card>
		{/if}
		<Badge class="seek-stamp mono">
			{gap || (fine || prefs.frameClock ? tcode(at ?? time, v.fps || 30) : clock(at ?? time))}
		</Badge>
	</div>
{/if}
<style>
	.preview {
		position: absolute;
		bottom: calc(100% + 6px);
		display: grid;
		justify-items: center;
		gap: 7px;
		left: 0;
		transform: translate3d(calc(var(--x) - 50%), 0, 0);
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
	.frame {
		position: absolute;
		inset: 0;
	}
	.frame :global(canvas) {
		width: 100%;
		height: 100%;
		object-fit: contain;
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
	@media (max-height: 510px) {
		.guide {
			display: none;
		}
		.preview {
			gap: 3px;
		}
	}
</style>
