/** @typedef {{start:number, end:number, text:string, speaker?:string}} Line */

/** @param {number} seconds @param {boolean} srt */
function mark(seconds, srt) {
	const ms = Math.max(0, Math.round(seconds * 1000));
	return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60]
		.map((n) => String(n).padStart(2, '0')).join(':') + (srt ? ',' : '.') + String(ms % 1000).padStart(3, '0');
}

/** @param {Line[]} lines @param {'txt'|'srt'|'vtt'} format */
export function transcriptText(lines, format) {
	const srt = format === 'srt';
	const cues = lines.map((line, index) => {
		const text = (line.speaker ? line.speaker + ' · ' : '') + line.text;
		if (format === 'txt') return text;
		const end = Math.max(line.end, line.start + 0.001);
		return (srt ? index + 1 + '\n' : '') + mark(line.start, srt) + ' --> ' + mark(end, srt) + '\n' +
			text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
	});
	return (format === 'vtt' ? 'WEBVTT\n\n' : '') + cues.join(format === 'txt' ? '\n' : '\n\n') + '\n';
}

/** Binary search keeps a long recording cheap on every playback tick.
 * @param {Line[]} lines @param {number|null|undefined} time */
export function currentLine(lines, time) {
	if (time == null) return;
	let lo = 0, hi = lines.length;
	while (lo < hi) {
		const mid = (lo + hi) >>> 1;
		if (lines[mid].start <= time) lo = mid + 1;
		else hi = mid;
	}
	const line = lines[lo - 1];
	if (line && time < line.end) return line;
}
