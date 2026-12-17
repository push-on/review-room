<script lang="ts">
	import { prefs } from '#lib/client/state.svelte.js';
	import Expand from '@lucide/svelte/icons/expand';
	import Play from '@lucide/svelte/icons/circle-play';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Zoom from '@lucide/svelte/icons/zoom-in';
	import Hand from '@lucide/svelte/icons/hand';
	import Brush from '@lucide/svelte/icons/brush';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import Range from './Range.svelte';
	import Choice from './Choice.svelte';
</script>

<h3>Canvas and controls</h3>
<div class="group-box">
	<div class="setting">
		<Label for="card-motion"><Expand size={17} />Open from card</Label>
		<Switch id="card-motion" aria-label="Open from card" aria-describedby="card-motion-hint" bind:checked={prefs.cardMotion} />
	</div>
	<p class="fine" id="card-motion-hint">Animate projects and reviews when opening or returning. Search and scroll position are preserved either way.</p>
</div>
<div class="group-box">
	<div class="setting">
		<Label for="review-hide-paused"><Play size={17} />Hide controls on pause</Label>
		<Switch id="review-hide-paused" aria-label="Hide controls on pause" bind:checked={prefs.hidePaused} />
	</div>
	<p class="fine">Move the pointer or press Tab to bring them back. Pinned controls stay visible.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="review-smooth"><Zoom size={17} />Smooth zoom</Label>
		<Switch id="review-smooth" aria-label="Smooth zoom" aria-describedby="review-smooth-hint" bind:checked={prefs.smoothZoom} />
	</div>
	<p class="fine" id="review-smooth-hint">Scroll over a detail to zoom around it. Use <Kbd>+</Kbd> and <Kbd>−</Kbd> to zoom from the centre.</p>
	<div class="setting">
		<Label for="review-flick"><Hand size={17} />Flick panning</Label>
		<Switch id="review-flick" aria-label="Flick panning" aria-describedby="review-flick-hint" bind:checked={prefs.flickPan} />
	</div>
	<p class="fine" id="review-flick-hint">Flick with the middle button. Pause before release for precision. Click or press <Kbd>Esc</Kbd> to stop.</p>
	{#if prefs.flickPan}
		<div class="setting glide">
			<span>Glide distance</span>
			<Range label="Glide distance" min={60} max={140} step={5} bind:value={prefs.glide} format={(n) => n + '%'} />
		</div>
	{/if}
	<p class="fine">Both follow your app and system motion settings.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="review-brush"><Brush size={17} />Brush preview &amp; sizing</Label>
		<Switch id="review-brush" aria-label="Brush preview and sizing" aria-describedby="review-brush-hint" bind:checked={prefs.brushPreview} />
	</div>
	<p class="fine" id="review-brush-hint">
		Use Pen <Kbd>B</Kbd>, Highlighter <Kbd>U</Kbd> or Stroke eraser <Kbd>X</Kbd>.
		Drag left to shrink or right to grow. <Kbd>Esc</Kbd> cancels.
	</p>
	{#if prefs.brushPreview}
		<div class="setting">
			<span>Resize brush</span>
			<Choice label="Resize brush" options={[['Shift', 'Shift + drag'], ['Alt', 'Alt + drag']]}
				bind:value={prefs.brushSizeKey} />
		</div>
		<p class="fine"><Kbd>Alt</Kbd> + <Kbd>[</Kbd> or <Kbd>]</Kbd> adjusts one step. Add Shift for five.</p>
	{/if}
</div>

<div class="group-box">
	<div class="setting">
		<Label for="review-aids"><Grid size={17} />Review aids</Label>
		<Switch id="review-aids" aria-label="Review aids" aria-describedby="review-aids-hint" bind:checked={prefs.reviewAids} />
	</div>
	<p class="fine" id="review-aids-hint">
		Click Rulers, then drag down from the top bar or right from the left bar to add a guide. Hover Safe zones for Social - Vertical posts and Social ads. Cycle grids with <Kbd>⇧ G</Kbd>, check grayscale with <Kbd>⇧ D</Kbd>
		and clear with <Kbd>Esc</Kbd>.
		Press <Kbd>Q</Kbd> for smart snapping or hold <Kbd>Alt</Kbd> during a drag to bypass it.
		In Select, <Kbd>Alt</Kbd> + click samples a colour. Drag with <Kbd>Alt</Kbd> to measure.
	</p>
</div>

<style>
	.glide {
		flex-wrap: wrap;
		gap: 8px 16px;
	}
	.glide :global(.range-control) {
		flex: 1 1 140px;
		max-width: 240px;
	}
	.group-box p {
		max-width: 60ch;
		line-height: 1.65;
		padding-bottom: 16px;
	}
	.setting :global(label) {
		cursor: pointer;
		font-weight: 580;
	}
	.setting :global(svg) {
		color: var(--iris);
	}
	.group-box :global(kbd) {
		color: var(--ink);
		background: var(--well);
		border: 1px solid var(--edge2);
		font-size: 11px;
	}
</style>
