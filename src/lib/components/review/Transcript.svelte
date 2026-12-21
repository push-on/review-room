<script lang="ts" module>
	// Optional per-tab credential. Never put this in preferences, URLs or browser storage.
	let sessionKey = '';
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { toast } from '#lib/client/notices.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import Speech from '@lucide/svelte/icons/file-text';
	import Copy from '@lucide/svelte/icons/copy';
	import Download from '@lucide/svelte/icons/download';
	import Captions from '@lucide/svelte/icons/captions';
	import Retry from '@lucide/svelte/icons/refresh-cw';
	import Close from '@lucide/svelte/icons/x';
	import Search from '@lucide/svelte/icons/search';
	import Local from '@lucide/svelte/icons/monitor';
	import Keys from '@lucide/svelte/icons/key-round';
	import { confirmAction } from '#lib/client/prompts.svelte.js';
	import Choice from '../app/Choice.svelte';
	import Menu from '../app/Menu.svelte';
	import ToolButton from '../app/ToolButton.svelte';
	import TaskProgress from '../app/TaskProgress.svelte';
	import { api, clock, errorText } from '#lib/client/util.js';
	import type { Review } from '#lib/client/review.svelte.js';
	import { currentLine, transcriptText } from '#lib/transcript.js';

	type Format = 'txt' | 'vtt' | 'srt';
	type Line = { start: number; end: number; text: string; speaker?: string };
	type Provider = 'elevenlabs' | 'local' | 'deepgram' | 'gemini';
	const names = { elevenlabs: 'ElevenLabs', local: 'Scribe · Offline', deepgram: 'Deepgram', gemini: 'Gemini' };
	const stages: Record<string, string> = {
		downloading: 'Downloading Scribe', installing: 'Installing Scribe', verifying: 'Verifying files',
		preparing: 'Preparing audio', saving: 'Saving transcript'
	};
	type Result = { lines: Line[]; model: string; language: string; provider?: Provider };
	type State = {
		configured: boolean;
		app?: { installed: boolean; installable: boolean; fast: boolean; accurate: boolean; downloadBytes: number; installedBytes: number };
		transcript: Result | null;
		task: { id: string; stage: string; provider?: Provider; percent: number | null; started: number; error?: string } | null;
	};
	let { r }: { r: Review } = $props();
	const v = $derived(r.version);
	const endpoint = $derived('/api/projects/' + r.pid + '/assets/' + r.aid + '/transcript');
	let status = $state.raw<State>();
	let error = $state(''), query = $state(''), setup = $state(false), busy = $state(false);
	let model = $state('scribe_v2'), language = $state(''), speakers = $state(false), key = $state(sessionKey);
	let provider = $state<Provider>('elevenlabs');
	let localModel = $state('fast'), localLanguage = $state('en');
	const offer = $derived(status?.app);
	const local = $derived(provider === 'local');
	const apiProvider = $derived(provider === 'elevenlabs');
	const install = $derived(local && !!offer?.installable);
	const downloadLabel = $derived(Math.ceil((offer?.downloadBytes || 0) / 1e6) + ' MB');
	const providers = $derived.by(() => {
		const items: [Provider, string][] = [];
		if (offer?.fast || offer?.accurate || offer?.installable) items.push(['local', names.local]);
		items.push(['elevenlabs', 'ElevenLabs API']);
		if (offer?.installed) items.push(['deepgram', 'Scribe · Deepgram'], ['gemini', 'Scribe · Gemini']);
		return items;
	});
	let manuallySet = $state(false);
	let timer: ReturnType<typeof setTimeout>, mounted = false, cap = $state(100);
	let elapsed = $state(0);
	let list = $state<HTMLDivElement>();
	const saved = $derived(status?.transcript);
	const job = $derived(status?.task && !status.task.error ? status.task : null);
	const needsKey = $derived(apiProvider && (manuallySet || !status?.configured));
	const lines = $derived(saved?.lines || []);
	const search = $derived(query.trim().toLowerCase());
	const matches = $derived(search ? lines.filter((line) =>
		((line.speaker || '') + ' ' + line.text).toLowerCase().includes(search)) : lines);
	const active = $derived(currentLine(lines, r.player.at(r.slot)));
	const disabled = $derived(v.unavailable || v.channels === 0 || !v.dur);
	const filename = $derived(v.name.replace(/\.[^.]+$/, '') + '-v' + v.n);

	onMount(() => {
		mounted = true;
		void refresh();
		return () => { mounted = false; clearTimeout(timer); };
	});
	function accept(next: State) {
		if (!mounted) return;
		const finished = !!job && !next.task && next.transcript;
		const initial = !status;
		status = next;
		if (initial) {
			const previous = next.task?.provider ?? next.transcript?.provider;
			provider = previous && providers.some(([id]) => id === previous) ? previous :
				offer?.fast || offer?.accurate || (offer?.installable && !next.configured && !key)
					? 'local' : 'elevenlabs';
			localModel = offer?.accurate && !(offer.fast && next.transcript?.model === 'fast') ? 'accurate' : 'fast';
			if (next.transcript?.model === 'scribe_v3') model = 'scribe_v3';
		}
		if (job) {
			elapsed = Math.max(0, (Date.now() - job.started) / 1000);
			timer = setTimeout(refresh, document.hidden ? 3500 : 850);
		} else if (finished) {
			setup = false;
			query = '';
			cap = 100;
		}
	}
	async function refresh() {
		if (busy) return;
		clearTimeout(timer);
		error = '';
		try {
			accept(await api<State>('GET', endpoint + '?v=' + v.n));
		} catch (e) { error = errorText(e); }
	}
	async function submit(cancel = false) {
		if (busy) return;
		const version = v.n;
		if (!cancel && install) {
			const ok = await confirmAction('Install Scribe and transcribe v' + version + '?',
				'Download ' + downloadLabel + ' from GitHub and npm for this Windows account. ' +
				'Setup needs 435 MB free and keeps ' + Math.ceil((offer?.installedBytes ?? 0) / 1e6) +
				' MB. After verification, Canary will transcribe this version offline.' +
				(saved ? ' This replaces the saved transcript only on success.' : ''), 'Install and generate', 'primary');
			if (!ok || !mounted || version !== v.n || !install) return;
		}
		clearTimeout(timer);
		error = '';
		busy = true;
		try {
			const data = cancel ? { action: 'cancel', v: v.n, id: job?.id } : {
				action: install ? 'install-and-generate' : 'generate', v: version, consent: true, replace: !!saved,
				install: install || undefined, provider, model: local ? localModel : apiProvider ? model : undefined,
				speakers: apiProvider ? speakers : undefined,
				language: local ? (localModel === 'fast' ? localLanguage : '') : language.trim().toLowerCase(),
				apiKey: needsKey ? key.trim() : undefined
			};
			const {transcribe}=await import('#lib/client/cloud-scribe.js');
			const next = await transcribe(endpoint,version,'/media/'+r.pid+'/'+r.aid+'/'+v.file,
				{key:key.trim(),model,language,speakers,duration:v.dur!});
			if (!cancel && needsKey) sessionKey = key.trim();
			setup = false;
			accept(next);
		} catch (e) { error = errorText(e); }
		finally { busy = false; }
	}
	async function manageKeys() {
		if (busy) return;
		busy = true;
		try { await api('POST', endpoint, { action: 'keys', v: v.n }); }
		catch (e) { error = errorText(e); }
		finally { busy = false; }
	}
	function file(type: Format) {
		return new File([transcriptText(lines, type)], filename + '.' + type,
			{ type: type === 'vtt' ? 'text/vtt' : 'text/plain;charset=utf-8' });
	}
	function download(format: Format) {
		const link = document.createElement('a');
		const output = file(format);
		link.download = output.name;
		link.href = URL.createObjectURL(output);
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 30000);
	}
	async function copyText() {
		try { await navigator.clipboard.writeText(transcriptText(lines, 'txt')); toast.success('Transcript copied'); }
		catch { toast.error('Could not copy. Download the text file instead.'); }
	}
	async function jump() {
		if (!active || !list) return;
		query = '';
		cap = Math.max(cap, lines.indexOf(active) + 30);
		await tick();
		list?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'center' });
	}
