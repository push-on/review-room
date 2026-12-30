<script lang="ts">
	import { displayScale } from '#lib/client/display-scale.js';
	import { onDestroy } from 'svelte';
	import { flyPanel } from '#lib/client/ui-motion.js';
	import Grip from '@lucide/svelte/icons/grip-horizontal';
	import Left from '@lucide/svelte/icons/panel-left';
	import Top from '@lucide/svelte/icons/panel-top';
	import Float from '@lucide/svelte/icons/move';
	import { Button } from '#lib/components/ui/button/index.js';
	import { dropTools, toolPosition, type ToolDock } from '#lib/client/tool-dock.js';
	import { prefs } from '#lib/client/state.svelte.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import Menu from '../app/Menu.svelte';
	import Tools from './Tools.svelte';

	let { r }: { r: Review } = $props();
	const options = [
		['left', 'Dock left', Left], ['top', 'Dock at top', Top], ['float', 'Float toolbar', Float]
	] as const;
	let width = $state(0), height = $state(0), barW = $state(0), barH = $state(0);
	let drag: { id: number; dx: number; dy: number; x: number; y: number; handle: HTMLElement } | null = null;
	let preview = $state.raw<ReturnType<typeof dropTools> | null>(null);
	let suppressClick = false;
	// The outro can run after the dock's local effects are already inactive.
	const isRow = () => prefs.labDock === 'top' || (prefs.labDock === 'float' && prefs.labToolRow);
	const spanX = $derived(width - barW), spanY = $derived(height - barH);
	const at = $derived(preview
		? toolPosition('float', preview.x, preview.y, spanX, spanY)
		: toolPosition(prefs.labDock, prefs.labToolX, prefs.labToolY, spanX, spanY));

	function choose(dock: ToolDock) {
		if (dock === 'float') prefs.labToolRow = isRow();
		prefs.labDock = dock;
		r.wake();
	}
	function press(e: PointerEvent) {
		if (e.button !== 0 || drag || r.mark.active || r.mark.sizing || r.player.dragging) return;
		const handle = (e.target as Element).closest('button');
		if (!handle || handle.getAttribute('aria-expanded') === 'true') return;
		suppressClick = false;
		r.motion.stop();
		drag = { id: e.pointerId, dx: e.clientX * displayScale() - at.x, dy: e.clientY * displayScale() - at.y, x: e.clientX, y: e.clientY, handle };
		handle.setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		if (!preview && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
		if (e.buttons !== 1 && e.type !== 'pointerup') return cancel();
		e.preventDefault();
		r.movingTools = true;
		suppressClick = true;
		preview = dropTools(e.clientX * displayScale() - drag.dx, e.clientY * displayScale() - drag.dy, spanX, spanY, e.shiftKey);
	}
	function release(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		if (e.button !== 0 || e.buttons) return cancel();
		move(e);
		if (preview) {
			if (preview.dock === 'float') {
				prefs.labToolX = preview.x;
				prefs.labToolY = preview.y;
			}
			choose(preview.dock);
		}
		cancel();
	}
	function cancel(e?: PointerEvent) {
		if (!drag || (e && drag.id !== e.pointerId)) return;
		const { handle, id } = drag;
		drag = null;
		preview = null;
		r.movingTools = false;
		if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
	}
	function key(e: KeyboardEvent) {
		if (drag && e.key === 'Escape') {
			e.preventDefault();
			e.stopImmediatePropagation();
			cancel();
		}
	}
	onDestroy(() => cancel());
</script>

<svelte:window onblur={() => cancel()} onkeydowncapture={key} />
<!-- A global outro would keep the entire player alive underneath the next page. -->
<div class="reach" bind:clientWidth={width} bind:clientHeight={height}
	transition:flyPanel={isRow() ? 'top' : prefs.labDock}>
	{#if preview}
		<span class="snap left" class:active={preview.dock === 'left'}></span>
		<span class="snap top" class:active={preview.dock === 'top'}></span>
	{/if}
	<aside data-chrome="tools" data-dock={prefs.labDock} aria-label="Review tools"
		class="dock" class:row={isRow()} class:dragging={!!preview}
		bind:offsetWidth={barW} bind:offsetHeight={barH}
		style:transform={'translate3d(' + at.x + 'px,' + at.y + 'px,0)'}
		onpointerenter={() => r.enter('tools')} onpointerleave={() => { if (!drag) r.leave('tools'); }}>
		<div class="grip" role="group" aria-label="Toolbar position"
			onpointerdown={press} onpointermove={move} onpointerup={release}
			onpointercancel={cancel} onlostpointercapture={cancel}
			onclickcapture={(e) => { if (suppressClick && e.detail) { e.preventDefault(); e.stopPropagation(); } }}>
			<Menu label="Move toolbar · Drag or click to dock" align="left" width={210} class="icon dock-handle">
				{#snippet trigger()}<Grip />{/snippet}
				{#snippet children(close)}
					{#each options as [where, name, Icon]}
						<Button size="room" variant="ghost" class="menu-item" aria-pressed={prefs.labDock === where}
							onclick={() => { choose(where); close(); }}>
							<Icon />{name}
						</Button>
					{/each}
					<p class="fine">Hold Shift while dragging to skip snapping.</p>
				{/snippet}
			</Menu>
		</div>
		<Tools {r} horizontal={isRow()} />
	</aside>
</div>

<style>
	.reach {
		position: absolute;
		inset: 8px;
		pointer-events: none;
		z-index: 7;
	}
	.dock {
		position: absolute;
		inset: 0 auto auto 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 48px;
		max-height: 100%;
		max-width: 100%;
		pointer-events: auto;
		border-radius: 9px;
		border: 1px solid transparent;
		background: color-mix(in srgb, var(--paper) 97%, transparent);
		box-shadow: 0 2px 4px #0002, 0 8px 24px #0002;
	}
	.dock.row {
		flex-direction: row;
		width: max-content;
		height: 48px;
	}
	.dock.dragging {
		background-color: var(--well);
		will-change: transform;
		user-select: none;
	}
	.grip { flex: none; touch-action: none; }
	.grip :global(.dock-handle) {
		padding: 0;
		width: 40px;
		height: 24px;
		min-height: 0;
		cursor: grab;
		color: var(--hint);
		border-radius: 7px;
		touch-action: none;
	}
	.row .grip :global(.dock-handle) { width: 24px; height: 40px; }
	.row .grip :global(svg) { transform: rotate(90deg); }
	.grip :global(.dock-handle:hover), .dragging .grip :global(.dock-handle) { color: var(--iris); }
	.dragging .grip :global(.dock-handle) { cursor: grabbing; }
	.snap {
		position: absolute;
		display: block;
		background: var(--iris);
		border-radius: 4px;
		opacity: .25;
	}
	.snap.left { inset: 12% auto 12% -5px; width: 3px; }
	.snap.top { inset: -5px 12% auto; height: 3px; }
	.snap.active { opacity: 1; box-shadow: 0 0 6px var(--iris); }
	@media (min-width: 768px) and (pointer: fine) {
		.reach { inset: 4px; }
		.dock { width: var(--rail-size); border-radius: 4px; background: var(--shelf); box-shadow: 0 2px 8px #0002; }
		.dock.row { width: max-content; height: var(--rail-size); }
		.grip :global(.dock-handle) { width: 30px; height: 18px; min-height: 18px; }
		.row .grip :global(.dock-handle) { width: 18px; height: 30px; }
	}
</style>
