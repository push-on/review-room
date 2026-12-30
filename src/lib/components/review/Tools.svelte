<script lang="ts">
	import ToolButton from '../app/ToolButton.svelte';
	import ToolGroup from './ToolGroup.svelte';
	import { familyOf, groupedTools } from '#lib/client/tool-groups.js';
	import { hasBrushTip } from '#lib/client/brush-sizing.js';
	import { lab } from '#lib/client/channel.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import X from '@lucide/svelte/icons/x';
	import { app, prefs, switchFavorite } from '#lib/client/state.svelte.js';
	import { type Review, toolNames, shortcut } from '#lib/client/review.svelte.js';
	import type { Mode } from '#lib/types.js';
	import Menu from '../app/Menu.svelte';
	import PinToggle from './PinToggle.svelte';
	import { navigationIcon, symbols, tools } from '#lib/client/tool-icons.js';
	import Cursor from '#lib/components/app/SelectGlyph.svelte';
	import Gallery from 'phosphor-svelte/lib/FilmStripIcon';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Eye from 'phosphor-svelte/lib/EyeIcon';
	import Hide from 'phosphor-svelte/lib/EyeSlashIcon';
	import Star from 'phosphor-svelte/lib/StarIcon';
	import More from '@lucide/svelte/icons/ellipsis';
	import Up from '@lucide/svelte/icons/chevron-up';
	import Range from '@lucide/svelte/icons/between-vertical-start';
	import Note from 'phosphor-svelte/lib/NotePencilIcon';
	import GuideTool from './GuideTool.svelte';
	let { r, horizontal = false }: { r: Review; horizontal?: boolean } = $props();
	const m = $derived(r.mark),
		p = $derived(r.player);
	const film = $derived(r.visible('filmstrip'));
	// Navigation modes still work on the canvas, but never occupy a toolbar slot.
	const railTools: Mode[] = tools.filter((t) => t !== 'hand' && t !== 'zoom');
	const favorite = $derived(prefs.favoritesTools.filter((t) => railTools.includes(t)));
	const ordered = $derived([...favorite, ...railTools.filter((t) => !favorite.includes(t))]);
	const primary = $derived([
		...new Set<Mode>([
			...favorite,
			'select',
			'pin',
			'pen',
			'text',
			'arrow',
			'rect',
			'ellipse',
			'eraser',
			m.tool
		])
	]);
	const compact = $derived(
		[...new Set<Mode>([m.tool, ...favorite, 'pen', 'text', 'pin', 'arrow'])]
			.filter((t) => railTools.includes(t))
			.slice(0, 3)
	);
	// When a video range has started, O marks its end instead of selecting Ellipse.
	const showKeys = $derived(prefs.labToolKeys);
	const grouped = $derived(prefs.labGroups);
	const slots = $derived.by(() => {
		if (app.device !== 'narrow') return groupedTools(ordered, m.tool, prefs.labMembers, lab);
		// Keep visible buttons stationary while a group opens under the pointer.
		const compact = groupedTools([...favorite, 'select', 'pen', 'text', ...railTools], m.tool, prefs.labMembers, lab);
		const current = compact.findIndex(slot => slot.tool === m.tool);
		if (current >= 3) compact.splice(2, 0, ...compact.splice(current, 1));
		return compact;
	});
	$effect(() => {
		if (!grouped || r.audio) return;
		const first = familyOf(m.tool, lab)?.members[0];
		if (first && prefs.labMembers[first] !== m.tool) prefs.labMembers[first] = m.tool;
	});
	const toolKey = (t: Mode) =>
		t === 'ellipse' && !r.still && p.start != null ? undefined : shortcut(t);
	function moveUp(i: number) {
		const next = [...favorite];
		[next[i - 1], next[i]] = [next[i], next[i - 1]];
		prefs.favoritesTools = next;
	}
</script>

