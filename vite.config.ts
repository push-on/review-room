import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';

export default defineConfig({
	// Discovering lazy dependencies while a review is open can trigger a
	// development reload. Prebundle them without eager loading in the client.
	optimizeDeps: {
		include: [
			'vanilla-colorful/hex-color-picker.js',
			'@lucide/svelte/icons/moon', '@lucide/svelte/icons/sun',
			'@lucide/svelte/icons/brush', '@lucide/svelte/icons/circle-play',
			'@lucide/svelte/icons/layers', '@lucide/svelte/icons/shield'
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
			...(process.env.RR_ONLINE ? {
				files: { routes: '.cloud-routes', hooks:{server:'cloud-no-server'} },
				adapter: {
					name:'review-room-online',
					async adapt(builder: import('@sveltejs/kit').Builder) {
						builder.writeClient('build-cloud/client');
						await builder.generateFallback('build-cloud/shell.html');
					}
				}
			} : {adapter:adapter()})
		})
	]
});
