/** Rates shared by the player, audio toolbar, context menu and preferences. */
export const rates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];

/** Keyboard and +/- steps stop at each end. The compact single button cycles back to normal.
 * @param {number} current
 * @param {-1|0|1} direction
 * @param {boolean} [cycle]
 */
export function stepRate(current, direction, cycle = false) {
	if (!direction || !Number.isFinite(current)) return 1;
	if (direction < 0) return rates.findLast((n) => n < current) ?? rates[0];
	return rates.find((n) => n > current) ?? (cycle ? 1 : rates[rates.length - 1]);
}
