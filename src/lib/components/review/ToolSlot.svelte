<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	let { label, open = $bindable(false), children, flyout, quick = false }: {
		label: string;
		open?: boolean;
		quick?: boolean;
		children: Snippet<[boolean]>;
		flyout: Snippet<[Snippet]>;
	} = $props();
	let held = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	function cancel() {
		clearTimeout(timer);
	}
	function press(e: PointerEvent) {
		held = false;
		cancel();
		if (e.button !== 0 || !(e.target as Element).closest('.tool')) return;
		timer = setTimeout(() => {
			held = true;
			open = true;
		}, 360);
	}
	onDestroy(cancel);
</script>

<div
	class="family"
	role="group"
	aria-label={label}
	onpointerdown={press}
	onpointerleave={cancel}
	onpointercancel={cancel}
	onpointerup={cancel}
	oncontextmenu={(e) => {
		e.preventDefault();
		e.stopPropagation();
		cancel();
		open = true;
	}}
>
	{@render children(held || (open && !quick))}

	{#snippet corner()}<span class="fold" aria-hidden="true"></span>{/snippet}
	{@render flyout(corner)}
</div>

<style>
	.family {
		display: flex;
		flex: none;
		position: relative;
	}
	.family :global(.family-corner) {
		position: absolute;
		inset: auto -1px -1px auto;
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
		width: 16px;
		height: 16px;
		padding: 0 4px 4px 0;
		border-radius: 6px;
		color: var(--hint);
		cursor: pointer;
	}
	/* Separate the small group indicator from the mouse and touch target sizes. */
	.fold {
		width: 6px;
		height: 6px;
		flex: none;
		background: currentColor;
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
	}
	.family :global(.family-corner:is(:hover, :focus-visible, [data-state='open'])) {
		color: var(--iris);
		background: var(--hover);
	}
	.family :global(.tool[data-tool] .tool-key) {
		inset: 0 0 auto auto;
	}
	.family :global(.tool[data-tool]:has(.tool-key) svg) {
		translate: -4px 1px;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.family :global(.family-corner) {
			width: 20px;
			height: 20px;
		}
	}
</style>
