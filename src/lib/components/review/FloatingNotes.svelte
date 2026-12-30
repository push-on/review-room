<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import { flyPanel } from '#lib/client/ui-motion.js';
	import { within } from '#lib/client/util.js';
	import CommentsPanel from './CommentsPanel.svelte';

	let { r, width, height }: { r: Review; width: number; height: number } = $props();
	const gutter = 10;
	const reserve = $derived(height > 470 ? 90 : gutter);
	const maxWidth = $derived(within(Math.floor(width * .56), 290, 600));
	const size = $derived(within(r.layout.width, 290, maxWidth));
	const right = $derived(within(r.layout.noteRight ?? gutter, gutter, width - size - gutter));
	const top = $derived(within(r.layout.noteTop ?? gutter, gutter, height - reserve - 340));
	let drag = $state<{ id: number; x: number; y: number; scale: number; resize: boolean;
		width: number; right: number; top: number }>();
	function start(e: PointerEvent, resize: boolean) {
		if (e.button !== 0 || drag) return;
		const grip = e.currentTarget as HTMLElement;
		grip.setPointerCapture(e.pointerId);
		const work = grip.closest('.work')!;
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, scale: width / work.getBoundingClientRect().width,
			resize, width: size, right, top };
	}
	function adjust(x: number, y: number, resize: boolean, base = { width: size, right, top }) {
		if (resize) {
			r.layout.width = within(base.width - x, 290, Math.min(maxWidth, width - base.right - gutter));
		} else {
			r.layout.noteRight = within(base.right - x, gutter, width - size - gutter);
			r.layout.noteTop = within(base.top + y, gutter, Math.max(gutter, height - reserve - 340));
		}
	}
	function move(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) return;
		adjust(Math.round((e.clientX - drag.x) * drag.scale), Math.round((e.clientY - drag.y) * drag.scale), drag.resize, drag);
	}
	function key(e: KeyboardEvent, resize: boolean) {
		if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
		e.stopPropagation();
		e.preventDefault();
		const step = e.shiftKey ? 32 : 8;
		adjust(e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0,
			e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0, resize);
	}
</script>

<aside class="notes floating-notes" aria-label="Review panel" data-chrome="notes"
	transition:flyPanel={'top'} style:width={size+'px'} style:right={right+'px'}
	style:top={top+'px'} style:max-height={Math.max(0, height - top - reserve)+'px'}
	onpointerenter={() => r.enter('notes')}>
	{#each [false, true] as resize}
		<Button variant="ghost" size="room" class={resize ? 'resize' : 'move'}
			aria-label={resize ? 'Resize comments' : 'Move comments'}
			title={(resize ? 'Resize' : 'Move') + ' comments · Drag or use arrows · Double-click to reset'}
			onpointerdown={(e) => start(e, resize)} onpointermove={move}
			onlostpointercapture={() => drag = undefined} onkeydown={(e) => key(e, resize)}
			ondblclick={() => {
				if (resize) r.layout.width = 344;
				else r.layout.noteRight = r.layout.noteTop = gutter;
			}} />
	{/each}
	<CommentsPanel {r} floating />
</aside>

<style>
	.floating-notes {
		position: absolute;
		z-index: 9;
		display: flex;
		flex-direction: column;
		border-radius: 12px;
		background: color-mix(in srgb, var(--paper) 98%, transparent);
		box-shadow: 0 12px 34px #0004, 0 2px 6px #0002;
	}
	.floating-notes :global(button:is(.resize,.move)) { background: transparent; padding: 0; min-height: 0; display: grid; place-items: center; touch-action: none; flex: none; }
	.floating-notes :global(button:is(.resize,.move))::before { content: ''; background: var(--hint); opacity: .55; border-radius: 4px; }
	.floating-notes :global(button:is(.resize,.move):is(:hover,:focus-visible,:active))::before { background: var(--ink); opacity: 1; }
	.floating-notes :global(button.move) { width: 100%; height: 16px; cursor: grab; }
	.floating-notes :global(button.move):active { cursor: grabbing; }
	.floating-notes :global(button.move)::before { width: 40px; height: 4px; }
	.floating-notes :global(button.resize) { position: absolute; inset: 12px auto 12px -7px; width: 14px; cursor: ew-resize; z-index: 2; }
	.floating-notes :global(button.resize)::before { height: 36px; width: 4px; }
</style>
