<script lang="ts">
	import ControlHint from '../ui/tooltip/control-hint.svelte';
	import { badge, channel, lab } from '#lib/client/channel.js';
	let { compact = false }: { compact?: boolean } = $props();
</script>

<ControlHint attributes={{ title: channel ? 'Review Room · ' + channel + ' library' : 'Review Room library' }}>
	{#snippet render(attributes)}
		<a class="wordmark" class:compact href="/" {...attributes} aria-label={lab ? 'Review Room experimental library' : 'Review Room library'}>
			<img src="/icon.svg" alt="" width="30" height="30" />
			{#if badge}<span class="dev" class:lab aria-hidden="true">{badge}</span>{/if}
			{#if !compact}<span>Review Room</span>{/if}
		</a>
	{/snippet}
</ControlHint>

<style>
	.wordmark {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 10px;
		white-space: nowrap;
		letter-spacing: -0.055em;
		font-size: 18px;
		line-height: 1;
		font-weight: 690;
		color: var(--ink);
		flex-shrink: 0;
	}
	.dev {
		position: absolute;
		left: -2px;
		bottom: -4px;
		background: var(--note-color);
		color: var(--paper);
		font-size: 9px;
		font-weight: 780;
		letter-spacing: 0.04em;
		line-height: 13px;
		border-radius: 4px;
		padding: 0 4px;
	}
	.dev.lab {
		background: #c4b5fd;
		color: #25154b;
	}
	img {
		border-radius: 24%;
		box-shadow: 0 3px 7px #02032215;
	}
	.compact img {
		width: 26px;
	}
</style>
