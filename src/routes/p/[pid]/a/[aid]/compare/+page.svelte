<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import Transport from '#lib/components/review/Transport.svelte';
	import { app } from '#lib/client/state.svelte.js';
	import { media } from '#lib/client/util.js';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';

	let { data } = $props();
	const project = $derived(data.project);
	const asset = $derived(project.assets.find((a) => a.id === data.aid)!);
	const vs = $derived(asset.versions);
	const L = $derived(vs.find((v) => v.n === Number(page.url.searchParams.get('l'))) ?? vs[0]);
	const R = $derived(vs.find((v) => v.n === Number(page.url.searchParams.get('r'))) ?? vs[vs.length - 1]);
	const fps = $derived(asset.fps || R.fps || 30);
	$effect(() => {
		app.crumbs = [{ label: project.title, href: `/p/${project.id}` }, { label: asset.title, href: `/p/${project.id}/a/${asset.id}?v=${R.n}` }, { label: 'Compare' }];
	});

	let vl = $state<HTMLVideoElement>(), vr = $state<HTMLVideoElement>();
	let box = $state<HTMLDivElement>();
	let bw = $state(0), bh = $state(0), dims = $state<[number, number][]>([[16, 9], [16, 9]]);
	let time = $state(0), paused = $state(true), muted = $state(false);
	let sound = $state<'l' | 'r'>('r');
	const fit = (i: number) => {
		const [w, h] = dims[i], W = (bw - 24 - 12) / 2, s = Math.max(0.01, Math.min(W / w, (bh - 24) / h));
		return `width:${Math.floor(w * s)}px;height:${Math.floor(h * s)}px`;
	};
	$effect(() => {
		if (!vl || !vr) return;
		vl.muted = muted || sound !== 'l';
		vr.muted = muted || sound !== 'r';
	});
	// keep the left video locked to the right one while playing
	$effect(() => {
		void time;
		if (vl && vr && !paused && Math.abs(vl.currentTime - vr.currentTime) > 1.5 / fps && vl.currentTime < (vl.duration || 0) - 0.05) vl.currentTime = vr.currentTime;
	});
	const go = (l: number, r: number) => goto(`?l=${l}&r=${r}`, { replaceState: true });
</script>

<div class="flex h-full min-h-0 flex-col">
	<div class="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
		<Button size="icon-sm" variant="ghost" href="/p/{project.id}/a/{asset.id}?v={R.n}" title="Back to the player"><ArrowLeftIcon /></Button>
		<h2 class="truncate font-semibold">{asset.title}</h2>
		{#each [['l', L.n], ['r', R.n]] as [side, n], i (side)}
			{#if i}<span class="text-muted-foreground text-sm">vs</span>{/if}
			<Select.Root type="single" value={String(n)} onValueChange={(v) => (side === 'l' ? go(+v, R.n) : go(L.n, +v))}>
				<Select.Trigger size="sm">v{n}</Select.Trigger>
				<Select.Content>{#each vs as v (v.n)}<Select.Item value={String(v.n)} label="v{v.n}">v{v.n}</Select.Item>{/each}</Select.Content>
			</Select.Root>
		{/each}
		<span class="flex-1"></span>
		<span class="text-muted-foreground text-xs">Both play in sync. Sound comes from the side you pick.</span>
	</div>
	<div bind:this={box} bind:clientWidth={bw} bind:clientHeight={bh} class="flex min-h-0 flex-1 items-center justify-center gap-3 bg-black p-3">
		{#key `${L.n}-${R.n}`}
			{#each [L, R] as v, i (i)}
				<div class="relative bg-black" style={fit(i)}>
					<Badge variant="secondary" class="absolute top-2 left-2 z-10">v{v.n}</Badge>
					{#if i === 0}
						<!-- svelte-ignore a11y_media_has_caption -->
						<video bind:this={vl} class="size-full" src={media(project.id, asset.id, v.file)} playsinline preload="auto" onloadedmetadata={(e) => (dims[0] = [e.currentTarget.videoWidth, e.currentTarget.videoHeight])}></video>
					{:else}
						<!-- svelte-ignore a11y_media_has_caption -->
						<video bind:this={vr} class="size-full" src={media(project.id, asset.id, v.file)} playsinline preload="auto" onloadedmetadata={(e) => (dims[1] = [e.currentTarget.videoWidth, e.currentTarget.videoHeight])}></video>
					{/if}
				</div>
			{/each}
		{/key}
	</div>
	{#if vl && vr}
		<Transport videos={[vr, vl]} {fps} duration={Math.max(L.dur || 0, R.dur || 0)} bind:time bind:paused bind:muted fullscreenEl={box}>
			{#snippet extra()}
				<Select.Root type="single" bind:value={sound}>
					<Select.Trigger size="sm" title="Sound from">Sound: v{sound === 'l' ? L.n : R.n}</Select.Trigger>
					<Select.Content>
						<Select.Item value="l" label="v{L.n}">Sound: v{L.n}</Select.Item>
						<Select.Item value="r" label="v{R.n}">Sound: v{R.n}</Select.Item>
					</Select.Content>
				</Select.Root>
			{/snippet}
		</Transport>
	{/if}
</div>
