<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import ToolButton from './ToolButton.svelte';
	import Close from '@lucide/svelte/icons/x';
	import Chevron from '@lucide/svelte/icons/chevron-down';
	import Updates from 'phosphor-svelte/lib/MegaphoneSimpleIcon';
	let { history = false }: { history?: boolean } = $props();
	const lines: string[] = import.meta.env.RR_RELEASE_NOTES;
	const version = $derived(page.data.version);
	const key = $derived('rr:release:' + page.data.library);
	let visible = $state(false);
	let expanded = $state(false);
	function dismiss() {
		visible = false;
		try { localStorage.setItem(key, version); } catch { /* Storage may be unavailable. */ }
	}
	onMount(() => {
		if (history) return;
		try { visible = localStorage.getItem(key) !== version; } catch { visible = true; }
		const sync = (e: StorageEvent) => {
			if (e.key === key && e.newValue === version) visible = false;
		};
		window.addEventListener('storage', sync);
		return () => window.removeEventListener('storage', sync);
	});
</script>

{#if lines.length && (visible || history)}
	<section class="release" class:history aria-label="Release notes">
		<div class="row">
			<Button variant="ghost" size="room" class="read" aria-expanded={expanded}
				onclick={() => expanded = !expanded}>
				<Updates /><strong>What’s new in {version}</strong>
				{#if !history && !expanded}<span class="summary">{lines[0]}</span>{/if}
				<Chevron class="chevron" />
			</Button>
			{#if !history}
				<ToolButton label="Dismiss update notice" side="bottom" onclick={dismiss}><Close /></ToolButton>
			{/if}
		</div>
		{#if expanded}
			<ul>
				{#each lines as line}<li>{line}</li>{/each}
			</ul>
		{/if}
	</section>
{/if}

<style>
	.release { background: var(--shelf); border-radius: 5px; padding: 4px 6px; margin-bottom: 16px; color: var(--ink); }
	.history { margin: 0 0 10px; }
	.row { display: flex; align-items: center; gap: 4px; }
	.release :global(button.read) {
		flex: 1; min-width: 0; display: flex; align-items: center; justify-content: start;
		gap: 10px; min-height: 30px; padding: 4px 6px; font-size: 13px;
	}
	.summary { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--second); font-weight: 400; }
	.release :global(.chevron) { margin-left: auto; }
	.release :global([aria-expanded=true] .chevron) { transform: rotate(180deg); }
	ul { padding: 4px 18px 8px 32px; list-style: disc; font-size: 14px; line-height: 1.5; }
	li + li { margin-top: 6px; }
	@media (max-width: 700px) { .summary { display: none; } .release :global(button.read) { min-height: 44px; gap: 6px; } }
</style>
