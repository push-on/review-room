import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { labConfig, branch } from './experimental.js';

function checkout(t, linked = true) {
	const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'rr-lab-')));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	if (linked) writeFileSync(path.join(root, '.git'), 'gitdir: test');
	else mkdirSync(path.join(root, '.git'));
	return root;
}

test('lab binds only its own strict port, worktree and data, including MCP', (t) => {
	const root = checkout(t);
	const config = labConfig(root, branch, []);
	assert.deepEqual(config.vite, {
		root,
		mode: 'experimental',
		server: { host: '127.0.0.1', port: 8767, strictPort: true, open: false }
	});
	assert.equal(config.env.REVIEWROOM_DATA, path.join(root, 'data'));
	assert.equal(config.env.REVIEWROOM_APP, root);
	assert.equal(config.env.REVIEWROOM_SHARE, '');
	assert.equal(config.env.PORT, '8767');
	assert.equal(config.env.HOST, '127.0.0.1');
	assert.equal(config.mcp, false);
	assert.equal(labConfig(root, branch, ['--open']).vite.server.open, true);
	const mcp = labConfig(root, branch, ['mcp']);
	assert.equal(mcp.mcp, true);
	assert.deepEqual(mcp.env, config.env);
});

test('lab refuses a main checkout, a different branch and launch overrides', (t) => {
	const root = checkout(t);
	assert.throws(() => labConfig(checkout(t, false), branch, []), /worktree/);
	for (const name of ['main', 'codex/review-room-dev', 'release', ''])
		assert.throws(() => labConfig(root, name, []), /worktree/);
	for (const args of [['--share'], ['--port', '8765'], ['mcp', '--data', 'other'], ['--host']])
		assert.throws(() => labConfig(root, branch, args), /local only/);
});

test('lab refuses a data directory redirected to another library', (t) => {
	const root = checkout(t);
	const elsewhere = path.join(root, 'other');
	mkdirSync(elsewhere);
	symlinkSync(elsewhere, path.join(root, 'data'), process.platform === 'win32' ? 'junction' : 'dir');
	assert.throws(() => labConfig(root, branch, []), /real directory/);
	assert.throws(() => labConfig(root, branch, ['mcp']), /real directory/);
});
