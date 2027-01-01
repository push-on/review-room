// Each test process owns a disposable drive registry. Child app processes inherit it.
import { isMainThread } from 'node:worker_threads';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
if (isMainThread && process.env.NODE_TEST_CONTEXT) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-test-index-'));
	process.env.REVIEWROOM_CACHE_INDEX = dir;
	process.once('exit', () => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
}