</script>

<div class="transcript">
	{#if busy}<TaskProgress label="Preparing audio and generating transcript" />{/if}
	<div class="bar">
		<strong>v{v.n}</strong>
		<span class="fine cut">{saved && !setup
			? names[saved.provider ?? 'elevenlabs'] + (saved.language ? ' · ' + saved.language : '')
			: 'Transcript'}</span>
		<span class="spacer"></span>
		{#if saved && !setup}
			{#if !r.audio}
				<ToolButton label="Use transcript as captions" onclick={() => void r.player.tracks[r.slot].loadCaptions(file('vtt'))}><Captions /></ToolButton>
			{/if}
			<ToolButton label="Copy transcript" onclick={copyText}><Copy /></ToolButton>
			<Menu label="Download transcript" width={182}>
				{#snippet trigger()}<Download />{/snippet}
				{#snippet children(close)}
					{#each ['txt', 'srt', 'vtt'] as format}
						<Button variant="ghost" size="room" class="menu-item" onclick={() => { download(format as Format); close(); }}>
							<Download />{format === 'txt' ? 'Text' : 'Subtitles'} · {format.toUpperCase()}
						</Button>
					{/each}
				{/snippet}
			</Menu>
			<ToolButton label="Regenerate transcript" onclick={() => { setup = true; }}><Retry /></ToolButton>
		{:else if saved && setup}
			<ToolButton label="Back to transcript" onclick={() => { setup = false; }}><Close /></ToolButton>
		{/if}
	</div>
	{#if error || status?.task?.error}
		<div role="alert" class="failure">
			<span>{error || status?.task?.error}</span>
			{#if error}<ToolButton label="Refresh transcript status" onclick={refresh}><Retry /></ToolButton>{/if}
		</div>
	{/if}
	{#if job}
		<div class="work">
			<TaskProgress label={stages[job.stage] ?? (job.provider === 'local' ? 'Transcribing offline' :
				'Transcribing with ' + names[job.provider ?? 'elevenlabs'])} percent={job.percent} />
			<div class="bar"><span class="fine mono">{clock(Math.floor(elapsed))}</span><span class="spacer"></span>
				<Button size="sm" variant="outline" disabled={busy} onclick={() => submit(true)}>Cancel</Button>
			</div>
			<p class="fine">You can close this panel while Scribe works.
				{job.provider === 'local' ? 'Audio stays on this PC.' : 'Cancelling may still use credits.'}</p>
		</div>
	{:else if !status}
		{#if !error}<div class="work"><TaskProgress label="Checking transcript" delay={240} /></div>{/if}
	{:else if !saved || setup}
		<form onsubmit={(event) => { event.preventDefault(); void submit(); }}>
			{#if disabled}
				<p>{v.unavailable ? 'Reconnect the source to generate a transcript.' : 'A playable audio track is required.'}</p>
			{:else}
				{#if providers.length > 1}
					<div class="row provider"><Label>Service</Label>
						<Choice label="Transcription service" bind:value={provider} options={providers} />
					</div>
				{/if}
				{#if local}
					{#if offer?.fast && offer.accurate}
						<div class="row"><Label>Model</Label>
							<Choice label="Offline model" bind:value={localModel}
								options={[['accurate','Parakeet'],['fast','Canary']]} />
						</div>
					{/if}
					{#if localModel === 'fast'}
						<div class="row"><Label>Language</Label>
							<Choice label="Canary language" bind:value={localLanguage}
								options={[['en','English'], ['de','German'], ['es','Spanish'], ['fr','French']]} />
						</div>
					{/if}
				{:else}
					{#if apiProvider}
						<div class="row"><Label>Model</Label>
							<Choice label="Scribe model" bind:value={model} options={[['scribe_v2','Scribe v2'],['scribe_v3','Scribe v3']]} />
						</div>
						<div class="row"><Label for="scribe-speakers">Label speakers</Label>
							<Switch id="scribe-speakers" bind:checked={speakers} />
						</div>
					{/if}
					<div class="row"><Label for="scribe-language">Language</Label>
						<Input id="scribe-language" placeholder="Auto · en, bn…" maxlength={3} pattern={'[a-zA-Z]{2,3}'} class="lang" autocomplete="off" bind:value={language} />
					</div>
				{/if}
				{#if needsKey}
					<div class="credential">
						<Label for="scribe-key">ElevenLabs API key</Label>
						<Input id="scribe-key" type="password" bind:value={key} placeholder="Paste key" autocomplete="off" spellcheck={false} maxlength={512} required />
						<div class="row">
							<span class="fine">Kept in this tab until reload.</span>
							{#if key || status.configured}
								<Button type="button" size="xs" variant="ghost" onclick={() => { sessionKey = key = ''; manuallySet = false; }}>Clear</Button>
							{/if}
						</div>
					</div>
				{:else if apiProvider}
					<div class="row"><span class="fine">Using server key</span>
						<Button type="button" variant="ghost" size="xs" onclick={() => { manuallySet = true; }}>Change</Button>
					</div>
				{:else if !local}
					<div class="row"><span class="fine">Uses saved Scribe keys</span>
						<Button type="button" size="xs" variant="outline" disabled={busy} onclick={manageKeys}><Keys />Manage keys</Button>
					</div>
				{/if}
				<div class="send">
					{#if local}
						<p class="fine local"><Local size={16} />{install ? 'Optional Scribe + Canary · ' + downloadLabel :
							localModel === 'accurate' ? 'Parakeet · Auto language' : 'Canary · Offline'}</p>
						<p class="fine">Audio stays on this PC. No API key needed.</p>
					{:else}
						<p class="fine">Sends only v{v.n} audio ({clock(v.dur ?? 0)}) to {names[provider]}. API charges may apply.</p>
					{/if}
					<Button type="submit" disabled={busy || (needsKey && !key.trim())}>
						{#if install}<Download />Install Scribe…{:else}<Speech />{saved ? 'Replace transcript' : 'Generate transcript'}{/if}
					</Button>
				</div>
			{/if}
		</form>
	{:else}
		<div class="find">
			<Search size={15} />
			<Input aria-label="Search transcript" type="search" placeholder="Search transcript" bind:value={query} oninput={() => { cap = 100; if (list) list.scrollTop = 0; }} />
			{#if search}<span class="fine">{matches.length}</span>{/if}
			<Button size="xs" variant="secondary" disabled={!active} onclick={jump} title="Scroll to current line">Now</Button>
		</div>
		<div class="lines" bind:this={list}>
			{#each matches.slice(0, cap) as line}
				<Button variant="ghost" size="room" class="phrase" aria-current={line === active} onclick={() => r.pointNote(line.start)}>
					<span class="mono">{clock(line.start)}</span>
					<span dir="auto">{#if line.speaker}<small>{line.speaker}</small>{/if}{line.text}</span>
				</Button>
			{:else}
				<p class="fine">No matching speech</p>
			{/each}
			{#if cap < matches.length}<Button variant="secondary" size="sm" onclick={() => { cap += 100; }}>More lines</Button>{/if}
		</div>
	{/if}
</div>

<style>
	.transcript { min-height: 0; display: flex; flex-direction: column; gap: 10px; padding: 12px; overflow: auto; }
	.bar, .row, .find, .failure { display: flex; align-items: center; gap: 7px; }
	.bar { gap: 3px; }
	.bar strong { margin-right: 4px; }
	.row { justify-content: space-between; min-height: 32px; }
	.bar :global(.icon) { width: 30px; height: 30px; }
	form, .credential, .send, .work { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
	.credential, .send { padding-top: 14px; border-top: 1px solid var(--edge); }
	.credential { gap: 5px; }
	.work { padding: 12px 2px; }
	.failure { color: var(--red); font-size: 12px; }
	.row :global(.lang), .row :global(.pick) { width: 136px; }
	.provider :global(.pick) { width: min(185px, 72%); }
	.local { display: flex; align-items: center; gap: 6px; color: var(--iris); }
	.find :global(input) { min-width: 0; flex: 1; }
	.lines { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
	.lines :global(.phrase) {
		display: grid; width: 100%; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 10px;
		padding: 9px 7px; text-align: left; white-space: normal; font-size: 13px; font-weight: 440;
		line-height: 1.48; overflow-wrap: anywhere; user-select: text;
	}
	.lines :global(.phrase[aria-current='true']) { background: color-mix(in srgb, var(--iris) 12%, transparent); }
	.lines .mono { color: var(--iris); font-size: 11px; padding-top: 2px; }
	.lines small { display: block; color: var(--second); }
</style>
