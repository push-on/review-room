<script lang="ts">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import { arrive } from '#lib/client/ui-motion.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { app } from '#lib/client/state.svelte.js';
	import ToolSlot from './ToolSlot.svelte';

	let { label, horizontal = false, children, items }: {
		label: string; horizontal?: boolean; children: Snippet<[boolean]>;
		items: Snippet<[() => void]>;
	} = $props();
	let open = $state(false);
	let mouse = false;
	let preview = false;
	let returnTo: HTMLElement | null = null;
	let container: HTMLElement;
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
		timer = setTimeout(() => { mouse = true; preview = true; open = true; }, 165);
	}
	function leave(e: PointerEvent) {
		stop();
		if (!open || e.pointerType !== 'mouse') return;
		timer = setTimeout(() => {
			if (panel?.querySelector('[data-advanced], :focus-visible') || panel?.matches(':hover')) return;
			close();
		}, 215);
	}
	function trigger(node: HTMLElement) {
		container = node;
		const down = () => { mouse = true; if (!open) preview = false; stop(); };
		const key = () => { mouse = false; preview = false; stop(); };
		const click = (e: MouseEvent) => {
			if ((e.target as Element).closest('button.tool')) {
				mouse = e.detail !== 0;
				preview = false;
				stop();
				open = true;
			}
		};
		node.addEventListener('pointerenter', enter);
		node.addEventListener('pointerleave', leave);
		node.addEventListener('pointerdown', down);
		node.addEventListener('keydown', key);
		node.addEventListener('click', click);
		return { destroy() {
			node.removeEventListener('pointerenter', enter);
			node.removeEventListener('pointerleave', leave);
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('keydown', key);
			node.removeEventListener('click', click);
		} };
	}
	function focusChoices(e: Event) {
		e.preventDefault();
		if (mouse) return;
		returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		void tick().then(() => {
			if (open && !mouse) panel?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
		});
	}
	function restoreFocus(e: Event) {
		if (mouse || returnTo?.isConnected) e.preventDefault();
		if (!mouse && !open) returnTo?.focus({ preventScroll: true });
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

<div class="tool-anchor" use:trigger>
	<ToolSlot {label} {children} bind:open quick>
		{#snippet flyout(corner)}
			<Popover.Root bind:open>
				<Popover.Trigger class="family-corner" aria-label={label} title={label}
					onclickcapture={(e) => {
						// The first corner click confirms an already visible hover menu.
						if (open && preview && e.detail) {
							preview = false;
							e.preventDefault();
							e.stopPropagation();
						}
					}}>
					{@render corner()}
				</Popover.Trigger>
				<Popover.Content class="pop quick-tools" aria-label={label} data-tool-flyout="" bind:ref={panel}
					{side} sideOffset={8} align="center" collisionPadding={8} preventScroll={false}
					onOpenAutoFocus={focusChoices}
					onCloseAutoFocus={restoreFocus}
					onInteractOutside={(e) => { if (container?.contains(e.target as Node)) e.preventDefault(); }}
					onpointerenter={stop} onpointerleave={leave} onkeydown={navigate}>
					<div class="subtools" class:row={side !== 'right'} use:arrive={'menu'}>
						{@render items(close)}
					</div>
				</Popover.Content>
			</Popover.Root>
		{/snippet}
	</ToolSlot>
</div>

<style>
	.tool-anchor { display: flex; flex: none; }
	:global(.pop.quick-tools) {
		width: max-content;
		max-width: calc(100vw - 16px);
		border-radius: 13px;
		padding: 4px;
		background: var(--lift);
		overscroll-behavior: contain;
	}
	.subtools { display: flex; flex-direction: column; gap: 2px; align-items: center; }
	.subtools.row { flex-direction: row; }
	.subtools :global(.icon) { width: 36px; height: 36px; flex: none; border-radius: 9px; }
	.subtools :global(.icon[aria-pressed='true']) { background: var(--tint); color: var(--iris); }
	@media (pointer: coarse), (max-width: 767px) {
		.subtools :global(.icon) { width: 42px; height: 42px; }
	}
</style>
