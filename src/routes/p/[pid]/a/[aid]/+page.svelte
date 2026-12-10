<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import Transport, { type Marker } from '#lib/components/review/Transport.svelte';
	import ReviewStage from '#lib/components/review/ReviewStage.svelte';
	import CommentsPanel from '#lib/components/review/CommentsPanel.svelte';
	import Pickers, { STATUS_STYLE } from '#lib/components/review/Pickers.svelte';
	import { app, subscribe } from '#lib/client/state.svelte.js';
	import { Composer } from '#lib/client/composer.svelte.js';
	import { api, media, userColor } from '#lib/client/util.js';
	import type { Comment, Project, Status } from '#lib/types.js';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ColumnsIcon from '@lucide/svelte/icons/columns-2';
	import InfoIcon from '@lucide/svelte/icons/info';

	let { data } = $props();
	// svelte-ignore state_referenced_locally
	let project = $state<Project>(data.project);
	$effect(() => {
		project = data.project;
	});
	$effect(() => subscribe(data.project.id, (p) => (project = p)));

	const asset = $derived(project.assets.find((a) => a.id === data.aid) ?? data.project.assets.find((a) => a.id === data.aid)!);
	const latest = $derived(asset.versions[asset.versions.length - 1].n);
	const version = $derived(asset.versions.find((v) => v.n === Number(page.url.searchParams.get('v'))) ?? asset.versions[asset.versions.length - 1]);
	const vnum = $derived(version.n);
	const fps = $derived(asset.fps || version.fps || 30);
	$effect(() => {
		app.crumbs = [{ label: project.title, href: `/p/${project.id}` }, { label: asset.title }];
	});

	const composer = new Composer();
	let sel = $state<string | null>(null);
	let filter = $state<'all' | 'open' | 'resolved'>('all');
	let allVersions = $state(false);
	let video = $state<HTMLVideoElement>();
	let transport = $state<ReturnType<typeof Transport>>();
	let panel = $state<ReturnType<typeof CommentsPanel>>();
	let time = $state(0), paused = $state(true);
	let vw = $state(16), vh = $state(9), bw = $state(0), bh = $state(0);
	let box = $state<HTMLDivElement>();
	const stage = $derived.by(() => {
		const s = Math.max(0.01, Math.min((bw - 32) / vw, (bh - 32) / vh));
		return { w: Math.floor(vw * s), h: Math.floor(vh * s) };
	});

	const mine = $derived(project.comments.filter((c) => c.asset === asset.id && c.v === vnum).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created)));
	const numOf = (c: Comment) => mine.indexOf(c) + 1;
	const markers = $derived<Marker[]>(mine.map((c) => ({ id: c.id, t: c.t, label: String(numOf(c)), color: userColor(c.author), dim: c.status === 'resolved', title: `#${numOf(c)} ${c.author}: ${c.text}` })));
	const openCounts = $derived(Object.fromEntries(asset.versions.map((v) => [v.n, project.comments.filter((c) => c.asset === asset.id && c.v === v.n && c.status === 'open').length])));

	function select(c: Comment) {
		if (c.v !== vnum) {
			goto(`?v=${c.v}&c=${c.id}`, { replaceState: true });
			return;
		}
		sel = c.id;
		transport?.pause();
		transport?.seek(c.t);
		document.querySelector(`[data-comment="${c.id}"]`)?.scrollIntoView({ block: 'nearest' });
	}
	let openedC = '';
	$effect(() => {
		const cid = page.url.searchParams.get('c');
		if (!cid || cid === openedC || !video || vw <= 16) return;
		const c = project.comments.find((x) => x.id === cid);
		if (c && c.v === vnum) {
			openedC = cid;
			select(c);
		}
	});
	$effect(() => {
		void vnum;
		composer.clear();
		sel = null;
	});

	async function setStatus(s: Status) {
		try {
			project = await api('PATCH', `/api/projects/${project.id}/assets/${asset.id}`, { status: s || 'none', v: vnum });
			toast.success(`v${vnum}: ${STATUS_STYLE[s].label}`);
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	function compare() {
		const ns = asset.versions.map((v) => v.n), other = vnum === latest ? ns[ns.length - 2] : latest;
		goto(`/p/${project.id}/a/${asset.id}/compare?l=${Math.min(other, vnum)}&r=${Math.max(other, vnum)}`);
	}
	function lock() {
		if (composer.at === null) {
			transport?.pause();
			composer.at = time;
		}
		sel = null;
		if (Math.abs(time - composer.at) > 0.5 / fps) transport?.seek(composer.at);
	}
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
			<Tip text="Back to the project"><Button size="icon" variant="ghost" href="/p/{project.id}" aria-label="Back"><ArrowLeftIcon /></Button></Tip>
			<h2 class="max-w-[28%] truncate text-lg font-semibold">{asset.title}</h2>
			<Pickers kind="version" value={vnum} versions={asset.versions} counts={openCounts} keys onpick={(n) => goto(`?v=${n}`, { replaceState: true })} />
			{#if asset.versions.length > 1}
				<Tip text="Play two versions side by side"><Button variant="outline" onclick={compare}><ColumnsIcon />Compare</Button></Tip>
			{/if}
			<span class="flex-1"></span>
			<Pickers kind="status" value={version.status || ''} onpick={setStatus} />
		</div>
		<div bind:this={box} bind:clientWidth={bw} bind:clientHeight={bh} class="relative flex min-h-0 flex-1 items-center justify-center bg-black p-4">
			{#key vnum}
				<ReviewStage
					bind:video
					src={media(project.id, asset.id, version.file)}
					poster={version.poster ? media(project.id, asset.id, version.poster) : undefined}
					width={stage.w}
					height={stage.h}
					comments={mine}
					{numOf}
					{composer}
					{time}
					{paused}
					{fps}
					{sel}
					{filter}
					onsize={(w, h) => ((vw = w), (vh = h))}
					ontoggle={() => transport?.toggle()}
					onlock={lock}
				/>
			{/key}
			<div class="absolute right-3 bottom-3">
				<Tip side="left" text={[version.w && version.h ? `${version.w}×${version.h}` : '', `${+fps.toFixed(2)} fps`, version.dur ? `${version.dur.toFixed(1)} s` : ''].filter(Boolean).join(' · ')}>
					<span class="flex size-7 items-center justify-center text-white/50 transition hover:text-white" role="img" aria-label="Video details"><InfoIcon class="size-4" /></span>
				</Tip>
			</div>
		</div>
		{#if video}
			<Transport bind:this={transport} videos={[video]} {fps} duration={version.dur || 0} bind:time bind:paused {markers} onmarker={(id) => select(project.comments.find((c) => c.id === id)!)} fullscreenEl={box} />
		{/if}
	</section>

	<CommentsPanel
		bind:this={panel}
		bind:project
		bind:sel
		bind:filter
		bind:allVersions
		{asset}
		scope={allVersions ? asset.versions.map((v) => v.n) : [vnum]}
		current={vnum}
		target={vnum}
		{fps}
		owner={data.role === 'owner'}
		{composer}
		{time}
		onselect={select}
		onseek={(t) => transport?.seek(t)}
		onpause={() => transport?.pause()}
	/>
</div>
