<script lang="ts" module>
	import type { Status } from '#lib/types.js';
	// colour-coded status buttons (no dropdown)
	export const STATUS_STYLE: Record<Status, { label: string; dot: string; on: string }> = {
		'': { label: 'None', dot: 'bg-muted-foreground', on: 'bg-muted text-foreground border-foreground/30' },
		'needs-review': { label: 'Needs review', dot: 'bg-amber-400', on: 'bg-amber-400/15 text-amber-300 border-amber-400/60' },
		'in-progress': { label: 'In progress', dot: 'bg-sky-400', on: 'bg-sky-400/15 text-sky-300 border-sky-400/60' },
		changes: { label: 'Changes', dot: 'bg-red-500', on: 'bg-red-500/15 text-red-300 border-red-500/60' },
		approved: { label: 'Approved', dot: 'bg-emerald-500', on: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/60' }
	};
</script>

<script lang="ts">
	import Tip from '#lib/components/app/Tip.svelte';

	let {
		kind, value, options = [], counts = {}, latest, onpick
	}: {
		kind: 'version' | 'status'; value: number | Status; options?: number[]; counts?: Record<number, number>; latest?: number;
		onpick: (v: any) => void;
	} = $props();
</script>

{#if kind === 'version'}
	<div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5" role="radiogroup" aria-label="Version">
		{#each options as n (n)}
			<Tip text="Version {n}{n === latest ? ' (latest)' : ''}{counts[n] ? ` · ${counts[n]} open` : ''}">
				<button
					role="radio"
					aria-checked={value === n}
					class="relative h-8 min-w-10 rounded-md px-2.5 text-sm font-semibold transition {value === n ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
					onclick={() => onpick(n)}
				>
					v{n}{#if counts[n]}<span class="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-neutral-950">{counts[n]}</span>{/if}
				</button>
			</Tip>
		{/each}
	</div>
{:else}
	<div class="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Review status">
		{#each Object.entries(STATUS_STYLE) as [k, s] (k)}
			<button
				role="radio"
				aria-checked={value === k}
				class="flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition {value === k ? s.on : 'text-muted-foreground hover:text-foreground border-transparent'}"
				onclick={() => onpick(k)}
			>
				<span class="size-2.5 rounded-full {s.dot}"></span>{s.label}
			</button>
		{/each}
	</div>
{/if}
