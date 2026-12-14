// Keep review activity visible to every process using this library.
// One lease per live event stream. No heartbeat writes while a cut plays.
import fs from 'node:fs';
import path from 'node:path';
import { alive, entries, managed, newId, SAFE, HttpError } from './files.js';

const leasePattern = /^(\d+)-[0-9a-f]{10}-([a-z0-9][a-z0-9-]{0,63})$/;

/** @param {string} root @param {string} pid */
export function holdReview(root, pid) {
	if (!SAFE.test(pid)) throw new HttpError(400, 'Invalid project');
	const folder = managed(root, '.reviews');
	fs.mkdirSync(folder, { recursive: true });
	const file = managed(folder, process.pid + '-' + newId() + '-' + pid);
	fs.writeFileSync(file, '', { flag: 'wx', mode: 0o600 });
	return () => {
		try {
			fs.unlinkSync(file);
		} catch {
			/* A stale lease errs on the side of keeping the review. */
		}
	};
}

/** @param {string} root @param {boolean} [reap] */
export function liveReviews(root, reap = false) {
	const folder = managed(root, '.reviews'),
		result = new Set();
	const status = new Map();
	for (const entry of entries(folder)) {
		if (!entry.isFile()) continue;
		const match = leasePattern.exec(entry.name);
		if (!match) continue;
		const pid = Number(match[1]);
		if (!status.has(pid)) status.set(pid, alive(pid));
		if (status.get(pid)) result.add(match[2]);
		else if (reap) {
			try {
				fs.unlinkSync(managed(folder, entry.name));
			} catch {
				/* Retry next startup. */
			}
		}
	}
	return result;
}
