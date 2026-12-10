<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import Transport, { type Marker } from '#lib/components/review/Transport.svelte';
	import CommentCard from '#lib/components/review/CommentCard.svelte';
	import Uploads from '#lib/components/app/Uploads.svelte';
	import { app, needName, subscribe } from '#lib/client/state.svelte.js';
	import { createUploader } from '#lib/client/uploader.svelte.js';
	import { api, tcode, media, STATUS, STATUS_DOT, COLORS, userColor } from '#lib/client/util.js';
	import { drawShapes, drawPin } from '#lib/client/draw.js';
	import type { Comment, Project, Shape, Status, Tool } from '#lib/types.js';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ColumnsIcon from '@lucide/svelte/icons/columns-2';
	import UploadIcon from '@lucide/svelte/icons/upload';
	import PinIcon from '@lucide/svelte/icons/map-pin';
	import PenIcon from '@lucide/svelte/icons/pen-line';
	import ArrowIcon from '@lucide/svelte/icons/move-up-right';
	import SquareIcon from '@lucide/svelte/icons/square';
	import CircleIcon from '@lucide/svelte/icons/circle';
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import XIcon from '@lucide/svelte/icons/x';
	import MessageIcon from '@lucide/svelte/icons/message-square-dashed';

	let { data } = $props();
	let project = $state<Project>(data.project);
	$effect(() => {
		project = data.project;
	});
	$effect(() => subscribe(data.project.id, (p) => (project = p)));

	const owner = $derived(data.role === 'owner');
	const asset = $derived(project.assets.find((a) => a.id === data.aid) ?? data.project.assets.find((a) => a.id === data.aid)!);
	const vn = $derived(Number(page.url.searchParams.get('v')) || 0);
	const version = $derived(asset.versions.find((v) => v.n === vn) ?? asset.versions[asset.versions.length - 1]);
	const fps = $derived(asset.fps || version.fps || 30);
	$effect(() => {
		app.crumbs = [{ label: project.title, href: `/p/${project.id}` }, { label: asset.title }];
	});

	// ---- video + layout
	let video = $state<HTMLVideoElement>();
	let canvas = $state<HTMLCanvasElement>();
	let box = $state<HTMLDivElement>();
	let transport = $state<ReturnType<typeof Transport>>();
	let time = $state(0), paused = $state(true), muted = $state(false);
	let vw = $state(16), vh = $state(9), bw = $state(0), bh = $state(0);
	const stage = $derived.by(() => {
		const s = Math.max(0.01, Math.min((bw - 24) / vw, (bh - 24) / vh));
		return { w: Math.floor(vw * s), h: Math.floor(vh * s) };
	});
	$effect(() => {
		if (video) video.muted = muted;
	});

	// ---- comments
	let filter = $state<'all' | 'open' | 'resolved'>('all');
	let allVersions = $state(false);
	let sel = $state<string | null>(null);
	const mine = $derived(project.comments.filter((c) => c.asset === asset.id && c.v === version.n).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created)));
	const numOf = (c: Comment) => mine.indexOf(c) + 1;
	const scope = $derived(project.comments.filter((c) => c.asset === asset.id && (allVersions || c.v === version.n)));
	const counts = $derived({ all: scope.length, open: scope.filter((c) => c.status === 'open').length, resolved: scope.filter((c) => c.status === 'resolved').length });
	const visible = $derived(
		scope.filter((c) => filter === 'all' || c.status === filter)
			.sort((a, b) => (a.v === version.n ? 0 : 1) - (b.v === version.n ? 0 : 1) || b.v - a.v || a.t - b.t || a.created.localeCompare(b.created))
	);
	const markers = $derived<Marker[]>(mine.map((c) => ({ id: c.id, t: c.t, label: String(numOf(c)), color: userColor(c.author), dim: c.status === 'resolved', title: `#${numOf(c)} ${c.author}: ${c.text}` })));
	const openOf = (n: number) => project.comments.filter((c) => c.asset === asset.id && c.v === n && c.status === 'open').length;

	function select(c: Comment) {
		if (c.v !== version.n) {
			goto(`?v=${c.v}&c=${c.id}`, { replaceState: true });
			return;
		}
		sel = c.id;
		transport?.pause();
		transport?.seek(c.t);
		document.querySelector(`[data-comment="${c.id}"]`)?.scrollIntoView({ block: 'nearest' });
	}
	// ?c=<id> opens a comment (links from other versions, the CLI, MCP)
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
	const updated = (c: Comment) => {
		const i = project.comments.findIndex((x) => x.id === c.id);
		if (i >= 0) project.comments[i] = c;
	};
	const deleted = (id: string) => (project.comments = project.comments.filter((c) => c.id !== id));

	// ---- composer and drawing
	let tool = $state<Tool | 'pin' | null>(null);
	let color = $state(COLORS[0]);
	let pin = $state<{ x: number; y: number } | null>(null);
	let shapes = $state<Shape[]>([]);
	let cur = $state<Shape | null>(null);
	let at = $state<number | null>(null); // the frame the comment is locked to once drawing or typing starts
	let text = $state('');
	let textarea = $state<HTMLTextAreaElement | null>(null);
	const composing = $derived(!!(pin || shapes.length || cur));

	const lock = () => {
		if (at === null) {
			transport?.pause();
			at = time;
		}
	};
	function clearCompose() {
		pin = null;
		shapes = [];
		cur = null;
		at = null;
	}
	const pt = (e: PointerEvent): [number, number] => {
		const r = canvas!.getBoundingClientRect();
		return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))].map((n) => +n.toFixed(4)) as [number, number];
	};
	function down(e: PointerEvent) {
		if (!tool) return transport?.toggle();
		lock();
		sel = null;
		if (Math.abs(time - (at ?? time)) > 0.5 / fps) transport?.seek(at!);
		const p = pt(e);
		if (tool === 'pin') {
			pin = { x: p[0], y: p[1] };
			textarea?.focus();
			return;
		}
		canvas!.setPointerCapture(e.pointerId);
		cur = { tool, c: color, pts: tool === 'pen' ? [p] : [p, p] };
	}
	function move(e: PointerEvent) {
		if (!cur) return;
		const p = pt(e);
		if (cur.tool === 'pen') {
			const q = cur.pts[cur.pts.length - 1];
			if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.002) cur.pts.push(p);
		} else cur.pts[1] = p;
	}
	function up() {
		const s = cur;
		cur = null;
		if (!s) return;
		const big = s.tool === 'pen' ? s.pts.length > 1 : Math.hypot(s.pts[1][0] - s.pts[0][0], s.pts[1][1] - s.pts[0][1]) > 0.01;
		if (big) shapes.push($state.snapshot(s) as Shape);
		textarea?.focus();
	}
	function undo() {
		if (shapes.length) shapes.pop();
		else pin = null;
		if (!pin && !shapes.length && !text) at = null;
	}
	async function send() {
		const t = text.trim();
		if (!t) {
			toast.error('Write the comment first');
			textarea?.focus();
			return;
		}
		if (!(await needName())) return;
		try {
			const c = await api<Comment>('POST', `/api/projects/${project.id}/comments`, {
				asset: asset.id, v: version.n, t: +(at ?? time).toFixed(3), x: pin?.x, y: pin?.y, draw: $state.snapshot(shapes), text: t, author: app.name
			});
			if (!project.comments.some((x) => x.id === c.id)) project.comments.push(c);
			text = '';
			clearCompose();
			tool = null;
			if (filter === 'resolved') filter = 'all';
			sel = c.id;
			toast.success('Comment added');
		} catch (e) {
			toast.error((e as Error).message);
		}
	}

	// paint: the comment being written, else the selected comment and any comments on this paused frame
	$effect(() => {
		if (!canvas || !stage.w) return;
		const dpr = devicePixelRatio || 1;
		canvas.width = Math.round(stage.w * dpr);
		canvas.height = Math.round(stage.h * dpr);
		const ctx = canvas.getContext('2d')!, W = canvas.width, H = canvas.height;
		ctx.clearRect(0, 0, W, H);
		if (composing) {
			drawShapes(ctx, cur ? [...shapes, cur] : shapes, W, H);
			if (pin) drawPin(ctx, pin.x, pin.y, '+', '#fff', W, H);
			return;
		}
		if (!paused) return;
		for (const c of mine) {
			if (Math.abs(c.t - time) >= 0.5 / fps + 0.02) continue;
			if (c.id !== sel && filter !== 'all' && c.status !== filter) continue;
			drawShapes(ctx, c.draw || [], W, H);
			if (c.x !== null && c.y !== null) drawPin(ctx, c.x, c.y, String(numOf(c)), userColor(c.author), W, H);
		}
	});

	// ---- version, status, upload
	const uploader = createUploader(() => project.id);
	let vfile = $state<HTMLInputElement>();
	async function setStatus(s: string) {
		try {
			project = await api('PATCH', `/api/projects/${project.id}/assets/${asset.id}`, { status: s || 'none', v: version.n });
			toast.success(`v${version.n}: ${STATUS[s as Status]}`);
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	function compare() {
		const ns = asset.versions.map((v) => v.n), last = ns[ns.length - 1];
		const other = version.n === last ? ns[ns.length - 2] : last;
		goto(`/p/${project.id}/a/${asset.id}/compare?l=${Math.min(other, version.n)}&r=${Math.max(other, version.n)}`);
	}
	// a different version resets the composer
	const vnum = $derived(version.n);
	$effect(() => {
		void vnum;
		clearCompose();
		sel = null;
	});

	function keys(e: KeyboardEvent) {
		const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) (e.preventDefault(), undo());
		if (typing || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog],[role=alertdialog]')) return;
		if (e.key.toLowerCase() === 'c') (e.preventDefault(), transport?.pause(), textarea?.focus());
		if (e.key === 'Escape') {
			tool = null;
			if (!text) clearCompose();
		}
	}
	const tools: { id: Tool | 'pin'; label: string; icon: typeof PinIcon }[] = [
		{ id: 'pin', label: 'Pin a spot', icon: PinIcon }, { id: 'pen', label: 'Draw', icon: PenIcon }, { id: 'arrow', label: 'Arrow', icon: ArrowIcon },
		{ id: 'rect', label: 'Box', icon: SquareIcon }, { id: 'ellipse', label: 'Circle', icon: CircleIcon }
	];
</script>

<svelte:window onkeydown={keys} />

<div class="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px]">
	<section class="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0">
		<div class="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
			<Button size="icon-sm" variant="ghost" href="/p/{project.id}" title="Back to the project"><ArrowLeftIcon /></Button>
			<h2 class="max-w-[30%] truncate font-semibold" title={asset.title}>{asset.title}</h2>
			<Select.Root type="single" value={String(version.n)} onValueChange={(v) => goto(`?v=${v}`, { replaceState: true })}>
				<Select.Trigger size="sm" title="Version">v{version.n}{version.n === asset.versions[asset.versions.length - 1].n ? ' (latest)' : ''}</Select.Trigger>
				<Select.Content>
					{#each [...asset.versions].reverse() as v, i (v.n)}
						<Select.Item value={String(v.n)} label="v{v.n}">v{v.n}{i === 0 ? ' (latest)' : ''}{openOf(v.n) ? ` · ${openOf(v.n)} open` : ''}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Select.Root type="single" value={version.status || ''} onValueChange={setStatus}>
				<Select.Trigger size="sm" title="Review status of this version"><span class="size-2 rounded-full {STATUS_DOT[version.status || '']}"></span>{STATUS[version.status || '']}</Select.Trigger>
				<Select.Content>
					{#each Object.entries(STATUS) as [k, label] (k)}
						<Select.Item value={k} {label}><span class="size-2 rounded-full {STATUS_DOT[k as Status]}"></span>{label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Button size="sm" variant="outline" disabled={asset.versions.length < 2} onclick={compare}><ColumnsIcon />Compare</Button>
			{#if owner}
				<Button size="sm" variant="outline" onclick={() => vfile?.click()}><UploadIcon />New version</Button>
				<input bind:this={vfile} type="file" accept="video/*,.mov,.m4v" hidden onchange={(e) => { uploader.add(e.currentTarget.files!, asset.id, (r) => goto(`?v=${r.v}`, { replaceState: true })); e.currentTarget.value = ''; }} />
			{/if}
			<span class="flex-1"></span>
			<span class="text-muted-foreground hidden text-xs xl:inline">
				{[version.w && version.h ? `${version.w}x${version.h}` : '', `${+fps.toFixed(2)} fps`, version.dur ? `${version.dur.toFixed(1)} s` : '', version.name].filter(Boolean).join('  ·  ')}
			</span>
		</div>
		{#if uploader.jobs.length}<div class="px-4 pt-3"><Uploads jobs={uploader.jobs} /></div>{/if}
		<div bind:this={box} bind:clientWidth={bw} bind:clientHeight={bh} class="relative flex min-h-0 flex-1 items-center justify-center bg-black p-3">
			<div class="relative bg-black" style="width:{stage.w}px;height:{stage.h}px">
				{#key version.n}
					<!-- svelte-ignore a11y_media_has_caption -->
					<video
						bind:this={video}
						class="absolute inset-0 size-full"
						src={media(project.id, asset.id, version.file)}
						poster={version.poster ? media(project.id, asset.id, version.poster) : undefined}
						playsinline
						preload="auto"
						onloadedmetadata={(e) => ((vw = e.currentTarget.videoWidth || 16), (vh = e.currentTarget.videoHeight || 9))}
					></video>
				{/key}
				<canvas
					bind:this={canvas}
					class="absolute inset-0 size-full touch-none {tool ? 'cursor-crosshair' : 'cursor-pointer'}"
					onpointerdown={down}
					onpointermove={move}
					onpointerup={up}
				></canvas>
			</div>
		</div>
		{#if video}
			<Transport bind:this={transport} videos={[video]} {fps} duration={version.dur || 0} bind:time bind:paused bind:muted {markers} onmarker={(id) => select(project.comments.find((c) => c.id === id)!)} fullscreenEl={box} />
		{/if}
	</section>

	<aside class="bg-card flex min-h-[60vh] min-w-0 flex-col border-t lg:min-h-0 lg:border-t-0 lg:border-l">
		<div class="flex items-center gap-2 border-b px-3 py-2">
			<Tabs.Root bind:value={filter}>
				<Tabs.List>
					<Tabs.Trigger value="all">All {counts.all || ''}</Tabs.Trigger>
					<Tabs.Trigger value="open">Open {counts.open || ''}</Tabs.Trigger>
					<Tabs.Trigger value="resolved">Resolved {counts.resolved || ''}</Tabs.Trigger>
				</Tabs.List>
			</Tabs.Root>
			<span class="flex-1"></span>
			<div class="flex items-center gap-1.5" title="Also show comments written on other versions">
				<Checkbox id="allv" bind:checked={allVersions} />
				<Label for="allv" class="text-muted-foreground text-xs font-normal">All versions</Label>
			</div>
		</div>

		<div class="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto p-3">
			{#each visible as c (c.id)}
				<CommentCard
					{c}
					num={c.v === version.n ? numOf(c) : null}
					{fps}
					pid={project.id}
					selected={sel === c.id}
					{owner}
					onselect={() => select(c)}
					onupdated={updated}
					ondeleted={deleted}
				/>
			{:else}
				<Empty.Root class="border border-dashed">
					<Empty.Header>
						<Empty.Media variant="icon"><MessageIcon /></Empty.Media>
						<Empty.Title>{filter === 'all' ? 'No comments yet' : `No ${filter} comments`}</Empty.Title>
						{#if filter === 'all'}<Empty.Description>Pause on a frame, pick Pin or a drawing tool to mark something, and write below.</Empty.Description>{/if}
					</Empty.Header>
				</Empty.Root>
			{/each}
		</div>

		<div class="grid gap-2 border-t p-3">
			<div class="flex flex-wrap items-center gap-1">
				<ToggleGroup.Root type="single" size="sm" variant="outline" value={tool ?? ''} onValueChange={(v) => (tool = (v || null) as Tool | 'pin' | null)}>
					{#each tools as t (t.id)}
						<ToggleGroup.Item value={t.id} title={t.label} aria-label={t.label}><t.icon /></ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
				<div class="ml-1 flex items-center gap-1">
					{#each COLORS as c (c)}
						<button class="size-5 rounded-full border-2 transition {color === c ? 'border-foreground scale-110' : 'border-transparent'}" style="background:{c}" title="Colour" aria-label="Colour {c}" onclick={() => (color = c)}></button>
					{/each}
				</div>
				<span class="flex-1"></span>
				<Button size="icon-sm" variant="ghost" title="Undo last mark (Ctrl+Z)" disabled={!composing} onclick={undo}><UndoIcon /></Button>
				<Button size="icon-sm" variant="ghost" title="Clear marks" disabled={!composing} onclick={clearCompose}><XIcon /></Button>
			</div>
			<Textarea
				bind:ref={textarea}
				bind:value={text}
				rows={3}
				placeholder="Leave a comment..."
				onfocus={() => transport?.pause()}
				oninput={() => text && lock()}
				onkeydown={(e) => {
					e.stopPropagation();
					if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send();
					if (e.key === 'Escape') textarea?.blur();
				}}
			/>
			<div class="flex items-center gap-2">
				<button class="bg-muted rounded-md px-2 py-1 font-mono text-xs text-amber-400" title="The comment goes on this frame" onclick={() => transport?.seek(at ?? time)}>{tcode(at ?? time, fps)}</button>
				<span class="text-muted-foreground text-xs">{[pin ? 'pinned' : '', shapes.length ? `${shapes.length} mark${shapes.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' + ')}</span>
				<span class="flex-1"></span>
				<Button onclick={send}>Comment</Button>
			</div>
			<p class="text-muted-foreground flex flex-wrap items-center gap-1 text-xs">
				<Kbd>Space</Kbd> play <Kbd>←</Kbd><Kbd>→</Kbd> frame <Kbd>Shift</Kbd>+arrow 1 s <Kbd>C</Kbd> comment <Kbd>Ctrl</Kbd>+<Kbd>Enter</Kbd> send
			</p>
		</div>
	</aside>
</div>
