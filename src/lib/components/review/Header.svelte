<script lang="ts">
	import Decisions from '../app/Decisions.svelte';
	import StatusIcon from '../app/StatusIcon.svelte';
	import ReferencePicker from './ReferencePicker.svelte';
	import QuickVersion from './QuickVersion.svelte';
	import Split from '../app/SplitGlyph.svelte';
	import VersionResults from './VersionResults.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import NoticeIndicator from '../app/NoticeIndicator.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import Exit from '@lucide/svelte/icons/panel-left-close';
	import * as Dropdown from '#lib/components/ui/dropdown-menu/index.js';
	import { goto } from '$app/navigation';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import { STATUS } from '#lib/client/util.js';
	import { kindOf } from '#lib/types.js';
	import Brand from '../app/Brand.svelte';
	import Menu from '../app/Menu.svelte';
	import ViewMenu from './ViewMenu.svelte';
	import PinToggle from './PinToggle.svelte';
	import Return from '@lucide/svelte/icons/arrow-left';
	import Back from '@lucide/svelte/icons/chevron-left';
	import Next from '@lucide/svelte/icons/chevron-right';
	import More from '@lucide/svelte/icons/chevron-down';
	import Link from '@lucide/svelte/icons/link-2';
	import Check from '@lucide/svelte/icons/check';
	import Stack from 'phosphor-svelte/lib/StackIcon';
	import Compare from 'phosphor-svelte/lib/ColumnsIcon';
	import Notes from 'phosphor-svelte/lib/ChatIcon';
	import Gear from 'phosphor-svelte/lib/GearSixIcon';
	import Help from 'phosphor-svelte/lib/QuestionIcon';
	import { app, settings } from '#lib/client/state.svelte.js';
	import { prepareSettings } from '#lib/client/settings-panel.js';
	import CompareBar from './CompareBar.svelte';
	import Properties from './Properties.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Dots from '@lucide/svelte/icons/ellipsis';
	let { r, showCompare, properties }: { r: Review; showCompare: boolean; properties: boolean } = $props();
	let width = $state(0);
	// Keep the same control groups while switching between selection and markup.
	const touch = new MediaQuery('(pointer: coarse)');
	const room = $derived(width - (touch.current ? 220 : 0));
	const small = $derived(width > 0 && room < (r.queue || r.comparing ? 950 : 760));
	const tight = $derived(width > 0 && room < (r.comparing ? 690 : 580));
	const overflow = $derived(width > 0 && room < (r.queue || r.comparing ? 1430 : 1250));
	const compactCompare = $derived(!!r.queue || room < (r.external || r.audio ? 980 : r.still ? 1160 : 1560));
	const projectUrl = $derived('/p/' + r.pid + (r.asset.folder ? '?folder=' + r.asset.folder : ''));
	const total = $derived(r.project.assets.length);
	const position = $derived(r.project.assets.indexOf(r.asset) + 1);
	const neighbor = $derived(r.asset ? r.adjacent(-1, 0) ?? r.adjacent(1, 0) : undefined);
	const versions = $derived([...r.asset.versions].reverse());
	const count = $derived(
		r.notes.filter((c) => c.status === 'open' && (c.v === r.left.n || c.v === r.right?.n)).length
	);
</script>

