// Real source entry point included in npm packages. The Node adapter's server
// bundle and the CLI must agree on both the storage format and the lock.
import { maintainCache, reserveImport } from './cache.js';
import { segment } from './segments.js';
import { parentPort, workerData } from 'node:worker_threads';
import { findOriginals, linkOriginals, settleCopies } from './originals.js';
import { Store, HttpError } from './core.js';
import { generate, relink } from './media.js';
import { scan, settings } from './space.js';
import { inventory, cleanup, clearCache, recoverLibrary, moveToTrash, trashVersions, trashVersion, removeSelection, purge, restore } from './retention.js';

const store = new Store(workerData.root);
/** @param {any} job */
function run(job) {
	let bytes = 0, last = 0;
	/** @param {number} n */
	const progress = (n) => {
		bytes += n;
		if (Date.now() - last >= 150) {
			last = Date.now();
			parentPort?.postMessage({ progress: bytes });
		}
	};
	switch (job.type) {
		case 'reserve':
			return reserveImport(store.root, job.pid, job.bytes);
		case 'import':
			return store.addMedia(job.pid, job.file, job.name, { ...job.options, progress });
		case 'relink':
			return relink(store, job.pid, job.aid, job.v, job.file, job.reference);
		case 'maintain-cache':
			return maintainCache(store.root);
		case 'segment':
			return segment(store, job);
		case 'generate':
			return generate(store, job.pid, job.aid, job.name);
		case 'find-originals':
			return findOriginals(store, job.pid, job.folder);
		case 'link-originals':
			return linkOriginals(store, job.plan);
		case 'use-snapshots':
		case 'release-copies':
			return settleCopies(store, job.pid, job.rev, job.type === 'release-copies' ? 'release' : 'restore');
		case 'meter': {
			const { used, free, bytes } = scan(store.root);
			const { limitGB, warning } = settings(store.root);
			return { used, free, limit: limitGB * 1e9, warning, trash: bytes.trash };
		}
		case 'inventory':
			return inventory(store, job.active, job.policy);
		case 'recover':
			return recoverLibrary(store);
		case 'cleanup':
			return cleanup(store, job.active, job.manual);
		case 'cache':
			return clearCache(store);
		case 'trash-versions':
			return trashVersions(store, job.request);
		case 'trash-version':
			return trashVersion(store, job.target);
		case 'trash':
			return moveToTrash(store, job.target);
		case 'remove':
			return removeSelection(store, job.request);
		case 'purge':
			return purge(store, job.id);
		case 'restore':
			return restore(store, job.id);
		default:
			throw new HttpError(400, 'Unknown library operation');
	}
}
parentPort?.on('message', async (job) => {
	try {
		parentPort?.postMessage({ ok: true, result: await run(job) });
	} catch (e) {
		const code = e instanceof HttpError ? e.code : e instanceof RangeError ? 400 : 500;
		const error =
			code === 500
				? 'Library operation failed. Check free space and folder access.'
				: /** @type {Error} */ (e).message;
		if (code === 500) console.error(e);
		parentPort?.postMessage({ ok: false, code, error });
	}
});
