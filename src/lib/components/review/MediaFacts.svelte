<script lang="ts">
	import type { Review } from '#lib/client/review.svelte.js';
	import { imageResolution, STATUS } from '#lib/client/util.js';

	let { r }: { r: Review } = $props();
	const v = $derived(r.versionAt(r.slot));
	const format = $derived(/\.(\w+)$/.exec(v.name || v.file)?.[1]?.toUpperCase());
	const bitrate = $derived(v.audioBitrate || (r.audio && v.dur && v.size ? v.size * 8 / v.dur : 0));
	const info = $derived([
		format,
		r.audio ? (v.codec?.toUpperCase() === format ? '' : v.codec?.toUpperCase()) : imageResolution(v.w, v.h),
		!r.audio && v.fps ? v.fps + ' fps' : '',
		r.audio && bitrate ? (v.audioBitrate ? '' : '≈') + Math.round(bitrate / 1000) + ' kbps' : '',
		r.audio && v.rate ? v.rate / 1000 + ' kHz' : ''
	].filter(Boolean).join(' · '));
</script>

<div class="media-facts" title={info}>
	<span>V{v.n} · {STATUS[v.status] || STATUS['']}</span>
	<span>{info}</span>
</div>

<style>
	.media-facts {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: 2px;
		padding-inline-start: 4px;
		font-size: 12px;
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	span { overflow: hidden; text-overflow: ellipsis; }
	span:first-child { font-weight: 600; }
	span:last-child { opacity: .8; }
	@container (max-width: 900px) {
		.media-facts { flex: 1; font-size: 11px; padding: 0; gap: 1px; white-space: normal; }
	}
</style>
