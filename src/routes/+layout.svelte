<script lang="ts">
	import { titlePrefix } from '#lib/client/channel.js';
	import { interfaceMotion, prepareMotion, stopMotion } from '#lib/client/ui-motion.js';
	import { prefersReducedMotion } from 'svelte/motion';
	import './layout.css';
	import './room.css';
	import { onMount } from 'svelte';
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { app, prefs, settings, usePreferences } from '#lib/client/state.svelte.js';
	import { settingsPanel } from '#lib/client/settings-panel.js';
	import { typing } from '#lib/client/util.js';
	import Prompts from '#lib/components/app/Prompts.svelte';
	import { toast } from 'svelte-sonner';
	function unavailable(_node: HTMLElement) {
		app.localRequest = null;
		app.dialog = null;
		toast.error('This panel could not load. Refresh and try again.');
	}
	let { children, data } = $props();
	onMount(() => usePreferences(data.library, data.role === 'owner'));
	onMount(interfaceMotion);
	$effect(() => {
		if (!prefs.motion || prefersReducedMotion.current) stopMotion();
		else void prepareMotion();
	});
	function help(e: KeyboardEvent) {
		if (e.key !== '?' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented ||
			e.isComposing || typing(e) || app.dialog || app.localRequest || document.querySelector('[role="dialog"], [role="alertdialog"]') ||
			location.pathname === '/whats-new') return;
		e.preventDefault();
		settings('help');
	}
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

<svelte:window onkeydown={help} />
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
		{#await settingsPanel() then { default: Settings }}
			<Settings owner={data.role === 'owner'} version={data.version} />
		{:catch}
			<span hidden use:unavailable></span>
		{/await}
	{/if}
	{#if data.role === 'owner' && app.localRequest}
		{#await import('#lib/components/app/LocalMedia.svelte') then { default: LocalMedia }}
			<LocalMedia request={app.localRequest} />
		{:catch}
			<span hidden use:unavailable></span>
		{/await}
	{/if}
	<Prompts />
</Tooltip.Provider>
