<script lang="ts">
	import MediaIcon from '../app/MediaIcon.svelte';
	import Comment from '@lucide/svelte/icons/message-square';
	import { kindOf } from '#lib/types.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { media, clock } from '#lib/client/util.js';
	import X from '@lucide/svelte/icons/x';
	import PinToggle from './PinToggle.svelte';
	import Music from '@lucide/svelte/icons/audio-lines';
	import Image from '@lucide/svelte/icons/image';
	import Video from '@lucide/svelte/icons/film';
	import { still } from '#lib/types.js';
	let { r }: { r: Review } = $props();
	let strip = $state<HTMLDivElement>();
	$effect(() => {
		const el = strip?.querySelector<HTMLElement>('[aria-current=page]');
		if (el && strip) strip.scrollLeft = el.offsetLeft - strip.clientWidth / 2 + el.offsetWidth / 2;
	});
</script>

<div class="rack">
	<div
		class="strip"
		bind:this={strip}
		onwheel={(e) => {
			if (e.deltaY && strip && strip.scrollWidth > strip.clientWidth) {
				strip.scrollLeft += e.deltaY;
				e.preventDefault();
			}
		}}
	>
		{#each r.project.assets as a (a.id)}
			{@const v = a.id === r.aid ? r.version : a.versions.at(-1)!}
			{@const duration = !still(v) && v.dur ? ' · ' + clock(v.dur) : ''}
			<a
				aria-current={a.id === r.aid ? 'page' : undefined}
				href={'/p/' + r.pid + '/a/' + a.id + '?v=' + v.n}
				title={a.title}
				aria-label={a.title + ' v' + v.n + duration}
			>
				<span class="thumb">
					{#if v.poster && !v.unavailable}<img
							loading="lazy"
							decoding="async"
							src={media(r.pid, a.id, v.poster)}
							alt=""
						/>
					{:else if v.kind === 'audio'}<Music />{:else if still(v)}<Image />{:else}<Video />{/if}
				</span>
				<span class="text">
					<strong class="cut">{a.title}</strong>
					<span class="fine mono">
						<MediaIcon kind={kindOf(v)} filename={v.name} small />v{v.n}{duration}{#if a.open}<Comment
								size={12}
							/>{a.open}{/if}
					</span>
				</span>
			</a>
		{/each}
	</div>
	<PinToggle panel="filmstrip" />
	{#if r.layout.filmstrip === 'auto'}<Button
			size="room"
			variant="ghost"
			class="icon small"
			aria-label="Close filmstrip"
			onclick={() => r.toggle('filmstrip', false)}
		>
			<X />
		</Button>{/if}
</div>

<style>
	.rack,
	.strip,
	a,
	.thumb {
		display: flex;
		align-items: center;
		min-width: 0;
		gap: 8px;
	}
	.rack {
		padding: 6px 10px;
		border-top: 1px solid var(--edge);
	}
	.strip {
		position: relative;
		overflow: auto;
		flex: 1;
		scrollbar-width: none;
		padding: 2px;
	}
	a {
		border: 1px solid transparent;
		border-radius: 10px;
		padding: 4px 9px 4px 4px;
		flex: none;
		line-height: 1.2;
	}
	a:hover {
		background: var(--well);
	}
	a[aria-current='page'] {
		background: var(--tint);
		border-color: color-mix(in srgb, var(--iris) 45%, transparent);
	}
	.thumb {
		height: 40px;
		width: 60px;
		background: var(--well);
		justify-content: center;
		border-radius: 6px;
		color: var(--iris);
		overflow: hidden;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	strong,
	.fine {
		font-size: 11px;
	}
	strong {
		font-weight: 570;
		max-width: 132px;
		padding-bottom: 2px;
	}
	.fine {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 10px;
	}
	@media (max-height: 820px) {
		.thumb {
			height: 32px;
			width: 50px;
		}
		.rack {
			padding: 3px 7px;
		}
	}
	@media (max-width: 767px) {
		.text {
			display: none;
		}
		.thumb {
			height: 36px;
			width: 58px;
		}
	}
</style>
