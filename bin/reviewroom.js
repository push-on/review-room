#!/usr/bin/env node
// Stable entry point for the app, scripts and MCP. Keep the data root tied to the
// original installation even when the selected app is in a per-user update slot.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { current, enabled, installation } from './update.mjs';

const install = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.env.REVIEWROOM_INSTALL = install;
const args = process.argv.slice(2);
const auto = enabled(install, args);
const host = installation(install);
if (auto && args[0] === 'serve') {
	const { supervise } = await import('./supervisor.mjs');
	await supervise(host, args);
} else {
	const app = auto ? current(host).app : install;
	await import(pathToFileURL(path.join(app, 'bin', 'cli.js')).href);
}
