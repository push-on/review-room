<script lang="ts">
	import { displayScale } from '#lib/client/display-scale.js';
	import { timelineScale } from '#lib/scrub.js';
	import { onDestroy } from 'svelte';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import { canvasCursor, pointerIntent, wheelFactor } from '#lib/client/navigation.js';
	import PictureViewMenu from './PictureViewMenu.svelte';
	import FrameGuides from './FrameGuides.svelte';
	import ProbeReadout from './ProbeReadout.svelte';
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
	let ready = $state(false);
	let duration = $state(0);
	let time = $state(0);
	const scale = $derived(timelineScale(duration));
	let paused = $state(true);
	const cue = $derived(r.navigationCue?.slot === 1 ? r.navigationCue.icon : null);
	const cursor = $derived(r.probing && !cue ? 'crosshair' :
		canvasCursor(r.mark.tool === 'hand' || r.mark.tool === 'zoom' ? r.mark.tool : 'select', cue));
	function cancelInteraction() {
		r.navigation.clear(1);
		if (r.probe.reading?.slot === 1 || r.probe.armed) r.probe.clear();
	}
	onDestroy(cancelInteraction);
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
			(state) => {
				failed = state === 'error';
				ready = state === 'ready';
			}
		);
		tiles = layer;
		return () => layer.dispose();
	});
	$effect(() => tiles?.update(view, r.animatingCanvas));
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
	function zoom(e: MouseEvent, factor: number) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		r.zoom(factor, 1, [(e.clientX - rect.left) * displayScale(), (e.clientY - rect.top) * displayScale()]);
	}
	function down(e: PointerEvent) {
		r.motion.stop();
		if (!failed && r.probeStart(1, e, !!video && !video.paused)) return;
		if (e.button === 1) e.preventDefault();
		if (e.ctrlKey && e.button === 0 && /Mac/.test(navigator.platform)) return;
		const intent = pointerIntent(e.button, r.mark.tool);
		if (intent === 'pan' || e.pointerType === 'touch') {
			(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
			r.navigation.start(1, e, view);
		} else if (intent === 'zoom') zoom(e, e.shiftKey || e.altKey ? 0.5 : 2);
	}
	function move(e: PointerEvent) {
		if (r.probe.update(1, e, view)) return;
		const camera = r.navigation.move(1, e);
		if (camera) r.pan(1, camera.x, camera.y, camera.scale);
	}
	function end(e: PointerEvent) {
		if (r.probe.update(1, e, view, !pyramid || ready)) return;
		r.navigation.end(1, e.pointerId, e);
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		zoom(e, wheelFactor(e.deltaY, e.deltaMode));
	}
</script>

<svelte:window onblur={cancelInteraction} />
<ContextMenu.Root onOpenChange={(open) => {
	if (!open) return;
	cancelInteraction();
	if (!r.still) r.player.pause();
}}>
	<ContextMenu.Trigger class="absolute inset-0 block">
		<div
			class="reference-plane"
			role="group"
			style:cursor
			aria-label={'Reference · ' + source.title}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={end}
			onpointercancel={end}
			onlostpointercapture={end}
			onpointerleave={() => r.navigation.hideZoom(1)}
			onauxclick={(e) => { if (e.button === 1) e.preventDefault(); }}
			onwheel={wheel}
		>
			{#if pyramid}
				<canvas data-probe-source bind:this={pixels} style:filter={r.aids && r.grayscale ? 'grayscale(1)' : undefined}></canvas>
			{:else if src}
				<div
					class="picture"
					style:filter={r.aids && r.grayscale ? 'grayscale(1)' : undefined}
					style:width={view.w * view.scale + 'px'}
					style:height={view.h * view.scale + 'px'}
					style:transform={'translate3d(' + (view.width / 2 - view.x * view.scale) + 'px,' + (view.height / 2 - view.y * view.scale) + 'px,0)'}
				>
					{#if source.video}
						<video
							data-probe-source
							bind:this={video}
							{src}
							muted
							playsinline
							preload="auto"
							onerror={() => (failed = true)}
							ontimeupdate={(e) => {
								if (r.still) time = e.currentTarget.currentTime;
							}}
							onplay={() => {
								paused = false;
								if (r.probe.reading?.slot === 1) r.probe.clear();
							}}
							onseeking={() => { if (r.probe.reading?.slot === 1) r.probe.clear(); }}
							onpause={() => (paused = true)}
						></video>
					{:else}
						<img
							data-probe-source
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
			{#if r.aids && r.guide !== 'off' && !failed}
				<FrameGuides {view} guide={r.guide} grid={r.grid} settings={prefs.labGuides} />
			{/if}
			{#if r.aids && !r.rulers && r.probe.active}<ProbeReadout {r} i={1} {view} />{/if}
			{#if failed}<span class="error" role="alert">
					Can’t open this reference. Choose another image or video.
				</span>{/if}
		</div>
	</ContextMenu.Trigger>
	<PictureViewMenu {r} i={1} />
</ContextMenu.Root>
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
		overflow: hidden;
	}
	.picture {
		position: absolute;
		top: 0;
		left: 0;
		contain: layout;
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
		background: #101010df;
		color: white;
		padding: 6px 12px;
		border-radius: 7px;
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
