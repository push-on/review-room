import { fastPlayback } from './fastPlayback.js';
import type { Track } from './playback.svelte.js';
export function unexpectedLoss(
	total: number,
	dropped: number,
	seconds: number,
	fps: number,
	speed: number,
	displayHz: number
) {
	const intentional =
		speed > 1 ? Math.max(0, Math.min(total, seconds * fps * speed) - Math.ceil(seconds * displayHz)) : 0;
	return Math.max(0, dropped - intentional) / Math.max(1, total - intentional);
}
export function horizon(time: number, duration: number, rate: number) {
	const starts: number[] = [];
	const end = Math.min(duration, time + Math.min(48, 12 * rate));
	for (let start = Math.floor(time / 4) * 4; start < end && starts.length < 12; start += 4) starts.push(start);
	return starts;
}

type Clip = { url: string; video?: HTMLVideoElement };
export function adaptive(
	original: HTMLVideoElement,
	layer: HTMLDivElement,
	source: (height: number, start: number, fast?: boolean) => string,
	fps: number,
	eligible: () => boolean,
	label: (text: string) => void,
	track?: Track,
	audio = false
) {
	let request: AbortController | undefined,
		active = false,
		failed = false,
		retry = 0,
		bad = 0,
		stalls = 0;
	let startTime = 0,
		frames = 0,
		drops = 0,
		lastTick = 0,
		samples = 0,
		lastStall = 0;
	let timer = 0,
		frameCallback = 0,
		presented = 0,
		previousPresented = 0;
	function onFrame(_: number, metadata: VideoFrameCallbackMetadata) {
		presented = metadata.presentedFrames;
		frameCallback = original.requestVideoFrameCallback(onFrame);
	}
	if (original.requestVideoFrameCallback) frameCallback = original.requestVideoFrameCallback(onFrame);
	let fast: ReturnType<typeof fastPlayback>,
		attempted = false;
	const clips = new Map<number, Clip>();
	const quality = () => (original.playbackRate > 2 ? 720 : 1080);
	const hide = () => {
		layer.hidden = true;
		if (!failed) label('');
	};
	function remove(n: number, clip: Clip) {
		clip.video?.pause();
		clip.video?.remove();
		URL.revokeObjectURL(clip.url);
		clips.delete(n);
	}
	function reset() {
		fast?.stop(true);
		fast = undefined;
		attempted = false;
		request?.abort();
		request = undefined;
		for (const [n, c] of clips) remove(n, c);
		active = failed = false;
		bad = stalls = startTime = retry = samples = lastTick = lastStall = 0;
		hide();
	}
	function stall() {
		hide();
		const now = performance.now();
		if (startTime && !original.seeking && !original.paused && !document.hidden && now - lastStall > 350) {
			stalls++;
			if (stalls >= 2) active = true;
			lastStall = now;
		}
	}
	function pressure(now: number) {
		const q = original.getVideoPlaybackQuality();
		if (startTime && now - startTime < 2000) {
			samples++;
			return;
		}
		if (startTime) {
			const duration = (now - startTime) / 1000;
			const hz = Math.max(30, Math.round(samples / duration));
			const loss = unexpectedLoss(
				q.totalVideoFrames - frames,
				q.droppedVideoFrames - drops,
				duration,
				fps,
				original.playbackRate,
				hz
			);
			// At high speed the decoder can discard frames before they enter the
			// browser's dropped counter. Compare compositor submissions with actual
			// paint opportunities, capped by the source cadence.
			const expected = Math.min(samples, duration * fps * original.playbackRate);
			const missed =
				original.playbackRate > 2 &&
				previousPresented > 0 &&
				presented >= previousPresented &&
				presented - previousPresented < expected * 0.95;
			bad = loss >= 0.05 || missed || stalls >= 1 ? bad + 1 : 0;
			if (bad >= 2 || stalls >= 2) active = true;
		}
		previousPresented = presented;
		startTime = now;
		samples = stalls = 0;
		frames = q.totalVideoFrames;
		drops = q.droppedVideoFrames;
	}
	async function load(n: number) {
		const controller = new AbortController();
		request = controller;
		try {
			const response = await fetch(source(quality(), n), { signal: controller.signal, cache: 'no-store' });
			if (controller.signal.aborted) return;
			if (response.status === 409 || response.status === 503) {
				retry = performance.now() + 400;
				return;
			}
			if (!response.ok) {
				failed = true;
				if (response.status === 507) {
					for (const [start, c] of clips) remove(start, c);
					hide();
					label('Cache full · Playing original');
				}
				return;
			}
			const blob = await response.blob();
			if (!controller.signal.aborted) clips.set(n, { url: URL.createObjectURL(blob) });
		} catch {
			if (!controller.signal.aborted) retry = performance.now() + 1500;
		} finally {
			if (request === controller) request = undefined;
		}
	}
	function prepare(clip: Clip) {
		if (!clip.video) {
			const el = document.createElement('video');
			el.muted = true;
			el.playsInline = true;
			el.preload = 'auto';
			el.hidden = true;
			el.src = clip.url;
			layer.append(el);
			clip.video = el;
		}
		return clip.video;
	}
	function tick(now: number) {
		timer = requestAnimationFrame(tick);
		if (fast?.running) {
			if (document.hidden || !eligible()) reset();
			else fast.tick(now);
			return;
		}
		if (original.paused || original.ended || original.seeking || document.hidden || !eligible()) {
			if (startTime || active || lastTick) reset();
			return;
		}
		if (!lastTick) lastTick = now;
		// At 4K and high speed the first decoder stall can arrive before two
		// measurement windows complete. Prime the queue while native playback starts.
		const prime = track && track.channel === 'mix' && original.playbackRate > 2 &&
			Math.max(original.videoWidth, original.videoHeight) >= 3840 &&
			original.videoWidth * original.videoHeight >= 6000000 &&
			Number.isFinite(original.duration) && typeof MediaSource !== 'undefined';
		if (prime) active = true;
		if (!active && now - lastTick < 500) return;
		if (original.readyState < 3) {
			for (const c of clips.values()) c.video?.pause();
			hide();
			return;
		}
		if (!active) pressure(now);
		if (!active) return;
		const t = original.currentTime,
			rate = original.playbackRate;
		if (rate > 2 && track && track.channel === 'mix' && !attempted) {
			attempted = true;
			fast = fastPlayback(
				original,
				layer,
				track,
				audio,
				(n) => source(720, n, true),
				label,
				(full) => {
					fast = undefined;
					failed = true;
					if (full) label('Cache full · Playing original');
				}
			);
		}
		if (fast) {
			fast.tick(now);
			fast?.show();
			return;
		}
		const range = horizon(t, original.duration, rate);
		for (const [n, clip] of clips) if (!range.includes(n)) remove(n, clip);
		// At 4x each fragment lasts only one wall second. Give a cold encoder
		// a head start, then fill earlier holes when a fragment was already cached.
		const lead = rate > 2 ? 2.25 * rate : rate > 1 ? rate : 0;
		const needed = range.find((n) => n + 4 > t + lead && !clips.has(n)) ?? range.find((n) => !clips.has(n));
		if (!request && !failed && needed !== undefined && now >= retry) void load(needed);
		const next = clips.get(range[1]);
		if (next) prepare(next);
		const clip = clips.get(range[0]);
		if (!clip) {
			hide();
			return;
		}
		const el = prepare(clip);
		if (el.error || el.ended || el.readyState < 1 || el.seeking) {
			hide();
			return;
		}
		const delta = t - range[0] - el.currentTime;
		// Seeking on every missed paint can trap a 4x decoder in a seek loop.
		// Let the hidden, muted fragment catch up while the source keeps playing.
		const correction = Math.max(-rate * 0.25, Math.min(rate * 0.25, delta * 8));
		const speed = Math.abs(delta) > 0.025 ? Math.max(0.25, rate + correction) : rate;
		if (Math.abs(el.playbackRate - speed) > 0.01) el.playbackRate = speed;
		if (Math.abs(delta) > Math.max(0.12, rate * 0.15)) {
			el.currentTime = Math.max(0, t - range[0]);
			hide();
		}
		if (el.paused) void el.play().catch(() => hide());
		if (Math.abs(delta) <= 0.045 && el.readyState >= 2 && !el.paused) {
			el.hidden = false;
			layer.hidden = false;
			label('Proxy · ' + quality() + 'p');
		} else hide();
	}
	const onPause = () => {
		if (!fast?.running) reset();
	};
	original.addEventListener('pause', onPause);
	const events = ['seeking', 'ratechange', 'emptied'];
	for (const name of events) original.addEventListener(name, reset);
	original.addEventListener('waiting', stall);
	document.addEventListener('visibilitychange', reset);
	timer = requestAnimationFrame(tick);
	return () => {
		cancelAnimationFrame(timer);
		if (frameCallback) original.cancelVideoFrameCallback(frameCallback);
		original.removeEventListener('pause', onPause);
		fast?.stop(false);
		reset();
		for (const name of events) original.removeEventListener(name, reset);
		original.removeEventListener('waiting', stall);
		document.removeEventListener('visibilitychange', reset);
	};
}
