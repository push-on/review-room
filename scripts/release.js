// Publishes the ready-built app to the `release` branch, which is what users install:
//   npm install -g github:push-on/review-room#release
// Run with `npm run release` after committing on main. Nothing is built on the user's machine.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const APP = path.resolve(import.meta.dirname, '..');
const run = (cmd, cwd = APP) => {
	const r = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true });
	if (r.status !== 0) throw new Error(`failed: ${cmd}`);
};
const out = (cmd, cwd = APP) => spawnSync(cmd, { cwd, shell: true, encoding: 'utf8' }).stdout.trim();

if (out('git status --porcelain')) throw new Error('commit your changes on main first');
const sha = out('git rev-parse --short HEAD');
const remote = out('git remote get-url origin');

run('npm run build');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-release-'));
run(`npm pack --ignore-scripts --pack-destination "${tmp}"`);
const tgz = fs.readdirSync(tmp).find((f) => f.endsWith('.tgz'));
run(`tar -xzf "${tgz}"`, tmp); // -> tmp/package
const dir = path.join(tmp, 'package');

// the installed copy needs no build tools and no build step
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
delete pkg.devDependencies;
pkg.scripts = { start: pkg.scripts.start, mcp: pkg.scripts.mcp };
fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, '\t') + '\n');

run('git init -q -b release', dir);
run('git add -A', dir);
run(`git -c user.name="Review Room release" -c user.email="release@localhost" commit -q -m "Release ${pkg.version} (main ${sha})"`, dir);
run(`git push -q --force "${remote}" release`, dir);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nPublished release ${pkg.version} (main ${sha}). Install: npm install -g github:push-on/review-room#release`);
