<script lang="ts" module>
	import type { Status, Version } from '#lib/types.js';
	// colour-coded status (no dropdown); `bar` is the selected underline
	export const STATUS_STYLE: Record<Status, { label: string; dot: string; on: string; bar: string }> = {
		'': { label: 'None', dot: 'bg-muted-foreground', on: 'bg-muted text-foreground', bar: 'bg-muted-foreground' },
		'needs-review': { label: 'Needs review', dot: 'bg-amber-400', on: 'bg-amber-400/15 text-amber-300', bar: 'bg-amber-400' },
		'in-progress': { label: 'In progress', dot: 'bg-sky-400', on: 'bg-sky-400/15 text-sky-300', bar: 'bg-sky-400' },
		changes: { label: 'Changes', dot: 'bg-red-500', on: 'bg-red-500/15 text-red-300', bar: 'bg-red-500' },
		approved: { label: 'Approved', dot: 'bg-emerald-500', on: 'bg-emerald-500/15 text-emerald-300', bar: 'bg-emerald-500' }
	};
</script>

<script lang="ts">
	import * as Popover from '#lib/components/ui/popover/index.js';
	import * as Command from '#lib/components/ui/command/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import { ago } from '#lib/client/util.js';
	import PrevIcon from '@lucide/svelte/icons/chevron-left';
	import NextIcon from '@lucide/svelte/icons/chevron-right';
	import ListIcon from '@lucide/svelte/icons/list';
	import CheckIcon from '@lucide/svelte/icons/check';

	let {
		kind, value, versions = [], counts = {}, keys = false, onpick
	}: {
		kind: 'version' | 'status'; value: number | Status; versions?: Version[]; counts?: Record<number, number>;
		/** [ and ] step through versions */ keys?: boolean; onpick: (v: any) => void;
	} = $props();

	// ---- versions: a window of nearby versions, prev/next, latest, and a searchable list for the rest
	const ns = $derived(versions.map((v) => v.n));
	const latest = $derived(ns[ns.length - 1]);
	const idx = $derived(ns.indexOf(value as number));
	const WINDOW = 5;
	const nearby = $derived.by(() => {
		const start = Math.max(0, Math.min(idx - Math.floor(WINDOW / 2), ns.length - WINDOW));
		return ns.slice(start, start + WINDOW);
	});
	let open = $state(false), onlyOpen = $state(false);
	const listed = $derived([...versions].reverse().filter((v) => !onlyOpen || counts[v.n]));
	const step = (d: number) => {
		const j = Math.max(0, Math.min(ns.length - 1, idx + d));
		if (j !== idx) onpick(ns[j]);
	};
	function onkey(e: KeyboardEvent) {
		if (!keys || kind !== 'version' || e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
		if (e.key === '[') step(-1);
		if (e.key === ']') step(1);
	}
	const chip = 'relative h-8 min-w-11 px-2.5 text-sm font-semibold transition';
</script>

<svelte:window onkeydown={onkey} />

{#if kind === 'version'}
	<div class="flex items-center" role="group" aria-label="Version">
		<div class="bg-muted/60 flex items-center gap-px rounded-md p-0.5">
			{#if ns.length > WINDOW}
				<Tip text="Previous version{keys ? ' · [' : ''}"><button class="{chip} text-muted-foreground hover:text-foreground flex min-w-8 items-center justify-center rounded-sm disabled:opacity-30" disabled={idx <= 0} onclick={() => step(-1)} aria-label="Previous version"><PrevIcon class="size-4" /></button></Tip>
			{/if}
			{#each nearby as n (n)}
				<Tip text="Version {n}{n === latest ? ' (latest)' : ''}{counts[n] ? ` · ${counts[n]} open` : ''}">
					<button class="{chip} rounded-sm {value === n ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}" aria-pressed={value === n} onclick={() => onpick(n)}>
						v{n}{#if counts[n]}<span class="absolute top-0 right-0 h-1 w-full bg-amber-400"></span>{/if}
					</button>
				</Tip>
			{/each}
			{#if ns.length > WINDOW}
				<Tip text="Next version{keys ? ' · ]' : ''}"><button class="{chip} text-muted-foreground hover:text-foreground flex min-w-8 items-center justify-center rounded-sm disabled:opacity-30" disabled={idx >= ns.length - 1} onclick={() => step(1)} aria-label="Next version"><NextIcon class="size-4" /></button></Tip>
			{/if}
		</div>
		{#if ns.length > WINDOW}
			{#if !nearby.includes(latest)}
				<Tip text="Jump to the latest version"><button class="{chip} text-muted-foreground hover:text-foreground ml-1 rounded-sm" onclick={() => onpick(latest)}>Latest</button></Tip>
			{/if}
			<Popover.Root bind:open>
				<Popover.Trigger>
					{#snippet child({ props })}
						<button {...props} class="{chip} text-muted-foreground hover:text-foreground hover:bg-muted ml-1 flex items-center gap-1.5 rounded-sm" aria-label="All versions">
							<ListIcon class="size-4" />All {ns.length}
						</button>
					{/snippet}
				</Popover.Trigger>
				<Popover.Content class="w-96 p-0" align="start">
					<Command.Root>
						<Command.Input placeholder="Search: number, status or date" />
						<div class="flex items-center gap-2 border-b px-3 py-2">
							<Checkbox id="only-open-{kind}" bind:checked={onlyOpen} />
							<Label for="only-open-{kind}" class="text-muted-foreground text-sm font-normal">Only versions with open comments</Label>
						</div>
						<Command.List class="max-h-80">
							<Command.Empty>No version matches.</Command.Empty>
							{#each listed as v (v.n)}
								<Command.Item
									value="v{v.n}"
									keywords={[String(v.n), STATUS_STYLE[v.status || ''].label, v.created?.slice(0, 10) ?? '', v.name]}
									onSelect={() => ((open = false), onpick(v.n))}
									class="flex items-center gap-3 py-2"
								>
									<span class="w-12 font-mono font-semibold">v{v.n}</span>
									<span class="flex w-28 items-center gap-1.5 text-sm"><span class="size-2 {STATUS_STYLE[v.status || ''].dot}"></span>{STATUS_STYLE[v.status || ''].label}</span>
									<span class="w-16 text-sm {counts[v.n] ? 'text-amber-400' : 'text-muted-foreground'}">{counts[v.n] ? `${counts[v.n]} open` : '—'}</span>
									<span class="text-muted-foreground flex-1 text-right text-sm">{ago(v.created)}</span>
									{#if v.n === value}<CheckIcon class="size-4" />{/if}
								</Command.Item>
							{/each}
						</Command.List>
					</Command.Root>
				</Popover.Content>
			</Popover.Root>
		{/if}
	</div>
{:else}
	<div class="bg-muted/40 flex flex-wrap items-center gap-px rounded-md p-0.5" role="radiogroup" aria-label="Review status">
		{#each Object.entries(STATUS_STYLE) as [k, s] (k)}
			<button
				role="radio"
				aria-checked={value === k}
				class="relative flex h-8 items-center gap-1.5 rounded-sm px-3 text-sm transition {value === k ? s.on : 'text-muted-foreground hover:text-foreground hover:bg-muted'}"
				onclick={() => onpick(k)}
			>
				<span class="size-2 {s.dot}"></span>{s.label}
				{#if value === k}<span class="absolute inset-x-1.5 bottom-0 h-0.5 {s.bar}"></span>{/if}
			</button>
		{/each}
	</div>
{/if}
