<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { settings } from '#lib/client/state.svelte.js';
	import Missing from '@lucide/svelte/icons/file-question-mark';
	import Trash from '@lucide/svelte/icons/trash-2';
</script>

<svelte:head><title>Review unavailable · Review Room</title></svelte:head>
<main>
	<Empty.Root>
		<Empty.Header>
			<Empty.Media variant="icon"><Missing /></Empty.Media>
			<Empty.Title>{page.status === 404 ? 'Review unavailable' : 'Unable to open this review'}</Empty.Title>
			<Empty.Description>
				{#if page.status === 404}
					This link may refer to a review that was moved to Trash. Check the library or ask the owner for
					an updated link.
				{:else}
					{page.error?.message || 'Please try again.'}
				{/if}
			</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<div class="flex flex-wrap justify-center gap-2">
				<Button href="/" class="action">Open library</Button>
				{#if page.data.role === 'owner' && page.status === 404}
					<Button variant="secondary" class="btn" onclick={() => settings('trash')}>
						<Trash />Check Trash
					</Button>
				{/if}
			</div>
		</Empty.Content>
	</Empty.Root>
</main>

<style>
	main {
		display: grid;
		place-items: center;
		min-height: calc(100dvh * var(--display-scale, 1));
	}
</style>
