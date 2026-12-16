<script lang="ts">
	import ControlHint from '../tooltip/control-hint.svelte';
	import { Collapsible as CollapsiblePrimitive } from "bits-ui";

	let { ref = $bindable(null), ...restProps }: CollapsiblePrimitive.TriggerProps = $props();
</script>

<ControlHint attributes={restProps}>
	{#snippet render(attributes)}
		<CollapsiblePrimitive.Trigger bind:ref data-slot="collapsible-trigger" {...attributes} />
	{/snippet}
</ControlHint>
