<script lang="ts">
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { goto } from '$app/navigation';
	import { Button } from '#lib/components/ui/button/index.js';
	import Play from '@lucide/svelte/icons/circle-play';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Keyboard from '@lucide/svelte/icons/keyboard';
	import Mouse from '@lucide/svelte/icons/mouse-pointer-click';
	import Tools from '@lucide/svelte/icons/shapes';
	import Zoom from '@lucide/svelte/icons/zoom-in';
	import Hand from '@lucide/svelte/icons/hand';
	import Dials from '@lucide/svelte/icons/sliders-horizontal';
	import Brush from '@lucide/svelte/icons/brush';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import Range from './Range.svelte';
	import Choice from './Choice.svelte';
	function tour() {
		app.dialog = app.destination = null;
		void goto('/lab?from=' + encodeURIComponent(location.pathname + location.search));
	}
</script>

<h2>Experiments</h2>
<Button variant="ghost" size="room" class="btn" onclick={tour}><Play />Show me what's new</Button>
<p class="fine">Changes here only affect this browser in Lab.</p>

<div class="group-box">
	<div class="setting">
		<Label for="lab-travel"><Play size={17} />Open from card</Label>
		<Switch id="lab-travel" aria-label="Open from card" bind:checked={prefs.labTravel} />
	</div>
	<p class="fine">Open a review and go back to its card. Your search, filters and place in the list stay put.</p>
	<Button size="room" variant="secondary" class="btn" disabled={!prefs.labTravel || !prefs.motion}
		onclick={() => { app.tuningMotion = !app.tuningMotion; app.dialog = null; }}>
		<Dials />{app.tuningMotion ? 'Hide motion controls' : 'Tune motion'}
	</Button>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-hide-paused"><Play size={17} />Hide controls on pause</Label>
		<Switch id="lab-hide-paused" aria-label="Hide controls on pause" bind:checked={prefs.labHidePaused} />
	</div>
	<p class="fine">Move the pointer or press Tab to bring them back. Pinned controls stay visible.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-smooth"><Zoom size={17} />Smooth zoom</Label>
		<Switch id="lab-smooth" aria-label="Smooth zoom" aria-describedby="lab-smooth-hint" bind:checked={prefs.labSmoothZoom} />
	</div>
	<p class="fine" id="lab-smooth-hint">Scroll over a detail to zoom around it. Use <Kbd>+</Kbd> and <Kbd>−</Kbd> to zoom from the centre.</p>
	<div class="setting">
		<Label for="lab-flick"><Hand size={17} />Flick panning</Label>
		<Switch id="lab-flick" aria-label="Flick panning" aria-describedby="lab-flick-hint" bind:checked={prefs.labFlickPan} />
	</div>
	<p class="fine" id="lab-flick-hint">Flick with the middle button. Pause before release for precision. Click or press <Kbd>Esc</Kbd> to stop.</p>
	{#if prefs.labFlickPan}
		<div class="setting glide">
			<span>Glide distance</span>
			<Range label="Glide distance" min={60} max={140} step={5} bind:value={prefs.labGlide} format={(n) => n + '%'} />
		</div>
	{/if}
	<p class="fine">Both follow your app and system motion settings.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-brush"><Brush size={17} />Brush preview &amp; sizing</Label>
		<Switch id="lab-brush" aria-label="Brush preview and sizing" aria-describedby="lab-brush-hint" bind:checked={prefs.labBrush} />
	</div>
	<p class="fine" id="lab-brush-hint">
		Use Pen <Kbd>B</Kbd>, Highlighter <Kbd>U</Kbd> or Stroke eraser <Kbd>X</Kbd>.
		Drag left to shrink or right to grow. <Kbd>Esc</Kbd> cancels.
	</p>
	{#if prefs.labBrush}
		<div class="setting">
			<span>Resize brush</span>
			<Choice label="Resize brush" options={[['Shift', 'Shift + drag'], ['Alt', 'Alt + drag']]}
				bind:value={prefs.labSizeKey} />
		</div>
		<p class="fine"><Kbd>Alt</Kbd> + <Kbd>[</Kbd> or <Kbd>]</Kbd> adjusts one step. Add Shift for five.</p>
	{/if}
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-aids"><Grid size={17} />Review aids</Label>
		<Switch id="lab-aids" aria-label="Review aids" aria-describedby="lab-aids-hint" bind:checked={prefs.labAids} />
	</div>
	<p class="fine" id="lab-aids-hint">
		Click Rulers, then drag down from the top bar or right from the left bar to add a guide. Hover Safe zones for Social - Vertical posts and Social ads. Cycle grids with <Kbd>⇧ G</Kbd>, check grayscale with <Kbd>⇧ D</Kbd>
		and clear with <Kbd>Esc</Kbd>.
		Press <Kbd>Q</Kbd> for smart snapping or hold <Kbd>Alt</Kbd> during a drag to bypass it.
		In Select, <Kbd>Alt</Kbd> + click samples a colour. Drag with <Kbd>Alt</Kbd> to measure.
	</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-context"><Mouse size={17} />Contextual menus</Label>
		<Switch id="lab-context" aria-label="Contextual menus" aria-describedby="lab-context-hint" bind:checked={prefs.labContext} />
	</div>
	<p class="fine" id="lab-context-hint">Right-click to find a file, copy its path or change a brush, line or text style.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-groups"><Tools size={17} />Grouped drawing tools</Label>
		<Switch id="lab-groups" aria-label="Grouped drawing tools" aria-describedby="lab-groups-hint" bind:checked={prefs.labGroups} />
	</div>
	<p class="fine" id="lab-groups-hint">Click or hover over Pen for Highlighter, Arrow or Line. Use <Kbd>Ctrl</Kbd> + drag for a straight pen stroke.</p>
</div>

<div class="group-box">
	<div class="setting">
		<Label for="lab-tool-keys"><Keyboard size={17} />Drawing tool shortcuts</Label>
		<Switch
			id="lab-tool-keys"
			aria-label="Drawing tool shortcuts"
			aria-describedby="lab-tool-keys-description"
			bind:checked={prefs.labToolKeys}
		/>
	</div>
	<p class="fine" id="lab-tool-keys-description">
		Show a key beside each drawing tool on images and videos. Try <Kbd>B</Kbd> for Pen,
		<Kbd>A</Kbd> for Arrow and <Kbd>V</Kbd> for Select.
	</p>
</div>
<p class="fine" role="status">
	{prefs.labToolKeys
		? 'Shortcut labels are on. Turn them off to compare with the original toolbar.'
		: 'Using the original icon-only toolbar.'}
</p>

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
