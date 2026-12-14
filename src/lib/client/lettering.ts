import type { Point, Shape } from '#lib/types.js';

// Work in the same 1,000-unit space as the canvas renderer. Store explicit
// line endings so the browser and exported frame agree on every line break.
let metrics: CanvasRenderingContext2D | null;
export function layoutLabel(base: Shape, anchor: Point, raw: string, aspect: number): Shape {
	metrics ??= document.createElement('canvas').getContext('2d');
	const font = base.font || 28;
	if (metrics) metrics.font = `600 ${font}px Arial, sans-serif`;
	const measure = (s: string) => metrics?.measureText(s).width ?? s.length * font * 0.65;
	const lines: string[] = [];
	for (const paragraph of raw.slice(0, 500).split('\n')) {
		let line = '';
		for (const word of paragraph.split(/(\s+)/)) {
			if (line && measure(line + word) > 990) {
				lines.push(line.trimEnd());
				line = '';
			}
			if (measure(word) <= 990) {
				line += word;
				continue;
			}
			for (const letter of word) {
				if (line && measure(line + letter) > 990) {
					lines.push(line);
					line = '';
				}
				line += letter;
			}
		}
		lines.push(line);
	}
	const text = lines.join('\n');
	const width = Math.min(1, Math.max(font * 0.6, ...lines.map(measure)) / 1000 + 0.004);
	const height = Math.min(1, (font * 1.2 * aspect * lines.length) / 1000);
	const x = Math.max(0, Math.min(anchor[0], 1 - width)),
		y = Math.max(0, Math.min(anchor[1], 1 - height));
	return {
		...base,
		text,
		pts: [
			[x, y],
			[x + width, y + height]
		]
	};
}
