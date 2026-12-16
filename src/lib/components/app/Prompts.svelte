<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Alert from '#lib/components/ui/alert-dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { answer, prompts } from '#lib/client/prompts.svelte.js';
	import { beforeNavigate } from '$app/navigation';

	const pending = $derived(prompts.current);
	let value = $state('');
	let field = $state<HTMLInputElement | null>(null);
	beforeNavigate(() => answer(null));
	$effect(() => {
		value = pending?.type === 'text' ? pending.initial : '';
	});
	function cancel(open: boolean) {
		if (!open) answer(null);
	}
</script>

{#if pending?.type === 'confirm'}
	<Alert.Root open onOpenChange={cancel}>
		<Alert.Content class="room-question">
			<Alert.Header>
				<Alert.Title>{pending.title}</Alert.Title>
				<Alert.Description>{pending.message}</Alert.Description>
			</Alert.Header>
			<Alert.Footer>
				<Alert.Cancel class="btn">Cancel</Alert.Cancel>
				<Alert.Action class={pending.tone === 'primary' ? 'action' : 'action danger'} onclick={() => answer('yes')}>{pending.submit}</Alert.Action>
			</Alert.Footer>
		</Alert.Content>
	</Alert.Root>
{:else if pending?.type === 'text'}
	<Dialog.Root open onOpenChange={cancel}>
		<Dialog.Content
			class="room-question"
			showCloseButton={false}
			onOpenAutoFocus={(e) => {
				if (field) {
					e.preventDefault();
					field.select();
				}
			}}
		>
			<Dialog.Header>
				<Dialog.Title>{pending.title}</Dialog.Title>
				<Dialog.Description>{pending.message}</Dialog.Description>
			</Dialog.Header>
			<form
				class="space-y-5"
				onsubmit={(e) => {
					e.preventDefault();
					answer(value);
				}}
			>
				{#if pending.multiline}
					<Textarea
						class="field w-full"
						rows={3}
						aria-label={pending.title}
						bind:value
						maxlength={pending.limit}
					/>
				{:else}
					<Input
						class="field w-full"
						type="text"
						aria-label={pending.title}
						readonly={pending.readOnly}
						maxlength={pending.limit}
						bind:ref={field}
						bind:value
					/>
				{/if}
				<Dialog.Footer>
					{#if !pending.readOnly}<Button
							type="button"
							class="btn"
							variant="secondary"
							onclick={() => answer(null)}
						>
							Cancel
						</Button>{/if}
					<Button type="submit" class="action" disabled={!value.trim()}>{pending.submit}</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/if}
