// Draw one bar per screen interval. The shared clock may map a bar into a cut gap.
/**
 * @param {import('./playback.svelte.js').Peaks} peaks
 * @param {'mix'|'left'|'right'} channel
 * @param {number} width
 * @param {number} origin
 * @param {number} span
 * @param {(time:number)=>number|null} localTime
 */
export function audioBars(peaks, channel, width, origin, span, localTime) {
	const [left, right] = peaks.bands;
	if (!left?.length || !peaks.duration || width < 1) return '';
	const first = channel === 'right' && right ? right : left;
	const second = channel === 'mix' ? right : undefined;
	const hz = first.length / peaks.duration;
	const step = 4;
	const interval = span * step / width;
	let path = '';
	for (let x = 0; x < width; x += step) {
		const time = localTime(origin + span * x / width);
		if (time == null || time < 0 || time >= peaks.duration) continue;
		const start = Math.floor(time * hz);
		const stop = Math.min(first.length, Math.ceil((time + interval) * hz));
		let peak = 0;
		for (let k = start; k < stop; k++) peak = Math.max(peak, first[k], second?.[k] ?? 0);
		const size = Math.max(1, peak);
		path += 'M' + (x + 1) + ' ' + (255 - size) + 'v' + 2 * size;
	}
	return path;
}
