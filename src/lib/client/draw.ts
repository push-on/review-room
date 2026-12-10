import type { Shape } from '#lib/types.js';

/** Draws annotation shapes (0-1 coordinates) onto a canvas sized W x H device pixels. */
export function drawShapes(ctx: CanvasRenderingContext2D, shapes: Shape[], W: number, H: number) {
	const lw = Math.max(3, W / 240);
	for (const s of shapes) {
		const P = s.pts.map((p) => [p[0] * W, p[1] * H]), A = P[0], B = P[P.length - 1];
		ctx.strokeStyle = s.c;
		ctx.lineWidth = lw;
		ctx.lineCap = ctx.lineJoin = 'round';
		ctx.shadowColor = 'rgba(0,0,0,.6)';
		ctx.shadowBlur = lw;
		ctx.beginPath();
		if (s.tool === 'pen') P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
		if (s.tool === 'rect') ctx.rect(Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]));
		if (s.tool === 'ellipse') ctx.ellipse((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.abs(B[0] - A[0]) / 2, Math.abs(B[1] - A[1]) / 2, 0, 0, Math.PI * 2);
		if (s.tool === 'arrow') {
			const g = Math.atan2(B[1] - A[1], B[0] - A[0]), h = lw * 4.5;
			ctx.moveTo(A[0], A[1]);
			ctx.lineTo(B[0], B[1]);
			ctx.moveTo(B[0] - h * Math.cos(g - 0.5), B[1] - h * Math.sin(g - 0.5));
			ctx.lineTo(B[0], B[1]);
			ctx.lineTo(B[0] - h * Math.cos(g + 0.5), B[1] - h * Math.sin(g + 0.5));
		}
		ctx.stroke();
		ctx.shadowBlur = 0;
	}
}

export function drawPin(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, color: string, W: number, H: number) {
	const dpr = globalThis.devicePixelRatio || 1, r = Math.max(12 * dpr, W / 60);
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.arc(x * W, y * H, r, 0, Math.PI * 2);
	ctx.fill();
	ctx.lineWidth = 2 * dpr;
	ctx.strokeStyle = '#fff';
	ctx.stroke();
	ctx.fillStyle = '#111';
	ctx.font = `700 ${Math.round(r)}px Inter Variable, system-ui, sans-serif`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText(label, x * W, y * H + 1);
}
