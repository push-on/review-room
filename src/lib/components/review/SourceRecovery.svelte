<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { app } from '#lib/client/state.svelte.js';
	import Link from '@lucide/svelte/icons/link-2';
	let { r, i }: { r: Review; i: Slot } = $props();
	const v = $derived(r.versionAt(i));
</script>

<div class="source-actions">
	{#if r.owner && v.linked}
		<Button size="room" variant="secondary" class="btn" disabled={!!app.localRequest}
			onclick={() => r.chooseVersion(v, !!(i && r.reference))}>
			<Link />{v.pair ? i && r.reference ? 'Relink reference' : 'Relink render' : 'Relink original'}
		</Button>
		<Button size="room" variant="secondary" class="btn" disabled={!!app.localRequest}
			onclick={() => r.chooseVersion()}>Add version</Button>
	{:else}
		<Button size="room" variant="secondary" class="btn" onclick={() => r.open('details')}>Details</Button>
	{/if}
	<Button size="room" variant="secondary" class="btn" onclick={() => r.retrySource()}>Retry</Button>
</div>

<style>
	.source-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
</style>
