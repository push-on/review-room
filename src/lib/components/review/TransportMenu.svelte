<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import { prefs, settings, togglePin } from '#lib/client/state.svelte.js';
	import { speedOptions } from '#lib/client/options.js';
	import Play from '@lucide/svelte/icons/play';
	import Pause from '@lucide/svelte/icons/pause';
	import Mute from '@lucide/svelte/icons/volume-x';
	import Sound from '@lucide/svelte/icons/volume-2';
	import Wave from '@lucide/svelte/icons/audio-lines';
	import Settings from '@lucide/svelte/icons/settings';
	import Speed from '@lucide/svelte/icons/gauge';
	import Repeat from '@lucide/svelte/icons/repeat';
	import Pin from '@lucide/svelte/icons/pin';
	import Unpin from '@lucide/svelte/icons/pin-off';
	import Note from '@lucide/svelte/icons/message-square-plus';
	import Fit from '@lucide/svelte/icons/scan';
	import Native from '@lucide/svelte/icons/scan-search';
	import Frames from '@lucide/svelte/icons/gallery-horizontal';
	import Check from '@lucide/svelte/icons/check';
	import Focus from '@lucide/svelte/icons/scan-eye';
	import Info from '@lucide/svelte/icons/info';
	let { r }: { r: Review } = $props();
	const p = $derived(r.player);
	const pin = $derived(r.layout.transport === 'pinned');
	const muted = $derived(prefs.muted || !prefs.volume);
</script>

<Menu.Content class="pop room-context" preventScroll={false} collisionPadding={8}>
	{#if r.still}
		<Menu.Item onSelect={() => r.fit()}><Fit />Fit to window<Menu.Shortcut>0</Menu.Shortcut></Menu.Item>
		<Menu.Item onSelect={() => r.native()}><Native />Actual size<Menu.Shortcut>1</Menu.Shortcut></Menu.Item>
	{:else}
		<Menu.Item onSelect={() => p.toggle()}>
			{#if p.playing}<Pause />Pause{:else}<Play />Play{/if}<Menu.Shortcut>Space</Menu.Shortcut>
		</Menu.Item>
		<Menu.Item
			onSelect={() => {
				prefs.muted = !muted;
				if (!prefs.volume) prefs.volume = 60;
			}}
		>
			{#if muted}<Sound />Unmute{:else}<Mute />Mute{/if}<Menu.Shortcut>⇧ M</Menu.Shortcut>
		</Menu.Item>
		<Menu.Sub>
			<Menu.SubTrigger><Speed />Playback speed</Menu.SubTrigger>
			<Menu.SubContent class="pop room-context speeds">
				{#each speedOptions as [speed, name]}
					<Menu.Item onSelect={() => (prefs.rate = speed)}>
						{name}{#if prefs.rate === speed}<Check />{/if}
					</Menu.Item>
				{/each}
			</Menu.SubContent>
		</Menu.Sub>
		<Menu.Item onSelect={() => (p.loop = !p.loop)}>
			<Repeat />{p.loop ? 'Stop looping' : p.valid ? 'Loop selection' : 'Loop track'}
		</Menu.Item>
		{#if !r.audio && !r.cinema}<Menu.Item onSelect={() => (prefs.wave = !prefs.wave)}>
				<Wave />{prefs.wave ? 'Hide waveform' : 'Show waveform'}
			</Menu.Item>{/if}
	{/if}
	<Menu.Separator />
	{#if !r.noteOnRail}
		<Menu.Item onSelect={() => r.write()}><Note />Add note<Menu.Shortcut>C</Menu.Shortcut></Menu.Item>
	{/if}
	{#if !r.cinema}
		<Menu.Item onSelect={() => r.toggle('filmstrip', !r.visible('filmstrip'))}>
			<Frames />{r.visible('filmstrip') ? 'Hide filmstrip' : 'Show filmstrip'}
		</Menu.Item>
		<Menu.Item onSelect={() => togglePin('transport')}>
			{#if pin}<Unpin />Unpin controls{:else}<Pin />Pin controls{/if}
		</Menu.Item>
		<Menu.Item onSelect={() => (r.focus = !r.focus)}>
			<Focus />{r.focus ? 'Exit focus' : 'Focus mode'}<Menu.Shortcut>\</Menu.Shortcut>
		</Menu.Item>
	{/if}
	<Menu.Separator />
	<Menu.Item onSelect={() => r.open('details')}><Info />Details</Menu.Item>
	<Menu.Item onSelect={() => settings('playback')}><Settings />Review preferences</Menu.Item>
</Menu.Content>

<style>
	:global(.room-context.speeds) {
		width: 120px;
	}
</style>
