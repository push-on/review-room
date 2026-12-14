<script lang="ts">
	let { compact = false }: { compact?: boolean } = $props();
</script>

<a class="wordmark" class:compact href="/" aria-label="Review Room library" title="Review Room">
	<img src="/icon.svg" alt="" width="30" height="30" />
	{#if !compact}<span>Review Room</span>{/if}
</a>

<style>
	.wordmark {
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
	img {
		border-radius: 24%;
		box-shadow: 0 3px 7px #02032215;
	}
	.compact img {
		width: 26px;
	}
</style>
