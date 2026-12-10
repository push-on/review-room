<script lang="ts" module>
	export type Marker = { id: string; t: number; label: string; color: string; dim?: boolean; title?: string };
	// colour-coded speeds: blue = slow, neutral = real time, warm = fast
	export const SPEEDS = [
		{ r: 0.25, c: 'text-sky-400', on: 'bg-sky-500 text-white' },
		{ r: 0.5, c: 'text-sky-300', on: 'bg-sky-400 text-neutral-950' },
		{ r: 1, c: 'text-foreground', on: 'bg-foreground text-background' },
		{ r: 1.5, c: 'text-amber-300', on: 'bg-amber-400 text-neutral-950' },
		{ r: 2, c: 'text-orange-400', on: 'bg-orange-500 text-neutral-950' },
		{ r: 4, c: 'text-red-400', on: 'bg-red-500 text-white' }
	];
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Slider } from '#lib/components/ui/slider/index.js';
	import Tip from '#lib/components/app/Tip.svelte';
	import { tcode } from '#lib/client/util.js';
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import PrevIcon from '@lucide/svelte/icons/chevron-left';
	import NextIcon from '@lucide/svelte/icons/chevron-right';
	import VolumeIcon from '@lucide/svelte/icons/volume-2';
	import VolumeLowIcon from '@lucide/svelte/icons/volume-1';
	import MuteIcon from '@lucide/svelte/icons/volume-x';
	import FullIcon from '@lucide/svelte/icons/maximize';

	let {
		videos,
		fps,
		duration,
		time = $bindable(0),
		paused = $bindable(true),
		markers = [],
		onmarker,
		fullscreenEl,
		audio,
		extra
	}: {
		videos: HTMLVideoElement[]; fps: number; duration: number; time?: number; paused?: boolean;
		markers?: Marker[]; onmarker?: (id: string) => void; fullscreenEl?: HTMLElement;
		/** which videos play sound (default: the first) */ audio?: HTMLVideoElement[]; extra?: Snippet;
	} = $props();

	let rate = $state(1);
	let volume = $state(80), muted = $state(false);
	// volume bar hides itself; it shows while hovered/focused and briefly after any volume change
	let volHover = $state(false), volFlash = $state(false), flashTimer: ReturnType<typeof setTimeout> | undefined;
	const volShown = $derived(volHover || volFlash);
	function flash() {
		volFlash = true;
		clearTimeout(flashTimer);
		flashTimer = setTimeout(() => (volFlash = false), 1200);
	}
	function nudge(d: number) {
		volume = Math.max(0, Math.min(100, volume + d));
		if (d > 0) muted = false;
		flash();
	}
	/** scroll wheel: up = louder, 5% per notch */
	function wheel(e: WheelEvent) {
		if (!e.deltaY) return;
		e.preventDefault();
		nudge(e.deltaY < 0 ? 5 : -5);
	}
	// the wheel also works over the video area
	$effect(() => {
		const el = fullscreenEl;
		if (!el) return;
		el.addEventListener('wheel', wheel, { passive: false });
		return () => el.removeEventListener('wheel', wheel);
	});
	let track = $state<HTMLDivElement>();
	const master = $derived(videos[0]);
	const D = $derived(duration || master?.duration || 0);
	const near = (t: number) => Math.abs(t - time) < 0.5 / fps + 0.02;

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
		const evs = ['pause', 'seeked', 'loadedmetadata', 'timeupdate'];
		v.addEventListener('play', onplay);
		for (const ev of evs) v.addEventListener(ev, sync);
		sync();
		return () => {
			cancelAnimationFrame(raf);
			v.removeEventListener('play', onplay);
			for (const ev of evs) v.removeEventListener(ev, sync);
		};
	});
	$effect(() => {
		for (const v of videos) v.playbackRate = rate;
	});
	$effect(() => {
		const loud = audio ?? videos.slice(0, 1);
		for (const v of videos) {
			v.volume = volume / 100;
			v.muted = muted || volume === 0 || !loud.includes(v);
		}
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
		if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog],[role=alertdialog]')) return;
		const k = e.key.toLowerCase();
		if (k === ' ' || k === 'k') (e.preventDefault(), toggle());
		else if (k === 'arrowleft') (e.preventDefault(), step(e.shiftKey ? -1 : -1 / fps));
		else if (k === 'arrowright') (e.preventDefault(), step(e.shiftKey ? 1 : 1 / fps));
		else if (k === 'arrowup') (e.preventDefault(), nudge(10));
		else if (k === 'arrowdown') (e.preventDefault(), nudge(-10));
		else if (k === 'j') step(-1);
		else if (k === 'l') step(1);
		else if (k === 'home') seek(0);
		else if (k === 'f') fullscreen();
		else if (k === 'm') muted = !muted;
		else if (/^[1-6]$/.test(k)) rate = SPEEDS[+k - 1].r;
	}
