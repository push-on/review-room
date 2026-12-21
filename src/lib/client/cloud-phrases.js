
/** @param {any} payload @param {number} duration @param {boolean} speakers */
export function phrases(payload, duration, speakers) {
	/** @type {{start:number,end:number,text:string,speaker?:string}[]} */
	const lines = [];
	const names = new Map();
	let spacing = '';
	for (const token of Array.isArray(payload?.words) ? payload.words : []) {
		if (typeof token?.text !== 'string') continue;
		if (token.type === 'spacing' || !token.text.trim()) {
			spacing = ' ';
			continue;
		}
		if (token.type !== 'word' || !Number.isFinite(token.start) || !Number.isFinite(token.end)) continue;
		const prev = lines.at(-1);
		const start = Math.max(0, token.start, prev?.start ?? 0);
		if (start >= duration || token.end < token.start) continue;
		const end = Math.min(duration, Math.max(start + 0.001, token.end));
		const word = token.text.replace(/\s+/g, ' ').trim();
		if (speakers && token.speaker_id && !names.has(token.speaker_id))
			names.set(token.speaker_id, 'Speaker ' + (names.size + 1));
		const speaker = names.get(token.speaker_id);
		if (!prev || prev.speaker !== speaker || start - prev.end > 0.75 || end - prev.start > 6 ||
			prev.text.length + word.length > 86 || /[.!?。！？।]["'’”)]?$/.test(prev.text)) {
			if (prev && start > prev.start) prev.end = Math.min(prev.end, start);
			lines.push({ start, end, text: word, ...(speaker ? { speaker } : {}) });
		} else {
			// Scribe supplies explicit spacing tokens, including for scripts without spaces.
			prev.text += spacing + word;
			prev.end = Math.max(prev.end, end);
		}
		spacing = '';
	}
	if (!lines.length) throw new Error('Scribe found no timed speech in this version.');
	return lines;
}
