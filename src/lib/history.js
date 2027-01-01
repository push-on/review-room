/** @typedef {import('./types.js').Version} Version */
/** @typedef {import('./types.js').Change} Change */
/** The grid can pin artwork independently of the current cut.
 * @param {import('./types.js').Asset} asset */
export function coverVersion(asset) {
	return (asset.cover ? asset.versions.find(v => v.n === asset.cover) : undefined) ?? asset.versions.at(-1);
}

// Older still posters have a baked-in matte. Request the transparent derivative
// without changing the stored version or invalidating existing JPEG links.
/** @param {Version} v */
export function thumbnail(v) {
	return (v.pair || v.kind === 'image') && v.poster === 'v' + v.n + '.poster.jpg'
		? 'v' + v.n + '.poster.png' : v.poster || '';
}

export const lanes = ['captions', 'graphics', 'voice', 'music', 'cut', 'other'];
/** Changes are expressed in the new version's seconds. A cut gives its new
 * position and the duration that disappeared from the previous version.
 * @param {unknown} list @param {number} [duration] @returns {Change[]} */
export function cleanChanges(list, duration) {
	if (list == null) return [];
	if (!Array.isArray(list) || list.length > 500) throw new RangeError('Provide up to 500 changes');
	return list
		.map((item) => {
			const { kind, from, to, removed, text } = item || {};
			if (
				!lanes.includes(kind) ||
				!Number.isFinite(from) ||
				from < 0 ||
				(duration && from > duration) ||
				(to != null && (!Number.isFinite(to) || to < from || (duration && to > duration))) ||
				(kind === 'cut' && (!Number.isFinite(removed) || removed <= 0))
			)
				throw new RangeError('Invalid change range or cut duration');
			return {
				kind,
				from,
				...(to != null ? { to } : {}),
				...(kind === 'cut' ? { removed } : {}),
				text: String(text || kind)
					.trim()
					.slice(0, 240)
			};
		})
		.sort((a, b) => a.from - b.from);
}

/** Walk parents, never infer an edit after an intermediate version was removed.
 * @param {Version[]} versions @param {number} low @param {number} high */
export function cutMap(versions, low, high) {
	const steps = [];
	let n = high;
	while (n > low) {
		const version = versions.find((v) => v.n === n);
		if (!version?.parent || version.parent >= n || version.parent < low) return null;
		steps.push((version.changes || []).filter((c) => c.kind === 'cut' && c.removed));
		n = version.parent;
	}
	return steps.some((s) => s.length) ? steps : null;
}

/** @param {ReturnType<typeof cutMap>} map @param {number} seconds @param {boolean} toOlder */
export function alignedTime(map, seconds, toOlder) {
	let t = seconds;
	if (!map) return t;
	if (toOlder) {
		for (const cuts of map) {
			const at = t;
			for (const cut of cuts) if (at >= cut.from) t += cut.removed || 0;
		}
	} else {
		for (const cuts of [...map].reverse()) {
			for (const cut of cuts) {
				if (t < cut.from) break;
				if (t < cut.from + (cut.removed || 0)) return null;
				t -= cut.removed || 0;
			}
		}
	}
	return t;
}
