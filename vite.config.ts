import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';

export default defineConfig(({ mode }) => ({
	// Let Vite prepare lazy dependencies before the first review. Discovering
	// these from a running page can force a full reload and lose the draft.
	optimizeDeps: {
		include: [
			'vanilla-colorful/hex-color-picker.js',
			'@lucide/svelte/icons/moon', '@lucide/svelte/icons/sun',
			...(mode === 'experimental' ? [
				'dialkit/svelte', '@lucide/svelte/icons/circle-play', '@lucide/svelte/icons/mouse-pointer-click'
			] : [])
		]
	},
	// Import jobs create and remove temporary media while the development server is running.
	server: { watch: { ignored: [normalizePath(fileURLToPath(new URL('./data', import.meta.url))) + '/**'] } },
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
			},
			adapter: adapter()
		})
	]
}));
