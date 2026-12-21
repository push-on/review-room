<script lang="ts">
	import { channel, lab } from '#lib/client/channel.js';
	import { changePage } from '#lib/client/ui-motion.js';
	import Flask from '@lucide/svelte/icons/flask-conical';
	import Experiments from './Experiments.svelte';
	import Help from '@lucide/svelte/icons/circle-question-mark';
	import TaskProgress from './TaskProgress.svelte';
	import ColorPicker from '../app/ColorPicker.svelte';
	import Segments from '../app/Segments.svelte';
	import { Item as Segment } from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import Choice from '../app/Choice.svelte';
	import { panelOptions, speedOptions, volumeLabel } from '#lib/client/options.js';
	import Range from '../app/Range.svelte';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { setMode, userPrefersMode } from 'mode-watcher';
	import { toast } from '#lib/client/notices.js';
	import NoticeIndicator from './NoticeIndicator.svelte';
	import { app, prefs, panels, panelNames, resetLayout, type SettingsTab } from '#lib/client/state.svelte.js';
	import X from '@lucide/svelte/icons/x';
	import Palette from '@lucide/svelte/icons/palette';
	import Sliders from '@lucide/svelte/icons/sliders-horizontal';
	import Disk from '@lucide/svelte/icons/hard-drive';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Clock from '@lucide/svelte/icons/clock-3';
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';
	import Monitor from '@lucide/svelte/icons/monitor';
	import Reset from '@lucide/svelte/icons/rotate-ccw';

	let { owner, version }: { owner: boolean; version: string } = $props();

	const items: { id: SettingsTab; label: string; icon: typeof X; admin?: boolean }[] = [
		{ id: 'appearance', label: 'Appearance', icon: Palette },
		{ id: 'playback', label: 'Review', icon: Sliders },
		{ id: 'lab', label: 'Lab', icon: Flask },
		{ id: 'help', label: 'Help', icon: Help },
		{ id: 'storage', label: 'Storage', icon: Disk, admin: true },
		{ id: 'cleanup', label: 'Cleanup', icon: Clock, admin: true },
		{ id: 'trash', label: 'Trash', icon: Trash, admin: true }
	];
	const themes = [
		{ id: 'system', label: 'System', icon: Monitor },
		{ id: 'light', label: 'Light', icon: Sun },
		{ id: 'dark', label: 'Dark', icon: Moon }
	] as const;
	const tab = $derived(app.dialog || 'appearance');
	const layout = $derived(prefs.layout[app.device]);

	let body: HTMLDivElement;
	$effect(() => {
		if (tab) body?.scrollTo(0, 0);
	});
	function close() {
		app.dialog = null;
		app.destination = null;
	}
</script>

<Dialog.Root
	open={true}
	onOpenChange={(value) => {
		if (!value) close();
	}}
