import type { Track } from './playback.svelte.js';

// One continuous source timeline avoids a decoder restart every second at 4x.
export function fastPlayback(
	original: HTMLVideoElement,
	layer: HTMLDivElement,
	track: Track,
	audio: boolean,
	url: (start: number) => string,
	label: (s: string) => void,
	fallback: (full: boolean) => void
) {
	const mime = 'video/mp4; codecs="avc1.42C01F' + (audio ? ', mp4a.40.2' : '') + '"';
	if (typeof MediaSource === 'undefined' || !MediaSource.isTypeSupported(mime)) return;
	const rate = original.playbackRate;
	// Allow one full fragment of headroom for a cold software encoder.
	const start = Math.ceil((original.currentTime + 1.25 * rate) / 4) * 4;
	if (start + 4 > original.duration) return;
	const stream = new MediaSource();
	const video = document.createElement('video');
	const object = URL.createObjectURL(stream);
	const controller = new AbortController();
	let buffer: SourceBuffer | undefined;
	let next = start,
		busy = false,
		running = false,
		closed = false,
		retry = 0;
	let positioned = false,
		priming = false;
	video.playsInline = true;
	video.hidden = true;
	video.muted = true;
	video.preload = 'auto';
	layer.append(video);

	function stop(resume: boolean) {
		if (closed) return;
		closed = true;
		controller.abort();
		video.pause();
		if (running && track.el === video) {
			track.el = original;
			track.stopProxy = undefined;
			original.muted = video.muted;
			original.volume = video.volume;
			original.currentTime = Math.min(original.duration, video.currentTime);
			if (resume) void original.play().catch(() => {});
		}
		running = false;
		video.removeAttribute('src');
		video.load();
		video.remove();
		URL.revokeObjectURL(object);
		layer.hidden = true;
		label('');
	}
	function fail(full = false) {
		if (closed) return;
		stop(true);
		fallback(full);
	}
	stream.addEventListener('sourceopen', () => {
		if (closed || buffer) return;
		try {
			stream.duration = original.duration;
			buffer = stream.addSourceBuffer(mime);
			buffer.onerror = () => fail();
		} catch {
			fail();
		}
	});
	video.onerror = () => fail();
	video.onwaiting = () => {
		if (running && !video.seeking) fail();
	};
	video.src = object;
	async function append(sb: SourceBuffer) {
		busy = true;
		try {
			const response = await fetch(url(next), { signal: controller.signal, cache: 'no-store' });
			if (response.status === 409 || response.status === 503) {
				retry = performance.now() + 250;
				return;
			}
			if (!response.ok) return fail(response.status === 507);
			const bytes = await response.arrayBuffer();
			if (closed) return;
			sb.timestampOffset = next;
			sb.appendBuffer(bytes);
			next += 4;
		} catch {
			fail();
		} finally {
			busy = false;
		}
	}
	function tick(now: number) {
		if (closed) return;
		const time = running ? video.currentTime : original.currentTime;
		if (running && video.ended && time < original.duration - 0.1) return fail();
		if (track.channel !== 'mix' || (!running && time > start + 3)) return fail();
		if (!buffer || buffer.updating || busy) return;
		try {
			if (!positioned && buffer.buffered.length) {
				video.currentTime = start;
				positioned = true;
			}
			if (next >= original.duration && stream.readyState === 'open') {
				stream.endOfStream();
				return;
			}
			if (
				running &&
				stream.readyState === 'open' &&
				buffer.buffered.length &&
				time - buffer.buffered.start(0) > 12
			) {
				buffer.remove(0, time - 6);
				return;
			}
			if (now >= retry && next < original.duration && next + 4 <= time + Math.min(48, 12 * rate))
				void append(buffer);
		} catch {
			fail();
		}
	}
	function show() {
		if (closed || running || !positioned || video.readyState < 3 || video.seeking || original.readyState < 3)
			return;
		const t = original.currentTime;
		if (t < start - 0.01 || track.el !== original || original.paused || original.seeking) return;
		if (!video.buffered.length || video.buffered.end(0) - t < 1) return;
		// Start the muted decoder behind the original. Seeking at the visible
		// cut can empty the decoder and produce an audible or visible gap.
		if (!priming) {
			priming = true;
			video.playbackRate = rate;
			if (t - start > 0.15) video.currentTime = t;
			void video.play().catch(() => fail());
			return;
		}
		if (video.paused || video.currentTime <= start) return;
		const delta = t - video.currentTime;
		if (Math.abs(delta) > 0.03) {
			video.playbackRate = rate + Math.max(-1, Math.min(1, delta * 8));
			return;
		}
		running = true;
		video.playbackRate = rate;
		video.volume = original.volume;
		track.stopProxy = stop;
		track.el = video;
		original.pause();
		video.muted = original.muted;
		video.hidden = false;
		layer.hidden = false;
		label('Proxy · 720p');
	}
	return {
		stop,
		tick,
		show,
		get running() {
			return running;
		}
	};
}
