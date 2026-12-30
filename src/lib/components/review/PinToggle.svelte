<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { app, prefs, panelNames, togglePin, type Panel } from '#lib/client/state.svelte.js';
	import Pin from 'phosphor-svelte/lib/PushPinIcon';
	import Unpin from 'phosphor-svelte/lib/PushPinSlashIcon';
	let { panel, onToggle }: { panel: Panel; onToggle?: () => void } = $props();
	const fixed = $derived(prefs.layout[app.device][panel] === 'pinned');
	const label = $derived((fixed ? 'Unpin ' : 'Pin ') + panelNames[panel].toLowerCase());
</script>

<Button
	size="room"
	variant="ghost"
	class="icon small"
	title={fixed ? label + ' · Allow auto-hide' : label + ' · Keep visible'}
	aria-label={label}
	aria-pressed={fixed}
	onclick={() => { togglePin(panel); onToggle?.(); }}
>
	{#if fixed}<Unpin />{:else}<Pin />{/if}
</Button>
