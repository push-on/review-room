<script lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import { prefs } from '#lib/client/state.svelte.js';
	import { rates, stepRate } from '#lib/speed.js';
	import ToolButton from '../app/ToolButton.svelte';
	const label = $derived(prefs.rate + '×');
	const next = $derived(stepRate(prefs.rate, 1, true));
</script>

<div class="rate" role="group" aria-label="Playback speed" class:changed={prefs.rate !== 1}>
	<div class="steps">
		<ToolButton
			class="slow"
			label="Decrease playback speed"
			shortcut={'<'}
			disabled={prefs.rate <= rates[0]}
			onclick={() => (prefs.rate = stepRate(prefs.rate, -1))}
		>
			<Minus />
		</ToolButton>
		<ToolButton
			class="factor"
			label={'Playback speed ' + label + ' · Reset to 1×'}
			hint="Reset speed"
			shortcut="⇧ R"
			onclick={() => (prefs.rate = 1)}
		>
			{label}
		</ToolButton>
		<ToolButton
			class="fast"
			label="Increase playback speed"
			shortcut={'>'}
			disabled={prefs.rate >= rates[rates.length - 1]}
			onclick={() => (prefs.rate = stepRate(prefs.rate, 1))}
		>
			<Plus />
		</ToolButton>
	</div>
	<div class="compact">
		<ToolButton
			class="factor"
			label={'Playback speed ' + label + ' · Change to ' + next + '×'}
			hint={'Change speed to ' + next + '×'}
			shortcut={'>'}
			onclick={() => (prefs.rate = next)}
		>
			{label}
		</ToolButton>
	</div>
	<span class="sr-only" aria-live="polite" aria-atomic="true">{label} speed</span>
</div>

<style>
	.rate,
	.steps,
	.compact {
		display: flex;
		flex: none;
		align-items: center;
	}
	.rate {
		border-radius: 99px;
		background: var(--player-well, var(--well));
		font-variant-numeric: tabular-nums;
	}
	:global(.watch-overlay) .rate {
		backdrop-filter: blur(16px);
		box-shadow: inset 0 1px #ffffff0c;
	}
	.rate :global(button.icon) {
		border-radius: 99px;
		padding: 0;
		width: 31px;
		min-width: 0;
		height: 36px;
		min-height: 36px;
		color: inherit;
	}
	.rate :global(button.icon svg) {
		width: 15px;
		height: 15px;
		stroke-width: 2.2;
	}
	.rate :global(button.icon.factor) {
		width: 45px;
		font-size: 12px;
		font-weight: 650;
		letter-spacing: -0.02em;
	}
	.changed :global(button.icon.factor) {
		color: var(--iris);
		background: var(--tint);
	}
	:global(.watch) .rate :global(button.icon) {
		height: 38px;
		min-height: 38px;
	}
	:global(.watch-overlay) .rate.changed :global(button.icon.factor) {
		box-shadow: inset 0 -2px var(--video-track);
	}
	.compact {
		display: none;
	}
	@container (max-width:620px) {
		.steps {
			display: none;
		}
		.compact {
			display: flex;
		}
		.rate :global(button.icon.factor) {
			width: 50px;
		}
	}
	@media (max-width: 767px), (pointer: coarse) {
		.rate :global(button.icon),
		:global(.watch) .rate :global(button.icon) {
			height: 44px;
			min-height: 44px;
			width: 44px;
		}
		.rate :global(button.icon.factor) {
			width: 48px;
		}
	}
	@media (min-width: 768px) and (pointer: fine) {
		.rate, .rate :global(button.icon) { border-radius: 4px; }
		.rate :global(button.icon), :global(.watch) .rate :global(button.icon) { width: 26px; height: 30px; min-height: 30px; }
		.rate :global(button.icon.factor) { width: 42px; font-size: 11px; }
	}
</style>
