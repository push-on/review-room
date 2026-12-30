<script lang="ts">
	import StatusIcon from '../app/StatusIcon.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import { kindOf } from '#lib/types.js';
	import * as Command from '#lib/components/ui/command/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { matchesVersion } from '#lib/version-search.js';
	import { stamp, STATUS } from '#lib/client/util.js';
	import Comment from '@lucide/svelte/icons/message-square';
	import Check from '@lucide/svelte/icons/check';
	let {
		r,
		current,
		exclude,
		select
	}: { r: Review; current?: number; exclude?: number; select: (n: number) => void } = $props();
	let input = $state<HTMLInputElement | null>(null);
	export function focus() {
		input?.focus({ preventScroll: true });
	}
	let onlyOpen = $state(false);
	const choices = $derived(
		[...r.asset.versions].reverse().filter((v) => v.n !== exclude && (!onlyOpen || r.openByVersion.has(v.n)))
	);
	const lookup = $derived(new Map(choices.map((v) => ['v' + v.n, v])));
	function filter(value: string, search: string) {
		const v = lookup.get(value);
		return v && matchesVersion(v, STATUS[v.status], search, stamp(Date.parse(v.created))) ? 1 : 0;
	}
</script>

<Command.Root class="version-command" label="Search versions" {filter} loop>
	<Command.Input bind:ref={input} aria-label="Search versions" placeholder="Version, status, date or filename" />
	<Label class="open-only">
		<Checkbox bind:checked={onlyOpen} aria-label="Only versions with open comments" />
		Open comments only
	</Label>
	<Command.List class="version-options">
		<Command.Empty>No matching versions</Command.Empty>
		{#each choices as version (version.n)}
			{@const count = r.openByVersion.get(version.n) || 0}
			<Command.Item
				value={'v' + version.n}
				class={'version-option' + (version.n === current ? ' active' : '')}
				onSelect={() => select(version.n)}
				title={version.name}
				aria-label={'v' +
					version.n +
					' · ' +
					STATUS[version.status] +
					' · ' +
					version.name +
					(count ? ' · ' + count + ' open' : '')}
			>
				<MediaIcon kind={kindOf(version)} filename={version.name} format />
				<b>v{version.n}</b>
				<span class="info">
					<span class="cut">{version.summary || version.name}</span>
					<span class="meta">
						<StatusIcon status={version.status} />{STATUS[version.status]} · {stamp(
							Date.parse(version.created)
						)}
					</span>
				</span>
				{#if count}<span class="open-count" title={count + ' open comments'}><Comment />{count}</span>{/if}
				{#if current === version.n}<span class="check"><Check /></span>{/if}
			</Command.Item>
		{/each}
	</Command.List>
</Command.Root>

<style>
	:global(.version-command[data-slot='command']) {
		height: auto;
		max-height: 100%;
		min-height: 0;
		background: transparent;
		padding: 0;
		gap: 4px;
	}
	:global(.version-command [data-slot='command-input-wrapper']) {
		padding: 3px;
	}
	:global(.version-command [data-slot='input-group']) {
		background: var(--well);
		height: 35px;
		border-color: transparent;
		color: var(--ink);
	}
	:global(.version-command [data-slot='input-group']:focus-within) {
		background-color: var(--tint);
	}
	:global(.version-command [data-slot='input-group'] input) {
		outline: none;
		font-size: 13px;
		color: var(--ink);
		min-width: 0;
	}
	:global(.version-command .open-only) {
		display: flex;
		gap: 8px;
		align-items: center;
		color: var(--second);
		padding: 7px 8px;
		font-size: 12px;
		cursor: pointer;
	}
	:global(.version-command .version-options) {
		max-height: min(310px, calc(40dvh * var(--display-scale, 1)));
		overflow-y: auto;
		overscroll-behavior: contain;
		min-height: 0;
	}
	:global(.version-command .version-option) {
		display: flex;
		min-height: 51px;
		align-items: center;
		gap: 8px;
		border-radius: 5px;
		padding: 6px 9px;
		cursor: pointer;
		color: var(--ink);
		font-size: 13px;
	}
	:global(.version-command .version-option[data-selected]) {
		background: var(--hover);
	}
	:global(.version-command .version-option[data-selected='true']) {
		background: var(--tint);
	}
	:global(.version-command .version-option.active) b,
	.check {
		color: var(--iris);
	}
	:global(.version-command .version-option > svg:last-child) {
		display: none;
	}
	b {
		min-width: 24px;
		font-weight: 640;
		font-variant-numeric: tabular-nums;
	}
	.info {
		display: grid;
		flex: 1;
		min-width: 0;
		gap: 1px;
	}
	.meta,
	.open-count,
	.check {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.meta {
		font-size: 11px;
		color: var(--second);
		white-space: nowrap;
		overflow: hidden;
	}
	.open-count {
		font-size: 11px;
		color: var(--amber);
	}
	.open-count :global(svg) {
		width: 13px;
		height: 13px;
	}
	@media (max-height: 460px) {
		:global(.version-command .version-options) {
			max-height: calc(30dvh * var(--display-scale, 1));
		}
	}
</style>
