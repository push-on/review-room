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
