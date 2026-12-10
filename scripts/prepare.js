// Builds the web app. Runs on `npm install` in a clone and when installing straight from GitHub
// (`npm install -g github:push-on/review-room`). In that second case npm's inner install can inherit the
// global flag and leave the build tools out of ./node_modules, so install them locally first if they are missing.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const run = (cmd) => {
	const r = spawnSync(cmd, { stdio: 'inherit', shell: true });
	if (r.status !== 0) process.exit(r.status ?? 1);
};
const KIT = 'node_modules/@sveltejs/kit/svelte-kit.js', VITE = 'node_modules/vite/bin/vite.js';

if (!existsSync(KIT) || !existsSync(VITE)) run('npm install --global=false --include=dev --ignore-scripts --no-save --no-audit --no-fund');
run(`node ${KIT} sync`);
run(`node ${VITE} build`);
