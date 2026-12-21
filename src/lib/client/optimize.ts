import {
  Input,
  Output,
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  WebMOutputFormat,
  canEncodeVideo,
  Conversion,
} from "mediabunny";
export async function optimize(
  file: File,
  limit: number,
  progress: (n: number) => void,
) {
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  try {
    const v = await input.getPrimaryVideoTrack(),
      a = await input.getPrimaryAudioTrack();
    if (!v) throw Error("Choose a video file.");
    const w = await v.getDisplayWidth(),
      h = await v.getDisplayHeight();
    const duration = await input.computeDuration();
    const scale = Math.min(
      1,
      limit / Math.min(w, h),
      (limit * 16) / 9 / Math.max(w, h),
    );
    const rate = limit === 720 ? 850000 : 1650000;
    const original = await v.getCodec();
    const remux = (original === "vp9" || original === "vp8") &&
      scale === 1 && file.size * 8 / duration <= rate;
    const width = 2 * Math.max(1, Math.round(w * scale / 2));
    const height = 2 * Math.max(1, Math.round(h * scale / 2));
    const codec = remux ? original : await canEncodeVideo("vp9", { width, height, bitrate: rate }) ? "vp9" : "vp8";
    if (!Number.isFinite(duration) || duration <= 0 ||
      (remux ? file.size : duration * (rate + 96000) / 8) > 420e6)
      throw Error("Choose 720p or a shorter cut for browser conversion.");
    const target = new BufferTarget();
    const output = new Output({
      format: new WebMOutputFormat(),
      target,
    });
    const job = await Conversion.init({
      input,
      output,
      tracks: "primary",
      tags: {},
      video: remux
        ? {}
        : {
            codec: codec as "vp9" | "vp8",
            width, height,
            fit: "contain",
            bitrate: rate,
            keyFrameInterval: 2,
            forceTranscode: true,
          },
      audio:
        !a || (remux && (await a.getCodec()) === "opus")
          ? {}
          : { codec: "opus", bitrate: 96000, forceTranscode: true },
    });
    if (
      !job.isValid ||
      !job.utilizedTracks.includes(v) ||
      (a && !job.utilizedTracks.includes(a))
    )
      throw Error(
        "This browser cannot encode this video. Upload a VP9/Opus WebM or ask Codex to upload from your PC.",
      );
    job.onProgress = progress;
    await job.execute();
    return { blob: new Blob([target.buffer!], { type: "video/webm" }), codec: codec === "vp9" ? "VP9" : "VP8" };
  } finally {
    input.dispose();
  }
}
