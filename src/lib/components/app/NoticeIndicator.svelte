<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { holdNotice, notice, useNotice } from '#lib/client/notices.js';
	import { app } from '#lib/client/state.svelte.js';
	import Check from '@lucide/svelte/icons/check';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Info from '@lucide/svelte/icons/info';
	import ErrorIcon from '@lucide/svelte/icons/circle-alert';
	import Folder from '@lucide/svelte/icons/folder-open';
	import Trash from '@lucide/svelte/icons/trash-2';

	let { children, settings = false }: { children?: Snippet; settings?: boolean } = $props();
	const item = $derived(!!app.dialog === settings ? $notice : null);
	const action = $derived(item?.action?.label);
	const Icon = $derived(action === 'Undo' ? Undo : action === 'Trash' ? Trash
		: action === 'Choose files' ? Folder : item?.kind === 'error' ? ErrorIcon
		: item?.kind === 'info' ? Info : Check);
	const label = $derived([action, item?.message, item?.description].filter(Boolean).join(' · '));
	let reading = $state.raw<typeof item>(null);

	$effect(() => {
		const current = reading;
		if (!current) return;
		if (current !== item) {
			reading = null;
			return;
		}
		holdNotice(current, true);
		return () => holdNotice(current, false);
	});
</script>

<!-- The footprint is constant, including while empty. A notice never opens a panel or takes focus. -->
<div class="signal" class:compact={!!children} data-notice={item?.kind} data-action={action}>
	{#if item}
		{#key item}
			<Tooltip.Root open={reading === item} onOpenChange={(open) => (reading = open ? item : null)}>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<Button {...props} size="room" variant="ghost" class="signal-button"
							aria-label={label}
							onclick={() => {
								if (item.action) useNotice(item);
								else reading = reading === item ? null : item;
							}}>
							<span class="mark"><Icon aria-hidden="true" /></span>
						</Button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content class="room-tip" side="bottom" sideOffset={7} collisionPadding={10}>
					{label}
				</Tooltip.Content>
			</Tooltip.Root>
		{/key}
	{:else}
		{@render children?.()}
	{/if}
</div>

<style>
	.signal {
		flex: none;
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		--tone: var(--green);
	}
	@media (max-width: 767px) {
		.compact { width: 25px; height: 25px; }
	}
	.signal[data-notice='info'] { --tone: var(--note-color); }
	.signal[data-action] { --tone: var(--iris); }
	.signal[data-notice='error'] { --tone: var(--red); }
	.signal :global(.signal-button) {
		width: 100%;
		height: 100%;
		padding: 0;
		border-radius: 50%;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		background: var(--tone);
		color: var(--paper);
		border-radius: 50%;
	}
	.mark :global(svg) { width: 13px; height: 13px; stroke-width: 2.7; }
	.signal:not([data-action]):is([data-notice='info'], [data-notice='error']) .mark {
		background: transparent;
		color: var(--tone);
	}
	.signal:not([data-action]):is([data-notice='info'], [data-notice='error']) .mark :global(svg) {
		width: 18px;
		height: 18px;
		stroke-width: 2.2;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not(.still-ui)) .mark { animation: confirm 140ms var(--curve); }
	}
	@keyframes confirm {
		from { opacity: 0; transform: scale(.86); }
	}
</style>
