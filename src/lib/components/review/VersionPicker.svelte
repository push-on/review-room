<script lang="ts">
	import MediaIcon from '../app/MediaIcon.svelte';
	import { kindOf } from '#lib/types.js';
	import { tick } from 'svelte';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { type Slot } from '#lib/client/playback.svelte.js';
	import { versionNumber } from '#lib/client/ui-motion.js';
	import { nearbyVersions } from '#lib/version-search.js';
	import { settings } from '#lib/client/state.svelte.js';
	import ToolButton from '../app/ToolButton.svelte';
	import VersionResults from './VersionResults.svelte';
	import History from '@lucide/svelte/icons/history';
	import More from '@lucide/svelte/icons/chevron-down';
	import Prev from '@lucide/svelte/icons/chevron-left';
	import Next from '@lucide/svelte/icons/chevron-right';
	import Latest from '@lucide/svelte/icons/chevrons-right';
	import Trash from 'phosphor-svelte/lib/TrashIcon';
	let { r, slot }: { r: Review; slot: Slot } = $props();
	let open = $state(false);
	let results = $state<VersionResults>();
	const v = $derived(r.versionAt(slot));
	const other = $derived(r.comparing ? (slot ? r.left.n : r.right!.n) : undefined);
	const ids = $derived(r.asset.versions.map((item) => item.n).filter((n) => n !== other));
	const nearby = $derived(nearbyVersions(ids, v.n));
	const current = $derived(ids.indexOf(v.n));
	const latest = $derived(ids.at(-1)!);
	const title = $derived('Change version' + (r.comparing ? (slot ? ' B' : ' A') : ''));
	function pick(n: number) {
		open = false;
		if (n !== v.n) r.switchVersion(n, slot);
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				size="room"
				class="btn mini version-toggle"
				variant="secondary"
				aria-label={title}
				title={title + ' · Search history'}
			>
				{#if r.comparing}<MediaIcon kind={kindOf(v)} filename={v.name} small />{slot
						? 'B · '
						: 'A · '}{:else}<History />{/if}<span use:versionNumber={v.n}>v{v.n}</span><More />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content
		class="pop version-picker"
		aria-label="Version history"
		align="start"
		sideOffset={7}
		collisionPadding={9}
		onOpenAutoFocus={(e) => {
			e.preventDefault();
			void tick().then(() => results?.focus());
		}}
	>
		{#if ids.length > 1}
			<div class="nearby" role="group" aria-label="Nearby versions">
				<ToolButton
					class="small"
					label="Previous version"
					shortcut="["
					disabled={current < 1}
					onclick={() => pick(ids[current - 1])}
				>
					<Prev />
				</ToolButton>
				{#each nearby as n}
					<Button
						size="room"
						variant="ghost"
						class="jump"
						aria-pressed={n === v.n}
						aria-label={'Version ' + n}
						title={'v' +
							n +
							(n === latest ? ' · Latest' : '') +
							(r.openByVersion.has(n) ? ' · ' + r.openByVersion.get(n) + ' open' : '')}
						onclick={() => pick(n)}
					>
						v{n}{#if r.openByVersion.has(n)}<i></i>{/if}
					</Button>
				{/each}
				<ToolButton
					class="small"
					label="Next version"
					shortcut="]"
					disabled={current === ids.length - 1}
					onclick={() => pick(ids[current + 1])}
				>
					<Next />
				</ToolButton>
				<ToolButton
					class="small"
					label="Jump to latest version"
					disabled={latest === v.n}
					onclick={() => pick(latest)}
				>
					<Latest />
				</ToolButton>
			</div>
		{/if}
		<VersionResults bind:this={results} {r} current={v.n} exclude={other} select={pick} />
		<Separator class="hr" />
		<div class="actions">
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					open = false;
					r.open('changes');
				}}
			>
				<History />View change history
			</Button>
			{#if r.owner}<ToolButton
					label={'Move v' + v.n + ' to Trash'}
					class="danger"
					onclick={() => {
						open = false;
						settings('storage', { pid: r.pid, aid: r.aid, v: v.n });
					}}
				>
					<Trash />
				</ToolButton>{/if}
		</div>
	</Popover.Content>
</Popover.Root>

<style>
	:global(.version-picker.pop) {
		width: min(367px, calc(calc(100vw * var(--display-scale, 1)) - 20px));
		display: flex;
		flex-direction: column;
		max-height: min(540px, calc(calc(100dvh * var(--display-scale, 1)) - 75px));
		overflow: auto;
	}
	.actions :global(.menu-item) {
		flex: 1 1 0;
		min-width: 0;
		width: auto;
	}
	.nearby,
	.actions {
		display: flex;
		align-items: center;
		gap: 3px;
	}
	.nearby {
		padding: 1px 2px 6px;
		justify-content: space-between;
	}
	.nearby :global(.jump) {
		position: relative;
		min-width: 28px;
		min-height: 31px;
		flex: 1;
		font-size: 12px;
		font-weight: 600;
		border-radius: 4px;
	}
	.nearby :global(.jump[aria-pressed='true']) {
		color: var(--iris);
		background: var(--tint);
	}
	.nearby i {
		background: var(--amber);
		position: absolute;
		bottom: 2px;
		left: 50%;
		border-radius: 3px;
		width: 7px;
		height: 3px;
		transform: translateX(-50%);
	}
	:global(.version-toggle.btn) {
		padding-inline: 9px;
		gap: 6px;
		font-variant-numeric: tabular-nums;
	}
	:global(.version-toggle.btn > svg:first-child) {
		color: var(--iris);
		width: 15px;
		height: 15px;
	}
	@media (max-width: 767px) {
		.nearby {
			gap: 1px;
		}
		.nearby :global(.icon) {
			min-width: 32px;
			width: 32px;
		}
		.nearby :global(.jump) {
			min-height: 42px;
		}
	}
</style>
