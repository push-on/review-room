/** Match exact version numbers, date fragments, human status labels and change metadata.
 * @param {import('./types.js').Version} version
 * @param {string} status
 * @param {string} query
 * @param {string} [date] */
export function matchesVersion(version, status, query, date = '') {
	const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
	if (!words.length) return true;
	const info = [
		status,
		version.status,
		version.created?.slice(0, 10),
		date,
		version.name,
		version.summary,
		...(version.changes || []).flatMap((change) => [change.kind, change.text])
	]
		.join(' ')
		.toLocaleLowerCase();
	return words.every((term) => {
		const number = term.match(/^v?(\d+)$/);
		if (number && (term.startsWith('v') || (words.length === 1 && term.length < 4)))
			return version.n === Number(number[1]);
		return info.includes(term) || term === String(version.n);
	});
}

/** Use actual surviving numbers so a removed version never produces a dead button.
 * @param {number[]} ids @param {number} selected @param {number} [count] */
export function nearbyVersions(ids, selected, count = 5) {
	const pos = ids.indexOf(selected);
	const start = Math.max(0, Math.min(pos - Math.floor(count / 2), ids.length - count));
	return ids.slice(start, start + count);
}

/** Find the other cut for the one-click switch. Start with the two newest,
 * then remember the user's selection, skipping unavailable or trashed versions.
 * @param {{n:number,unavailable?:boolean}[]} versions
 * @param {number} current
 * @param {number} [previous]
 */
export function alternateVersion(versions, current, previous) {
	let newest;
	for (let i = versions.length - 1; i >= 0; i--) {
		const v = versions[i];
		if (v.n === current || v.unavailable) continue;
		if (v.n === previous) return v.n;
		newest ??= v.n;
	}
	return newest;
}
