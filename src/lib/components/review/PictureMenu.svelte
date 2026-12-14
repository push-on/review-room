<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import { type Review, toolNames, shortcut } from '#lib/client/review.svelte.js';
	import { type Slot } from '#lib/client/playback.svelte.js';
	import { symbols, tools } from '#lib/client/tool-icons.js';
	import type { Point } from '#lib/types.js';
	import { tick } from 'svelte';
	import { toast } from 'svelte-sonner';
	import Check from '@lucide/svelte/icons/check';
	import Write from '@lucide/svelte/icons/message-square-plus';
	import Pin from '@lucide/svelte/icons/map-pin';
	import Text from '@lucide/svelte/icons/type';
	import Fit from '@lucide/svelte/icons/scan';
	import Native from '@lucide/svelte/icons/scan-search';
	import Copy from '@lucide/svelte/icons/copy';
	import Link from '@lucide/svelte/icons/link-2';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Eye from '@lucide/svelte/icons/eye';
	import Hide from '@lucide/svelte/icons/eye-off';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Play from '@lucide/svelte/icons/play';
	let { r, i, at, W, H, drafting }: { r: Review; i: Slot; at: Point; W: number; H: number; drafting: boolean } =
		$props();
	const m = $derived(r.mark);
	const Icon = $derived(symbols[m.tool]);
	const label = $derived(
		drafting && m.selected.length === 1 && m.selectedShapes[0]?.tool === 'text'
			? m.selectedShapes[0]
			: undefined
	);
	function target() {
		if (!r.accepts(i)) {
			if (m.dirty || m.polygon.length) {
				toast.info('Finish the current draft before marking another side.');
				return false;
			}
			r.target(i, r.reference ? (i ? 'reference' : 'render') : 'both');
		}
		return r.lockTime();
	}
	function pin() {
		if (!target()) return;
		m.choose('pin');
		m.begin(at, W, H, false);
		m.end();
	}
	async function type(edit = false) {
		if (!target()) return;
		const existing = edit ? label : undefined;
		await tick();
		m.startText(i, at, W, H, existing);
	}
</script>

<Menu.Content
	class="pop room-context"
	preventScroll={false}
	collisionPadding={8}
	onCloseAutoFocus={(e) => e.preventDefault()}
>
	{#if drafting && m.selected.length}
		{#if label}<Menu.Item onSelect={() => type(true)}><Text />Edit text</Menu.Item>{/if}
		<Menu.Item onSelect={() => m.duplicate()}><Copy />Duplicate<Menu.Shortcut>Ctrl D</Menu.Shortcut></Menu.Item>
		<Menu.Item onSelect={() => m.remove()} variant="destructive">
			<Trash />Delete mark<Menu.Shortcut>Del</Menu.Shortcut>
		</Menu.Item>
		<Menu.Separator />
	{/if}
	<Menu.Item
		onSelect={() => {
			if (target()) r.write();
		}}
	>
		<Write />Add note<Menu.Shortcut>C</Menu.Shortcut>
	</Menu.Item>
	<Menu.Item onSelect={pin}><Pin />Pin here<Menu.Shortcut>P</Menu.Shortcut></Menu.Item>
	<Menu.Item onSelect={() => type()}><Text />Type here<Menu.Shortcut>T</Menu.Shortcut></Menu.Item>
	<Menu.Sub>
		<Menu.SubTrigger><Icon />Tools</Menu.SubTrigger>
		<Menu.SubContent class="pop room-context" collisionPadding={7}>
			{#each tools as tool}
				{@const Glyph = symbols[tool]}
				<Menu.Item onSelect={() => m.choose(tool)}>
					<Glyph />{toolNames[tool]}
					{#if tool === m.tool}<Check />{/if}
					<Menu.Shortcut>{shortcut(tool)}</Menu.Shortcut>
				</Menu.Item>
			{/each}
		</Menu.SubContent>
	</Menu.Sub>
	{#if m.canUndo || m.canRedo}
		<Menu.Separator />
		<Menu.Item disabled={!m.canUndo} onSelect={() => m.undo()}><Undo />Undo</Menu.Item>
		<Menu.Item disabled={!m.canRedo} onSelect={() => m.redo()}><Redo />Redo</Menu.Item>
	{/if}
	<Menu.Separator />
	{#if !r.still}<Menu.Item onSelect={() => r.player.toggle()}>
			<Play />Play<Menu.Shortcut>Space</Menu.Shortcut>
		</Menu.Item>{/if}
	<Menu.Item onSelect={() => r.fit()}><Fit />Fit to window<Menu.Shortcut>0</Menu.Shortcut></Menu.Item>
	<Menu.Item onSelect={() => r.native()}><Native />Actual size<Menu.Shortcut>1</Menu.Shortcut></Menu.Item>
	<Menu.Item onSelect={() => (m.show = !m.show)}>
		{#if m.show}<Hide />Hide marks{:else}<Eye />Show marks{/if}<Menu.Shortcut>M</Menu.Shortcut>
	</Menu.Item>
	<Menu.Separator />
	<Menu.Item onSelect={() => r.copy()}><Link />Copy view link</Menu.Item>
</Menu.Content>
