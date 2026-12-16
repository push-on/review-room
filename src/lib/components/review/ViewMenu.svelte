<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import Choice from '../app/Choice.svelte';
	import { panelOptions } from '#lib/client/options.js';
	import Menu from '../app/Menu.svelte';
	import GuideTool from './GuideTool.svelte';
	import type { Review } from '#lib/client/review.svelte.js';
	import { panels, panelNames, prefs, settings, resetLayout } from '#lib/client/state.svelte.js';
	import Sliders from '@lucide/svelte/icons/panels-top-left';
	import Focus from '@lucide/svelte/icons/scan';
	import Expand from '@lucide/svelte/icons/maximize';
	import Reset from '@lucide/svelte/icons/rotate-ccw';
	import Gear from '@lucide/svelte/icons/settings-2';
	import Info from '@lucide/svelte/icons/info';
	import Link from '@lucide/svelte/icons/link-2';
	import Keyboard from '@lucide/svelte/icons/keyboard';
	import Flask from '@lucide/svelte/icons/flask-conical';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import { lab } from '#lib/client/channel.js';
	import Message from '@lucide/svelte/icons/message-square';
	import X from '@lucide/svelte/icons/x';
	let { r }: { r: Review } = $props();
	let keys = $state(false);
</script>

<Menu label="View and settings" class="icon" width={304} active={r.inspecting && !r.visible('tools')}>
	{#snippet trigger()}<Sliders />{/snippet}
	{#snippet children(close)}
		{#if keys}
			<Button size="room" variant="ghost" class="menu-item" onclick={() => (keys = false)}>
				<X />Keyboard shortcuts
			</Button>
			{#if !r.audio}
				<div class="line">Pan / zoom tool<Kbd>H / Z</Kbd></div>
				{#if lab}<div class="line">Straight pen stroke<Kbd>Ctrl + drag</Kbd></div>{/if}
				{#if lab && prefs.labBrush}
					<div class="line">Brush size<Kbd>{prefs.labSizeKey} + drag</Kbd></div>
					<div class="line">Step brush size<Kbd>Alt + [ / ]</Kbd></div>
				{/if}
				{#if r.aids}
					<div class="line">Smart snapping<Kbd>Q</Kbd></div>
					<div class="line">Bypass while dragging<Kbd>Alt</Kbd></div>
					<div class="line">Cycle guides<Kbd>⇧ G</Kbd></div>
					<div class="line">Grayscale<Kbd>⇧ D</Kbd></div>
					<div class="line">Colour in Select<Kbd>Alt + click</Kbd></div>
					<div class="line">Measure in Select<Kbd>Alt + drag</Kbd></div>
				{/if}
			{/if}
			{#each Object.entries( { 'Write a note': 'C', 'Previous / next version': '[   ]', 'Previous / next open note': 'Shift + [ / ]', 'Play / pause': 'Space', 'Reverse / pause / play': 'J K L', 'Step or nudge': '← → ↑ ↓', 'Range in / out': 'I / O', 'Fit / 100%': '0 / 1', Zoom: '− / +', 'Quick A/B': 'S', 'Show marks': 'M', 'Undo / redo': '⌘/Ctrl (⇧) Z', 'Mute / unmute': '⇧ M', 'Theater mode': '⇧ T', Fullscreen: 'F', 'Focus mode': '\\', 'Cancel gesture': 'Esc' } ) as [label, key]}
				<div class="line">{label}<Kbd>{key}</Kbd></div>
			{/each}
		{:else}
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					close();
					r.focus = !r.focus;
				}}
			>
				<Focus />{r.focus ? 'Exit focus' : 'Focus mode'}<span class="spacer"></span><Kbd>\</Kbd>
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					close();
					void r.fullscreen();
				}}
			>
				<Expand />{r.full ? 'Exit fullscreen' : 'Fullscreen'}<span class="spacer"></span><Kbd>F</Kbd>
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					close();
					void r.copy();
				}}
			>
				<Link />Copy view link
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					close();
					r.open('details');
				}}
			>
				<Info />Details & downloads
			</Button>
			{#if r.queueItems.length}<Button
					size="room"
					variant="ghost"
					class="menu-item"
					onclick={() => {
						close();
						r.navigateQueue(1);
					}}
				>
					<Message />Next open note<span class="spacer"></span>{r.queueItems.length}
				</Button>{/if}
			{#if r.aids && !r.visible('tools')}
				<Separator class="hr" />
				<div class="line"><GuideTool {r} horizontal /></div>
			{/if}
			{#if r.inspecting}
				<Button size="room" variant="ghost" class="menu-item" onclick={() => { r.clearAids(); close(); }}>
					<EyeOff />Clear review aids<span class="spacer"></span><Kbd>Esc</Kbd>
				</Button>
			{/if}
			<Separator class="hr"></Separator><span class="kicker">Panels</span>
			{#each panels as panel}
				<Label class="line">
					{panelNames[panel]}
					<Choice
						label={panelNames[panel] + ' visibility'}
						options={panelOptions(panel)}
						bind:value={r.layout[panel]}
					/>
				</Label>
			{/each}
			<Label class="menu-item"><Checkbox bind:checked={prefs.autoHide} />Auto-hide controls</Label>
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					resetLayout();
					r.focus = false;
					close();
				}}
			>
				<Reset />Reset layout
			</Button>
			<Separator class="hr"></Separator>
			{#if lab}
				<Button
					size="room"
					variant="ghost"
					class="menu-item"
					aria-haspopup="dialog"
					onclick={() => {
						close();
						settings('lab');
					}}
				>
					<Flask />Experiments
				</Button>
			{/if}
			<Button size="room" variant="ghost" class="menu-item" onclick={() => (keys = true)}>
				<Keyboard />Keyboard shortcuts
			</Button>
			<Button
				size="room"
				variant="ghost"
				class="menu-item"
				onclick={() => {
					close();
					settings();
				}}
			>
				<Gear />Settings
			</Button>
		{/if}
	{/snippet}
</Menu>

<style>
	.line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
		padding: 4px 9px;
		line-height: 1.25;
		font-size: 13px;
		min-height: 30px;
	}
	:global(kbd) {
		font-size: 11px;
		color: var(--second);
	}
	:global(.pop .pick) {
		min-height: 30px;
		padding: 4px 8px;
		font-size: 12px;
	}
	@media (max-width: 767px) {
		:global(.pop .pick) {
			min-height: 44px;
		}
	}
</style>
