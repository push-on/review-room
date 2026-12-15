<script lang="ts">
	import { titlePrefix } from '#lib/client/channel.js';
	import './layout.css';
	import './room.css';
	import { onMount } from 'svelte';
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { app, prefs, usePreferences } from '#lib/client/state.svelte.js';
	import Prompts from '#lib/components/app/Prompts.svelte';
	import Settings from '#lib/components/app/Settings.svelte';
	let { children, data } = $props();
	onMount(() => usePreferences(data.library, data.role === 'owner'));
	$effect(() => {
		if (!app.ready) return;
		document.documentElement.dataset.accent = prefs.accent;
		document.documentElement.dataset.track = prefs.videoTrack;
		document.documentElement.classList.toggle('still-ui', !prefs.motion);
		try {
			localStorage.setItem('rr:preferences:' + app.library, JSON.stringify(prefs));
		} catch {}
	});
</script>

<svelte:head>
	<title>{titlePrefix}Review Room</title>
	<link rel="icon" href="/icon.svg" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#141416" />
</svelte:head>

<ModeWatcher defaultMode="dark" />
<Toaster position="bottom-center" richColors />
<Tooltip.Provider delayDuration={300}>
	{@render children()}
	{#if app.dialog}
		<Settings owner={data.role === 'owner'} version={data.version} />
	{/if}
	<Prompts />
</Tooltip.Provider>
