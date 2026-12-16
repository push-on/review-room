<script lang="ts">
	import { untrack } from 'svelte';
	import { createDialKitController, DialRoot } from 'dialkit/svelte';
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { defaults, profile } from '#lib/client/motion-profile.js';

	// Browser preferences are authoritative. No code writer or Vite plugin.
	const seed = untrack(() => profile(prefs.labTiming));
	const controls = createDialKitController('Review motion', {
		openMs: [seed.open, 120, 480, 10],
		returnMs: [seed.back, 100, 400, 10],
		pressScale: [seed.press, .94, 1, .002],
		easeOut: [seed.ease, .45, 1, .01],
		reset: { type: 'action', label: 'Restore defaults' }
	}, {
		persist: false,
		onAction(action) {
			if (action === 'reset') controls.setValues({
				openMs: defaults.open, returnMs: defaults.back, pressScale: defaults.press, easeOut: defaults.ease
			});
		}
	});
	$effect(() => {
		const v = controls.values;
		prefs.labTiming = profile({ open: v.openMs, back: v.returnMs, press: v.pressScale, ease: v.easeOut });
	});
</script>

<DialRoot defaultOpen position="bottom-right" theme="dark" onOpenChange={(open) => {
	if (!open) app.tuningMotion = false;
}} />
