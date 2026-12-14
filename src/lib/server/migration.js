import path from 'node:path';
import fs from 'node:fs';
import { digest, entries, HttpError, readJSON, withLock } from './files.js';
import { disk, scan } from './space.js';

/** Offline first step of relocation. Verify the complete new copy before
 * switching --data. Never guess that it is safe to remove the old copy.
 * @param {string} root @param {string} destination */
export function relocate(root, destination) {
	const dir = path.resolve(destination);
	const base = fs.realpathSync(root);
	if (!destination || fs.existsSync(dir)) throw new HttpError(409, 'Choose a new destination directory');
	const parent = fs.realpathSync(path.dirname(dir));
	const rel = path.relative(base, parent);
	if (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel))
		throw new HttpError(409, 'Choose a destination outside the library');
	return withLock(path.join(root, '.lock'), () => {
		const report = scan(root);
		if (report.active.size) throw new HttpError(409, 'Finish all imports before relocating the library');
		if (disk(parent) < report.used) throw new HttpError(507, 'Not enough room on the destination drive');
		const folders = ['projects', 'trash'];
		const files = ['config.json', 'settings.json', 'cleanup-log.json', 'favorites.json'];
		const links = new Map();
		let copied = 0;
		/** @param {string} src @param {string} dst */
		function copy(src, dst) {
			const stat = fs.lstatSync(src);
			if (stat.isSymbolicLink())
				throw new HttpError(409, 'Remove library junctions or symbolic links before relocating');
			if (stat.isDirectory()) {
				fs.mkdirSync(dst);
				for (const entry of entries(src)) copy(path.join(src, entry.name), path.join(dst, entry.name));
				return;
			}
			if (!stat.isFile()) throw new HttpError(409, 'Unexpected file in the data folder');
			const exact = fs.lstatSync(src, { bigint: true });
			const key = exact.dev + ':' + exact.ino;
			const prior = stat.nlink > 1 && stat.ino && links.get(key);
			if (prior) {
				try {
					fs.linkSync(prior, dst);
				} catch {
					fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL);
				}
			} else fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL);
			if (digest(src) !== digest(dst))
				throw new HttpError(409, 'Copy verification failed. The original library is unchanged.');
			if (stat.nlink > 1 && stat.ino) links.set(key, dst);
			copied++;
		}
		fs.mkdirSync(dir);
		for (const f of [...folders, ...files])
			if (fs.existsSync(path.join(base, f))) copy(path.join(base, f), path.join(dir, f));
		for (const project of entries(path.join(dir, 'projects'))) {
			if (project.isDirectory() && fs.existsSync(path.join(dir, 'projects', project.name, 'project.json')))
				readJSON(path.join(dir, 'projects', project.name, 'project.json'));
		}
		return { dir, copied };
	});
}
