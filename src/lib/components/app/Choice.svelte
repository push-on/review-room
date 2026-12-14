<script lang="ts" generics="T extends string | number">
	import * as Select from '#lib/components/ui/select/index.js';
	let {
		label,
		options,
		value = $bindable(),
		disabled = false,
		onchange,
		class: className = '',
		status = false,
		swatches
	}: {
		label: string;
		options: readonly (readonly [T, string])[];
		value: T;
		disabled?: boolean;
		onchange?: (v: T) => void;
		class?: string;
		status?: boolean;
		swatches?: Record<string, string>;
	} = $props();
	const current = $derived(options.find(([key]) => key === value));
	// Empty strings are meaningful entries such as "All media".
	const key = (v: T) => 'item:' + String(v);
	function choose(id: string) {
		const option = options.find(([item]) => key(item) === id);
		if (!option || option[0] === value) return;
		// For controlled choices the owner commits the change after a successful save.
		if (onchange) onchange(option[0]);
		else value = option[0];
	}
</script>

<Select.Root type="single" value={key(value)} onValueChange={choose} {disabled}>
	<Select.Trigger aria-label={label} title={label} class={'pick ' + className}>
		{#if status}<span class="status-dot" data-status={value}></span>{/if}
		{#if swatches}<span class="colour-option" style:background={swatches[String(value)]}></span>{/if}
		<span class="cut current">{current?.[1] || label}</span>
	</Select.Trigger>
	<Select.Content
		class="room-options"
		aria-label={label}
		sideOffset={6}
		collisionPadding={9}
		align="start"
		preventScroll={false}
	>
		{#each options as [id, title] (id)}
			<Select.Item value={key(id)} label={title}>
				{#if status}<span class="status-dot" data-status={id}></span>{/if}
				{#if swatches}<span class="colour-option" style:background={swatches[String(id)]}></span>{/if}
				<span class="cut">{title}</span>
			</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>
