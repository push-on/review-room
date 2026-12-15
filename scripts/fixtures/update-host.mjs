// An isolated supervisor with a signed, in-memory release feed. Never contacts GitHub.
import { parentPort, workerData } from 'node:worker_threads';
import { once } from 'node:events';
import { manifestName } from '../../bin/update.mjs';
import { supervise } from '../../bin/supervisor.mjs';

const { host, port, data, key, meta, bytes } = workerData;
const gate = once(parentPort, 'message');
await supervise(host, ['serve', '--port', port, '--data', data], {
	key,
	idleMs: 120,
	firstCheckMs: 10,
	request: async (url) => {
		await gate;
		return url.href.endsWith(manifestName) ? new Response(JSON.stringify(meta)) : new Response(bytes);
	}
});
