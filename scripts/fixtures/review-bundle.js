import path from 'node:path';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Exercise the real reactive viewer without a browser, network, server or user library.
export async function reviewBundle(lab = false) {
	const fixture = {
		'$app/env': `export const dev = ${lab};`,
		'$app/navigation': 'export function goto() { throw Error("Unexpected navigation"); }',
		'svelte-sonner': 'export const toast = { error(message) { throw Error(message); } };',
		'media-captions': 'export function parseText() {}'
	};
	const compiled = await build({
		mode: lab ? 'experimental' : 'production',
		configFile: false,
		logLevel: 'error',
		resolve: { alias: { '#lib': path.resolve('src/lib') } },
		plugins: [
			{
				name: 'player-fixture',
				resolveId: (id) => Object.hasOwn(fixture, id) ? '\0' + id : undefined,
				load: (id) => id.startsWith('\0') ? fixture[id.slice(1)] : undefined
			},
			svelte({ configFile: false })
		],
		build: {
			write: false, minify: false, copyPublicDir: false,
			lib: { entry: 'scripts/fixtures/player.js', formats: ['es'] },
			rolldownOptions: { output: { codeSplitting: false } }
		}
	});
	const { output } = Array.isArray(compiled) ? compiled[0] : compiled;
	const code = output.find((part) => part.isEntry).code + '\n//# sourceURL=player-fixture.js';
	return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}
