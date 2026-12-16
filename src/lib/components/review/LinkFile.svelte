<script lang="ts">
	import Menu from '../app/Menu.svelte';
	import Paperclip from '@lucide/svelte/icons/paperclip';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { copiedPaths, pathLimit } from '#lib/local-paths.js';
	import type { FileDrop } from '#lib/client/path-drops.js';

	let { add }: { add: (data: FileDrop) => void } = $props();
	let text = $state('');
	const paths = $derived(copiedPaths(text));
</script>

<Menu label="Link local files" class="icon small" width={298}>
	{#snippet trigger()}<Paperclip />{/snippet}
	{#snippet children(close)}
		<div class="path-menu">
			<b>Link local files</b>
			<p class="fine">Drop files into a note or use Copy as path in Explorer and paste below.</p>
			<Textarea aria-label="Full file paths" rows={3} bind:value={text}
				placeholder="One full path per line" spellcheck={false} />
			{#if text.trim() && !paths?.length}
				<p class="fine" role="status">Use up to {pathLimit} full paths. Relative paths and web links won’t work.</p>
			{:else}
				<p class="fine">Only the paths are saved. Guests can’t see them.</p>
			{/if}
			<Button type="button" size="room" variant="default" disabled={!paths?.length}
				onclick={() => { if (paths?.length) { add({ paths, files: [] }); text = ''; close(); } }}>
				Link {paths?.length || ''} {paths?.length === 1 ? 'file' : 'files'}
			</Button>
		</div>
	{/snippet}
</Menu>

<style>
	.path-menu { display: grid; gap: 8px; padding: 9px; }
	.path-menu :global(textarea) { resize: vertical; min-width: 0; }
</style>
