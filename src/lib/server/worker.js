// Real source entry point included in npm packages. The Node adapter's server
// bundle and the CLI must agree on both the storage format and the lock.
import { parentPort, workerData } from 'node:worker_threads';
import { Store, HttpError } from './core.js';
import { generate } from './media.js';
import { reserve } from './space.js';
import { inventory, cleanup, clearCache, recoverLibrary, moveToTrash, removeSelection, purge, restore } from './retention.js';

const store = new Store(workerData.root);
/** @param {any} job */
function run(job) {
	switch (job.type) {
		case 'reserve':
			return reserve(store.root, job.pid, job.bytes);
		case 'import':
			return store.addMedia(job.pid, job.file, job.name, job.options);
		case 'generate':
			return generate(store, job.pid, job.aid, job.name);
		case 'inventory':
			return inventory(store, job.active, job.policy);
		case 'recover':
			return recoverLibrary(store);
		case 'cleanup':
			return cleanup(store, job.active, job.manual);
		case 'cache':
			return clearCache(store);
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
parentPort?.on('message', (job) => {
	try {
		parentPort?.postMessage({ ok: true, result: run(job) });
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
