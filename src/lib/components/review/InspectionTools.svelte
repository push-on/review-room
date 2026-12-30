<script lang="ts">
	import Magnet from '@lucide/svelte/icons/magnet';
	import type { Review } from '#lib/client/review.svelte.js';
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { guideSettings, verticalPreset, setMargin, sides, type SafePreset } from '#lib/client/review-aids.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Choice from '../app/Choice.svelte';
	import Range from '../app/Range.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import Thirds from '@lucide/svelte/icons/grid-3x3';
	import Centre from '@lucide/svelte/icons/grid-2x2';
	import Gray from '@lucide/svelte/icons/contrast';
	import Measure from '@lucide/svelte/icons/drafting-compass';
	import Link from '@lucide/svelte/icons/link-2';
	import Unlink from '@lucide/svelte/icons/unlink-2';
	import Reset from '@lucide/svelte/icons/rotate-ccw';
	import Crop from '@lucide/svelte/icons/crop';
	import Margins from '@lucide/svelte/icons/ratio';
	import Sliders from '@lucide/svelte/icons/sliders-horizontal';
	import Phone from '@lucide/svelte/icons/smartphone';
	import Back from '@lucide/svelte/icons/chevron-left';
	import Percent from '@lucide/svelte/icons/percent';
	import Pixel from '@lucide/svelte/icons/ruler';
	import Frame from '@lucide/svelte/icons/scan';
	import Clear from '@lucide/svelte/icons/list-x';

	let { r, close, kind, horizontal }: {
		r: Review; close: () => void; kind: 'safe' | 'rulers'; horizontal: boolean;
	} = $props();
	let advanced = $state(false);
	const side = $derived(app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right');
	const options = $derived(prefs.labGuides);
	const presetButtons = [
		['both', 'Both', '5% and 10% margins'],
		['action', 'Action', '5% action safe'],
		['title', 'Title', '10% title safe'],
		['custom', 'Custom', 'Custom margins']
	] as const;
	const crops = [['original', 'Original'], ['9:16','9:16'], ['4:5','4:5'], ['1:1','1:1'], ['16:9','16:9']] as const;
	const grids = [['thirds', Thirds, 'Rule of thirds'], ['centre', Centre, 'Centre lines']] as const;
	const percent = (n: number) => n + '%';
	function choose(next: SafePreset) {
		options.preset = next;
		r.margins = true;
	}
	function link() {
		options.linked = !options.linked;
		if (options.linked) setMargin(options, 'top', options.custom.top);
		r.margins = true;
	}
</script>

{#if kind === 'rulers'}
	<ToolButton label="Pixel rulers" {side} aria-pressed={r.rulers && options.units === 'px'}
		onclick={() => { options.units = 'px'; r.rulers = true; close(); }}><Pixel /></ToolButton>
	<ToolButton label="Percentage rulers" {side} aria-pressed={r.rulers && options.units === '%'}
		onclick={() => { options.units = '%'; r.rulers = true; close(); }}><Percent /></ToolButton>
	<ToolButton label="Smart snapping" {side} aria-pressed={options.snap} shortcut="Q"
		hint={options.snap ? 'Smart snapping on · Hold Alt during a drag to bypass' : 'Turn on smart snapping'}
		onclick={() => { options.snap = !options.snap; close(); }}><Magnet /></ToolButton>
	{#each grids as [key, Icon, name]}
		<ToolButton label={name} {side} aria-pressed={r.grid === key}
			onclick={() => { r.grid = r.grid === key ? 'off' : key; close(); }}><Icon /></ToolButton>
	{/each}
	<ToolButton label="Measure or sample colour" {side} shortcut="Alt"
		hint={r.player.playing ? 'Pause to inspect' : 'Click to sample colour · Drag to measure'}
		aria-pressed={r.probing} disabled={r.player.playing}
		onclick={() => { r.probe.arm(); close(); }}><Measure /></ToolButton>
	<ToolButton label="Grayscale" shortcut="⇧ D" {side} aria-pressed={r.grayscale}
		onclick={() => { r.grayscale = !r.grayscale; close(); }}><Gray /></ToolButton>
	{#if r.customGuides.lines.length}
		<ToolButton label="Clear custom guides" {side} onclick={() => { r.customGuides.clear(); close(); }}><Clear /></ToolButton>
	{/if}
{:else if !advanced}
	<ToolButton label="Social - Vertical posts" {side} aria-pressed={r.margins && options.preset === 'narratives'}
		onclick={() => { choose('narratives'); close(); }}>
		<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75">
			<rect x="5" y="1.8" width="14" height="20.4" rx="3" />
			<path d="M8 5h8v6a2 2 0 0 0-2 2v4H8Z" stroke-linejoin="round" fill="currentColor" fill-opacity=".16" />
		</svg>
	</ToolButton>
	<ToolButton label="Social ads" {side} aria-pressed={r.margins && options.preset === 'instagram'}
		onclick={() => { choose('instagram'); close(); }}><Phone /></ToolButton>
	<ToolButton label="5% and 10% margins" {side} aria-pressed={r.margins && options.preset === 'both'}
		onclick={() => { choose('both'); close(); }}><Margins /></ToolButton>
	<ToolButton label="Custom margins" {side} aria-pressed={r.margins && options.preset === 'custom'}
		onclick={() => { choose('custom'); advanced = true; }}><Frame /></ToolButton>
	<ToolButton label="Customize safe zones" {side} onclick={() => (advanced = true)}><Sliders /></ToolButton>
{:else}
<div class="inspector" data-advanced>
	<div class="row">
		<ToolButton label="Back to safe zones" class="small" onclick={() => (advanced = false)}><Back /></ToolButton>
		<b>Safe zones</b><span class="spacer"></span>
		<Button size="room" variant="ghost" class="btn" onclick={close}>Done</Button>
	</div>
	<div role="group" aria-label="Safe margin presets" class="preset">
		{#each presetButtons as [value, title, hint]}
			<Button size="room" variant="ghost" aria-pressed={r.margins && options.preset === value}
				aria-label={hint} title={hint} onclick={() => choose(value)}>
				{title}
			</Button>
		{/each}
	</div>
	{#if !verticalPreset(options.preset)}
		<div class="row">
			<Crop />Crop preview<span class="spacer"></span>
			<Choice label="Crop preview" options={crops} value={options.crop}
				onchange={(value) => { options.crop = value; r.margins = true; }} />
		</div>
		{#if options.preset === 'custom'}
			<div class="row">
				<span class="fine">Custom margins</span><span class="spacer"></span>
				<ToolButton label={options.linked ? 'Unlink edges' : 'Match all edges to top'} class="small"
					aria-pressed={options.linked} onclick={link}>
					{#if options.linked}<Link />{:else}<Unlink />{/if}
				</ToolButton>
				<ToolButton label="Reset margins to 10%" class="small"
					onclick={() => { options.custom = guideSettings().custom; r.margins = true; }}><Reset /></ToolButton>
			</div>
			{#each sides as side}
				<div class="control">
					<span>{side}</span>
					<Range label={side + ' margin'} value={options.custom[side]} format={percent} max={49} compact
						oninput={(value) => { setMargin(options, side, value); r.margins = true; }} />
					<span class="mono">{options.custom[side]}%</span>
				</div>
			{/each}
		{/if}
	{/if}
	<div class="control">
		<span>Shade</span>
		<Range label="Outside shading" bind:value={options.dim} format={percent} max={80} compact
			oninput={() => (r.margins = true)} />
		<span class="mono">{options.dim}%</span>
	</div>
</div>
{/if}

<style>
	.inspector { display: grid; width: min(280px, calc(calc(100vw * var(--display-scale, 1)) - 32px)); gap: 5px; padding: 6px; font-size: 13px; }
	.row { display: flex; align-items: center; gap: 9px; min-height: 30px; padding: 0 3px; }
	.inspector :global(svg) { width: 16px; height: 16px; flex: none; }
	.inspector :global(.pick) { min-height: 28px; font-size: 12px; }
	.preset { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; background: var(--well); border-radius: 5px; padding: 3px; }
	.preset :global(button) { padding: 4px; font-size: 12px; min-height: 30px; }

	.inspector :global([aria-pressed='true']) { color: var(--iris); background: var(--tint); }

	.control { display: grid; grid-template-columns: 44px minmax(0,1fr) 36px; gap: 8px; align-items: center; padding-inline: 4px; }
	.control span { text-transform: capitalize; font-size: 12px; color: var(--second); }
	.mono { text-align: right; font-variant-numeric: tabular-nums; font-size: 12px; }
</style>
