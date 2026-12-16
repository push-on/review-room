/** Progressive PNG viewer. Coordinates are in source pixels. Tile zero is the original scale. */
export type Viewport = { x: number; y: number; scale: number; width: number; height: number; dpr: number };
export type Source = { base: string; w: number; h: number; tile: number; levels: number };
type Piece = { img: HTMLImageElement; stamp: number; started: boolean; status: 'pending' | 'ready' | 'error' };

export class ImageTiles {
	private cache = new Map<string, Piece>();
	private animation = 0;
	private stamp = 0;
	private release(piece: Piece) {
		piece.img.onload = piece.img.onerror = null;
		piece.img.removeAttribute('src');
	}
	/** A viewport can be large. Bound the retained decoded working set to 48 MiB
	 * per pane plus any tiles required to draw the visible pixels. */
	private schedule(needed: number) {
		const budget = Math.floor((48 * 1024 * 1024) / (4 * this.source.tile ** 2));
		const keep = Math.max(needed + 1, budget);
		let running = 0;
		for (const [key, piece] of this.cache) {
			if (piece.stamp !== this.stamp && (piece.status === 'pending' || this.cache.size > keep)) {
				this.release(piece);
				this.cache.delete(key);
			} else if (piece.status === 'pending' && piece.started) running++;
		}
		for (const [key, piece] of this.cache) {
			if (running >= 4) break;
			if (piece.started || piece.status !== 'pending') continue;
			piece.started = true;
			running++;
			piece.img.src = this.source.base + '.' + key + '.png';
		}
	}
	private viewport?: Viewport;
	private inFrame = false;
	// While the camera moves, keep a small apron of already decoded pixels.
	// Translate the complete raster, including its transparent tile boundaries,
	// at subpixel precision. Redraw only on a new scale, tile arrival or edge.
	private raster?: { view: Viewport; left: number; top: number; pad: number };
	private translate(view: Viewport, left: number, top: number) {
		const dx = view.width / 2 - view.x * view.scale - left / view.dpr;
		const dy = view.height / 2 - view.y * view.scale - top / view.dpr;
		this.canvas.style.transform = `translate3d(${dx}px,${dy}px,0)`;
	}
	private resetRaster() {
		if (!this.raster) return;
		this.raster = undefined;
		const style = this.canvas.style;
		style.width = style.height = style.maxWidth = style.transform = '';
	}
	private disposed = false;
	constructor(
		private canvas: HTMLCanvasElement,
		private source: Source,
		private onstate: (s: 'loading' | 'ready' | 'error') => void
	) {}
	dispose() {
		this.disposed = true;
		this.resetRaster();
		cancelAnimationFrame(this.animation);
		for (const piece of this.cache.values()) this.release(piece);
		this.cache.clear();
	}
	private queue = () => {
		if (this.animation || this.disposed) return;
		this.animation = requestAnimationFrame(() => {
			this.animation = 0;
			this.draw();
		});
	};
	update(rect: Viewport, inFrame = false) {
		if (this.disposed) return;
		this.viewport = rect;
		const wasMoving = this.inFrame;
		this.inFrame = inFrame;
		if (inFrame && this.raster && !this.animation) {
			const { view, left, top, pad } = this.raster;
			if (rect.dpr === view.dpr && rect.scale === view.scale &&
				rect.width === view.width && rect.height === view.height &&
				Math.max(Math.abs(rect.x - view.x), Math.abs(rect.y - view.y)) *
					view.scale * view.dpr < pad - 1) {
				this.translate(rect, left, top);
				return;
			}
		}
		if (inFrame || wasMoving) {
			// Camera motion already runs on the display clock. A second RAF puts
			// the tiles a frame behind the pointer and the annotation canvas.
			cancelAnimationFrame(this.animation);
			this.animation = 0;
			this.draw();
			return;
		}
		this.queue();
	}
	private get(level: number, index: number) {
		const key = level + '.' + index;
		let piece = this.cache.get(key);
		if (piece) {
			piece.stamp = this.stamp;
			this.cache.delete(key);
			this.cache.set(key, piece);
			return piece;
		}
		const img = new Image();
		img.decoding = 'async';
		piece = { img, status: 'pending', stamp: this.stamp, started: false };
		this.cache.set(key, piece);
		img.onload = () => {
			piece.status = 'ready';
			this.queue();
		};
		img.onerror = () => {
			piece.status = 'error';
			this.queue();
		};

		return piece;
	}
	private draw() {
		if (!this.viewport) return;
		const { x, y, scale, width, height, dpr } = this.viewport;
		if (width <= 0 || height <= 0 || !scale) return;
		const { tile, levels, w, h } = this.source;
		const viewportW = Math.round(width * dpr), viewportH = Math.round(height * dpr);
		// Bound the extra backing store to 4 MiB per pane, even at high DPI.
		const pad = this.inFrame
			? Math.floor(Math.min(128, 96 * dpr, 524288 / (viewportW + viewportH + 256))) : 0;
		const W = viewportW + 2 * pad, H = viewportH + 2 * pad;
		const ctx = this.canvas.getContext('2d');
		if (!ctx) return;
		if (this.canvas.width !== W) this.canvas.width = W;
		if (this.canvas.height !== H) this.canvas.height = H;
		const zoom = scale * dpr;
		const level = Math.max(0, Math.min(levels, Math.floor(Math.log2(1 / zoom) + 1e-6)));
		const div = 2 ** level,
			lw = Math.ceil(w / div),
			lh = Math.ceil(h / div);
		const dx = pad + Math.round((width / 2 - x * scale) * dpr),
			dy = pad + Math.round((height / 2 - y * scale) * dpr);
		if (pad) {
			this.raster = { view: this.viewport, left: dx, top: dy, pad };
			this.canvas.style.maxWidth = 'none';
			this.canvas.style.width = W / dpr + 'px';
			this.canvas.style.height = H / dpr + 'px';
			this.translate(this.viewport, dx, dy);
		} else this.resetRaster();
		const sx = (w * zoom) / lw,
			sy = (h * zoom) / lh;
		this.stamp++;
		const preview = this.get(levels, 0);
		const cols = Math.ceil(lw / tile);
		const x0 = Math.max(0, Math.floor(-dx / sx / tile)),
			y0 = Math.max(0, Math.floor(-dy / sy / tile));
		const x1 = Math.min(cols, Math.ceil((W - dx) / sx / tile)),
			y1 = Math.min(Math.ceil(lh / tile), Math.ceil((H - dy) / sy / tile));
		let state: 'loading' | 'ready' | 'error' = 'ready';
		ctx.clearRect(0, 0, W, H);
		ctx.imageSmoothingEnabled = zoom < 1;
		ctx.imageSmoothingQuality = 'high';
		if (preview.status === 'ready')
			ctx.drawImage(preview.img, dx, dy, Math.round(w * zoom), Math.round(h * zoom));
		for (let row = y0; row < y1; row++)
			for (let col = x0; col < x1; col++) {
				const l = col * tile,
					t = row * tile;
				const tw = Math.min(tile, lw - l),
					th = Math.min(tile, lh - t);
				const X = dx + Math.round(l * sx),
					Y = dy + Math.round(t * sy);
				const rw = dx + Math.round((l + tw) * sx) - X,
					rh = dy + Math.round((t + th) * sy) - Y;
				const p = this.get(level, row * cols + col);
				if (p.status !== 'ready') {
					// Missing offscreen detail should never mask the picture with an error.
					if (X + rw > pad && X < W - pad && Y + rh > pad && Y < H - pad) {
						if (p.status === 'error') state = 'error';
						else if (state === 'ready') state = 'loading';
					}
					continue;
				}
				// Clear the preview first so partially transparent edges are not composited twice.
				ctx.clearRect(X, Y, rw, rh);
				ctx.drawImage(p.img, 0, 0, tw, th, X, Y, rw, rh);
			}
		this.schedule((x1 - x0) * (y1 - y0));
		this.onstate(state);
	}
}
