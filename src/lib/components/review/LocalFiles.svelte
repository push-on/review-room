<script lang="ts">
	import File from '@lucide/svelte/icons/file';
	import Copy from '@lucide/svelte/icons/copy';
	import Close from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button/index.js';
	import { toast } from '#lib/client/notices.js';
	import { pathName } from '#lib/local-paths.js';
	import MediaIcon from '../app/MediaIcon.svelte';
	import type { Kind } from '#lib/types.js';

	let { paths = [], remove }: { paths?: string[]; remove?: (file: string) => void } = $props();
	function media(file: string): Kind | '' {
		if (/\.(avif|jpg|jpeg|png|gif|webp|tiff?|heic|heif|psd|dng|exr|svg|bmp)$/i.test(file)) return 'image';
		if (/\.(mp4|mov|m4v|avi|mkv|webm|mxf|mts|wmv|flv|r3d|braw)$/i.test(file)) return 'video';
		if (/\.(mp3|m4a|mp2|aac|flac|ogg|opus|weba|wav|wma|aiff?|aif)$/i.test(file)) return 'audio';
		return '';
	}
	async function copy(file: string) {
		try {
			await navigator.clipboard.writeText(file);
			toast.success('File path copied');
		} catch {
			toast.error('Clipboard unavailable. Select and copy the path.');
		}
	}
</script>

{#if paths.length}
	<div class="local-files" role="group" aria-label="Local file references">
		{#each paths as path (path)}
			{@const name = pathName(path)}
			{@const kind = media(name)}
			<div class="link-row">
				{#if kind}<MediaIcon {kind} filename={name} small />{:else}<File size={15} />{/if}
				<span class="path" title={path}><span>{path.slice(0, -name.length)}</span><b>{name}</b></span>
				<Button type="button" size="room" variant="ghost" class="icon small" aria-label={'Copy path to ' + name}
					title={'Copy path · ' + path} onclick={() => copy(path)}><Copy /></Button>
				{#if remove}
					<Button type="button" size="room" variant="ghost" class="icon small" aria-label={'Unlink ' + name}
						title="Remove reference from this draft" onclick={() => remove?.(path)}><Close /></Button>
				{/if}
			</div>
		{/each}
	</div>
{/if}

<style>
	.local-files { display: grid; gap: 4px; margin: 7px 0; min-width: 0; }
	.link-row {
		display: flex;
		gap: 4px;
		padding: 3px 3px 3px 8px;
		align-items: center;
		min-width: 0;
		background: var(--hover);
		border: 1px solid var(--edge);
		border-radius: 10px;
	}
	.path { min-width: 0; flex: 1; font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; user-select: text; }
	.path span { color: var(--hint); }
	.path b { color: var(--ink); font-weight: 600; }
	.link-row :global(.icon) { width: 29px; height: 29px; flex: none; }
	.link-row :global(svg) { width: 15px; height: 15px; flex: none; }
</style>
