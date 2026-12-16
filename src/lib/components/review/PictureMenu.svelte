<script lang="ts">
	import * as Menu from '#lib/components/ui/context-menu/index.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import type { Slot } from '#lib/client/playback.svelte.js';
	import { symbols } from '#lib/client/tool-icons.js';
	import type { Point } from '#lib/types.js';
	import { tick } from 'svelte';
	import { toast } from '#lib/client/notices.js';
	import Write from '@lucide/svelte/icons/message-square-plus';
	import Text from '@lucide/svelte/icons/type';
	import PictureViewMenu from './PictureViewMenu.svelte';
	import StyleSample from './StyleSample.svelte';
	import Copy from '@lucide/svelte/icons/copy';
	import Trash from '@lucide/svelte/icons/trash-2';
	let { r, i, at, W, H, drafting }: { r: Review; i: Slot; at: Point; W: number; H: number; drafting: boolean } =
		$props();
	const m = $derived(r.mark);
	const styles = $derived(m.tool === 'select' && !drafting ? undefined : m.styleOptions);
	const StyleIcon = $derived(symbols[m.targetTool || 'select']);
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
	async function editText() {
		if (!target()) return;
		const existing = label;
		await tick();
		m.startText(i, at, W, H, existing);
	}
</script>

<PictureViewMenu {r} {i}>
	{#if styles}
		<Menu.Sub>
			<Menu.SubTrigger>
				<StyleIcon />{styles.title}
				{#if m.currentStyle}<StyleSample kind={styles.id} value={m.currentStyle} />{/if}
			</Menu.SubTrigger>
			<Menu.SubContent class="pop room-context" collisionPadding={8}>
				<Menu.RadioGroup value={m.currentStyle}>
					{#each styles.choices as choice}
						<Menu.RadioItem value={choice} closeOnSelect onSelect={() => m.chooseStyle(choice)}>
							<StyleSample kind={styles.id} value={choice} />
							{choice[0].toUpperCase() + choice.slice(1)}
						</Menu.RadioItem>
					{/each}
				</Menu.RadioGroup>
			</Menu.SubContent>
		</Menu.Sub>
	{/if}
	{#if drafting && m.selected.length}
		{#if label}<Menu.Item onSelect={editText}><Text />Edit text</Menu.Item>{/if}
		<Menu.Item onSelect={() => m.duplicate()}><Copy />Duplicate<Menu.Shortcut>Ctrl D</Menu.Shortcut></Menu.Item>
		<Menu.Item onSelect={() => m.remove()} variant="destructive">
			<Trash />Delete mark<Menu.Shortcut>Del</Menu.Shortcut>
		</Menu.Item>
	{:else}
		<Menu.Item
			onSelect={() => {
				if (target()) r.write();
			}}
		>
			<Write />Add note<Menu.Shortcut>C</Menu.Shortcut>
		</Menu.Item>
	{/if}
</PictureViewMenu>
