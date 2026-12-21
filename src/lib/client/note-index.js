/** @typedef {import('../types.js').Comment} Note */

/** @param {Note[]} notes Ordered by timeline time, independent of feed sorting. */
export function indexNotes(notes) {
	/** @type {Map<number, Note[]>} */
	const versions = new Map();
	const numbers = new Map();
	for (const note of notes) {
		let group = versions.get(note.v);
		if (!group) versions.set(note.v, group = []);
		numbers.set(note.id, group.push(note));
	}
	return { versions, numbers };
}

/** @param {Note} c */
export function noteText(c) {
	return [c.author, c.text, ...c.replies.flatMap(r => [r.author, r.text]),
		...(c.pins || []).map(p => p.note)].join(' ').toLowerCase();
}

// Prefix maxima let us skip earlier ranges that cannot intersect this frame.
/** @param {Note[]} notes @param {number} fps */
export function frameIndex(notes, fps) {
	const half = .65 / (fps || 30);
	let latest = -Infinity;
	/** @type {Note[]} */
	let previous = [];
	const ends = notes.map(c => latest = Math.max(latest, c.end || c.t + half));
	return (/** @type {number} */ t) => {
		let lo = 0, hi = ends.length;
		while (lo < hi) {
			const mid = (lo + hi) >>> 1;
			if (ends[mid] < t) lo = mid + 1;
			else hi = mid;
		}
		const hits = [];
		for (let i = lo; i < notes.length; i++) {
			const c = notes[i];
			if (c.t > t + Math.max(half, .001)) break;
			if (c.end ? t >= c.t - .001 && t <= c.end : Math.abs(t - c.t) < half) hits.push(c);
		}
		// Preserve identity on playback ticks that show exactly the same marks.
		if (hits.length === previous.length && hits.every((c,i) => previous[i] === c)) return previous;
		previous = hits;
		return hits;
	};
}

/** First row intersecting a scroll position. @param {number[]} offsets @param {number} y */
export function rowAt(offsets, y) {
	let lo = 0, hi = Math.max(0, offsets.length - 2);
	while (lo < hi) {
		const mid = (lo + hi) >>> 1;
		if (offsets[mid + 1] <= y) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
