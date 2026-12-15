<script lang="ts">
	import { drawShapes } from '#lib/marks.js';
	import type { MarkStyle, Shape } from '#lib/types.js';

	let { kind, value }: { kind: 'brush' | 'text' | 'line'; value: MarkStyle } = $props();
	let canvas: HTMLCanvasElement;
	$effect(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const shape: Shape = {
			tool: kind === 'brush' ? 'pen' : kind,
			appearance: value,
			c: '#82eefe',
			w: kind === 'brush' ? 51 : 19,
			pts: [[0.15, 0.5], [0.85, 0.5]]
		};
		if (kind === 'text') {
			shape.text = 'Aa';
			shape.font = 285;
			shape.pts = [[0.315, 0.18], [0.70, 0.88]];
		}
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		drawShapes(ctx, [shape], canvas.width, canvas.height);
	});
</script>

<canvas bind:this={canvas} width="104" height="50" aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 52px;
		height: 25px;
		flex-shrink: 0;
		border-radius: 5px;
		background: #35424d;
	}
</style>
