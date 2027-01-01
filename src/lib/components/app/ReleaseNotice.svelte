<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import Chevron from '@lucide/svelte/icons/chevron-down';
	import Updates from 'phosphor-svelte/lib/MegaphoneSimpleIcon';
	const lines: string[] = import.meta.env.RR_RELEASE_NOTES;
	const version = $derived(page.data.version);
	let expanded = $state(false);
</script>

{#if lines.length}
	<section class="release" aria-label="Release notes">
		<div class="row">
			<Button variant="ghost" size="room" class="read" aria-expanded={expanded}
				onclick={() => expanded = !expanded}>
				<Updates /><strong>What’s new in {version}</strong>
				<Chevron class="chevron" />
			</Button>
		</div>
		{#if expanded}
			<ul>
				{#each lines as line}<li>{line}</li>{/each}
			</ul>
		{/if}
	</section>
{/if}

<style>
	.release { background: var(--shelf); border-radius: 5px; padding: 4px 6px; margin-bottom: 10px; color: var(--ink); }
	.row { display: flex; align-items: center; gap: 4px; }
	.release :global(button.read) {
		flex: 1; min-width: 0; display: flex; align-items: center; justify-content: start;
		gap: 10px; min-height: 30px; padding: 4px 6px; font-size: 13px;
	}
	.release :global(.chevron) { margin-left: auto; }
	.release :global([aria-expanded=true] .chevron) { transform: rotate(180deg); }
	ul { padding: 4px 18px 8px 32px; list-style: disc; font-size: 14px; line-height: 1.5; }
	li + li { margin-top: 6px; }
	@media (max-width: 700px) { .release :global(button.read) { min-height: 44px; gap: 6px; } }
</style>