>
	<Dialog.Content class="room-settings" showCloseButton={false}>
		<Dialog.Description class="sr-only">
			Review Room preferences for this browser and library
		</Dialog.Description>
		<div class="settings-frame">
			<header>
				<Dialog.Title class="settings-title">Settings</Dialog.Title>
				<span class="spacer"></span>
				<NoticeIndicator settings />
				<Button
					size="room"
					variant="ghost"
					class="icon"
					aria-label="Close settings"
					title="Close settings (Esc)"
					onclick={close}
				>
					<X />
				</Button>
			</header>
			<nav aria-label="Settings">
				{#each items as item}
					{#if (item.id !== 'lab' || lab) && (!item.admin || owner)}
						{#if item.id === 'storage'}<span class="kicker">Library</span>{/if}
						<Button
							size="room"
							variant="ghost"
							class={'menu-item' + (item.id === tab ? ' chosen' : '')}
							aria-current={tab === item.id ? 'page' : undefined}
							onclick={() => {
								app.destination = null;
								app.dialog = item.id;
							}}
						>
							<item.icon />{item.label}
						</Button>
					{/if}
				{/each}
				<small>Review Room {version}{channel ? ' · ' + channel : ''}</small>
			</nav>
			<div class="settings-body" bind:this={body} use:changePage={tab}>
				{#if tab === 'appearance'}
					<h2>Appearance</h2>
					<p class="fine">Saved in this browser, across projects.</p>
					<div class="group-box">
						<div class="setting">
							<span>Theme</span>
							<Segments
								label="Theme"
								value={userPrefersMode.current}
								onchange={(v) => setMode(v as (typeof themes)[number]['id'])}
							>
								{#each themes as theme}
									<Segment value={theme.id}><theme.icon />{theme.label}</Segment>
								{/each}
							</Segments>
						</div>
						<Label class="setting">
							Accent colour
							<Choice
								label="Accent colour"
								swatches={{
									cyan: '#22d3ee',
									blue: '#1e7df6',
									teal: '#0aab93',
									violet: '#8657ed',
									rose: '#e53673',
									amber: '#dd8119'
								}}
								bind:value={prefs.accent}
								options={[
									['cyan', 'Cyan'],
									['blue', 'Ocean blue'],
									['teal', 'Lagoon'],
									['violet', 'Violet'],
									['rose', 'Raspberry'],
									['amber', 'Amber']
								]}
							/>
						</Label>
						<Label class="setting">
							Video progress
							<Choice
								label="Video progress"
								bind:value={prefs.videoTrack}
								options={[
									['accent', 'Match accent'],
									['red', 'Video red']
								]}
							/>
						</Label>
						<Label class="setting">
							Library sidebar
							<Choice
								label="Library sidebar"
								bind:value={prefs.librarySidebar}
								options={[
									['pinned', 'Pinned'],
									['collapsed', 'Collapsed'],
									['auto', 'Auto-hide']
								]}
							/>
						</Label>
						<Label class="setting toggler">
							Interface animations<Switch bind:checked={prefs.motion} />
						</Label>
						<Label class="setting">
							Image backdrop<ColorPicker label="Image backdrop" bind:value={prefs.background} />
						</Label>
					</div>
					<h3>Workspace on this screen</h3>
					<div class="group-box">
						<Label class="setting toggler">
							Auto-hide idle controls<Switch bind:checked={prefs.autoHide} />
						</Label>
						{#each panels as key}
							<Label class="setting">
								{panelNames[key]}
								<Choice
									label={panelNames[key] + ' visibility'}
									bind:value={layout[key]}
									options={panelOptions(key)}
								/>
							</Label>
						{/each}
						<Label class="setting">
							Notes width <Range
								label="Notes width"
								min={290}
								max={600}
								step={2}
								bind:value={layout.width}
								format={(n) => n + ' px'}
							/>
						</Label>
					</div>
					<Button
						size="room"
						variant="secondary"
						class="btn"
						onclick={() => {
							resetLayout();
							toast.success('Layout reset');
						}}
					>
						<Reset />Reset layout
					</Button>
				{:else if tab === 'playback'}
					<h2>Review preferences</h2>
					<p class="fine">Your tools and playback settings on this device.</p>
					<div class="group-box">
						<Label class="setting">
							Display name<Input
								class="field"
								type="text"
								maxlength={40}
								placeholder="Reviewer"
								bind:value={prefs.reviewer}
							/>
						</Label>
						<Label class="setting">
							Playback speed<Choice
								label="Playback speed"
								bind:value={prefs.rate}
								options={speedOptions}
							/>
						</Label>
						<Label class="setting">
							Volume<Range label="Volume" bind:value={prefs.volume} format={volumeLabel} />
						</Label>
						<Label class="setting toggler">
							Show waveform under video<Switch bind:checked={prefs.wave} />
						</Label>
						<Label class="setting toggler">
							Thumbnail previews while seeking<Switch bind:checked={prefs.preview} />
						</Label>
						<Label class="setting toggler">
							Show frame timecode<Switch bind:checked={prefs.frameClock} />
						</Label>
						<Label class="setting">
							Initial image zoom<Choice
								label="Initial image zoom"
								bind:value={prefs.fit}
								options={[
									['fit', 'Fit view'],
									['native', '100%']
								]}
							/>
						</Label>
					</div>
					<h3>Drawing</h3>
					<div class="group-box">
						<Label class="setting">
							Text stamps
							<Textarea
								class="field"
								rows={3}
								value={prefs.stamps.join('\n')}
								placeholder="One per line"
								onchange={(e) =>
									(prefs.stamps = e.currentTarget.value
										.split('\n')
										.map((t) => t.trim().slice(0, 100))
										.filter(Boolean)
										.slice(0, 20))}
							></Textarea>
						</Label>
					</div>
				{:else if tab === 'lab'}
					{#if lab}<Experiments />{/if}
				{:else if tab === 'help'}
					{#await import('./HelpCenter.svelte')}
						<TaskProgress label="Opening Help" delay={150} />
					{:then { default: HelpCenter }}
						<HelpCenter {owner} {version} />
					{:catch}
						<p role="alert">Help could not load. Refresh and try again.</p>
					{/await}
				{:else if owner}
					{#await import('./Storage.svelte')}
						<TaskProgress label="Opening Storage" delay={150} />
					{:then { default: Storage }}
						<Storage {tab} />
					{:catch}
						<p role="alert">Storage could not load. Refresh and try again.</p>
					{/await}
				{/if}
			</div>
		</div>
	</Dialog.Content>
</Dialog.Root>

<style>
	:global(.room-settings) {
		grid-template-rows: minmax(0, 1fr);
		display: block;
		margin: auto;
		background: var(--paper);
		color: var(--ink);
		border: 1px solid var(--edge2);
		border-radius: 20px;
		box-shadow: var(--fade);
		overflow: hidden;
		width: min(960px, 94vw);
		height: min(760px, 92dvh);
		max-height: 100dvh;
		max-width: 100vw;
		padding: 0;
	}

	:global([data-slot='dialog-overlay']) {
		background: #07071082;
		backdrop-filter: blur(5px);
	}
	.settings-frame {
		display: grid;
		grid-template-columns: 182px minmax(0, 1fr);
		grid-template-rows: 58px minmax(0, 1fr);
		height: 100%;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 16px 0 22px;
		grid-column: 1/-1;
		border-bottom: 1px solid var(--edge);
	}
	:global(.settings-title) {
		font-size: 17px;
		font-weight: 650;
		letter-spacing: -0.035em;
	}
	nav {
		display: flex;
		flex-direction: column;
		gap: 4px;
		background: var(--shelf);
		padding: 16px 12px;
		overflow: auto;
		border-right: 1px solid var(--edge);
	}
	nav :global(.menu-item) {
		min-height: 38px;
	}
	nav :global(.chosen) {
		font-weight: 610;
	}
	nav .kicker {
		margin: 18px 10px 3px;
	}
	small {
		margin: auto 10px 0;
		color: var(--hint);
		font-size: 11px;
	}
	.settings-body {
		padding: 26px 30px;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.settings-body :global(h2) {
		font-size: 23px;
		font-weight: 650;
		letter-spacing: -0.045em;
		line-height: 1.22;
		margin-bottom: 6px;
	}
	.settings-body :global(h3) {
		font-size: 14px;
		font-weight: 610;
		margin: 22px 0 8px;
	}
	.settings-body :global(.group-box) {
		background: var(--shelf);
		border-radius: 14px;
		border: 1px solid var(--edge);
		padding: 0 16px;
		margin: 14px 0;
	}
	.settings-body :global(.setting) {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
		padding: 12px 0;
		justify-content: space-between;
		font-size: 13px;
		color: var(--ink);
		min-height: 52px;
	}
	.settings-body :global(.setting + .setting) {
		border-top: 1px solid var(--edge);
	}
	.settings-body :global(.setting .range-control) {
		margin-left: auto;
		max-width: 42%;
	}
	.settings-body :global(.setting .pick) {
		min-width: 120px;
	}
	@media (max-width: 767px) {
		:global(.room-settings) {
			grid-template-rows: minmax(0, 1fr);
			width: 100%;
			height: 100dvh;
			border-radius: 0;
			border: 0;
		}
		.settings-frame {
			grid-template-columns: 100%;
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		header {
			min-height: 54px;
			padding-top: env(safe-area-inset-top);
		}
		nav {
			flex-direction: row;
			padding: 4px;
			gap: 0;
			border-right: 0;
			border-bottom: 1px solid var(--edge);
		}
		nav :global(.menu-item) {
			width: auto;
			flex: 1;
			min-width: 0;
			flex-direction: column;
			justify-content: center;
			gap: 4px;
			min-height: 52px;
			letter-spacing: -0.02em;
			padding: 4px 1px;
			font-size: clamp(9px, 2.8vw, 12px);
		}
		nav .kicker,
		small {
			display: none;
		}
		.settings-body {
			padding: 20px 14px calc(30px + env(safe-area-inset-bottom));
		}
	}
</style>
