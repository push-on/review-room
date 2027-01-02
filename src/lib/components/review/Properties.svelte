<script lang="ts">
	import { symbols } from '#lib/client/tool-icons.js';
	import { lab } from '#lib/client/channel.js';
	import { penWidth, eraserWidth } from '#lib/client/brush-sizing.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import Type from '@lucide/svelte/icons/type';
	import ColorPicker from '../app/ColorPicker.svelte';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import Choice from '../app/Choice.svelte';
	import { percent } from '#lib/client/options.js';
	import Range from '../app/Range.svelte';
	import { type Review, toolNames } from '#lib/client/review.svelte.js';
	import { app, prefs } from '#lib/client/state.svelte.js';
	import { COLORS } from '#lib/client/util.js';
	import Menu from '../app/Menu.svelte';
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import Plus from '@lucide/svelte/icons/plus';
	import Minus from '@lucide/svelte/icons/minus';
	import Rotate from '@lucide/svelte/icons/rotate-cw';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Distribute from '@lucide/svelte/icons/align-horizontal-distribute-center';
	import Vertical from '@lucide/svelte/icons/align-vertical-distribute-center';
	import Tuning from '@lucide/svelte/icons/sliders-horizontal';
	import Stamp from '@lucide/svelte/icons/stamp';
	import Swatch from '@lucide/svelte/icons/swatch-book';
	import { TOOLS } from '#lib/marks.js';
	let { r, compact = false }: { r: Review; compact?: boolean } = $props();
	const m = $derived(r.mark),
		tool = $derived(m.targetTool);
	const Symbol = $derived(symbols[tool || 'select']);
	const drawable = $derived(!!tool && TOOLS.includes(tool));
	// A stroke must never reorder the palette or change the width of the toolbar.
	const colors = COLORS;
	const recent = $derived(prefs.recent.filter((c) => /^#[a-f0-9]{6}$/i.test(c) && !colors.includes(c.toLowerCase())));
	const fillable = $derived(tool === 'ellipse' || tool === 'rect' || tool === 'polygon');
	let stamp = $state('');
	function save() {
		if (!tool) return;
		prefs.presets = [
			{ tool, color: m.color, size: m.size, opacity: m.opacity, fill: m.fill, font: m.font },
			...prefs.presets
		].slice(0, 16);
	}
</script>

{#snippet content()}
	<div class="props" class:wrap={compact || app.device === 'narrow'}>
		{#if m.selected.length && m.tool === 'select'}
			<span class="prop-tool" title={toolNames[tool || 'select']}><Symbol /></span>
			<Separator orientation="vertical" class="vr"></Separator>
			<Button
				size="room"
				variant="ghost"
				class="icon small"
				title="Duplicate (Ctrl D)"
				aria-label="Duplicate"
				onclick={() => m.duplicate()}
			>
				<Copy />
			</Button>
			{#if m.selectedShapes.length && !(lab && tool === 'text' && m.selected.length === 1)}
				<Button
					size="room"
					variant="ghost"
					class="icon small"
					title="Shrink"
					aria-label="Shrink"
					onclick={() => m.resize(0.9)}
				>
					<Minus />
				</Button>
				<Button
					size="room"
					variant="ghost"
					class="icon small"
					title="Enlarge"
					aria-label="Enlarge"
					onclick={() => m.resize(1.1)}
				>
					<Plus />
				</Button>
				<Button
					size="room"
					variant="ghost"
					class="icon small"
					title="Rotate 15° · Shift to reverse"
					aria-label="Rotate 15 degrees"
					onclick={(e) => m.rotate(e.shiftKey ? -15 : 15)}
				>
					<Rotate />
				</Button>
				{#if m.selectedShapes.length > 2}
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						title="Distribute horizontally"
						aria-label="Distribute horizontally"
						onclick={() => m.distribute('cx')}
					>
						<Distribute />
					</Button>
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						title="Distribute vertically"
						aria-label="Distribute vertically"
						onclick={() => m.distribute('cy')}
					>
						<Vertical />
					</Button>
				{/if}
			{/if}
			<Button
				size="room"
				variant="ghost"
				class="icon small danger"
				title="Delete selection"
				aria-label="Delete selection"
				onclick={() => m.remove()}
			>
				<Trash />
			</Button>
		{/if}
		{#if m.tool === 'polygon'}
			<Button
				size="room"
				variant="secondary"
				aria-label="Close shape"
				title="Close shape"
				class="icon small"
				disabled={m.polygon.length < 3}
				onclick={() => m.finishPolygon()}
			>
				<Check />
			</Button>
		{/if}
		{#if m.brushEnabled && tool === 'trim'}
			<Menu label="Stroke eraser size" class="icon small" align="left" width={270}>
				{#snippet trigger()}<Tuning />{/snippet}
				{#snippet children()}
					<div class="brush">
						<div class="setting">
							Diameter <Range label="Stroke eraser diameter" {...eraserWidth} value={m.trimDiameter}
								format={(n) => n + ' px'} oninput={(n) => (m.trimDiameter = n)} />
						</div>
					</div>
				{/snippet}
			</Menu>
		{/if}
		{#if drawable}
			{#if m.tool === 'select' || m.tool === 'polygon'}
				<Separator orientation="vertical" class="vr"></Separator>
			{/if}
			{#if tool === 'text'}
				{#if m.tool === 'select' && m.selectedShapes.length === 1}
					<Button
						size="room"
						variant="ghost"
						class="icon small"
						title="Edit on picture"
						aria-label="Edit text on picture"
						onclick={() => {
							const label = m.selectedShapes[0],
								view = r.getView(r.slot);
							m.startText(
								r.reference && r.side === 'reference' ? 1 : r.slot,
								label.pts[0],
								view.w * view.scale,
								view.h * view.scale,
								label
							);
						}}
					>
						<Type />
					</Button>
				{/if}
				<Menu label="Saved stamps" class="icon small" align="left">
					{#snippet trigger()}<Stamp />{/snippet}
					{#snippet children(close)}
						<span class="kicker">Reusable stamps</span>
						{#each prefs.stamps as s, j}
							<div class="row">
								<Button
									size="room"
									variant="ghost"
									class="menu-item"
									onclick={() => {
										m.property({ text: s });
										close();
									}}
								>
									<span class="cut">{s}</span>
								</Button>
								<Button
									size="room"
									variant="ghost"
									class="icon small danger"
									aria-label={'Remove ' + s}
									onclick={() => prefs.stamps.splice(j, 1)}
								>
									<Trash />
								</Button>
							</div>
						{/each}
						<form
							class="row"
							onsubmit={(e) => {
								e.preventDefault();
								if (stamp.trim()) {
									prefs.stamps.push(stamp.trim());
									stamp = '';
								}
							}}
						>
							<Input
								class="field"
								type="text"
								aria-label="New stamp"
								bind:value={stamp}
								maxlength={80}
								placeholder="Add stamp"
							/>
							<Button size="room" variant="ghost" type="submit" class="icon" aria-label="Save stamp">
								<Plus />
							</Button>
						</form>
					{/snippet}
				</Menu>
			{/if}
			{#each colors as c}
				<Button
					size="room"
					variant="ghost"
					class="color"
					title={c}
					aria-label={'Colour ' + c}
					aria-pressed={m.color === c}
					style={`--color:${c}`}
					onclick={() => m.property({ c })}
				>
					{#if m.color === c}<Check />{/if}
				</Button>
			{/each}
			<ColorPicker
				label="Custom colour"
				{recent}
				value={m.color}
				onpreview={(c) => m.previewProperty({ c })}
				oncommit={() => m.commitProperty()}
			/>
			<Separator orientation="vertical" class="vr"></Separator>
			<Menu label="Brush and appearance" class="icon small" align="left" width={270}>
				{#snippet trigger()}<Tuning />{/snippet}
				{#snippet children()}
					<div class="brush">
						{#if tool === 'text'}
							<div class="setting">
								Text size <Range
									label="Text size"
									min={8}
									max={160}
									value={m.font}
									oninput={(n) => m.previewProperty({ font: n })}
									oncommit={() => m.commitProperty()}
								/>
							</div>
						{:else}
							<div class="setting">
								Width <Range
									label="Width"
									{...penWidth}
									value={m.size}
									oninput={(n) => m.previewProperty({ w: n })}
									oncommit={() => m.commitProperty()}
								/>
							</div>
						{/if}
						<div class="setting">
							Opacity <Range
								label="Opacity"
								min={0.05}
								max={1}
								step={0.05}
								value={m.opacity}
								format={percent}
								oninput={(n) => m.previewProperty({ opacity: n })}
								oncommit={() => m.commitProperty()}
							/>
						</div>
						{#if tool === 'pen' || tool === 'highlight'}
							{#if m.brushEnabled}
								<p class="fine"><Kbd>{prefs.labSizeKey}</Kbd> + drag on the picture to resize</p>
							{/if}
							<div class="setting">
								Smoothing <Range
									label="Smoothing"
									max={1}
									step={0.05}
									value={prefs.smooth}
									format={percent}
									oninput={(n) => m.previewProperty({ smooth: n })}
									oncommit={() => m.commitProperty()}
								/>
							</div>
							{#if tool === 'pen'}<Label>
									<Checkbox bind:checked={prefs.pressure} /> Stylus pressure
								</Label>{/if}
						{/if}
					</div>
				{/snippet}
			</Menu>
			{#if fillable}<Label class="toggler">
					<Checkbox checked={m.fill} onCheckedChange={(e) => m.property({ fill: e })} />Fill
				</Label>{/if}
			{#if tool === 'arrow'}
				<Choice
					label="Arrowheads"
					value={m.head || 'end'}
					options={[
						['end', 'End'],
						['both', 'Both ends'],
						['start', 'Start']
					]}
					onchange={(head) => m.property({ head: head as 'start' | 'end' | 'both' })}
				/>
			{/if}
			<Menu label="Tool presets" class="icon small">
				{#snippet trigger()}<Swatch />{/snippet}
				{#snippet children(close)}
					<Button
						size="room"
						variant="ghost"
						class="menu-item"
						onclick={() => {
							save();
							close();
						}}
					>
						<Plus />Save as preset
					</Button>
					{#each prefs.presets as p, j}
						<div class="row">
							<Button
								size="room"
								variant="ghost"
								class="menu-item"
								onclick={() => {
									m.choose(p.tool);
									m.property({
										c: p.color,
										w: p.size,
										opacity: p.opacity,
										fill: p.fill,
										font: p.font
									});
									close();
								}}
							>
								<span class="sample" style:background={p.color}></span>{toolNames[p.tool]} · {p.size}
							</Button>
							<Button
								size="room"
								variant="ghost"
								class="icon small danger"
								aria-label="Remove preset"
								onclick={() => prefs.presets.splice(j, 1)}
							>
								<Trash />
							</Button>
						</div>
					{/each}
				{/snippet}
			</Menu>
		{/if}
	</div>
{/snippet}
{#if compact || app.device === 'narrow'}
	<div class="mobile">
		<Menu label="Active tool options" class="btn mini" width={336} align="left">
			{#snippet trigger()}<Symbol />{#if drawable}<span class="sample" style:background={m.color}
					></span>{/if}<Tuning />{/snippet}
			{#snippet children()}{@render content()}{/snippet}
		</Menu>
	</div>
{:else}{@render content()}{/if}

<style>
	.mobile {
		padding: 3px 6px;
		flex: none;
	}
	.props.wrap {
		flex-wrap: wrap;
		gap: 4px;
		white-space: normal;
	}

	.props.wrap :global(.vr) {
		width: 100%;
		height: 1px;
	}
	.props,
	.brush :global(label),
	.brush .setting,
	.row {
		display: flex;
		align-items: center;
		gap: 5px;
		white-space: nowrap;
	}
	.props {
		padding: 4px 10px;
		min-width: 0;
		overflow-x: auto;
		scrollbar-width: none;
		line-height: 1.2;
		font-size: 12px;
		min-height: 42px;
	}
	.prop-tool {
		display: inline-flex;
		align-items: center;
		padding-inline: 4px;
		color: var(--iris);
	}
	.prop-tool :global(svg) {
		width: 16px;
		height: 16px;
	}
	.row :global(.menu-item),
	.row :global(.field) {
		flex: 1;
		min-width: 0;
	}
	.props :global(.color),
	.sample {
		display: grid;
		place-items: center;
		border-radius: 50%;
		width: 23px;
		height: 23px;
		flex: none;
		background: var(--color);
		border: 1px solid var(--edge2);
	}
	.props :global(.color[aria-pressed='true']) {
		scale: 1.15;
	}
	.props :global(.color) :global(svg) {
		color: #fff;
		filter: drop-shadow(0 1px 2px #000);
		stroke-width: 3;
		width: 15px;
	}
	.sample {
		height: 16px;
		width: 16px;
	}
	.props :global(.pick),
	.props :global(.field) {
		padding: 4px 7px;
		font-size: 12px;
		min-height: 28px;
	}

	.brush {
		font-size: 12px;
		padding: 10px;
	}
	.brush .setting {
		display: grid;
		grid-template-columns: 68px minmax(0, 1fr);
	}
	.brush :global(label),
	.brush .setting {
		gap: 10px;
		min-height: 37px;
	}
	.brush :global(.range-control) {
		flex: 1;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.props :global(.color) {
			width: 44px;
			height: 44px;
		}
		.props :global(.pick),
		.props :global(.field) {
			min-height: 44px;
			font-size: 16px;
		}
	}
	@media (min-width: 768px) and (pointer: fine) {
		.props:not(.wrap) { padding: 3px 6px; min-height: var(--options-height); font-size: 11px; gap: 3px; }
		.props:not(.wrap) :global(.field) { font-size: 11px; min-height: 24px; padding-block: 2px; }
	}
</style>
