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
	private disposed = false;
	constructor(
		private canvas: HTMLCanvasElement,
		private source: Source,
		private onstate: (s: 'loading' | 'ready' | 'error') => void
	) {}
	dispose() {
		this.disposed = true;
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
		this.viewport = rect;
		if (inFrame && !this.disposed) {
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
		const W = Math.round(width * dpr),
			H = Math.round(height * dpr);
		const ctx = this.canvas.getContext('2d');
		if (!ctx) return;
		if (this.canvas.width !== W) this.canvas.width = W;
		if (this.canvas.height !== H) this.canvas.height = H;
		const zoom = scale * dpr;
		const level = Math.max(0, Math.min(levels, Math.floor(Math.log2(1 / zoom) + 1e-6)));
		const div = 2 ** level,
			lw = Math.ceil(w / div),
			lh = Math.ceil(h / div);
		const dx = Math.round(W / 2 - x * zoom),
			dy = Math.round(H / 2 - y * zoom);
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
				const p = this.get(level, row * cols + col);
				if (p.status !== 'ready') {
					if (p.status === 'error') state = 'error';
					else if (state === 'ready') state = 'loading';
					continue;
				}
				const l = col * tile,
					t = row * tile;
				const tw = Math.min(tile, lw - l),
					th = Math.min(tile, lh - t);
				const X = dx + Math.round(l * sx),
					Y = dy + Math.round(t * sy);
				const rw = dx + Math.round((l + tw) * sx) - X,
					rh = dy + Math.round((t + th) * sy) - Y;
				// Clear the preview first so partially transparent edges are not composited twice.
				ctx.clearRect(X, Y, rw, rh);
				ctx.drawImage(p.img, 0, 0, tw, th, X, Y, rw, rh);
			}
		this.schedule((x1 - x0) * (y1 - y0));
		this.onstate(state);
	}
}
