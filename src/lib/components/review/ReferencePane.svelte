<script lang="ts">
	import { timelineScale } from '#lib/scrub.js';
	import type { Review, ReferenceSource } from '#lib/client/review.svelte.js';
	import { ImageTiles } from '#lib/client/image-tiles.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { referenceTime } from '#lib/references.js';
	import { clock, media } from '#lib/client/util.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Slider } from '#lib/components/ui/slider/index.js';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	let { r, source }: { r: Review; source: ReferenceSource } = $props();
	const view = $derived(r.getView(1));
	const pyramid = $derived(source.version?.image ?? source.version?.pair);
	let local = $state('');
	const src = $derived(source.version ? media(r.pid, source.aid, source.version.file) : local);
	let video = $state<HTMLVideoElement>();
	let pixels = $state<HTMLCanvasElement>();
	let tiles = $state.raw<ImageTiles>();
	let failed = $state(false);
	let duration = $state(0);
	let time = $state(0);
	const scale = $derived(timelineScale(duration));
	let paused = $state(true);
	let drag: { x: number; y: number; cx: number; cy: number } | undefined;
	$effect(() => {
		if (source.version) return;
		const url = URL.createObjectURL(source.file);
		local = url;
		return () => URL.revokeObjectURL(url);
	});
	$effect(() => {
		if (!pixels || !pyramid || !source.version) return;
		const layer = new ImageTiles(
			pixels,
			{
				base: src.replace(/\.[^.]+$/, ''),
				w: source.version.w!,
				h: source.version.h!,
				tile: pyramid.tile,
				levels: pyramid.levels
			},
			(state) => (failed = state === 'error')
		);
		tiles = layer;
		return () => layer.dispose();
	});
	$effect(() => tiles?.update(view));
	function dimensions(w: number, h: number) {
		if (!source.version && w && h) {
			r.referenceSize = { w, h };
			r.lock = r.sameSize;
		}
	}
	// A cached video can already have metadata when the server-rendered view hydrates.
	$effect(() => {
		const el = video;
		if (!el) return;
		function ready() {
			if (!el) return;
			duration = el.duration;
			dimensions(el.videoWidth, el.videoHeight);
		}
		if (el.error) failed = true;
		else if (el.readyState >= 1) ready();
		else {
			el.addEventListener('loadedmetadata', ready);
			return () => el.removeEventListener('loadedmetadata', ready);
		}
	});
	function play(el: HTMLVideoElement) {
		void el.play().catch((e) => {
			if (e.name !== 'AbortError') failed = true;
		});
	}
	// The reviewed video owns the timeline. A shorter reference holds its last frame.
	$effect(() => {
		const el = video;
		if (!el || !duration || r.still || failed) return;
		const p = r.player;
		const at = referenceTime(p.clock, duration, r.referenceOffset);
		const running = p.playing && !p.reversed && at > 0 && at < duration;
		const speed = prefs.rate;
		if (!running && !el.paused) el.pause();
		if (el.playbackRate !== speed) el.playbackRate = speed;
		if (Math.abs(el.currentTime - at) > (running ? 0.08 : 0.0001)) el.currentTime = at;
		if (running && el.paused) play(el);
	});
	$effect(() => {
		if (r.still && r.display === 'blink' && !r.blink) video?.pause();
	});
	function down(e: PointerEvent) {
		if (e.button !== 0) return;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		drag = { x: e.clientX, y: e.clientY, cx: view.x, cy: view.y };
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		r.zoom(Math.exp(-Math.max(-150, Math.min(150, e.deltaY)) * 0.0025), 1, [
			e.clientX - rect.left,
			e.clientY - rect.top
		]);
	}
</script>

<div
	class="reference-plane"
	role="group"
	aria-label={'Reference · ' + source.title}
	onpointerdown={down}
	onpointermove={(e) => {
		if (drag)
			r.pan(
				1,
				drag.cx - (e.clientX - drag.x) / view.scale,
				drag.cy - (e.clientY - drag.y) / view.scale,
				view.scale
			);
	}}
	onlostpointercapture={() => (drag = undefined)}
	onwheel={wheel}
	ondblclick={() => r.fit()}
>
	{#if pyramid}
		<canvas bind:this={pixels}></canvas>
	{:else if src}
		<div
			class="picture"
			style:width={view.w * view.scale + 'px'}
			style:height={view.h * view.scale + 'px'}
			style:left={view.width / 2 - view.x * view.scale + 'px'}
			style:top={view.height / 2 - view.y * view.scale + 'px'}
		>
			{#if source.video}
				<video
					bind:this={video}
					{src}
					muted
					playsinline
					preload="auto"
					onerror={() => (failed = true)}
					ontimeupdate={(e) => {
						if (r.still) time = e.currentTarget.currentTime;
					}}
					onplay={() => (paused = false)}
					onpause={() => (paused = true)}
				></video>
			{:else}
				<img
					{src}
					alt={source.title}
					onload={(e) => {
						const img = e.currentTarget as HTMLImageElement;
						dimensions(img.naturalWidth, img.naturalHeight);
					}}
					onerror={() => (failed = true)}
				/>
			{/if}
		</div>
	{/if}
	{#if failed}<span class="error" role="alert">
			Can’t open this reference. Choose another image or video.
		</span>{/if}
</div>
{#if r.still && video && duration && !failed}
	<div class="control">
		<Button
			size="room"
			variant="ghost"
			class="icon"
			aria-label={paused ? 'Play reference' : 'Pause reference'}
			onclick={() => {
				if (video) paused ? play(video) : video.pause();
			}}
		>
			{#if paused}<Play />{:else}<Pause />{/if}
		</Button>
		<Slider
			type="single"
			thumbLabel="Reference time"
			thumbValueText={clock(time, true) + ' of ' + clock(duration, true)}
			min={0}
			max={scale.max}
			value={scale.position(time)}
			onValueChange={(unit) => {
				if (!video || unit === scale.position(time)) return;
				time = scale.seconds(unit);
				video.currentTime = time;
			}}
		/>
		<span class="mono">{clock(time)}</span>
	</div>
{/if}

<style>
	.reference-plane {
		position: absolute;
		inset: 0;
		touch-action: none;
		cursor: grab;
		overflow: hidden;
	}
	.reference-plane:active {
		cursor: grabbing;
	}
	.picture {
		position: absolute;
		pointer-events: none;
	}
	img,
	video,
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		pointer-events: none;
	}
	.error,
	.control {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		background: #101014df;
		color: white;
		padding: 6px 12px;
		border-radius: 12px;
		font-size: 12px;
	}
	.error {
		top: 45%;
		width: min(90%, 300px);
		text-align: center;
	}
	.control {
		bottom: 12px;
		display: flex;
		width: min(90%, 360px);
		gap: 10px;
		align-items: center;
	}
	.control :global(.icon) {
		color: white;
	}
</style>
