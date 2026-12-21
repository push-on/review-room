import {
  Input,
  Output,
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Mp4OutputFormat,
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
    const rate = limit === 720 ? 1400000 : 2900000;
    const compatible =
      (await v.getCodec()) === "avc" && (!a || (await a.getCodec()) === "aac");
    const remux =
      compatible && scale === 1 && (file.size * 8) / duration < rate * 1.3;
    if (duration * (remux ? file.size / duration : (rate + 128000) / 8) > 420e6)
      throw Error(
        "This preview is too large for browser conversion. Choose 720p or a shorter cut.",
      );
    const target = new BufferTarget();
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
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
            codec: "avc",
            width: 2 * Math.round((w * scale) / 2),
            height: 2 * Math.round((h * scale) / 2),
            fit: "contain",
            bitrate: rate,
            keyFrameInterval: 2,
            forceTranscode: true,
          },
      audio:
        !a || (await a.getCodec()) === "aac"
          ? {}
          : { codec: "aac", bitrate: 128000 },
    });
    if (
      !job.isValid ||
      !job.utilizedTracks.includes(v) ||
      (a && !job.utilizedTracks.includes(a))
    )
      throw Error(
        "This browser cannot encode this video. Try an H.264 MP4 with AAC audio.",
      );
    job.onProgress = progress;
    await job.execute();
    return new Blob([target.buffer!], { type: "video/mp4" });
  } finally {
    input.dispose();
  }
}
