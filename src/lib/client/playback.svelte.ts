import type { ParsedCaptionsResult } from 'media-captions';
import { toast } from '#lib/client/notices.js';
import { alignedTime, cutMap } from '#lib/history.js';
import type { Version } from '#lib/types.js';
import { prefs } from './state.svelte.js';
import { within } from './util.js';

export type Slot = 0 | 1;
export type Peaks = { bands: number[][]; duration: number; rms: number };
type Channel = 'mix' | 'left' | 'right';
export class Track {
	el?: HTMLMediaElement;
	stopProxy?: (resume: boolean) => void;
	duration = $state(0);
	peaks = $state.raw<Peaks>();
	peakError = $state('');
	error = $state('');
	waiting = $state(false);
	buffered = $state.raw<[number, number][]>([]);
	captions = $state.raw<ParsedCaptionsResult>();
	captionName = $state('');
	showCaptions = $state(false);
	readBuffer() {
		const times = this.el?.buffered;
		if (!times) return;
		this.buffered = Array.from(
			{ length: times.length },
			(_, i) => [times.start(i), times.end(i)] as [number, number]
		);
	}
	async loadCaptions(file: File) {
		if (file.size > 5_000_000) {
			toast.error('Choose a caption file under 5 MB.');
			return;
		}
		const type = file.name.split('.').at(-1)?.toLowerCase();
		if (type !== 'vtt' && type !== 'srt') {
			toast.error('Choose a WebVTT or SRT file.');
			return;
		}
		try {
			const { parseText } = await import('media-captions');
			const track = await parseText(await file.text(), { type });
			if (!track.cues.length) throw Error('No cues');
			this.captions = track;
			this.showCaptions = true;
			this.captionName = file.name;
		} catch {
			toast.error('No readable captions in this file.');
		}
	}
	channel = $state<Channel>('mix');
	private audio?: AudioContext;
	private source?: MediaElementAudioSourceNode;
	private splitter?: ChannelSplitterNode;
	private merger?: ChannelMergerNode;
	setChannel(value: Channel) {
		this.stopProxy?.(true);
		if (!this.el) return;
		try {
			if (!this.audio) {
				this.audio = new AudioContext();
				this.source = this.audio.createMediaElementSource(this.el);
				this.splitter = this.audio.createChannelSplitter(2);
				this.merger = this.audio.createChannelMerger(2);
			}
			void this.audio.resume();
			this.source!.disconnect();
			this.splitter!.disconnect();
			this.merger!.disconnect();
			if (value === 'mix') this.source!.connect(this.audio.destination);
			else {
				this.source!.connect(this.splitter!);
				const i = value === 'left' ? 0 : 1;
				this.splitter!.connect(this.merger!, i, 0);
				this.splitter!.connect(this.merger!, i, 1);
				this.merger!.connect(this.audio.destination);
			}
			this.channel = value;
		} catch {
			toast.error('This browser does not support channel isolation.');
		}
	}
	unload() {
		this.stopProxy?.(false);
		if (this.el) {
			this.el.pause();
			this.el.removeAttribute('src');
			this.el.load();
			this.el = undefined;
		}
		void this.audio?.close();
		this.audio = undefined;
		this.channel = 'mix';
		this.waiting = false;
		this.buffered = [];
	}
}

