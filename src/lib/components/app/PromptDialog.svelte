<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	let {
		open = $bindable(false),
		title,
		description = '',
		label = '',
		value = '',
		okText = 'Save',
		onsubmit
	}: { open?: boolean; title: string; description?: string; label?: string; value?: string; okText?: string; onsubmit: (v: string) => void } = $props();

	let text = $state('');
	$effect(() => {
		if (open) text = value;
	});
	function submit(e: SubmitEvent) {
		e.preventDefault();
		const v = text.trim();
		if (!v) return;
		open = false;
		onsubmit(v);
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<form onsubmit={submit} class="grid gap-4">
			<Dialog.Header>
				<Dialog.Title>{title}</Dialog.Title>
				{#if description}<Dialog.Description>{description}</Dialog.Description>{/if}
			</Dialog.Header>
			<div class="grid gap-2">
				{#if label}<Label for="prompt-input">{label}</Label>{/if}
				<Input id="prompt-input" bind:value={text} maxlength={120} autofocus />
			</div>
			<Dialog.Footer>
				<Button type="button" variant="ghost" onclick={() => (open = false)}>Cancel</Button>
				<Button type="submit" disabled={!text.trim()}>{okText}</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
