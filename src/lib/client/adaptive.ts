// The original remains the audio and annotation clock. Proxy elements are muted,
// short-lived and visible only while aligned to the corresponding source time.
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
	source: (height: number, start: number) => string,
	fps: number,
	eligible: () => boolean,
	label: (text: string) => void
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
	let timer = 0;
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
			bad = loss >= 0.05 || stalls >= 1 ? bad + 1 : 0;
			if (bad >= 2 || stalls >= 2) active = true;
		}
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
		if (original.paused || original.ended || original.seeking || document.hidden || !eligible()) {
			if (startTime || active || lastTick) reset();
			return;
		}
		if (!lastTick) lastTick = now;
		if (now - lastTick < 500) return;
		if (original.readyState < 3) {
			for (const c of clips.values()) c.video?.pause();
			hide();
			return;
		}
		if (!active) pressure(now);
		if (!active) return;
		const t = original.currentTime,
			rate = original.playbackRate;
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
	const events = ['seeking', 'pause', 'ratechange', 'emptied'];
	for (const name of events) original.addEventListener(name, reset);
	original.addEventListener('waiting', stall);
	document.addEventListener('visibilitychange', reset);
	timer = requestAnimationFrame(tick);
	return () => {
		cancelAnimationFrame(timer);
		reset();
		for (const name of events) original.removeEventListener(name, reset);
		original.removeEventListener('waiting', stall);
		document.removeEventListener('visibilitychange', reset);
	};
}
