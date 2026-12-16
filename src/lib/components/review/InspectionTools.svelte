<script lang="ts">
	import type { Review } from '#lib/client/review.svelte.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import { guideSettings, setMargin, sides, type SafePreset } from '#lib/client/review-aids.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import Choice from '../app/Choice.svelte';
	import Range from '../app/Range.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import Thirds from '@lucide/svelte/icons/grid-3x3';
	import Centre from '@lucide/svelte/icons/grid-2x2';
	import Gray from '@lucide/svelte/icons/contrast';
	import Clear from '@lucide/svelte/icons/circle-slash';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Measure from '@lucide/svelte/icons/drafting-compass';
	import Phone from '@lucide/svelte/icons/smartphone';
	import Link from '@lucide/svelte/icons/link-2';
	import Unlink from '@lucide/svelte/icons/unlink-2';
	import Reset from '@lucide/svelte/icons/rotate-ccw';
	import Crop from '@lucide/svelte/icons/crop';
	import Margins from '@lucide/svelte/icons/ratio';
	import { Kbd } from '#lib/components/ui/kbd/index.js';

	let { r, close }: { r: Review; close: () => void } = $props();
	const options = $derived(prefs.labGuides);
	const presetButtons = [
		['both', 'Both', '5% and 10% margins'],
		['action', '5% action', '5% action safe'],
		['title', '10% title', '10% title safe'],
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

<div class="inspector">
	<div class="row">
		<Margins /><b>Safe margins</b><span class="spacer"></span>
		<Switch aria-label="Safe margins" bind:checked={r.margins} />
	</div>
	<div role="group" aria-label="Safe margin presets" class="preset">
		{#each presetButtons as [value, title, hint]}
			<Button size="room" variant="ghost" aria-pressed={r.margins && options.preset === value}
				aria-label={hint} title={hint} onclick={() => choose(value)}>
				{title}
			</Button>
		{/each}
	</div>
	<Button size="room" variant="ghost" class="instagram" title="Instagram Reels and Stories ad safe zone"
		aria-label="Instagram Reels and Stories" aria-pressed={r.margins && options.preset === 'instagram'}
		onclick={() => choose('instagram')}>
		<Phone />Instagram Reels & Stories<span class="spacer"></span><span class="mono">9:16</span>
	</Button>
	{#if options.preset === 'instagram'}
		<p class="fine info">Ad guide · 14% top · 6% sides · 35% bottom</p>
	{:else}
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
	<Separator class="hr" />
	<div class="row">
		<Ruler /><b>Rulers</b><span class="spacer"></span>
		<Choice label="Ruler units" options={[['px','Pixels'],['%','Percent']] as const} value={options.units}
			onchange={(value) => { options.units = value; r.rulers = true; }} />
		<Switch aria-label="Rulers" bind:checked={r.rulers} />
	</div>
	<div class="row extras">
		{#each grids as [key, Icon, name]}
			<ToolButton label={name} aria-pressed={r.grid === key}
				onclick={() => (r.grid = r.grid === key ? 'off' : key)}><Icon /></ToolButton>
		{/each}
		<ToolButton label="Grayscale" shortcut="⇧ D" aria-pressed={r.grayscale}
			onclick={() => (r.grayscale = !r.grayscale)}><Gray /></ToolButton>
		<ToolButton label="Clear review aids" shortcut="Esc" disabled={!r.inspecting}
			onclick={() => r.clearAids()}><Clear /></ToolButton>
	</div>
	<Button size="room" variant="ghost" class="menu-item" aria-pressed={r.probing}
		title="Click to sample colour or drag to measure distance and angle" disabled={r.player.playing}
		onclick={() => { r.probe.arm(); close(); }}>
		<Measure />{r.player.playing ? 'Pause to inspect' : 'Measure or sample colour'}<span class="spacer"></span><Kbd>Alt</Kbd>
	</Button>
</div>

<style>
	.inspector { display: grid; gap: 5px; padding: 6px; font-size: 13px; }
	.row { display: flex; align-items: center; gap: 9px; min-height: 30px; padding: 0 3px; }
	.inspector :global(svg) { width: 16px; height: 16px; flex: none; }
	.inspector :global(.pick) { min-height: 28px; font-size: 12px; }
	.preset { display: grid; grid-template-columns: .8fr 1.16fr 1.05fr 1fr; gap: 2px; background: var(--well); border-radius: 9px; padding: 3px; }
	.preset :global(button) { padding: 4px; font-size: 12px; min-height: 30px; }
	.inspector :global(.instagram) { text-align: left; padding: 7px 8px; font-size: 13px; gap: 6px; }
	.inspector :global([aria-pressed='true']) { color: var(--iris); background: var(--tint); }
	.info { padding: 3px 4px; font-size: 12px; }
	.control { display: grid; grid-template-columns: 44px minmax(0,1fr) 36px; gap: 8px; align-items: center; padding-inline: 4px; }
	.control span { text-transform: capitalize; font-size: 12px; color: var(--second); }
	.mono { text-align: right; font-variant-numeric: tabular-nums; font-size: 12px; }
	.extras { justify-content: space-between; }
	.extras :global(.icon) { flex: 1; }
	.inspector :global(.menu-item) { font-size: 13px; padding-inline: 6px; }
	.inspector :global(.hr) { margin: 4px 0; }
</style>
