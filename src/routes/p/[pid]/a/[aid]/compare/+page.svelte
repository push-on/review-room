<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import Transport, { type Marker } from '#lib/components/review/Transport.svelte';
	import ReviewStage from '#lib/components/review/ReviewStage.svelte';
	import CommentsPanel from '#lib/components/review/CommentsPanel.svelte';
	import Pickers from '#lib/components/review/Pickers.svelte';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { Composer } from '#lib/client/composer.svelte.js';
	import { media, userColor } from '#lib/client/util.js';
	import type { Comment, Project } from '#lib/types.js';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import Volume2Icon from '@lucide/svelte/icons/volume-2';

	let { data } = $props();
	// svelte-ignore state_referenced_locally
	let project = $state<Project>(data.project);
	$effect(() => {
		project = data.project;
	});
	$effect(() => subscribe(data.project.id, (p) => (project = p)));

	const asset = $derived(project.assets.find((a) => a.id === data.aid) ?? data.project.assets.find((a) => a.id === data.aid)!);
	const vs = $derived(asset.versions);
	const L = $derived(vs.find((v) => v.n === Number(page.url.searchParams.get('l'))) ?? vs[0]);
	const R = $derived(vs.find((v) => v.n === Number(page.url.searchParams.get('r'))) ?? vs[vs.length - 1]);
	const fps = $derived(asset.fps || R.fps || 30);
	$effect(() => {
		app.crumbs = [{ label: project.title, href: `/p/${project.id}` }, { label: asset.title, href: `/p/${project.id}/a/${asset.id}?v=${R.n}` }, { label: 'Compare' }];
	});

	const composer = new Composer();
	let target = $state(0); // the version new comments go on (and the side you can draw on)
	$effect(() => {
		if (target !== L.n && target !== R.n) target = R.n;
	});
	let sound = $state<'l' | 'r'>('r');
	let sel = $state<string | null>(null);
	let filter = $state<'all' | 'open' | 'resolved'>('all');
	let vl = $state<HTMLVideoElement>(), vr = $state<HTMLVideoElement>();
	let transport = $state<ReturnType<typeof Transport>>();
	let panel = $state<ReturnType<typeof CommentsPanel>>();
	let box = $state<HTMLDivElement>();
	let bw = $state(0), bh = $state(0), dims = $state<[number, number][]>([[16, 9], [16, 9]]);
	let time = $state(0), paused = $state(true);
	const fit = (i: number) => {
		const [w, h] = dims[i], W = (bw - 32 - 16) / 2, s = Math.max(0.01, Math.min(W / w, (bh - 32) / h));
		return { w: Math.floor(w * s), h: Math.floor(h * s) };
	};

	const openCounts = $derived(Object.fromEntries(vs.map((v) => [v.n, project.comments.filter((c) => c.asset === asset.id && c.v === v.n && c.status === 'open').length])));
	const byV = (n: number) => project.comments.filter((c) => c.asset === asset.id && c.v === n).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created));
	const cl = $derived(byV(L.n)), cr = $derived(byV(R.n));
	const numOf = (c: Comment) => (c.v === L.n ? cl : cr).indexOf(c) + 1;
	const markers = $derived<Marker[]>(
		[...cl, ...cr].map((c) => ({ id: c.id, t: c.t, label: String(numOf(c)), color: userColor(c.author), dim: c.status === 'resolved', title: `v${c.v} #${numOf(c)} ${c.author}: ${c.text}` }))
	);

	// keep the left video locked to the right one while playing
	$effect(() => {
		void time;
		if (vl && vr && !paused && Math.abs(vl.currentTime - vr.currentTime) > 1.5 / fps && vl.currentTime < (vl.duration || 0) - 0.05) vl.currentTime = vr.currentTime;
	});
	function setTarget(n: number) {
		if (n === target) return;
		if (composer.marking) composer.clear();
		target = n;
	}
	function select(c: Comment) {
		setTarget(c.v);
		sel = c.id;
		transport?.pause();
		transport?.seek(c.t);
		document.querySelector(`[data-comment="${c.id}"]`)?.scrollIntoView({ block: 'nearest' });
	}
	function lock() {
		if (composer.at === null) {
			transport?.pause();
			composer.at = time;
		}
		sel = null;
		if (Math.abs(time - composer.at) > 0.5 / fps) transport?.seek(composer.at);
	}
	const go = (l: number, r: number) => goto(`?l=${l}&r=${r}`, { replaceState: true });
	function keys(e: KeyboardEvent) {
		const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) (e.preventDefault(), composer.undo());
		if (typing || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=alertdialog]')) return;
		if (e.key.toLowerCase() === 'c') (e.preventDefault(), transport?.pause(), panel?.focus());
		if (e.key === 'Escape') {
			composer.tool = null;
			if (!composer.text) composer.clear();
		}
	}
