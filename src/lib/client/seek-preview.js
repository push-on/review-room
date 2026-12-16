// One previewer per visible video timeline. No frame is written to the library.
// Twelve RGBA thumbnails at most, under 3.2 MiB of pixels even for a 4K source.
const LIMIT = 12;
const INTERVAL = 60;
const WARM = 2500;

/**
 * @param {string} src
 * @param {number} fps
 * @param {(frame: HTMLCanvasElement | null) => void} display
 */
export function seekPreview(src, fps, display) {
	/** @type {Map<number, HTMLCanvasElement>} */
	const frames = new Map();
	/** @type {HTMLVideoElement | undefined} */
	let decoder;
	/** @type {HTMLVideoElement | undefined} */
	let player;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let wake;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let release;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let expire;
	/** @type {number | null} */
	let target = null;
	/** @type {number | null} */
	let showing = null;
	/** @type {number | null} The frame requested from the private decoder. */
	let pending = null;
	let nextSeek = 0, failed = false, disposed = false;

	/** @param {number} time */
	const key = (time) => Math.floor(time * fps + 0.00001);

	/** @param {number} id @param {HTMLCanvasElement} frame */
	function present(id, frame) {
		frames.delete(id);
		frames.set(id, frame);
		if (showing === id) return;
		showing = id;
		display(frame);
	}

	function unload() {
		if (!decoder) return;
		pending = null;
		decoder.onloadedmetadata = decoder.onloadeddata = decoder.onseeked = decoder.onerror = null;
		decoder.removeAttribute('src');
		decoder.load();
		decoder = undefined;
		nextSeek = 0;
	}

	function fail() {
		unload();
		failed = target !== null;
		showing = null;
		display(null);
	}

	/** The review player is read-only here, including during a precision drag.
	 * @param {HTMLVideoElement} video @param {number | null} [completed] */
	function capture(video, completed = null) {
		if (target === null || video.seeking || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
		const id = completed ?? key(video.currentTime);
		// Show completed samples as the pointer moves, then converge on its exact stop.
		// A cache hit or a new hover invalidates any older seek still in flight.
		if (showing === id || showing === key(target) || (completed === null && id !== key(target))) return;
		const scale = Math.min(1, 320 / video.videoWidth, 216 / video.videoHeight);
		// Reuse the oldest backing store instead of allocating on every seek.
		const oldest = frames.size >= LIMIT ? frames.keys().next().value : undefined;
		const frame = oldest === undefined ? document.createElement('canvas') : frames.get(oldest);
		if (!frame) return;
		if (oldest !== undefined) frames.delete(oldest);
		const width = Math.max(1, Math.round(video.videoWidth * scale));
		const height = Math.max(1, Math.round(video.videoHeight * scale));
		if (frame.width !== width) frame.width = width;
		if (frame.height !== height) frame.height = height;
		try {
			const context = frame.getContext('2d', { alpha: false });
			if (!context) return fail();
			context.drawImage(video, 0, 0, width, height);
			present(id, frame);
		} catch {
			// A decoder failure must never interrupt playback or hide the time badge.
			fail();
		}
	}

	function pump() {
		wake = undefined;
		if (target === null || player || disposed || failed || showing === key(target)) return;
		if (!decoder) {
			const el = decoder = document.createElement('video');
			el.muted = true;
			el.playsInline = true;
			el.preload = 'metadata';
			el.onloadedmetadata = schedule;
			el.onloadeddata = el.onseeked = () => {
				if (decoder !== el || player || target === null || el.seeking || el.readyState < 2) return;
				capture(el, pending);
				pending = null;
				schedule();
			};
			el.onerror = fail;
			el.src = src;
			return;
		}
		if (!decoder.readyState || decoder.seeking || !Number.isFinite(decoder.duration)) return;
		target = Math.min(target, Math.max(0, decoder.duration - 0.001));
		if (decoder.readyState >= 2 && key(decoder.currentTime) === key(target)) {
			capture(decoder);
			return;
		}
		nextSeek = performance.now() + INTERVAL;
		pending = key(target);
		decoder.currentTime = target;
	}

	// Keep just the newest pointer position. A fast pass across the rail opens no file.
	function schedule() {
		if (wake !== undefined || target === null || player || failed || disposed ||
			decoder?.seeking || showing === key(target)) return;
		const delay = decoder ? Math.max(0, nextSeek - performance.now()) : 40;
		wake = setTimeout(pump, delay);
	}

	function samplePlayer() {
		if (player) capture(player);
	}

	/** @param {HTMLVideoElement} [source] */
	function follow(source) {
		if (player === source) return;
		pending = null;
		player?.removeEventListener('seeked', samplePlayer);
		player?.removeEventListener('loadeddata', samplePlayer);
		player = source;
		player?.addEventListener('seeked', samplePlayer);
		player?.addEventListener('loadeddata', samplePlayer);
	}

	return {
		/** @param {number | null} time @param {HTMLVideoElement} [source] */
		request(time, source) {
			if (disposed) return;
			if (time === null || !Number.isFinite(time)) {
				if (target === null) return;
				target = showing = pending = null;
				clearTimeout(wake);
				wake = undefined;
				follow();
				display(null);
				failed = false;
				release = setTimeout(unload, WARM);
				expire = setTimeout(() => frames.clear(), 15000);
				return;
			}
			if (target === null) {
				clearTimeout(release);
				clearTimeout(expire);
			}
			follow(source);
			const duration = (player ?? decoder)?.duration;
			target = Math.max(0, duration ? Math.min(time, duration - 0.001) : time);
			const id = key(target);
			const hit = frames.get(id);
			if (hit) {
				pending = null;
				present(id, hit);
			} else if (player) samplePlayer();
			else schedule();
		},
		destroy() {
			disposed = true;
			clearTimeout(wake);
			clearTimeout(release);
			clearTimeout(expire);
			follow();
			unload();
			frames.clear();
			display(null);
		}
	};
}
