<script lang="ts">
	import { Slider } from '#lib/components/ui/slider/index.js';
	let {
		label,
		value = $bindable(),
		min = 0,
		max = 100,
		step = 1,
		format = (n) => String(n),
		disabled = false,
		compact = false,
		class: className = '',
		oninput,
		oncommit
	}: {
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		format?: (n: number) => string;
		disabled?: boolean;
		compact?: boolean;
		class?: string;
		oninput?: (value: number) => void;
		oncommit?: (value: number) => void;
	} = $props();
	let active = $state(false);
	// Bits UI precomputes slider steps. Keep long recordings bounded regardless of duration.
	const interval = $derived(Math.max(step, Math.ceil((max - min) / 2000 / step) * step));
	const shown = $derived(format(value));
	const percent = $derived(100 * Math.min(1, Math.max(0, (value - min) / (max - min || 1))));
	function change(n: number) {
		value = n;
		oninput?.(n);
	}
</script>

<div class={'range-control ' + className} class:compact class:active style:--pct={percent + '%'}>
	<Slider
		type="single"
		{value}
		{min}
		{max}
		step={interval}
		{disabled}
		thumbLabel={label}
		thumbValueText={shown}
		onValueChange={change}
		onValueCommit={(n) => {
			active = false;
			oncommit?.(n);
		}}
		onpointerdown={() => (active = true)}
		onlostpointercapture={() => (active = false)}
	/>
	{#if !compact}<span aria-hidden="true" class="readout mono">{shown}</span>
	{:else}<span class="bubble mono" aria-hidden="true">{shown}</span>{/if}
</div>
