<script lang="ts">
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import Pipette from '@lucide/svelte/icons/pipette';
	let {
		value = $bindable(),
		label,
		recent = [],
		onpreview,
		oncommit
	}: { value: string; label: string; recent?: string[]; onpreview?: (hex: string) => void; oncommit?: () => void } = $props();
	let open = $state(false);
	let text = $state('');
	let valid = $derived(/^#?[0-9a-f]{6}$/i.test(text));
	$effect(() => {
		text = value;
	});
	function choose(hex: string) {
		const normalized = hex.toLowerCase();
		if (normalized === value.toLowerCase()) return;
		value = normalized;
		onpreview?.(value);
	}
	// shadcn-svelte supplies the dialog, button and hex input. Vanilla Colorful
	// supplies an accessible two-dimensional hue/saturation picker.
	function attach(element: HTMLElement) {
		void import('vanilla-colorful/hex-color-picker.js');
		const change = (e: Event) => choose((e as CustomEvent<{ value: string }>).detail.value);
		element.addEventListener('color-changed', change);
		return () => {
			element.removeEventListener('color-changed', change);
			oncommit?.();
		};
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				size="room"
				variant="ghost"
				class="icon pigment"
				aria-label={label}
				title={label}
				style={'--chosen:' + value}
			>
				<Pipette />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="pop room-palette" aria-label={label} sideOffset={8} collisionPadding={10}>
		<div class="spectrum">
			<hex-color-picker color={value} {@attach attach}></hex-color-picker>
			{#if recent.length}
				<div class="recent" role="group" aria-label="Recent custom colours">
					{#each recent as color}
						<Button size="room" variant="ghost" class="icon" aria-pressed={value === color}
							aria-label={'Recent colour ' + color} title={color} onclick={() => choose(color)}>
							<span class:chosen={value === color} style:background={color}></span>
						</Button>
					{/each}
				</div>
			{/if}
			<Label class="hex">
				Hex <Input
					aria-label="Hex colour"
					class="field"
					type="text"
					bind:value={text}
					maxlength={7}
					aria-invalid={!valid}
					oninput={(e) => {
						const next = e.currentTarget.value.trim();
						if (/^#?[0-9a-f]{6}$/i.test(next)) choose('#' + next.replace('#', ''));
					}}
				/>
			</Label>
			<Button size="room" variant="default" class="action" disabled={!valid} onclick={() => (open = false)}>
				Done
			</Button>
		</div>
	</Popover.Content>
</Popover.Root>

<style>
	:global(.icon.pigment) {
		position: relative;
		border-radius: 50%;
		width: 26px;
		min-height: 26px;
		background: var(--chosen);
		color: white;
		border: 1px solid var(--edge2);
	}
	:global(.icon.pigment:hover) {
		background: var(--chosen);
		color: white;
		box-shadow: 0 0 0 3px var(--tint);
	}
	:global(.icon.pigment svg) {
		width: 14px;
		height: 14px;
		stroke-width: 2;
		filter: drop-shadow(0 1px 2px #000d);
	}
	.spectrum {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 12px;
		padding: 9px;
		align-items: center;
	}
	.recent {
		display: flex;
		flex-wrap: wrap;
		grid-column: 1/-1;
	}
	.recent span {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 1px solid var(--edge2);
	}
	.recent span.chosen {
		outline: 2px solid var(--iris);
		outline-offset: 1px;
	}
	.spectrum :global(.hex) {
		display: flex;
		min-width: 0;
		align-items: center;
		gap: 9px;
	}
	hex-color-picker {
		display: block;
		width: 100%;
		height: min(188px, 42dvh);
		grid-column: 1/-1;
	}
	hex-color-picker::part(saturation),
	hex-color-picker::part(hue) {
		border-radius: 8px;
	}
	@media (pointer: coarse), (max-width: 767px) {
		:global(.icon.pigment) {
			width: 40px;
			min-height: 40px;
		}
	}
</style>
