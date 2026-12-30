<script lang="ts">
	import { titlePrefix } from '#lib/client/channel.js';
	import Brand from '#lib/components/app/Brand.svelte';
	import HelpCenter from '#lib/components/app/HelpCenter.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import Back from '@lucide/svelte/icons/arrow-left';
	let { data } = $props();
</script>

<svelte:head><title>{titlePrefix}Video guide · Review Room</title></svelte:head>

<main>
	<header>
		<Brand />
		<Button size="sm" variant="ghost" href={data.from}>
			<Back />{data.from.includes('/a/')
				? 'Back to review'
				: data.from === '/'
					? 'Open library'
					: 'Back to project'}
		</Button>
	</header>
	<section>
		<HelpCenter owner={data.role === 'owner'} version={data.version} />
	</section>
</main>

<style>
	main {
		height: calc(100dvh * var(--display-scale, 1));
		overflow: auto;
		padding: 0 14px 24px;
	}
	header,
	section {
		max-width: 900px;
		margin-inline: auto;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18px 0;
		margin-bottom: clamp(12px, calc(4vh * var(--display-scale, 1)), 36px);
		border-bottom: 1px solid var(--edge);
	}
	section {
		max-width: clamp(600px, calc((calc(100dvh * var(--display-scale, 1)) - 315px) * 1.7778), 900px);
	}
	@media (max-width: 440px) {
		header :global(.wordmark > span:last-child) {
			display: none;
		}
	}
</style>
