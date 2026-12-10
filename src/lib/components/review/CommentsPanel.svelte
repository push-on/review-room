<script lang="ts">
	// Comment list + composer, shared by the player and the compare view.
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import CommentCard from './CommentCard.svelte';
	import { REVIEWER } from '#lib/client/state.svelte.js';
	import type { Composer } from '#lib/client/composer.svelte.js';
	import { SIZES } from '#lib/client/draw.js';
	import { api, tcode, COLORS } from '#lib/client/util.js';
	import type { Asset, Comment, Project, Tool } from '#lib/types.js';
	import PinIcon from '@lucide/svelte/icons/map-pin';
	import PenIcon from '@lucide/svelte/icons/pen-line';
	import ArrowIcon from '@lucide/svelte/icons/move-up-right';
	import SquareIcon from '@lucide/svelte/icons/square';
	import CircleIcon from '@lucide/svelte/icons/circle';
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import XIcon from '@lucide/svelte/icons/x';
	import MessageIcon from '@lucide/svelte/icons/message-square-dashed';

	let {
		project = $bindable(), asset, scope, current, target, targets, allVersions = $bindable(), fps, owner, composer,
		sel = $bindable(null), time, filter = $bindable('all'), onselect, onseek, onpause, ontarget
	}: {
		project: Project; asset: Asset; scope: number[]; current: number; target: number; targets?: number[]; allVersions?: boolean;
		fps: number; owner: boolean; composer: Composer; sel?: string | null; time: number; filter?: 'all' | 'open' | 'resolved';
		onselect: (c: Comment) => void; onseek: (t: number) => void; onpause: () => void; ontarget?: (v: number) => void;
	} = $props();

	let textarea = $state<HTMLTextAreaElement | null>(null);
	const numOf = (c: Comment) =>
		project.comments.filter((x) => x.asset === c.asset && x.v === c.v).sort((a, b) => a.t - b.t || a.created.localeCompare(b.created)).indexOf(c) + 1;
	const inScope = $derived(project.comments.filter((c) => c.asset === asset.id && scope.includes(c.v)));
	const counts = $derived({ all: inScope.length, open: inScope.filter((c) => c.status === 'open').length, resolved: inScope.filter((c) => c.status === 'resolved').length });
	const visible = $derived(
		inScope
			.filter((c) => filter === 'all' || c.status === filter)
			.sort((a, b) => (a.v === current ? 0 : 1) - (b.v === current ? 0 : 1) || b.v - a.v || a.t - b.t || a.created.localeCompare(b.created))
	);
	const updated = (c: Comment) => {
		const i = project.comments.findIndex((x) => x.id === c.id);
		if (i >= 0) project.comments[i] = c;
	};
	const deleted = (id: string) => (project.comments = project.comments.filter((c) => c.id !== id));

	const lock = () => {
		if (composer.at === null) {
			onpause();
			composer.at = time;
		}
	};
	async function send() {
		const text = composer.text.trim();
		const pins = $state.snapshot(composer.pins);
		if (!text && !pins.some((q) => q.note.trim())) {
			toast.error('Write the comment first');
			textarea?.focus();
			return;
		}
		try {
			const c = await api<Comment>('POST', `/api/projects/${project.id}/comments`, {
				asset: asset.id, v: target, t: +(composer.at ?? time).toFixed(3), pins, draw: $state.snapshot(composer.shapes), text, author: REVIEWER
			});
			if (!project.comments.some((x) => x.id === c.id)) project.comments.push(c);
			composer.text = '';
			composer.clear();
			composer.tool = null;
			if (filter === 'resolved') filter = 'all';
			sel = c.id;
			toast.success('Comment added');
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	export function focus() {
		textarea?.focus();
	}
	const tools: { id: Tool | 'pin'; label: string; icon: typeof PinIcon }[] = [
		{ id: 'pin', label: 'Pins · click the frame to add one or more', icon: PinIcon },
		{ id: 'pen', label: 'Draw freehand', icon: PenIcon },
		{ id: 'arrow', label: 'Arrow', icon: ArrowIcon },
		{ id: 'rect', label: 'Box', icon: SquareIcon },
		{ id: 'ellipse', label: 'Circle', icon: CircleIcon }
	];
</script>

<aside class="bg-card flex min-h-[60vh] min-w-0 flex-col border-t lg:min-h-0 lg:border-t-0 lg:border-l">
	<div class="flex flex-wrap items-center gap-2 border-b px-4 py-2.5">
		<Tabs.Root bind:value={filter}>
			<Tabs.List>
				<Tabs.Trigger value="all" class="text-sm">All {counts.all || ''}</Tabs.Trigger>
				<Tabs.Trigger value="open" class="text-sm">Open {counts.open || ''}</Tabs.Trigger>
				<Tabs.Trigger value="resolved" class="text-sm">Resolved {counts.resolved || ''}</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>
		<span class="flex-1"></span>
		{#if allVersions !== undefined}
			<Tip text="Also show comments written on other versions">
				<div class="flex items-center gap-2">
					<Checkbox id="allv" bind:checked={allVersions} />
					<Label for="allv" class="text-muted-foreground text-sm font-normal">All versions</Label>
				</div>
			</Tip>
		{/if}
	</div>

	<div class="grid min-h-0 flex-1 content-start gap-2.5 overflow-y-auto p-3.5">
		{#each visible as c (c.id)}
			<CommentCard {c} num={numOf(c)} {fps} pid={project.id} selected={sel === c.id} {owner} old={!targets && c.v !== current} tag={!!targets} onselect={() => onselect(c)} onupdated={updated} ondeleted={deleted} />
		{:else}
			<Empty.Root class="border border-dashed">
				<Empty.Header>
					<Empty.Media variant="icon"><MessageIcon /></Empty.Media>
					<Empty.Title>{filter === 'all' ? 'No comments yet' : `No ${filter} comments`}</Empty.Title>
					{#if filter === 'all'}<Empty.Description>Pause on a frame, drop pins or draw to mark it, and write below.</Empty.Description>{/if}
				</Empty.Header>
			</Empty.Root>
		{/each}
	</div>

	<div class="grid gap-2.5 border-t p-3.5">
		{#if targets}
			<div class="flex items-center gap-2 text-sm">
				<span class="text-muted-foreground">Comment on</span>
				<div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5">
					{#each targets as n (n)}
						<button class="h-7 rounded-md px-3 font-semibold transition {target === n ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}" onclick={() => ontarget?.(n)}>v{n}</button>
					{/each}
				</div>
			</div>
		{/if}
		<div class="flex flex-wrap items-center gap-1.5">
			<div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5">
				{#each tools as t (t.id)}
					<Tip text={t.label}>
						<button
							class="flex size-8 items-center justify-center rounded-md transition [&_svg]:size-4 {composer.tool === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}"
							aria-label={t.label}
							aria-pressed={composer.tool === t.id}
							onclick={() => (composer.tool = composer.tool === t.id ? null : t.id)}><t.icon /></button
						>
					</Tip>
				{/each}
			</div>
			<div class="flex items-center gap-1">
				{#each COLORS as col (col)}
					<Tip text="Colour">
						<button class="size-6 rounded-full border-2 transition {composer.color === col ? 'border-foreground scale-110' : 'border-transparent'}" style="background:{col}" aria-label="Colour {col}" onclick={() => (composer.color = col)}></button>
					</Tip>
				{/each}
			</div>
			<div class="bg-muted/60 flex items-center gap-0.5 rounded-lg p-0.5">
				{#each SIZES as s (s)}
					<Tip text="Brush size {s}">
						<button class="flex size-8 items-center justify-center rounded-md transition {composer.size === s ? 'bg-muted-foreground/30' : 'hover:bg-muted'}" aria-label="Brush size {s}" onclick={() => (composer.size = s)}>
							<span class="rounded-full" style="width:{3 + s * 3}px;height:{3 + s * 3}px;background:{composer.color}"></span>
						</button>
					</Tip>
				{/each}
			</div>
			<span class="flex-1"></span>
			<Tip text="Undo last mark · Ctrl+Z"><Button size="icon-sm" variant="ghost" disabled={!composer.marking} onclick={() => composer.undo()} aria-label="Undo"><UndoIcon /></Button></Tip>
			<Tip text="Clear marks · Esc"><Button size="icon-sm" variant="ghost" disabled={!composer.marking} onclick={() => composer.clear()} aria-label="Clear"><XIcon /></Button></Tip>
		</div>
		{#if composer.pins.length}
			<div class="grid max-h-40 gap-1.5 overflow-y-auto">
				{#each composer.pins as q, i (i)}
					<div class="flex items-center gap-2">
						<span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-neutral-900">{String.fromCharCode(97 + i)}</span>
						<Input bind:value={q.note} placeholder="Note for pin {String.fromCharCode(97 + i)} (optional)" class="h-8" onkeydown={(e) => e.stopPropagation()} />
						<Tip text="Remove pin"><Button size="icon-sm" variant="ghost" onclick={() => composer.removePin(i)} aria-label="Remove pin"><XIcon /></Button></Tip>
					</div>
				{/each}
			</div>
		{/if}
		<Textarea
			bind:ref={textarea}
			bind:value={composer.text}
			rows={3}
			class="text-base"
			placeholder="Leave a comment..."
			onfocus={onpause}
			oninput={() => composer.text && lock()}
			onkeydown={(e) => {
				e.stopPropagation();
				if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send();
				if (e.key === 'Escape') textarea?.blur();
			}}
		/>
		<div class="flex items-center gap-2">
			<Tip text="The comment goes on this frame · click to jump back">
				<button class="bg-muted rounded-md px-2.5 py-1 font-mono text-sm font-semibold text-amber-400" onclick={() => onseek(composer.at ?? time)}>{tcode(composer.at ?? time, fps)}</button>
			</Tip>
			<span class="text-muted-foreground text-sm">{[composer.pins.length ? `${composer.pins.length} pin${composer.pins.length > 1 ? 's' : ''}` : '', composer.shapes.length ? `${composer.shapes.length} mark${composer.shapes.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}</span>
			<span class="flex-1"></span>
			<Button onclick={send}>Comment</Button>
		</div>
		<p class="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
			<Kbd>Space</Kbd> play <Kbd>←</Kbd><Kbd>→</Kbd> frame <Kbd>C</Kbd> comment <Kbd>1</Kbd>–<Kbd>6</Kbd> speed <Kbd>Ctrl</Kbd>+<Kbd>Enter</Kbd> send
		</p>
	</div>
</aside>