{#snippet navigation()}
	<nav class="assets" aria-label="Project files">
		<ToolButton
			class="small"
			side="bottom"
			label="Previous asset"
			shortcut={r.still ? '←' : undefined}
			disabled={total <= 1 || r.mark.saving}
			onclick={() => r.stepAsset(-1)}
		>
			<Back />
		</ToolButton>
		<span class="fine mono" aria-live="polite" aria-atomic="true">{position} / {total}</span>
		<ToolButton
			class="small"
			side="bottom"
			label="Next asset"
			shortcut={r.still ? '→' : undefined}
			disabled={total <= 1 || r.mark.saving}
			onclick={() => r.stepAsset(1)}
		>
			<Next />
		</ToolButton>
	</nav>
{/snippet}

{#snippet versionControls()}
	<div class="versions">
		{#if r.comparing}
			<QuickVersion {r} slot={0} /><QuickVersion {r} slot={1} />
		{:else}
			<QuickVersion {r} />
		{/if}
		{#if r.comparing || r.external}
			<ToolButton label="Close comparison" side="bottom" disabled={r.mark.saving || r.mark.active}
				onclick={() => r.external ? r.setReference() : r.goVersion(r.version.n, r.player.at(r.slot) ?? 0)}>
				<Exit />
			</ToolButton>
		{:else if neighbor != null && !r.unavailable}
			<ToolButton label={'Compare with v' + neighbor} side="bottom" class="quick-compare"
				disabled={r.mark.saving || r.mark.active || r.player.dragging}
				onclick={() => { if (neighbor != null) r.compare(r.left.n, neighbor, 0); }}>
				<Split /><span class="neighbor">v{neighbor}</span>
			</ToolButton>
		{/if}
	</div>
{/snippet}

{#snippet decisions()}
	<div class="status">
		{#if r.version.status !== 'approved' && r.version.status !== 'rejected'}
			<span class="current-status" title={STATUS[r.version.status]} role="img" aria-label={STATUS[r.version.status]}>
				<StatusIcon status={r.version.status} />
			</span>
		{/if}
		<Decisions version={r.version} pending={r.statusPending} change={(next) => r.status(next)} />
	</div>
{/snippet}

{#snippet comparisons()}
	{#if !r.audio && !r.comparing}<ReferencePicker {r} />{/if}
	{#if r.comparing || r.reference || versions.length > 1}
		<Menu label="Compare" class="icon compare" active={r.comparing || r.reference} width={356}>
			{#snippet trigger()}<Stack />{/snippet}
			{#snippet children(close)}
				{#if r.comparing}
					<Button
						size="room"
						variant="ghost"
						class="menu-item"
						onclick={() => {
							r.goVersion(r.version.n, r.player.at(r.slot) ?? 0);
							close();
						}}
					>
						<Exit />Exit comparison · v{r.version.n}
					</Button><Separator class="hr"></Separator>
				{/if}
				{#if r.version.pair}
					<Button
						size="room"
						variant="ghost"
						class={'menu-item' + (r.reference ? ' chosen' : '')}
						onclick={() => {
							if (r.external) r.setReference();
							else r.goVersion(r.version.n);
							close();
						}}
					>
						<Compare />Against reference
					</Button>
					{#if r.reference}
						<Button
							size="room"
							variant="ghost"
							class="menu-item"
							onclick={() => {
								r.display = 'blink';
								r.blink = 0;
								close();
							}}
						>
							Show {r.left.pair?.left} only
						</Button>
						<Button
							size="room"
							variant="ghost"
							class="menu-item"
							onclick={() => {
								r.display = 'blink';
								r.blink = 1;
								close();
							}}
						>
							Show {r.left.pair?.right} only
						</Button>
					{/if}
				{/if}
				{#if versions.length > 1}
					<span class="kicker">Compare v{r.version.n} against version</span>
					<VersionResults
						{r}
						exclude={r.version.n}
						select={(n) => {
							close();
							r.compare(Math.min(n, r.version.n), Math.max(n, r.version.n));
						}}
					/>
				{/if}
			{/snippet}
		</Menu>
	{/if}
{/snippet}

{#snippet utilities()}
	<Button
		size="room"
		variant="ghost"
		class="icon link"
		title="Copy view link"
		aria-label="Copy view link"
		onclick={() => r.copy()}
	>
		<Link />
	</Button>
	<Button
		size="room"
		variant="ghost"
		class="icon gear"
		title="Settings"
		aria-label="Settings"
		onpointerenter={prepareSettings}
		onfocus={prepareSettings}
		onclick={() => settings()}
	>
		<Gear />
	</Button>
	<ViewMenu {r} />
	<ToolButton label="Video guide" shortcut="?" side="bottom" class="guide-button"
		aria-haspopup="dialog" onclick={() => settings('help')}><Help /></ToolButton>
	<div class="pin"><PinToggle panel="header" /></div>
{/snippet}

<header bind:clientWidth={width} class:unmeasured={!width}>
	<div class="logo"><Brand compact /></div>
	<Button
		variant="ghost"
		size="room"
		class="icon back"
		href={projectUrl}
		title={'Back to ' + r.project.title}
		aria-label="Back to project"
	>
		<Return />
	</Button>
	{#if !small}{@render navigation()}{/if}
	{#snippet fileType()}<MediaIcon kind={kindOf(r.version)} filename={r.version.name} tile />{/snippet}
	{#if app.device !== 'wide'}
		<NoticeIndicator>{@render fileType()}</NoticeIndicator>
	{:else}
		{@render fileType()}
	{/if}
	<div class="title">
		<a class="cut project" href={projectUrl}>{r.project.title}</a>
		<Dropdown.Root>
			<Dropdown.Trigger>
				{#snippet child({ props })}
					<Button {...props} size="room" variant="ghost" class="asset-name" aria-label="Switch asset">
						<span class="cut">{r.asset.title}</span><More />
					</Button>
				{/snippet}
			</Dropdown.Trigger>
			<Dropdown.Content align="start" class="pop versions-list" sideOffset={6} collisionPadding={9}>
				<Dropdown.Label class="kicker cut">{r.project.title}</Dropdown.Label>
				{#each r.project.assets as a}
					<Dropdown.Item
						class={'menu-item' + (a.id === r.aid ? ' chosen' : '')}
						onSelect={() => goto('/p/' + r.pid + '/a/' + a.id)}
					>
						<MediaIcon
							kind={kindOf(a.versions.at(-1)!)}
							filename={a.versions.at(-1)!.name}
							small
						/><span class="cut">{a.title}</span><span class="spacer"></span>
						{#if a.id === r.aid}<Check />{/if}
					</Dropdown.Item>
				{/each}
			</Dropdown.Content>
		</Dropdown.Root>
	</div>
	{#if !tight}{@render versionControls()}{/if}
	{#if !small}{@render decisions()}{/if}
	<span class="spacer"></span>
	{#if showCompare}<CompareBar {r} compact={compactCompare} />{/if}
	{#if properties}<Properties {r} compact />{/if}
	{#if app.device === 'wide'}<NoticeIndicator />{/if}
	{#if r.queue}
		<div class="queue">
			<Button
				size="room"
				variant="ghost"
				class="icon small"
				aria-label="Previous open note"
				disabled={!r.queueItems.length}
				onclick={() => r.navigateQueue(-1)}
			>
				<Back />
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="fine mono"
				title="Exit review queue"
				onclick={() => (r.queue = false)}
			>
				{r.queueItems.length
					? (r.index >= 0 ? r.index + 1 : Math.min(r.queuePosition + 1, r.queueItems.length)) +
						' / ' +
						r.queueItems.length
					: 'Done'}
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="icon small"
				aria-label="Next open note"
				disabled={!r.queueItems.length}
				onclick={() => r.navigateQueue(1)}
			>
				<Next />
			</Button>
		</div>
	{/if}
	{#if !small}{@render comparisons()}{/if}
	<ToolButton
		side="bottom"
		class="comments"
		hint="Comments"
		label={'Notes · ' + count + ' open'}
		aria-pressed={r.visible('notes')}
		onclick={() => (r.visible('notes') ? r.toggle('notes', false) : r.open())}
	>
		<Notes />{#if count}<span class="amount">{count}</span>{/if}
	</ToolButton>
	{#if !overflow}{@render utilities()}{/if}
	{#if overflow}
		<Menu label="More review controls" class="icon" width={320}>
			{#snippet trigger()}<Dots />{/snippet}
			{#snippet children()}
				<div class="extras">
					{#if small}{@render navigation()}{/if}
					{#if tight}{@render versionControls()}{/if}
					{#if small}{@render decisions()}{@render comparisons()}{/if}
					{@render utilities()}
				</div>
			{/snippet}
		</Menu>
	{/if}
</header>

<style>
	@media (scripting: enabled) {
		header.unmeasured { visibility: hidden; }
	}
	.extras { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 4px; }
	header :global(.compact-switcher), header :global(.mobile), header :global(.bar) { padding: 0; }
	header :global(.bar) { flex-shrink: 1; }
	@media (pointer: coarse) { header { height: 58px; } }
	@media (min-width: 768px) and (pointer: fine) { header { height: 40px; } }
	@media (max-width: 579px) {
		header :global(.media-icon.tile), header :global(.compact-target) { display: none; }
		header { gap: 2px; padding-inline: 2px; }
	}
	@media (max-width: 440px) {
		header :global(.compact-switcher .btn), header :global(.mobile .btn) { font-size: 0; gap: 0; padding: 4px; }
		header :global(.compact-switcher .btn), header :global(.mobile .btn) { min-width: 40px; }
		header :global(.mobile .btn svg:first-child), header :global(.mobile .sample) { display: none; }
	}
	header,
	.assets,
	.queue,
	.versions,
	.status,
	.logo,
	.pin {
		display: flex;
		align-items: center;
		gap: 4px;
		min-width: 0;
	}
	header {
		min-height: 48px;
		padding: 4px 9px;
		width: 100%;
	}
	.logo,
	.pin,
	.status,
	.versions {
		flex: none;
	}
	.logo {
		margin-right: 3px;
	}
	.current-status { display: inline-flex; --status-size: 16px; }
	.status { min-width: 104px; justify-content: flex-end; }
	.versions :global(button[data-state='open']) {
		background: var(--tint);
		color: var(--iris);
	}
	.title {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 65px;
		max-width: calc(23vw * var(--display-scale, 1));
		padding-right: 4px;
		line-height: 1.3;
	}
	.title :global(.asset-name) {
		display: flex;
		align-items: center;
		gap: 3px;
		max-width: 100%;
		font-size: 14px;
		letter-spacing: -0.025em;
		font-weight: 620;
	}
	.title :global(.asset-name svg) {
		width: 14px;
		height: 14px;
		color: var(--hint);
	}
	.project {
		font-size: 11px;
		color: var(--second);
		max-width: 100%;
	}
	.project:hover {
		text-decoration: underline;
	}
	.assets,
	.queue {
		background: var(--well);
		border-radius: 5px;
		gap: 2px;
		flex: none;
		white-space: nowrap;
	}
	.assets .fine {
		color: var(--ink);
		font-weight: 550;
		text-align: center;
		min-width: 4ch;
	}
	@media (forced-colors: none) {
		header :global(.comments:focus) { outline: none; box-shadow: none; }
		header :global(.comments:focus-visible) { box-shadow: inset 0 -2px var(--iris); }
	}
	header :global(.comments) {
		position: relative;
	}
	.amount {
		position: absolute;
		right: -3px;
		top: -2px;
		background: var(--solid);
		color: white;
		line-height: 16px;
		min-width: 16px;
		padding: 0 3px;
		border-radius: 5px;
		font-size: 10px;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 1250px) {
		header :global(.gear) {
			display: none;
		}

	}
	@media (max-width: 1050px) {
		.logo,
		header :global(.link) {
			display: none;
		}
		.title {
			max-width: calc(21vw * var(--display-scale, 1));
		}
		header :global(.comments),
		:global(header .compare) {
			padding: 6px;
		}
		header .pin {
			display: none;
		}
	}
	@media (max-width: 1140px) {
		header:has(.queue) {
			padding-inline: 5px;
			gap: 3px;
		}
	}
	@media (min-width: 768px) and (max-width: 1000px) {
		.versions :global(button.btn) {
			padding-inline: 4px;
			gap: 3px;
		}
		.versions :global(button.btn > svg:last-child) { display: none; }
	}
	@media (max-width: 870px) {
		header {
			padding: 5px;
			gap: 3px;
		}
		.queue {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.status { min-width: 0; }
		.current-status,
		.amount {
			display: none;
		}
		.title {
			flex: 1;
			max-width: none;
			min-width: 32px;
		}
		header > .spacer {
			display: none;
		}
		.versions :global(button.btn) {
			min-width: 44px;
			padding: 4px;
			font-size: 12px;
			gap: 0;
		}
		.versions :global(button.btn svg) {
			display: none;
		}
		.versions {
			gap: 2px;
		}
		header :global(.comments),
		:global(header .compare) {
			min-width: 44px;
		}
	}
	@media (max-width: 410px) {
		.assets { gap: 0; }
		.assets .fine { display: none; }
		header { column-gap: 2px; }
	}
	@media (max-width: 375px) {
		header :global(.guide-button), .versions :global(.step-version) { display: none; }
	}
	@media (max-height: 500px) {
		header {
			min-height: 40px;
			padding: 3px;
		}
		.project {
			display: none;
		}
	}
	@media (min-width: 768px) and (pointer: fine) {
		header { --glyph: 18px; min-height: 36px; padding: 3px 7px; gap: 3px; }
		.title { line-height: 1.15; padding-right: 2px; }
		.title :global(.asset-name) { font-size: 12px; letter-spacing: 0; }
		.project { font-size: 10px; }
		.status { min-width: 84px; --status-size: 16px; }
		.current-status { --status-size: 16px; }
		header :global(.media-icon.tile) { width: 26px; height: 26px; border-radius: 3px; }
		header :global(.media-icon.tile svg) { width: 15px; height: 15px; }
		.assets, .queue { border-radius: 3px; gap: 1px; }
	}
	.versions :global(.quick-compare) { width: auto; gap: 4px; padding-inline: 6px; background: var(--well); color: var(--ink); }
	.versions :global(.quick-compare:hover) { background: var(--hover); }
	.neighbor { font-size: 12px; font-weight: 600; }
	@media (max-width: 1000px) { .neighbor { display: none; } }
</style>
