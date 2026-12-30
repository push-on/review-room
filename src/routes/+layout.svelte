<script lang="ts">
	import IconContext from 'phosphor-svelte/lib/IconContext';
	import { onNavigate } from '$app/navigation';
	import { navigateReview, stopTravel, watchTravel } from '#lib/client/review-motion.js';
	import { lab, titlePrefix } from '#lib/client/channel.js';
	import { interfaceMotion, prepareMotion, stopMotion } from '#lib/client/ui-motion.js';
	import { prefersReducedMotion } from 'svelte/motion';
	import './layout.css';
	import './room.css';
	import { mountDisplay } from '#lib/client/display-scale.js';
	import { onMount } from 'svelte';
	import { ModeWatcher } from 'mode-watcher';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { app, prefs, settings, usePreferences } from '#lib/client/state.svelte.js';
	import { settingsPanel } from '#lib/client/settings-panel.js';
	import { typing } from '#lib/client/util.js';
	import Prompts from '#lib/components/app/Prompts.svelte';
	import { notice, toast } from '#lib/client/notices.js';
	function unavailable(_node: HTMLElement) {
		app.localRequest = null;
		app.tuningMotion = false;
		app.dialog = null;
		toast.error('This panel could not load. Refresh and try again.');
	}
	let { children, data } = $props();
	$effect.pre(mountDisplay);
	onMount(() => usePreferences(data.library, data.role === 'owner'));
	onMount(interfaceMotion);
	const motionDials = import.meta.env.MODE === 'experimental' ? () => import('#lib/components/app/MotionDials.svelte') : null;
	if (lab) {
		onNavigate(navigateReview);
		onMount(watchTravel);
	}
	$effect(() => {
		if (lab && (!prefs.motion || !prefs.labTravel || prefersReducedMotion.current)) stopTravel();
	});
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
	<meta name="theme-color" content="#141414" />
</svelte:head>

<ModeWatcher defaultMode="dark" />
<span class="sr-only" role="status" aria-live="polite" aria-atomic="true">
	{#if $notice}{$notice.message} {$notice.description || ''} {$notice.action?.label || ''}{/if}
</span>
<IconContext values={{ weight: 'fill', size: 16 }}>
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
	{#if lab && motionDials && data.role === 'owner' && app.tuningMotion}
		{#await motionDials() then { default: MotionDials }}
			<MotionDials />
		{:catch}
			<span hidden use:unavailable></span>
		{/await}
	{/if}
	<Prompts />
</Tooltip.Provider>
</IconContext>

<style>
	:global(html[data-review-return] [data-slot="tooltip-content"]) { visibility: hidden; }
	:global([data-review-flight]) { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 45; contain: strict; }
	:global([data-review-flight] > :first-child) { position: absolute; inset: 0; background: var(--paper); }
	:global(.review-bridge) { position: absolute; inset: 0 auto auto 0; overflow: hidden; transform-origin: 0 0; }
	:global(.review-bridge > img) {
		position: absolute; width: 100%; height: 100%; max-width: none; max-height: none;
		left: 50%; top: 50%; transform: translate(-50%,-50%);
	}
	:global(.review-bridge.review-wave) { display: grid; place-items: center; background: linear-gradient(125deg,#343434,#212121); }
	:global(.review-wave svg) { width: 100%; height: 68%; stroke: var(--iris); stroke-linecap: round; stroke-width: 1.1; }
</style>
