<script lang="ts">
	import type { Snippet } from 'svelte';
	import BrushCursor from '#lib/components/review/BrushCursor.svelte';
	import FrameGuides from '#lib/components/review/FrameGuides.svelte';
	import { strokeWidth } from '#lib/marks.js';
	import { adjustedWidth } from '#lib/client/brush-sizing.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import Hand from '@lucide/svelte/icons/hand';
	import Pointer from '@lucide/svelte/icons/mouse-pointer-2';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Pen from '@lucide/svelte/icons/pencil';
	import { Kbd } from '#lib/components/ui/kbd/index.js';

	let { kind, t, children }: {
		kind: 'glide' | 'size' | 'guides' | 'inspect';
		t: number;
		children: Snippet;
	} = $props();
	let width = $state(0), height = $state(0);
	const phase = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
	const ease = (v: number) => v * v * (3 - 2 * v);
	const drag = $derived(phase(.18, .45) ** 2);
	const coast = $derived(1 - (1 - phase(.45, .72)) ** 3);
	const dx = $derived(kind === 'glide' ? width * (-.19 + .23 * drag + .23 * 2 / 3 * coast) : 0);
	const target = $derived(width / 2 + dx);
	const cy = $derived(height * .47);
	const hand = $derived(t >= .18 && t < .45);
	const change = $derived(ease(phase(.12, .53)) - .65 * ease(phase(.62, .89)));
	const size = $derived(adjustedWidth('pen', 2, 180 * change));
	const span = $derived(Math.min(width * .44, height * .54, 270));
	const distance = $derived(span * ease(phase(.38, .79)));
	const guide = $derived(t < .28 ? 'thirds' : t < .52 ? 'centre' : 'margins');
	const view = $derived({ width, height, w: width, h: height, x: width / 2, y: height / 2, dpr: 1, scale: 1 });
</script>

<div class="lesson" aria-hidden="true" bind:clientWidth={width} bind:clientHeight={height}
	style:--diameter={span + 'px'} style:--altitude="47%" style:--center="50%">
	<div class="scene" class:gray={kind === 'guides' && t >= .74}
		style:transform={'translate3d(' + dx + 'px,0,0)'}>{@render children()}</div>
	{#if width && height}
		{#if kind === 'glide'}
			<span class="ghost" style:left={width * .31 + 'px'} style:top={cy + 'px'}></span>
			<span class="cursor" style:left={width * (.31 + .23 * drag) + 'px'} style:top={cy + 'px'}>
				{#if hand}<Hand />{:else}<Pointer />{/if}
			</span>
			<div class="hint">
				{#if t < .18}Middle button{:else if hand}Drag{:else if t < .72}Release{:else}Click to stop{/if}
			</div>
		{:else if kind === 'size'}
			<BrushCursor at={[target, cy]} diameter={strokeWidth(width * 1.8, size, 'pen')}
				tip="round" color="#16e0fa" {size} paneWidth={width} paneHeight={height} />
			<span class="cursor" style:left={target + change * width * .28 + 'px'} style:top={cy + 18 + 'px'}><Pen /></span>
			<div class="hint"><Kbd>{prefs.labSizeKey}</Kbd>{t < .6 ? 'Drag right to grow' : 'Drag left to shrink'}</div>
		{:else if kind === 'guides'}
			<FrameGuides {view} {guide} />
			<div class="hint">
				{#if t >= .74}<Kbd>⇧ D</Kbd>Grayscale
				{:else}<Kbd>⇧ G</Kbd>{guide === 'thirds' ? 'Thirds' : guide === 'centre' ? 'Centre' : 'Margins'}{/if}
			</div>
		{:else}
			{@const start = target - span / 2}
			{#if t < .34}
				<span class="sample" style:left={start + 'px'} style:top={cy + 'px'}></span>
				<span class="cursor" style:left={start + 'px'} style:top={cy + 'px'}><Pointer /></span>
				<div class="value" style:top={cy - 62 + 'px'}><span class="chip"></span>≈ #80EDD9</div>
			{:else}
				<svg class="measure" width="100%" height="100%" fill="none">
					{#each ['#14141b', 'white'] as stroke, i}
						<g {stroke} stroke-width={i ? 1.25 : 3}>
							<line x1={start} y1={cy} x2={start + distance} y2={cy} />
							<circle cx={start} cy={cy} r="5" />
							<circle cx={start + distance} cy={cy} r="5" />
						</g>
					{/each}
				</svg>
				<div class="value" style:top={cy - 62 + 'px'}><Ruler size={15} />{Math.round(distance * 1920 / width)} px · 0°</div>
			{/if}
			<div class="hint"><Kbd>Alt</Kbd>{t < .34 ? 'Click to sample' : 'Drag to measure'}</div>
		{/if}
	{/if}
</div>

<style>
	.lesson, .scene, .measure {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.scene { inset-inline: -25%; }
	.gray { filter: grayscale(1); }
	.cursor, .sample, .ghost { position: absolute; translate: -50% -50%; }
	.cursor :global(svg) {
		width: 25px;
		height: 25px;
		stroke: #11131b;
		fill: #fff;
		filter: drop-shadow(0 2px 2px #0005);
	}
	.ghost { width: 30px; height: 30px; border-radius: 50%; border: 1px dashed #fff9; }
	.sample, .chip { width: 15px; height: 15px; background: #80edd9; border: 1px solid #fff9; border-radius: 4px; }
	.sample { width: 36px; height: 36px; border-radius: 50%; }
	.hint, .value {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		position: absolute;
		left: 50%;
		translate: -50% 0;
		width: max-content;
		max-width: 95%;
		padding: 8px 12px;
		border-radius: 9px;
		gap: 9px;
		background: #121318ed;
		color: white;
		font-size: 13px;
		font-weight: 560;
		line-height: 1.4;
		font-variant-numeric: tabular-nums;
	}
	.hint { bottom: 8%; }
	.hint :global(kbd) { background: #fff2; color: #fff; }
</style>
