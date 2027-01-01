// Card transition geometry. Durations are milliseconds, positions are viewport CSS pixels.
export const defaults = Object.freeze({ open: 250, back: 190, press: 0.976, ease: 0.86 });
// A symbolic waveform keeps the library inexpensive. Only the review loads samples.
export const wavePath = Array.from({length: 53}, (_, i) => {
	const height = 2 + 12 * Math.abs(Math.sin(i * .45) * Math.sin(i * 2.08)) + 2 * Math.sin(i * .33) ** 2;
	return 'M' + (8 + i*2) + ',' + (18-height).toFixed(1) + 'v' + (2*height).toFixed(1);
}).join('');
/** @typedef {{ open: number; back: number; press: number; ease: number }} Timing */
/** @typedef {{ left: number; top: number; width: number; height: number }} Box */

/** @param {Partial<Timing> | null} input @returns {Timing} */
export function profile(input) {
	/** @param {keyof Timing} key @param {number} min @param {number} max */
	const read = (key, min, max) => {
		const value = input?.[key];
		return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : defaults[key];
	};
	return {
		open: read('open', 120, 480), back: read('back', 100, 400),
		press: read('press', .94, 1), ease: read('ease', .45, 1)
	};
}

/** Match the player's fit and the library's object-fit: contain.
 * @param {Box} frame @param {number} w @param {number} h @returns {Box} */
export function fitPicture(frame, w, h) {
	const scale = Math.min(frame.width / w, frame.height / h);
	const width = w * scale, height = h * scale;
	return { left: frame.left + (frame.width - width) / 2, top: frame.top + (frame.height - height) / 2, width, height };
}

/** A still poster is a 640 by 360 thumbnail with the picture centred in a
 * 624 by 344 window. Account for the matte in both grid and list view.
 * @param {Box} frame @param {number} w @param {number} h @param {boolean} still */
export function posterPicture(frame, w, h, still) {
	if (!still) return fitPicture(frame, w, h);
	const matte = fitPicture(frame, 640, 360);
	const unit = matte.width / 640;
	return fitPicture({left: matte.left + 8*unit, top: matte.top + 8*unit,
		width: 624*unit, height: 344*unit}, w, h);
}

/** @param {Box} b @param {number} width @param {number} height */
export function inView(b, width, height) {
	return b.width >= 8 && b.height >= 8 && b.left < width && b.top < height &&
		b.left + b.width > 0 && b.top + b.height > 0;
}

/** Map the layer's top-left origin to a viewport rectangle.
 * @param {Box} base @param {Box} dest */
export function transform(base, dest) {
	return 'translate3d(' + dest.left + 'px,' + dest.top + 'px,0) scale(' +
		dest.width / base.width + ',' + dest.height / base.height + ')';
}
