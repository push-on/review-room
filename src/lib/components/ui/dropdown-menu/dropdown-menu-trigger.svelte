<script lang="ts">
	import ControlHint from '../tooltip/control-hint.svelte';
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";

	let { ref = $bindable(null), ...restProps }: DropdownMenuPrimitive.TriggerProps = $props();
</script>

<ControlHint attributes={restProps}>
	{#snippet render(attributes)}
		<DropdownMenuPrimitive.Trigger bind:ref data-slot="dropdown-menu-trigger" {...attributes} />
	{/snippet}
</ControlHint>