{#snippet tool(t: Mode, held = false, groupName = '', open = false, panelId = '')}
	{@const cue = t === 'select' && m.tool === t ? r.navigationCue : null}
	{@const Icon = cue ? navigationIcon(cue.icon) : symbols[t]}
	{@const key = toolKey(t)}
	<ToolButton
		class="tool"
		side={app.device === 'narrow' || (lab && groupName) ? 'top' : horizontal ? 'bottom' : 'right'}
		label={key ? toolNames[t] + ' (' + key + ')' : toolNames[t]}
		hint={t === 'select' ? 'Select · Middle-drag to pan · Scroll to zoom' :
			lab && t === 'pen' ? 'Pen · Ctrl-drag for a straight line' + (prefs.labBrush ? ' · ' + prefs.labSizeKey + '-drag to resize' : '') :
			lab && prefs.labBrush && hasBrushTip(t) ? toolNames[t] + ' · ' + prefs.labSizeKey + '-drag to resize' :
			groupName ? toolNames[t] + (lab ? ' · Hover or click for ' : ' · Hold for ') + groupName.toLowerCase() : toolNames[t]}
		shortcut={key}
		data-tool={t}
		flyoutOnHover={!!groupName && app.device !== 'narrow'}
		aria-haspopup={groupName ? 'dialog' : undefined}
		aria-expanded={groupName ? open : undefined}
		aria-controls={open ? panelId : undefined}
		aria-pressed={m.tool === t}
		onclick={(e) => { if (!held || e.detail === 0) m.choose(m.tool === t ? 'select' : t); }}
	>
		<Icon />
		{#if showKeys && key}
			<Kbd class="tool-key" aria-hidden="true">{key}</Kbd>
		{/if}
	</ToolButton>
{/snippet}
<div class="rail" class:audio={r.audio} class:horizontal class:split-aids={r.aids}>
	<div class="tool-list">
		{#if r.audio}
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Time marker"
				aria-label="Time marker"
				aria-pressed={!p.rangeMode}
				onclick={() => (p.rangeMode = false)}
			>
				<Cursor />
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Select time range"
				aria-label="Select time range"
				aria-pressed={p.rangeMode}
				onclick={() => (p.rangeMode = true)}
			>
				<Range />
			</Button>
		{:else if grouped}
			{#each app.device === 'narrow' ? slots.slice(0, 3) : slots as slot (slot.id)}
				<div>
					{#if slot.family}
						{@const family = slot.family}
						<ToolGroup {family} tool={slot.tool} {toolKey} {horizontal} choose={(t) => m.choose(t)}>
							{#snippet children(held, open, id)}{@render tool(slot.tool, held, family.name, open, id)}{/snippet}
						</ToolGroup>
					{:else}
						{@render tool(slot.tool)}
					{/if}
				</div>
			{/each}
		{:else}
			{#each app.device === 'narrow' ? compact : ordered as t (t)}
				<div class:secondary={!primary.includes(t) && app.device !== 'narrow'}>{@render tool(t)}</div>
			{/each}
		{/if}
	</div>
	{#if r.noteOnRail}
		<ToolButton class="tool" label="Add note" shortcut="C"
			side={app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right'}
			onclick={() => r.write()}>
			<Note />{#if showKeys}<Kbd class="tool-key" aria-hidden="true">C</Kbd>{/if}
		</ToolButton>
	{/if}
	{#if !r.audio}
		{#if r.aids}<GuideTool {r} {horizontal} />{/if}
		<Menu label="All tools and favourites" align="left" width={262}>
			{#snippet trigger()}<More />{/snippet}
			{#snippet children(close)}
				<Label class="menu-item" for="history-buttons">
					<Undo />Undo and redo buttons<span class="spacer"></span>
					<Switch id="history-buttons" aria-label="Show undo and redo buttons" bind:checked={prefs.showHistoryButtons} />
				</Label>
				<Separator class="hr" />
				<span class="kicker">Tools · Star to move up</span>
				{#each ordered as t, j (t)}
					{@const Icon = symbols[t]}
					{@const key = toolKey(t)}
					<div class="tool-item">
						<Button
							size="room"
							variant="ghost"
							class={'menu-item' + (m.tool === t ? ' chosen' : '')}
							onclick={() => {
								m.choose(t);
								close();
							}}
						>
							<Icon />{toolNames[t]}<span class="spacer"></span>{#if key}<Kbd>{key}</Kbd>{/if}
						</Button>
						{#if j > 0 && favorite.includes(t)}<Button
								size="room"
								variant="ghost"
								class="icon small"
								aria-label={'Move ' + toolNames[t] + ' up'}
								onclick={() => moveUp(j)}
							>
								<Up />
							</Button>{/if}
						<Button
							size="room"
							variant="ghost"
							class="icon"
							aria-label={'Favourite ' + toolNames[t]}
							title={'Favourite ' + toolNames[t]}
							aria-pressed={favorite.includes(t)}
							onclick={() => switchFavorite(prefs.favoritesTools, t)}
						>
							<Star weight={favorite.includes(t) ? 'fill' : 'regular'} />
						</Button>
					</div>
				{/each}
			{/snippet}
		</Menu>
		<Separator class="separator" />
		{#if prefs.showHistoryButtons}
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Undo (Ctrl Z)"
				aria-label="Undo"
				disabled={!m.canUndo}
				onclick={() => m.undo()}
			>
				<Undo />
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="icon"
				title="Redo (Ctrl Shift Z)"
				aria-label="Redo"
				disabled={!m.canRedo}
				onclick={() => m.redo()}
			>
				<Redo />
			</Button>
		{/if}
		<Button
			size="room"
			variant="ghost"
			class="icon hide"
			title={m.show ? 'Hide marks (M)' : 'Show marks (M)'}
			aria-label={m.show ? 'Hide marks' : 'Show marks'}
			onclick={() => (m.show = !m.show)}
		>
			{#if m.show}<Eye />{:else}<Hide />{/if}
		</Button>
	{/if}
	{#if r.layout.filmstrip !== 'hidden' && !r.cinema}
		<ToolButton
			class="film-toggle"
			side={app.device === 'narrow' ? 'top' : 'right'}
			label={film ? 'Hide filmstrip' : 'Show filmstrip'}
			aria-expanded={film}
			aria-controls={film ? 'project-filmstrip' : undefined}
			onclick={() => r.toggle('filmstrip', !film)}
		>
			<Gallery />
		</ToolButton>
	{/if}
	<PinToggle panel="tools" />
	{#if r.layout.tools === 'auto'}<Button
			size="room"
			variant="ghost"
			class="icon small"
			title="Close tools"
			aria-label="Close tools"
			onclick={() => r.toggle('tools', false)}
		>
			<X />
		</Button>{/if}
</div>

<style>
	.rail,
	.tool-list {
		display: flex;
		align-items: center;
		flex-direction: column;
		gap: 2px;
		min-height: 0;
		min-width: 0;
	}
	.rail {
		height: 100%;
		padding: 7px 4px;
		overflow: auto;
		scrollbar-width: none;
	}
	.tool-list {
		flex: 0 1 auto;
		overflow: auto;
		width: 100%;
		scrollbar-width: none;
	}
	.tool-list > div {
		display: flex;
	}
	:global(.dock) .rail {
		height: auto;
		width: 100%;
		padding: 0 4px 5px;
	}
	:global(.dock) .rail.horizontal {
		flex-direction: row;
		width: auto;
		height: 100%;
		padding: 4px 5px 4px 0;
	}
	.rail.horizontal .tool-list { flex-direction: row; width: auto; }
	.rail.horizontal :global(.film-toggle) { margin-top: 0; }
	.rail.horizontal :global(.separator) { width: 1px; height: 24px; margin: 0 4px; }
	:global(.dock) .rail :global(.icon) { flex: none; }
	:global(.dock) .tool-list { flex-shrink: 1; }
	:global(.dock) .tool-list > div { flex: none; }
	.rail :global(.icon) {
		width: 32px;
		min-height: 30px;
	}
	.rail :global(.film-toggle) {
		margin-top: auto;
	}
	.rail :global(.tool:has(.tool-key)) {
		position: relative;
	}
	.rail :global(.tool:has(.tool-key) svg) {
		translate: -3px -2px;
	}
	.rail :global(.tool .tool-key) {
		position: absolute;
		inset: auto 1px 1px auto;
		min-width: 13px;
		height: 14px;
		padding: 0 2px;
		border: 1px solid var(--edge2);
		background: var(--well);
		color: var(--second);
		border-radius: 4px;
		font-size: 10px;
		line-height: 1;
		font-weight: 680;
	}
	.rail :global(.tool[aria-pressed='true'] .tool-key) {
		color: var(--iris);
	}
	.rail :global(.tool[aria-pressed='true']),
	.rail :global(.film-toggle[aria-expanded='true']) {
		color: var(--iris);
		background: var(--tint);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--iris) 25%, transparent);
		animation: settle 140ms var(--curve);
	}
	.rail :global(.separator) {
		height: 1px;
		width: 26px;
		background: var(--edge2);
		margin: 4px 0;
		flex: none;
	}
	.tool-item {
		display: flex;
		align-items: center;
		gap: 2px;
	}
	.tool-item :global(.menu-item) {
		flex: 1;
		min-width: 0;
	}
	:global(kbd) {
		font-size: 11px;
		color: var(--hint);
	}
	@media (max-height: 840px) and (min-width: 768px) {
		.tool-list > div.secondary {
			display: none;
		}
	}
	@media (max-height: 640px) and (min-width: 768px) {
		.rail {
			gap: 0;
			padding-top: 3px;
		}
		.rail :global(.icon) {
			min-height: 29px;
		}
		.tool-list {
			gap: 0;
		}
	}
	@media (max-height: 520px) and (min-width: 768px) {
		.tool-list > div:nth-child(n + 6):not(:has([aria-pressed='true'])) {
			display: none;
		}
		.rail :global(.hide),
		.rail :global(.separator) {
			display: none;
		}
	}
	@media (pointer: coarse) and (min-width: 768px) {
		.rail {
			padding-inline: 1px;
		}
	}
	@media (max-width: 767px) {
		.rail > :global(.icon) { flex: none; }
		/* Keep the first touch targets reachable when the two guide tools
		   and fixed actions together exceed the phone width. */
		.rail.split-aids { justify-content: flex-start; }
		.rail.split-aids .tool-list { flex: 0 0 132px; }
		.tool-list { min-width: 44px; }
		.rail,
		.tool-list {
			flex-direction: row;
			overflow: auto;
			scrollbar-width: none;
		}
		.rail {
			padding: 3px 4px;
			gap: 0;
			justify-content: space-evenly;
		}
		.rail :global(.hide),
		.rail :global(.separator) {
			display: none;
		}
		.rail :global(.icon) {
			width: 44px;
			min-height: 44px;
		}
		.rail :global(.film-toggle) {
			margin-top: 0;
		}
		.tool-list {
			flex-basis: 132px;
			justify-content: space-evenly;
			container: compact-tools / inline-size;
			gap: 0;
		}
	}
	/* Leave complete touch targets beside the fixed actions. More lists every drawing tool. */
	@container compact-tools (width < 132px) {
		.tool-list > div:nth-child(3) {
			display: none;
		}
	}
	@container compact-tools (width < 88px) {
		.tool-list > div:nth-child(2) {
			display: none;
		}
	}
	@media (min-width: 768px) and (pointer: fine) {
		:global(.dock) .rail { padding: 0 4px 4px; }
		:global(.dock) .rail.horizontal { padding: 4px 4px 4px 0; }
		.rail, .tool-list { gap: 2px; }
		.rail :global(button.icon) { width: 28px; min-height: 28px; border-radius: 3px; }
		.rail :global(button.tool:not(:disabled)) { color: color-mix(in srgb, var(--ink) 80%, var(--second)); }
		.rail :global(button.icon svg) { width: 18px; height: 18px; }
		.rail :global(button.tool[aria-pressed='true']) { background: var(--ink); color: var(--paper); box-shadow: none; }
		.rail :global(.separator) { width: 22px; margin-block: 2px; }
	}
</style>
