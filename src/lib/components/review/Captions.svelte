<script lang="ts">
	import { CaptionsRenderer, type ParsedCaptionsResult } from 'media-captions';
	import 'media-captions/styles/captions.css';
	import 'media-captions/styles/regions.css';
	let { data, time, raised }: { data: ParsedCaptionsResult; time: number; raised: boolean } = $props();
	let container = $state<HTMLDivElement>();
	let renderer = $state.raw<CaptionsRenderer>();
	$effect(() => {
		if (!container) return;
		const instance = new CaptionsRenderer(container);
		instance.changeTrack(data);
		renderer = instance;
		return () => instance.destroy();
	});
	$effect(() => {
		if (renderer) renderer.currentTime = time;
	});
</script>

<div part="captions" class:raised bind:this={container}></div>

<style>
	div {
		pointer-events: none;
		--cue-font-size: clamp(13px, calc(var(--overlay-height) * 0.049), 46px);
		--cue-padding-y: 0.12em;
	}
	div.raised {
		bottom: min(86px, 18%);
	}
</style>
