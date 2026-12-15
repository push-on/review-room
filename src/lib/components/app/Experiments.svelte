<script lang="ts">
	import { prefs } from '#lib/client/state.svelte.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Keyboard from '@lucide/svelte/icons/keyboard';
	import Mouse from '@lucide/svelte/icons/mouse-pointer-click';
	import Tools from '@lucide/svelte/icons/shapes';
</script>

<h2>Experiments</h2>
<p class="fine">Try an idea in this browser. Your development and working libraries stay separate.</p>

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
	<p class="fine" id="lab-groups-hint">Click a corner, hold or right-click a tool to see its alternatives.</p>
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
