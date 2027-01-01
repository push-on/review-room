<script lang="ts">
	import { dragReference } from '#lib/client/reference-drop.js';
	import ControlHint from '../ui/tooltip/control-hint.svelte';
	import MediaIcon from '../app/MediaIcon.svelte';
	import FileActions from '../app/FileActions.svelte';
	import * as Context from '#lib/components/ui/context-menu/index.js';
	import Comment from '@lucide/svelte/icons/message-square';
	import { kindOf } from '#lib/types.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { type Review } from '#lib/client/review.svelte.js';
	import { thumbnail } from '#lib/history.js';
	import { app, prefs } from '#lib/client/state.svelte.js';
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
		if (!el || !strip) return;
		if (app.device === 'narrow') strip.scrollLeft = el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
		else strip.scrollTop = el.offsetTop - (strip.clientHeight - el.offsetHeight) / 2;
	});
</script>

<div class="rack">
	<div class="actions">
		<strong>Filmstrip</strong>
		<span class="fine mono">{r.project.assets.length}</span>
		<PinToggle panel="filmstrip" />
		<Button
			size="room"
			variant="ghost"
			class="icon small"
			title="Close filmstrip"
			aria-label="Close filmstrip"
			onclick={() => r.toggle('filmstrip', false)}
		>
			<X />
		</Button>
	</div>
	<div
		class="strip"
		bind:this={strip}
		onwheel={(e) => {
			if (app.device === 'narrow' && e.deltaY && strip && strip.scrollWidth > strip.clientWidth) {
				strip.scrollLeft += e.deltaY;
				e.preventDefault();
			}
		}}
	>
		{#each r.project.assets as a (a.id)}
			{@const v = a.id === r.aid ? r.version : a.versions.at(-1)!}
			{@const duration = !still(v) && v.dur ? ' · ' + clock(v.dur) : ''}
			<Context.Root>
				<Context.Trigger class="contents" disabled={!prefs.labContext}>
					<ControlHint attributes={{ title: a.title }}>
						{#snippet render(attributes)}
							<a
								draggable={a.id !== r.aid && !v.unavailable && v.kind !== 'audio'}
								ondragstart={(event) => dragReference(event, r.pid, a.id + ':' + v.n)}
								aria-current={a.id === r.aid ? 'page' : undefined}
								href={'/p/' + r.pid + '/a/' + a.id + '?v=' + v.n}
								{...attributes}
								aria-label={a.title + ' v' + v.n + duration}
							>
								<span class="thumb">
									{#if v.poster && !v.unavailable}<img
											loading="lazy" draggable="false"
											decoding="async"
											style:background={still(v) ? prefs.background : undefined}
											src={media(r.pid, a.id, thumbnail(v))}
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
						{/snippet}
					</ControlHint>
				</Context.Trigger>
				{#if prefs.labContext}
					<Context.Content class="pop room-context" collisionPadding={8} preventScroll={false}>
						<FileActions pid={r.pid} aid={a.id} {v} owner={r.owner} heading />
					</Context.Content>
				{/if}
			</Context.Root>
		{/each}
	</div>
</div>

<style>
	.rack,
	.actions,
	.strip,
	a,
	.thumb {
		display: flex;
		align-items: center;
		min-width: 0;
		gap: 8px;
	}
	.rack {
		height: 100%;
		flex-direction: column;
		align-items: stretch;
		gap: 0;
	}
	.actions {
		padding: 7px 8px 7px 13px;
		border-bottom: 1px solid var(--edge);
		gap: 4px;
	}
	.actions strong {
		font-size: 13px;
	}
	.actions .fine {
		margin-inline: 3px auto;
	}
	.strip {
		position: relative;
		flex-direction: column;
		align-items: stretch;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;
		flex: 1;
		min-height: 0;
		scrollbar-width: thin;
		padding: 7px;
		gap: 3px;
	}
	a {
		border: 1px solid transparent;
		border-radius: 6px;
		padding: 6px;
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
		flex: none;
		height: 40px;
		width: 60px;
		background: var(--well);
		justify-content: center;
		border-radius: 4px;
		color: var(--iris);
		overflow: hidden;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.text {
		min-width: 0;
	}
	.text strong {
		display: block;
		font-size: 12px;
		font-weight: 550;
		padding-bottom: 4px;
	}
	.fine {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 10px;
	}
	@media (min-width: 768px) and (max-width: 1150px) {
		.thumb {
			height: 32px;
			width: 46px;
		}
	}
	@container filmstrip (width < 160px) {
		.actions {
			justify-content: center;
			padding: 4px 0;
			gap: 2px;
		}
		.actions strong,
		.actions .fine,
		.text {
			display: none;
		}
		.thumb {
			width: 100%;
			height: 44px;
		}
	}
	@media (max-width: 767px) {
		.rack,
		.strip {
			flex-direction: row;
			align-items: center;
			gap: 4px;
		}
		.rack {
			height: auto;
			padding: 3px 6px;
		}
		.strip {
			padding: 1px;
			overflow-x: auto;
			overflow-y: hidden;
			scrollbar-width: none;
		}
		.actions {
			order: 1;
			padding: 0;
			border: none;
		}
		.actions strong,
		.actions .fine,
		.text {
			display: none;
		}
		a {
			padding: 3px;
		}
		.thumb {
			height: 36px;
			width: 58px;
		}
	}
</style>
