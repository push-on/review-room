/**
 * A vertical pull switches to fine adjustment without shifting the frame underneath
 * the pointer. Releasing the pull preserves that frame as the new coarse anchor.
 * @param {{x:number;y:number;value:number;fine:boolean}} previous
 * @param {number} x @param {number} y @param {number} span @param {number} width
 * @param {number} start @param {number} end
 */
export function scrub(previous, x, y, span, width, start, end) {
	const fine = previous.y - y > (previous.fine ? 26 : 50);
	const delta = ((x - previous.x) * span) / Math.max(1, width) / (fine ? 8 : 1);
	return { x, y: previous.y, value: Math.min(end, Math.max(start, previous.value + delta)), fine };
}

/** @param {number} seconds @param {number} fps @param {number} max */
export function frameTime(seconds, fps, max) {
	return Math.min(max, Math.max(0, Math.round(seconds * fps) / fps));
}

/**
 * Bits UI enumerates its slider steps and snaps an invalid value through
 * onValueChange. A raw media clock is rarely an exact step, so reflecting it
 * directly can seek the player on every timeupdate. Keep both players on a
 * fixed integer scale and convert to seconds only for user input.
 * @param {number} duration
 */
export function timelineScale(duration) {
	const max = 2000;
	const span = Number.isFinite(duration) && duration > 0 ? duration : 0;
	return {
		max,
		/** @param {number} seconds */
		position(seconds) {
			if (!span || !Number.isFinite(seconds)) return 0;
			return Math.round(max * Math.min(1, Math.max(0, seconds / span)));
		},
		/** @param {number} unit */
		seconds(unit) {
			return span * Math.min(1, Math.max(0, unit / max));
		}
	};
}
