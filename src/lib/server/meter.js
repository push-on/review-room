// This cache is only for the sidebar readout. Reservations, cleanup previews
// and destructive operations always inspect the library under their own rules.
/** @template T @param {()=>Promise<T>} read @param {number} [ttl] @param {()=>number} [clock] */
export function makeMeter(read, ttl = 15000, clock = Date.now) {
	/** @type {Promise<T>|undefined} */
	let cached;
	let expires = 0;
	const reset = () => { cached = undefined; expires = 0; };
	return {
		reset,
		read() {
			if (!cached || expires <= clock()) {
				expires = Infinity;
				const work = read().then((summary) => {
					if (work === cached) expires = clock() + ttl;
					return summary;
				}, (error) => {
					if (work === cached) reset();
					throw error;
				});
				cached = work;
			}
			return cached;
		}
	};
}
