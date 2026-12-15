<script lang="ts">
	import { onMount } from 'svelte';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Markup } from '#lib/client/markup.svelte.js';
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';

	let {
		m,
		x0,
		y0,
		W,
		H,
		paneWidth,
		paneHeight
	}: { m: Markup; x0: number; y0: number; W: number; H: number; paneWidth: number; paneHeight: number } =
		$props();
	let input = $state<HTMLTextAreaElement | null>(null);
	const edit = $derived(m.inline!);
	const font = $derived(Math.max(1, ((edit.shape.font || 28) * W) / 1000));
	const a = $derived(edit.shape.pts[0]),
		b = $derived(edit.shape.pts[1]);
	const left = $derived(x0 + a[0] * W),
		top = $derived(y0 + a[1] * H);
	const width = $derived(
		Math.min(Math.max(40, W), Math.max(edit.value ? 30 : Math.min(font * 5.6, 132), (b[0] - a[0]) * W + 4))
	);
	const height = $derived(Math.max(font * 1.2, (b[1] - a[1]) * H));
	const buttonsX = $derived(Math.max(4, Math.min(paneWidth - 84, left + width - 40)));
	const buttonsY = $derived(Math.max(4, Math.min(paneHeight - 44, top > 48 ? top - 44 : top + height + 9)));
	const hintId = $props.id();
	onMount(() => {
		input?.focus({ preventScroll: true });
		if (edit?.existing) input?.select();
	});
	function key(e: KeyboardEvent) {
		e.stopPropagation();
		if (e.isComposing) return;
		if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) {
			e.preventDefault();
			m.finishText(e.key === 'Escape');
		}
	}
</script>

<div
	class="on-picture"
	role="group"
	aria-label="Edit text on picture"
	onpointerdown={(e) => e.stopPropagation()}
	ondblclick={(e) => e.stopPropagation()}
	oncontextmenu={(e) => e.stopPropagation()}
	onpointermove={(e) => e.stopPropagation()}
	onwheel={(e) => e.stopPropagation()}
>
	<span class="sr-only" id={hintId}>Enter to finish. Shift Enter for a new line. Escape to cancel.</span>
	<div
		class="label-box"
		class:filled={edit.shape.appearance === 'label'}
		class:plain={edit.shape.appearance === 'plain'}
		style:left={left + 'px'}
		style:top={top + 'px'}
		style:width={width + 'px'}
		style:height={height + 'px'}
		style:--size={font + 'px'}
		style:--ink-color={edit.shape.c}
		style:transform={'rotate(' + (edit.shape.angle || 0) + 'deg)'}
	>
		<Textarea
			bind:ref={input}
			value={edit.value}
			aria-label="Text on picture"
			aria-describedby={hintId}
			placeholder="Type here"
			class="inline-lettering"
			rows={1}
			maxlength={500}
			spellcheck={false}
			oninput={(e) => m.typeText(e.currentTarget.value)}
			onkeydown={key}
			onblur={(e) => {
				if (!(e.relatedTarget as Element | null)?.closest?.('[data-label-action]')) m.finishText();
			}}
		/>
	</div>
	<div class="text-actions" style:top={buttonsY + 'px'} style:left={buttonsX + 'px'}>
		<Button
			variant="ghost"
			size="room"
			class="icon"
			data-label-action
			aria-label="Cancel text"
			title="Cancel · Esc"
			onpointerdown={(e) => e.preventDefault()}
			onclick={() => m.finishText(true)}
		>
			<X />
		</Button>
		<Button
			variant="ghost"
			size="room"
			class="icon accept"
			data-label-action
			aria-label="Finish text"
			title="Finish · Enter"
			onpointerdown={(e) => e.preventDefault()}
			onclick={() => m.finishText()}
		>
			<Check />
		</Button>
	</div>
</div>

<style>
	.on-picture {
		position: absolute;
		inset: 0;
		z-index: 6;
		pointer-events: none;
	}
	.label-box,
	.text-actions {
		position: absolute;
		pointer-events: auto;
	}
	.label-box {
		outline: 1px dashed #fffc;
		outline-offset: 4px;
		box-shadow: 0 0 0 5px #0002;
		cursor: text;
	}
	.label-box :global(.inline-lettering) {
		color: var(--ink-color);
		-webkit-text-fill-color: currentColor;
		caret-color: currentColor;
		font:
			600 var(--size)/1.2 Arial,
			sans-serif;
		white-space: pre-wrap;
		overflow-wrap: break-word;
		letter-spacing: 0;
		text-shadow:
			0 1px 2px #000d,
			0 0 4px #0006;
		display: block;
		field-sizing: fixed;
		box-sizing: border-box;
		touch-action: manipulation;
		height: 100%;
		width: 100%;
		min-height: 0;
		resize: none;
		padding: 0;
		margin: 0;
		overflow: hidden;
		background: transparent;
		outline: none;
		box-shadow: none;
		transition: none;
		border-radius: 0;
		border: 0;
		user-select: text;
		cursor: text;
	}
	.label-box.filled {
		background: rgba(10, 12, 17, 0.88);
		box-shadow: 0 0 0 calc(var(--size) * 0.22) rgba(10, 12, 17, 0.88);
	}
	.label-box:is(.plain, .filled) :global(.inline-lettering) {
		text-shadow: none;
	}
	.label-box :global(.inline-lettering::placeholder) {
		color: #fff9;
		-webkit-text-fill-color: #fff9;
		font-weight: 450;
	}
	.text-actions {
		display: flex;
		align-items: center;
		gap: 1px;
		padding: 3px;
		background: #16171ae8;
		color: white;
		border-radius: 11px;
		box-shadow: 0 2px 12px #0003;
		--iris: white;
		--hover: #ffffff26;
		--second: white;
		--ink: white;
	}
	.text-actions :global(.icon) {
		width: 32px;
		min-height: 30px;
		color: inherit;
	}
	.text-actions :global(.accept) {
		background: #ffffffe6;
		color: #1b1c20;
	}
	@media (pointer: coarse) {
		.text-actions :global(.icon) {
			width: 39px;
			min-height: 38px;
		}
	}
</style>
