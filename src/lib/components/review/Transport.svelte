<script lang="ts" module>
	export type Marker = { id: string; t: number; label: string; color: string; dim?: boolean; title?: string };
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { tcode } from '#lib/client/util.js';
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import PrevIcon from '@lucide/svelte/icons/chevron-left';
	import NextIcon from '@lucide/svelte/icons/chevron-right';
	import VolumeIcon from '@lucide/svelte/icons/volume-2';
	import MuteIcon from '@lucide/svelte/icons/volume-x';
	import FullIcon from '@lucide/svelte/icons/maximize';

	let {
		videos,
		fps,
		duration,
		time = $bindable(0),
		paused = $bindable(true),
		muted = $bindable(false),
		markers = [],
		onmarker,
		fullscreenEl,
		extra
	}: {
		videos: HTMLVideoElement[]; fps: number; duration: number; time?: number; paused?: boolean; muted?: boolean;
		markers?: Marker[]; onmarker?: (id: string) => void; fullscreenEl?: HTMLElement; extra?: Snippet;
	} = $props();

	let rate = $state('1');
	let track = $state<HTMLDivElement>();
	const master = $derived(videos[0]);
	const D = $derived(duration || master?.duration || 0);

	// keep time/paused in step with the master video (rAF while playing for a smooth playhead)
	$effect(() => {
		const v = master;
		if (!v) return;
		let raf = 0;
		const sync = () => {
			time = v.currentTime;
			paused = v.paused;
		};
		const loop = () => {
			sync();
			if (!v.paused) raf = requestAnimationFrame(loop);
		};
		const onplay = () => {
			cancelAnimationFrame(raf);
			loop();
		};
		v.addEventListener('play', onplay);
		for (const ev of ['pause', 'seeked', 'loadedmetadata', 'timeupdate']) v.addEventListener(ev, sync);
		sync();
		return () => {
			cancelAnimationFrame(raf);
			v.removeEventListener('play', onplay);
			for (const ev of ['pause', 'seeked', 'loadedmetadata', 'timeupdate']) v.removeEventListener(ev, sync);
		};
	});
	$effect(() => {
		for (const v of videos) v.playbackRate = +rate;
	});

	export function seek(t: number) {
		for (const v of videos) v.currentTime = Math.max(0, Math.min(t, (v.duration || D) - 0.001));
		time = master?.currentTime ?? t;
	}
	export function pause() {
		for (const v of videos) v.pause();
	}
	export function toggle() {
		if (master?.paused) for (const v of videos) v.play().catch(() => {});
		else pause();
	}
	export function step(dt: number) {
		pause();
		seek((master?.currentTime ?? 0) + dt);
	}
	function scrub(e: PointerEvent) {
		if ((e.target as HTMLElement).closest('[data-marker]') || !track) return;
		track.setPointerCapture(e.pointerId);
		pause();
		const at = (ev: PointerEvent) => {
			const r = track!.getBoundingClientRect();
			seek(((ev.clientX - r.left) / r.width) * D);
		};
		at(e);
		track.onpointermove = at;
		track.onpointerup = () => (track!.onpointermove = null);
	}
	function fullscreen() {
		if (document.fullscreenElement) document.exitFullscreen();
		else fullscreenEl?.requestFullscreen().catch(() => {});
	}
	const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable);
	function keys(e: KeyboardEvent) {
		if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog],[role=alertdialog],[role=menu],[role=listbox]')) return;
		const k = e.key.toLowerCase();
		if (k === ' ' || k === 'k') (e.preventDefault(), toggle());
		else if (k === 'arrowleft') (e.preventDefault(), step(e.shiftKey ? -1 : -1 / fps));
		else if (k === 'arrowright') (e.preventDefault(), step(e.shiftKey ? 1 : 1 / fps));
		else if (k === 'j') step(-1);
		else if (k === 'l') step(1);
		else if (k === 'home') seek(0);
		else if (k === 'f') fullscreen();
		else if (k === 'm') muted = !muted;
	}
</script>

<svelte:window onkeydown={keys} />

<div class="bg-card border-t px-4 pt-2 pb-3">
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div bind:this={track} class="relative h-8 cursor-pointer touch-none select-none" onpointerdown={scrub}>
		<div class="bg-muted absolute inset-x-0 top-5 h-1.5 rounded-full"></div>
		<div class="bg-primary absolute top-5 left-0 h-1.5 rounded-full" style="width:{D ? (100 * time) / D : 0}%"></div>
		{#each markers as m (m.id)}
			<button
				data-marker
				class="absolute top-0 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[var(--card)] text-[9px] font-bold text-neutral-900 transition hover:scale-125 {m.dim ? 'opacity-35' : ''} {Math.abs(m.t - time) < 0.5 / fps + 0.02 ? 'ring-2 ring-white' : ''}"
				style="left:{D ? (100 * m.t) / D : 0}%;background:{m.color}"
				title={m.title}
				onclick={(e) => (e.stopPropagation(), onmarker?.(m.id))}>{m.label}</button
			>
		{/each}
		<div class="pointer-events-none absolute top-3.5 h-4 w-0.5 -translate-x-1/2 rounded bg-white" style="left:{D ? (100 * time) / D : 0}%"></div>
	</div>
	<div class="flex flex-wrap items-center gap-1.5">
		<Button size="icon-sm" variant="secondary" onclick={toggle} title="Play / pause (Space)">{#if paused}<PlayIcon />{:else}<PauseIcon />{/if}</Button>
		<Button size="icon-sm" variant="ghost" onclick={() => step(-1 / fps)} title="Previous frame (Left)"><PrevIcon /></Button>
		<Button size="icon-sm" variant="ghost" onclick={() => step(1 / fps)} title="Next frame (Right)"><NextIcon /></Button>
		<span class="bg-muted rounded-md px-2 py-1 font-mono text-xs tabular-nums">{tcode(time, fps)}</span>
		<span class="text-muted-foreground font-mono text-xs tabular-nums">/ {tcode(D, fps)}</span>
		<span class="flex-1"></span>
		{@render extra?.()}
		<Select.Root type="single" bind:value={rate}>
			<Select.Trigger size="sm" class="w-20" title="Speed">{rate}x</Select.Trigger>
			<Select.Content>
				{#each ['0.25', '0.5', '1', '1.5', '2'] as r (r)}<Select.Item value={r} label="{r}x">{r}x</Select.Item>{/each}
			</Select.Content>
		</Select.Root>
		<Button size="icon-sm" variant="ghost" onclick={() => (muted = !muted)} title="Sound (M)">{#if muted}<MuteIcon />{:else}<VolumeIcon />{/if}</Button>
		<Button size="icon-sm" variant="ghost" onclick={fullscreen} title="Full screen (F)"><FullIcon /></Button>
	</div>
</div>
