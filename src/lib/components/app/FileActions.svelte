<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import type { Version } from '#lib/types.js';
	import { kindOf } from '#lib/types.js';
	import { api, clock, errorText } from '#lib/client/util.js';
	import { toast } from '#lib/client/notices.js';
	import Folder from '@lucide/svelte/icons/folder-search';
	import Copy from '@lucide/svelte/icons/copy';
	import File from '@lucide/svelte/icons/file';
	import Path from '@lucide/svelte/icons/folder-tree';
	import Time from '@lucide/svelte/icons/timer';
	import Link from '@lucide/svelte/icons/link-2';
	import MediaIcon from './MediaIcon.svelte';

	let { pid, aid, v, owner, reference = false, heading = false, time, copyLink }: {
		pid: string;
		aid: string;
		v: Version;
		owner: boolean;
		reference?: boolean;
		heading?: boolean;
		time?: number | null;
		copyLink?: () => void;
	} = $props();
	const name = $derived(reference ? v.pair?.name || v.name : v.name);
	const platform = globalThis.navigator?.platform || '';
	const reveal = /Win/.test(platform) ? 'Show in File Explorer' : /Mac/.test(platform) ? 'Show in Finder' : 'Open containing folder';
	async function desktop(action: 'reveal' | 'copy-path') {
		try {
			await api('POST', '/api/projects/' + pid + '/assets/' + aid + '/local-file', {
				action, version: v.n, side: reference ? 'reference' : 'render'
			});
			if (action === 'copy-path') toast.success('File path copied');
		} catch (e) {
			toast.error(errorText(e));
		}
	}
	async function copy(value: string) {
		try {
			await navigator.clipboard.writeText(value);
			toast.success('Copied to clipboard');
		} catch {
			toast.error('Clipboard unavailable.');
		}
	}
</script>

{#if heading}
	<Menu.Label class="file-label">
		<MediaIcon kind={kindOf(v)} filename={name} small />
		<span class="cut" title={name}>{name}</span>
		<span class="mono">v{v.n}</span>
	</Menu.Label>
{/if}
{#if owner && v.linked}
	<Menu.Item disabled={v.unavailable} onSelect={() => desktop('reveal')}>
		<Folder />{reveal}
	</Menu.Item>
{/if}
<Menu.Sub>
	<Menu.SubTrigger><Copy />Copy</Menu.SubTrigger>
	<Menu.SubContent class="pop room-context" collisionPadding={8}>
		{#if owner && v.linked}
			<Menu.Item disabled={v.unavailable} onSelect={() => desktop('copy-path')}><Path />File path</Menu.Item>
		{/if}
		<Menu.Item onSelect={() => copy(name)}><File />Filename</Menu.Item>
		<Menu.Item onSelect={copyLink ?? (() => copy(new URL('/p/' + pid + '/a/' + aid + '?v=' + v.n, location.origin).href))}>
			<Link />{copyLink ? 'View link' : 'Version link'}
		</Menu.Item>
		{#if time != null}
			<Menu.Item onSelect={() => copy(clock(time!, true))}>
				<Time />Timecode<Menu.Shortcut>{clock(time, true)}</Menu.Shortcut>
			</Menu.Item>
		{/if}
	</Menu.SubContent>
</Menu.Sub>

<style>
	:global(.room-context .file-label) {
		display: flex;
		align-items: center;
		gap: 7px;
		max-width: min(235px, calc(72vw * var(--display-scale, 1)));
		font-size: 12px;
		font-weight: 550;
		color: var(--second);
		padding: 6px 9px 8px;
	}
	:global(.file-label .mono) {
		color: var(--hint);
		margin-left: auto;
	}
</style>
