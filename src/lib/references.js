/** Reference IDs are scoped to the current project. Resolve them from project
 * metadata, never from arbitrary URLs passed in a review link.
 * @param {import('./types.js').Asset[]} assets @param {string} current
 */
export function referenceOptions(assets, current) {
	return assets.flatMap((asset) =>
		asset.id === current
			? []
			: [...asset.versions]
					.reverse()
					.filter((v) => !v.unavailable && v.kind !== 'audio')
					.map((v) => ({
						key: asset.id + ':' + v.n,
						aid: asset.id,
						title: asset.title,
						version: v,
						video: !v.pair && v.kind !== 'image'
					}))
	);
}

/** @param {string[]} previous @param {string} key */
export function rememberReference(previous, key) {
	return [key, ...previous.filter((k) => k !== key)].slice(0, 6);
}

/** @param {number} time @param {number} duration @param {number} offset */
export function referenceTime(time, duration, offset) {
	return Math.min(duration, Math.max(0, time + offset));
}
