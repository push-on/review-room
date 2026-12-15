// Source worktree only. No library, port, or sharing options from a normal installation.
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(import.meta.url);
export const branch = 'codex/review-room-experimental';
export const port = 8767;
export const host = '127.0.0.1';

export function labConfig(root, currentBranch, args) {
	if (currentBranch !== branch || !lstatSync(path.join(root, '.git')).isFile())
		throw Error('Start the lab from its separate ' + branch + ' worktree.');
	if (args.length > 1 || (args.length === 1 && !['mcp', '--open'].includes(args[0])))
		throw Error('The experimental library is local only. Use --open, mcp or no options.');
	const data = path.join(realpathSync(root), 'data');
	const folder = lstatSync(data, { throwIfNoEntry: false });
	if (folder && (!folder.isDirectory() || realpathSync(data) !== data))
		throw Error('The experimental data folder must be a real directory in this worktree.');
	return {
		env: {
			REVIEWROOM_APP: root,
			REVIEWROOM_DATA: data,
			REVIEWROOM_SHARE: '',
			HOST: host,
			PORT: String(port)
		},
		mcp: args[0] === 'mcp',
		vite: {
			root,
			mode: 'experimental',
			server: { host, port, strictPort: true, open: args[0] === '--open' }
		}
	};
}

export async function launchLab(args) {
	const root = realpathSync(path.resolve(path.dirname(here), '..'));
	const current = execFileSync('git', ['branch', '--show-current'], {
		cwd: root, encoding: 'utf8', windowsHide: true
	}).trim();
	const config = labConfig(root, current, args);
	process.chdir(root);
	Object.assign(process.env, config.env);
	mkdirSync(config.env.REVIEWROOM_DATA, { recursive: true });
	if (config.mcp) {
		process.argv = [process.execPath, path.join(root, 'bin', 'reviewroom.js'), 'mcp', '--data', config.env.REVIEWROOM_DATA];
		await import('../bin/reviewroom.js');
		return;
	}
	if (!existsSync(path.join(root, 'node_modules', 'vite')))
		throw Error('Run npm ci in the experimental worktree first.');
	const { createServer } = await import('vite');
	const server = await createServer(config.vite);
	try {
		await server.listen();
	} catch (err) {
		await server.close();
		throw err;
	}
	console.log('[LAB] Review Room · ' + config.env.REVIEWROOM_DATA);
	server.printUrls();
}

if (process.argv[1] && path.resolve(process.argv[1]) === here) {
	try {
		await launchLab(process.argv.slice(2));
	} catch (err) {
		console.error('Review Room Lab: ' + err.message);
		process.exitCode = 1;
	}
}
