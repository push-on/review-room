<script lang="ts">
	import { drawShapes, paintPin } from '#lib/marks.js';
	import type { Shape, MarkStyle, Mode } from '#lib/types.js';

	let { tool, style }: { tool: Mode; style?: MarkStyle } = $props();
	let canvas: HTMLCanvasElement;
	$effect(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const { width, height } = canvas;
		ctx.clearRect(0, 0, width, height);
		const common = { c: '#88f9ff', w: 10, appearance: style };
		let mark: Shape;
		switch (tool) {
			case 'pin':
				paintPin(ctx, 450, 450, '1', '#88f9ff', 52);
				return;
			case 'eraser':
				return;
			case 'trim':
				drawShapes(ctx, [0.14, 0.58].map((x) => ({
					...common, tool: 'pen', w: 18, pts: [[x, 0.5], [x + 0.28, 0.5]]
				})), width, height);
				return;
			case 'text':
				mark = { ...common, tool, font: 102, text: 'More light', pts: [[0.24, 0.43], [0.75, 0.6]] };
				break;
			case 'pen':
			case 'highlight':
				mark = { ...common, tool, c: '#ffe697', w: tool === 'highlight' ? 14 : 20, smooth: 0.8,
					pts: Array.from({ length: 81 }, (_, i) => [0.15 + i * 0.0086, 0.61 - 0.19 * Math.sin(i * Math.PI / 120) + 0.04 * Math.sin(i * Math.PI / 38)]) };
				break;
			case 'arrow':
			case 'line':
				mark = { ...common, tool, w: 14, pts: [[0.15, 0.78], [0.65, 0.36]] };
				break;
			case 'rect':
			case 'ellipse':
				mark = { ...common, tool, pts: [[0.19, 0.23], [0.81, 0.79]] };
				break;
			case 'polygon':
				mark = { ...common, tool, pts: [[0.5, 0.18], [0.85, 0.4], [0.73, 0.8], [0.27, 0.8], [0.15, 0.4]] };
				break;
			default:
				return;
		}
		drawShapes(ctx, [mark], width, height);
	});
</script>

<canvas bind:this={canvas} width="900" height="900" aria-hidden="true"></canvas>

<style>
	canvas { display: block; width: 100%; height: 100%; }
</style>
