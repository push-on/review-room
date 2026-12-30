<script lang="ts">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import { arrive } from '#lib/client/ui-motion.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { app } from '#lib/client/state.svelte.js';

	let { label, horizontal = false, children, items }: {
		label: string; horizontal?: boolean; children: Snippet<[boolean, boolean, string]>;
		items: Snippet<[() => void]>;
	} = $props();
	const id = $props.id();
	let open = $state(false);
	let held = $state(false);
	let mouse = $state(false);
	let returnTo = $state<HTMLElement | null>(null);
	let container = $state<HTMLElement | null>(null);
	let panel = $state<HTMLElement | null>(null);
	let timer: ReturnType<typeof setTimeout>;
	const side = $derived(app.device === 'narrow' ? 'top' : horizontal ? 'bottom' : 'right');
	const stop = () => clearTimeout(timer);
	function close() {
		stop();
		open = false;
	}
	function enter(e: PointerEvent) {
		stop();
		if (open || e.pointerType !== 'mouse' || e.buttons || app.device === 'narrow') return;
		timer = setTimeout(() => { mouse = true; open = true; }, 165);
	}
	function leave(e: PointerEvent) {
		stop();
		if (!open || e.pointerType !== 'mouse' || app.device === 'narrow') return;
		timer = setTimeout(() => {
			if (panel?.querySelector('[data-advanced], :focus-visible') || panel?.matches(':hover')) return;
			close();
		}, 215);
	}
	function keyboardFocus() {
		returnTo = container?.querySelector<HTMLButtonElement>('button.tool') ?? null;
		void tick().then(() => {
			if (open && !mouse) panel?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
		});
	}
	function show(pointer: boolean) {
		stop();
		mouse = pointer;
		if (open && !mouse) keyboardFocus();
		open = true;
	}
	// One real button owns the entire slot. The popover uses its wrapper for
	// positioning only. Long press and right-click open without applying a tool.
	function trigger(node: HTMLElement) {
		const down = (e: PointerEvent) => {
			held = false;
			stop();
			mouse = true;
			if (e.button !== 0 || !(e.target as Element).closest('button.tool')) return;
			timer = setTimeout(() => { held = true; show(true); }, 360);
		};
		const key = (e: KeyboardEvent) => {
			if (!(e.target as Element).closest('button.tool')) return;
			if (e.key !== 'ArrowDown' && e.key !== 'ArrowRight' && e.key !== 'ContextMenu' &&
				!(e.shiftKey && e.key === 'F10')) return;
			e.preventDefault();
			e.stopPropagation();
			show(false);
		};
		const click = (e: MouseEvent) => {
			if ((e.target as Element).closest('button.tool')) show(e.detail !== 0);
		};
		const context = (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			show(!!(e.clientX || e.clientY || e.button === 2));
		};
		node.addEventListener('pointerenter', enter);
		node.addEventListener('pointerleave', leave);
		node.addEventListener('pointerdown', down);
		node.addEventListener('pointerup', stop);
		node.addEventListener('pointercancel', stop);
		node.addEventListener('keydown', key);
		node.addEventListener('click', click);
		node.addEventListener('contextmenu', context);
		return { destroy() {
			node.removeEventListener('pointerenter', enter);
			node.removeEventListener('pointerleave', leave);
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointerup', stop);
			node.removeEventListener('pointercancel', stop);
			node.removeEventListener('keydown', key);
			node.removeEventListener('click', click);
			node.removeEventListener('contextmenu', context);
		} };
	}
	function focusChoices(e: Event) {
		e.preventDefault();
		if (!mouse) keyboardFocus();
	}
	function restoreFocus(e: Event) {
		e.preventDefault();
		if (!mouse && !open && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
		returnTo = null;
	}
	function navigate(e: KeyboardEvent) {
		if (e.defaultPrevented || !/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
		if ((e.target as HTMLElement).closest('[role=slider],[role=combobox],input')) return;
		const choices = Array.from(panel?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
		if (!choices.length) return;
		e.stopPropagation();
		e.preventDefault();
		const at = choices.indexOf(document.activeElement as HTMLButtonElement);
		const direction = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
		choices[e.key === 'Home' ? 0 : e.key === 'End' ? choices.length - 1 :
			(at + direction + choices.length) % choices.length].focus();
	}
	$effect(() => {
		if (!open) return;
		const dismiss = () => close();
		window.dispatchEvent(new Event('rr:quick-tools'));
		window.addEventListener('rr:quick-tools', dismiss);
		window.addEventListener('blur', dismiss);
		return () => {
			window.removeEventListener('rr:quick-tools', dismiss);
			window.removeEventListener('blur', dismiss);
		};
	});
	onDestroy(stop);
</script>

<div class="tool-anchor" role="group" aria-label={label} bind:this={container} use:trigger>
	<!-- Keep hints out of an open flyout and its keyboard focus return. -->
	<Tooltip.Provider delayDuration={300} disabled={open || !!returnTo}>
		{@render children(held, open, id)}
	</Tooltip.Provider>
	<Popover.Root bind:open>
		<Popover.Content {id} customAnchor={container} class="pop quick-tools" aria-label={label}
			data-tool-flyout="" bind:ref={panel} {side} sideOffset={8} align="center" collisionPadding={8}
			preventScroll={false} trapFocus={!mouse}
			onOpenAutoFocus={focusChoices} onCloseAutoFocus={restoreFocus}
			onpointerenter={stop} onpointerleave={leave} onkeydown={navigate}>
			<div class="subtools" class:row={side !== 'right'} use:arrive={'menu'}>
				{@render items(close)}
			</div>
		</Popover.Content>
	</Popover.Root>
</div>

<style>
	.tool-anchor { display: flex; flex: none; }
	:global(.pop.quick-tools) {
		width: max-content;
		max-width: calc(calc(100vw * var(--display-scale, 1)) - 16px);
		border-radius: 8px;
		padding: 4px;
		background: var(--lift);
		overscroll-behavior: contain;
	}
	.subtools { display: flex; flex-direction: column; gap: 2px; align-items: center; }
	.subtools.row { flex-direction: row; }
	.subtools :global(.icon) { width: 36px; height: 36px; flex: none; border-radius: 5px; }
	.subtools :global(.icon[aria-pressed='true']) { background: var(--tint); color: var(--iris); }
	@media (pointer: coarse), (max-width: 767px) {
		.subtools :global(.icon) { width: 42px; height: 42px; }
	}
</style>