</script>

<svelte:window onkeydown={keys} />

<div class="bg-card border-t px-5 pt-2 pb-3">
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div bind:this={track} class="relative h-9 cursor-pointer touch-none select-none" onpointerdown={scrub}>
		<div class="bg-muted absolute inset-x-0 top-6 h-2 rounded-full"></div>
		<div class="bg-primary absolute top-6 left-0 h-2 rounded-full" style="width:{D ? (100 * time) / D : 0}%"></div>
		{#each markers as m (m.id)}
			<div class="absolute top-0 -translate-x-1/2" style="left:{D ? (100 * m.t) / D : 0}%">
				<Tip text={m.title ?? m.label}>
					<button
						data-marker
						class="flex size-5 items-center justify-center rounded-full border-2 border-[var(--card)] text-[11px] font-bold text-neutral-900 transition hover:scale-125 {m.dim ? 'opacity-35' : ''} {near(m.t) ? 'ring-2 ring-white' : ''}"
						style="background:{m.color}"
						aria-label={m.title}
						onclick={(e) => (e.stopPropagation(), onmarker?.(m.id))}>{m.label}</button
					>
				</Tip>
			</div>
		{/each}
		<div class="pointer-events-none absolute top-4.5 h-5 w-0.5 -translate-x-1/2 rounded bg-white" style="left:{D ? (100 * time) / D : 0}%"></div>
	</div>
	<div class="flex flex-wrap items-center gap-1.5">
		<Tip text="Play / pause · Space"><Button size="icon" variant="secondary" onclick={toggle} aria-label="Play or pause">{#if paused}<PlayIcon />{:else}<PauseIcon />{/if}</Button></Tip>
		<Tip text="Previous frame · ←"><Button size="icon" variant="ghost" onclick={() => step(-1 / fps)} aria-label="Previous frame"><PrevIcon /></Button></Tip>
		<Tip text="Next frame · →"><Button size="icon" variant="ghost" onclick={() => step(1 / fps)} aria-label="Next frame"><NextIcon /></Button></Tip>
		<span class="bg-muted ml-1 rounded-md px-2.5 py-1 font-mono text-sm tabular-nums">{tcode(time, fps)}</span>
		<span class="text-muted-foreground font-mono text-sm tabular-nums">/ {tcode(D, fps)}</span>
		<span class="flex-1"></span>
		{@render extra?.()}
		<div class="bg-muted/60 flex items-center rounded-lg p-0.5" role="radiogroup" aria-label="Speed">
			{#each SPEEDS as s, i (s.r)}
				<Tip text="{s.r}x speed · {i + 1}">
					<button
						role="radio"
						aria-checked={rate === s.r}
						class="h-8 min-w-11 rounded-sm px-2 font-mono text-sm font-semibold transition {rate === s.r ? s.on : s.c + ' hover:bg-muted'}"
						onclick={() => (rate = s.r)}>{s.r}x</button
					>
				</Tip>
			{/each}
		</div>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="ml-1 flex items-center"
			onmouseenter={() => (volHover = true)}
			onmouseleave={() => (volHover = false)}
			onfocusin={() => (volHover = true)}
			onfocusout={() => (volHover = false)}
			onwheel={wheel}
		>
			<Tip text={muted ? 'Unmute · M · scroll for volume' : 'Mute · M · scroll for volume'}>
				<Button size="icon" variant="ghost" onclick={() => (muted = !muted)} aria-label="Mute">
					{#if muted || volume === 0}<MuteIcon />{:else if volume < 50}<VolumeLowIcon />{:else}<VolumeIcon />{/if}
				</Button>
			</Tip>
			<div class="flex items-center gap-2 overflow-hidden transition-all duration-200 {volShown ? 'w-40 pr-1 pl-1 opacity-100' : 'w-0 opacity-0'}">
				<Slider type="single" bind:value={volume} max={100} step={1} class="w-28 shrink-0" aria-label="Volume" onValueChange={() => (muted = false)} />
				<span class="text-muted-foreground w-9 shrink-0 font-mono text-sm tabular-nums">{muted ? 0 : volume}</span>
			</div>
		</div>
		<Tip text="Full screen · F"><Button size="icon" variant="ghost" onclick={fullscreen} aria-label="Full screen"><FullIcon /></Button></Tip>
	</div>
</div>
