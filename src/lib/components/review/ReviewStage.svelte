<script lang="ts">
	// One video with its annotation layer: shows the comments on the paused frame, and takes pins/drawings when active.
	import type { Composer } from '#lib/client/composer.svelte.js';
	import { drawShapes, drawPin } from '#lib/client/draw.js';
	import { userColor } from '#lib/client/util.js';
	import { pinsOf, pinLabel, type Comment, type Shape } from '#lib/types.js';

	let {
		src, poster, width, height, comments, numOf, composer, active = true, time, paused, fps, sel, filter = 'all',
		video = $bindable(), onsize, ontoggle, onlock, onactivate, children
	}: {
		src: string; poster?: string; width: number; height: number; comments: Comment[]; numOf: (c: Comment) => number;
		composer: Composer; active?: boolean; time: number; paused: boolean; fps: number; sel: string | null; filter?: string;
		video?: HTMLVideoElement; onsize?: (w: number, h: number) => void; ontoggle: () => void; onlock: () => void; onactivate?: () => void;
		children?: import('svelte').Snippet;
	} = $props();

	let canvas = $state<HTMLCanvasElement>();
	// the video may load its size before the page is interactive (server-rendered), so read it once mounted too
	$effect(() => {
		if (video && video.readyState >= 1) onsize?.(video.videoWidth || 16, video.videoHeight || 9);
	});
	const pt = (e: PointerEvent): [number, number] => {
		const r = canvas!.getBoundingClientRect();
		return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))].map((n) => +n.toFixed(4)) as [number, number];
	};
	function down(e: PointerEvent) {
		if (!composer.tool) return ontoggle();
		if (!active) onactivate?.();
		onlock();
		const p = pt(e);
		if (composer.tool === 'pin') return composer.addPin(p[0], p[1]);
		canvas!.setPointerCapture(e.pointerId);
		composer.cur = { tool: composer.tool, c: composer.color, w: composer.size, pts: composer.tool === 'pen' ? [p] : [p, p] };
	}
	function move(e: PointerEvent) {
		const s = composer.cur;
		if (!s) return;
		const p = pt(e);
		if (s.tool === 'pen') {
			const q = s.pts[s.pts.length - 1];
			if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.002) s.pts.push(p);
		} else s.pts[1] = p;
	}
	function up() {
		const s = composer.cur;
		composer.cur = null;
		if (!s) return;
		const big = s.tool === 'pen' ? s.pts.length > 1 : Math.hypot(s.pts[1][0] - s.pts[0][0], s.pts[1][1] - s.pts[0][1]) > 0.01;
		if (big) composer.addShape($state.snapshot(s) as Shape);
	}

	$effect(() => {
		if (!canvas || !width) return;
		const dpr = devicePixelRatio || 1;
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		const ctx = canvas.getContext('2d')!, W = canvas.width, H = canvas.height;
		ctx.clearRect(0, 0, W, H);
		if (active && composer.marking) {
			drawShapes(ctx, composer.cur ? [...composer.shapes, composer.cur] : composer.shapes, W, H);
			composer.pins.forEach((q, i) => drawPin(ctx, q.x, q.y, String.fromCharCode(97 + i), '#fff', W));
			return;
		}
		if (!paused) return;
		for (const c of comments) {
			if (Math.abs(c.t - time) >= 0.5 / fps + 0.02) continue;
			if (c.id !== sel && filter !== 'all' && c.status !== filter) continue;
			drawShapes(ctx, c.draw || [], W, H);
			const pins = pinsOf(c);
			pins.forEach((q, i) => drawPin(ctx, q.x, q.y, pinLabel(numOf(c), i, pins.length), userColor(c.author), W));
		}
	});
</script>

<div class="relative bg-black" style="width:{width}px;height:{height}px">
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		bind:this={video}
		class="absolute inset-0 size-full"
		{src}
		{poster}
		playsinline
		preload="auto"
		onloadedmetadata={(e) => onsize?.(e.currentTarget.videoWidth || 16, e.currentTarget.videoHeight || 9)}
	></video>
	<canvas
		bind:this={canvas}
		class="absolute inset-0 size-full touch-none {composer.tool ? 'cursor-crosshair' : 'cursor-pointer'}"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
	></canvas>
	{@render children?.()}
</div>