/** The clock uses A's coordinates for a cut map. With no map it covers both durations. */
export class Playback {
	tracks = [new Track(), new Track()] as const;
	versions: [Version, Version?];
	map: ReturnType<typeof cutMap>;
	aligned = $state(false);
	offset = $state(0);
	clock = $state(0);
	sound = $state<Slot>(0);
	playing = $state(false);
	loop = $state(false);
	start = $state<number | null>(null);
	end = $state<number | null>(null);
	zoom = $state(1);
	origin = $state(0);
	dragging = $state(false);
	rangeMode = $state(false);
	max = $derived(
		Math.max(0.01, this.tracks[0].duration, this.aligned ? 0 : this.tracks[1].duration - this.offset)
	);
	span = $derived(this.max / this.zoom);
	valid = $derived(this.start != null && this.end != null && this.end > this.start);
	private raf = 0;
	private seekRaf = 0;
	private markedAt = 0;
	reversed = $state(false);
	private resumeDirection: -1 | 0 | 1 = 0;
	private lastMaster: Slot = 0;
	constructor(versions: Version[], a: Version, b?: Version) {
		this.versions = [a, b];
		this.tracks[0].duration = a.dur || 0;
		if (b) {
			this.tracks[1].duration = b.dur || 0;
			this.sound = 1;
			this.map = cutMap(versions, Math.min(a.n, b.n), Math.max(a.n, b.n));
			this.aligned = !!this.map;
		} else this.map = null;
	}
	at(which: Slot, time = this.clock) {
		if (which === 0) return time;
		if (!this.aligned) return time + this.offset;
		return alignedTime(this.map, time, this.versions[0].n > this.versions[1]!.n);
	}
	onClock(which: Slot, time: number) {
		if (which === 0) return time;
		if (!this.aligned) return time - this.offset;
		return alignedTime(this.map, time, this.versions[0].n < this.versions[1]!.n);
	}
	gap(which: Slot, at = this.at(which)) {
		if (at == null) return 'Removed in this cut';
		if (at < -0.0001) return 'Not started';
		if (at > this.tracks[which].duration + 0.0001) return 'End of this version';
		return '';
	}
	setAlignment(enabled: boolean, offset = 0) {
		this.pause();
		this.aligned = enabled && !!this.map;
		this.offset = this.aligned ? 0 : offset;
		this.clearRange();
		this.seek(this.clock);
		this.setZoom(this.zoom);
	}
	setZoom(factor: number, center = this.clock) {
		this.zoom = within(factor, 1, Math.max(1, Math.min(4096, this.max / 0.2)));
		this.origin = within(center - this.span / 2, 0, this.max - this.span);
	}
	clearRange() {
		this.start = null;
		this.end = null;
		this.loop = false;
	}
	range(from: number, to: number) {
		this.start = within(Math.min(from, to), 0, this.max);
		this.end = within(Math.max(from, to), 0, this.max);
	}
	mark(which: 'start' | 'end') {
		if (which === 'start')
			this.range(this.clock, this.end != null && this.end > this.clock ? this.end : this.max);
		else this.range(this.start != null && this.start < this.clock ? this.start : 0, this.clock);
	}
	mix() {
		for (const i of [0, 1] as const) {
			const track = this.tracks[i];
			if (track.stopProxy && track.el?.playbackRate !== prefs.rate) track.stopProxy(this.playing);
			const el = track.el;
			if (!el) continue;
			el.volume = within(prefs.volume / 100, 0, 1);
			el.playbackRate = within(prefs.rate, 0.25, 4);
			el.muted = prefs.muted || this.sound !== i || this.reversed;
		}
	}
	canProxy(i: Slot) {
		return this.playing && !this.dragging && !this.reversed && !this.seekRaf && !this.gap(i);
	}
	private master(): Slot {
		if (!this.versions[1]) return 0;
		const first = this.tracks[0];
		return first.el && !first.el.ended && !first.error && !this.gap(0) && this.clock < first.duration ? 0 : 1;
	}
	private readTime(i: Slot) {
		const { el, error } = this.tracks[i];
		// A seek owns the clock until the element has actually reached its target.
		if (this.seekRaf || !el?.readyState || el.seeking || error || this.gap(i)) return null;
		return this.onClock(i, el.currentTime);
	}
	private sync(force = false, only?: Slot) {
		for (const i of [0, 1] as const) {
			if (only != null && i !== only) continue;
			const track = this.tracks[i],
				el = track.el;
			if (!el || !el.readyState) continue;
			const t = this.at(i);
			if (t == null || this.gap(i, t) || (this.playing && t >= track.duration)) {
				if (!el.paused) el.pause();
				continue;
			}
			const error = t - el.currentTime;
			if (force || (!el.seeking && Math.abs(error) > 0.08)) {
				if (Math.abs(error) > 0.0001) el.currentTime = t;
			}
			if (this.playing && !this.reversed && el.paused && !track.error) {
				void el.play().catch((e) => {
					if (this.playing && e.name !== 'AbortError') {
						this.pause();
						toast.error('Playback failed. Check the source file and browser codec support.');
					}
				});
			}
		}
	}
	/** Wait for the replacement track's metadata before seeking and resuming.
	 * A second quick switch while loading inherits the original play intent. */
	continueFrom(previous: Playback) {
		this.clock = within(previous.clock, 0, this.max);
		this.resumeDirection = previous.playing ? (previous.reversed ? -1 : 1) : previous.resumeDirection;
		if (previous.valid) this.range(previous.start!, previous.end!);
		this.loop = previous.loop && (!previous.valid || this.valid);
		this.rangeMode = previous.rangeMode;
		this.setZoom(previous.zoom);
	}
	loaded(i: Slot) {
		const t = this.tracks[i],
			d = t.el?.duration;
		if (d && Number.isFinite(d)) t.duration = d;
		t.waiting = false;
		t.error = '';
		const direction = this.resumeDirection;
		this.resumeDirection = 0;
		this.clock = within(this.clock, 0, this.max);
		// Position the newly loaded source, leaving an already running comparison alone.
		this.sync(true, i);
		if (direction && (direction < 0 ? this.clock > 0 : this.clock < this.max - 0.001)) {
			this.play(direction < 0);
			return;
		}
		this.mix();
	}
	private follow() {
		if (this.clock < this.origin || this.clock > this.origin + this.span)
			this.origin = within(this.clock - this.span * 0.12, 0, this.max - this.span);
	}
	seek(time: number, lazy = false) {
		for (const t of this.tracks) t.stopProxy?.(false);
		this.clock = within(time, 0, this.max);
		this.follow();
		if (lazy) {
			if (!this.seekRaf)
				this.seekRaf = requestAnimationFrame(() => {
					this.seekRaf = 0;
					this.sync(true);
				});
		} else {
			cancelAnimationFrame(this.seekRaf);
			this.seekRaf = 0;
			this.sync(true);
		}
	}
	step(count: number, fps: number) {
		this.pause();
		this.seek((Math.round(this.clock * fps) + count) / fps);
	}
	private update = (now: number) => {
		if (!this.playing) return;
		const elapsed = Math.max(0, (now - this.markedAt) / 1000);
		this.markedAt = now;
		let next = this.clock;
		const master = this.master();
		const el = this.tracks[master].el;
		if (this.reversed) next -= elapsed * prefs.rate;
		else if (el?.ended && !this.versions[1]) next = this.max;
		else if (el && !el.ended && !this.gap(master) && !this.tracks[master].error) {
			if (this.lastMaster === master) next = this.readTime(master) ?? this.clock;
		} else next += elapsed * prefs.rate;
		this.lastMaster = master;
		const min = this.loop && this.valid ? this.start! : 0,
			max = this.loop && this.valid ? this.end! : this.max;
		if ((!this.reversed && next >= max) || (this.reversed && next <= min)) {
			if (this.loop) this.seek(this.reversed ? max : min);
			else {
				const boundary = this.reversed ? min : max;
				this.pause();
				this.seek(boundary);
				return;
			}
		} else {
			this.clock = within(next, 0, this.max);
			this.sync(this.reversed);
			this.follow();
		}
		this.raf = requestAnimationFrame(this.update);
	};
	play(reverse = false) {
		this.resumeDirection = 0;
		if (this.playing && this.reversed === reverse) return;
		if (this.playing) this.pause();
		if (!this.tracks.some((t) => t.el && !t.error)) {
			toast.error('Waiting for a playable source.');
			return;
		}
		const min = this.loop && this.valid ? this.start! : 0,
			max = this.loop && this.valid ? this.end! : this.max;
		if (!reverse && (this.clock < min || this.clock >= max - 0.001)) this.seek(min);
		if (reverse && (this.clock <= min || this.clock > max)) this.seek(max);
		this.reversed = reverse;
		this.markedAt = performance.now();
		// The first animation frame can arrive several frames late at higher rates.
		// Read the running media on that frame instead of pulling it back to the old clock.
		this.lastMaster = this.master();
		this.playing = true;
		this.mix();
		this.sync();
		this.raf = requestAnimationFrame(this.update);
	}
	pause() {
		this.resumeDirection = 0;
		if (!this.playing) return;
		cancelAnimationFrame(this.raf);
		for (const t of this.tracks) t.el?.pause();
		// The last animation frame can lag the actual media. Never seek the source
		// back to that stale sample when the user pauses or starts a note.
		const time = this.reversed ? null : this.readTime(this.lastMaster);
		if (time != null) {
			this.clock = within(time, 0, this.max);
			this.follow();
		}
		this.playing = false;
		for (const t of this.tracks) t.stopProxy?.(false);
		this.reversed = false;
		this.mix();
		if (time != null && this.versions[1]) this.sync(true, this.lastMaster === 0 ? 1 : 0);
	}
	toggle() {
		if (this.playing) this.pause();
		else this.play();
	}
	dispose() {
		this.resumeDirection = 0;
		cancelAnimationFrame(this.seekRaf);
		cancelAnimationFrame(this.raf);
		this.playing = false;
		for (const track of this.tracks) track.unload();
	}
}
