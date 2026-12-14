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

/**
 * Keep unavailable entries in the picker so they can be detached or restored.
 * @param {import('./types.js').Asset[]} assets
 * @param {import('./types.js').AttachedReference[]} entries
 * @param {ReturnType<typeof referenceOptions>} options
 */
export function attachmentRows(assets, entries, options) {
	const sources = new Map(options.map((item) => [item.key, item]));
	const titles = new Map(assets.map((asset) => [asset.id, asset.title]));
	return entries.map((entry) => {
		const key = entry.asset + ':' + entry.version;
		return { entry, key, source: sources.get(key), title: titles.get(entry.asset) || entry.asset };
	});
}

/**
 * Exact links never silently show a different attachment. Plain review links use
 * the most recently selected available reference. Keep paired-image note links intact.
 * @param {URLSearchParams} query
 * @param {ReturnType<typeof attachmentRows>} rows
 */
export function initialReference(query, rows) {
	if (!query.has('ref')) {
		if (query.get('side') === 'reference') return '';
		return rows.find((row) => row.source)?.key || '';
	}
	if (query.get('ref') === 'off' && !query.has('rv')) return '';
	const key = query.get('ref') + ':' + query.get('rv');
	if (query.has('attachment') && !rows.some((row) => row.key === key && row.entry.id === query.get('attachment')))
		return null;
	return key;
}

/**
 * Reconcile a project patch without changing the current view for ordinary
 * edits. An empty key closes the pane. Undefined leaves the view unchanged.
 * @param {ReturnType<typeof attachmentRows>} rows
 * @param {{selected:boolean,activeId?:string,lost:boolean,pending?:string,awaiting?:string}} state
 */
export function referenceUpdate(rows, { selected, activeId, lost, pending, awaiting }) {
	if (selected && rows[0]?.source) return { pending: rows[0].key, awaiting: undefined };
	const waiting = awaiting ? rows.find((row) => row.entry.id === awaiting) : undefined;
	if (waiting?.source) return { pending: waiting.key, awaiting: undefined };
	const detached = activeId && !rows.some((row) => row.entry.id === activeId);
	const cancelled = pending && !rows.some((row) => row.key === pending && row.source);
	if (detached || lost || cancelled) pending = rows.find((row) => row.source)?.key ?? '';
	return { pending, awaiting: waiting?.entry.id ?? (lost && !detached ? activeId : undefined) };
}

/** @param {string[]} previous @param {string} key */
export function rememberReference(previous, key) {
	return [key, ...previous.filter((k) => k !== key)].slice(0, 6);
}

/** @param {number} time @param {number} duration @param {number} offset */
export function referenceTime(time, duration, offset) {
	return Math.min(duration, Math.max(0, time + offset));
}
