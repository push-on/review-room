/** Sum only bytes released by the complete selection. A managed image or
 * tile can have owners in both the live library and recoverable Trash.
 * @param {{bundles:{keys:string[],bytes:number}[]}} inventory
 * @param {{key:string,reclaim:number}[]} versions
 * @param {{id:string,reclaim:number}[]} [trash]
 */
export function reclaimable(inventory, versions, trash = []) {
	const keys = new Set(versions.map((v) => v.key));
	let total = versions.reduce((sum, v) => sum + v.reclaim, 0);
	for (const entry of trash) {
		keys.add('trash/' + entry.id);
		total += entry.reclaim;
	}
	for (const shared of inventory.bundles) {
		if (shared.keys.every((key) => keys.has(key))) total += shared.bytes;
	}
	return total;
}