</script>

<svelte:window onkeydown={keys} />

<div class="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px]">
	<section class="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3">
			<Tip text="Back to the player"><Button size="icon" variant="ghost" href="/p/{project.id}/a/{asset.id}?v={R.n}" aria-label="Back"><ArrowLeftIcon /></Button></Tip>
			<h2 class="max-w-[28%] truncate text-lg font-semibold">{asset.title}</h2>
			<Pickers kind="version" value={L.n} versions={vs} counts={openCounts} onpick={(n) => go(n, R.n)} />
			<span class="text-muted-foreground">vs</span>
			<Pickers kind="version" value={R.n} versions={vs} counts={openCounts} keys onpick={(n) => go(L.n, n)} />
			<span class="flex-1"></span>
			<span class="text-muted-foreground text-sm">Click a side to comment on it. Both play in sync.</span>
		</div>
		<div bind:this={box} bind:clientWidth={bw} bind:clientHeight={bh} class="flex min-h-0 flex-1 items-center justify-center gap-4 bg-black p-4">
			{#key `${L.n}-${R.n}`}
				{#each [L, R] as v, i (i)}
					{@const sz = fit(i)}
					{@const side = i ? 'r' : 'l'}
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
					<div class="relative transition {target === v.n ? 'outline-primary outline-2 outline-offset-4 outline' : 'opacity-80 hover:opacity-100'}" onclick={() => setTarget(v.n)}>
						{#if i === 0}
							<ReviewStage bind:video={vl} src={media(project.id, asset.id, v.file)} width={sz.w} height={sz.h} comments={cl} {numOf} {composer} active={target === v.n} {time} {paused} {fps} {sel} {filter}
								onsize={(w, h) => (dims[0] = [w, h])} ontoggle={() => transport?.toggle()} onlock={lock} onactivate={() => setTarget(v.n)}>
								{@render label(v.n, side)}
							</ReviewStage>
						{:else}
							<ReviewStage bind:video={vr} src={media(project.id, asset.id, v.file)} width={sz.w} height={sz.h} comments={cr} {numOf} {composer} active={target === v.n} {time} {paused} {fps} {sel} {filter}
								onsize={(w, h) => (dims[1] = [w, h])} ontoggle={() => transport?.toggle()} onlock={lock} onactivate={() => setTarget(v.n)}>
								{@render label(v.n, side)}
							</ReviewStage>
						{/if}
					</div>
				{/each}
			{/key}
		</div>
		{#if vl && vr}
			<Transport bind:this={transport} videos={[vr, vl]} audio={sound === 'l' ? [vl] : [vr]} {fps} duration={Math.max(L.dur || 0, R.dur || 0)} bind:time bind:paused {markers}
				onmarker={(id) => select(project.comments.find((c) => c.id === id)!)} fullscreenEl={box} />
		{/if}
	</section>

	<CommentsPanel
		bind:this={panel}
		bind:project
		bind:sel
		bind:filter
		{asset}
		scope={[L.n, R.n]}
		current={target}
		{target}
		targets={[L.n, R.n]}
		ontarget={setTarget}
		{fps}
		owner={data.role === 'owner'}
		{composer}
		{time}
		onselect={select}
		onseek={(t) => transport?.seek(t)}
		onpause={() => transport?.pause()}
	/>
</div>

{#snippet label(n: number, side: 'l' | 'r')}
	<div class="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
		<span class="rounded-md bg-black/75 px-2 py-0.5 text-sm font-bold">v{n}</span>
		<Tip text={sound === side ? 'Sound is from this side' : 'Play sound from this side'}>
			<button
				class="flex size-7 items-center justify-center rounded-md transition {sound === side ? 'bg-primary text-primary-foreground' : 'bg-black/75 text-white/60 hover:text-white'}"
				aria-label="Sound from v{n}"
				onclick={(e) => (e.stopPropagation(), (sound = side))}><Volume2Icon class="size-4" /></button
			>
		</Tip>
	</div>
{/snippet}
