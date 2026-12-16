# Optional Scribe build for Windows x64

This folder is excluded from the Review Room release package. The setup button fetches the add-on from a specific Git commit only after the owner accepts the download. Normal startup, opening a review, existing Scribe installations and the ElevenLabs integration do not need it.

The archive contains three entries, encoded as base64 in a gzipped JSON object.

- `scribe.exe` is built from [push-on/scribe 2.2.1](https://github.com/push-on/scribe/tree/2364346a0b5ca69e85e789806384e1fe16f8eb28) with its original Cargo.lock and embedded key manager.
- `scribe-local.exe` is built from [canary.c](canary.c). The upstream repository leaves this companion out of its source distribution. This one implements just the Review Room audio contract for local Canary. It reads the prepared mono PCM stream in short windows, splits near pauses, skips silence and returns timed segments. It requires the pinned CPU runtime and [NVIDIA Canary 180M Flash](https://huggingface.co/nvidia/canary-180m-flash) conversion distributed via [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models). The runtime and weights are downloaded separately.
- `NOTICES.txt` contains Scribe's MIT licence, Cargo dependency notices and attribution for the model and runtime.

## Maintain the add-on

Use a clean local checkout of push-on/scribe and a fresh staging directory. The build tested on Windows used stable Rust for x86_64-pc-windows-gnu and MinGW GCC. Node 22 or newer, Git and Windows tar are needed on the build machine. End users do not need Rust or GCC.

Place these pinned inputs in the staging directory. The packaging script validates each digest.

- [c-api.h](https://raw.githubusercontent.com/k2-fsa/sherpa-onnx/4d40f91e0ddedf4bc7937aee5a2ca5862785a745/sherpa-onnx/c-api/c-api.h)
- [sherpa-onnx-win-x64-2.0.4.tgz](https://registry.npmjs.org/sherpa-onnx-win-x64/-/sherpa-onnx-win-x64-2.0.4.tgz)
- [sherpa.LICENSE](https://raw.githubusercontent.com/k2-fsa/sherpa-onnx/4d40f91e0ddedf4bc7937aee5a2ca5862785a745/LICENSE)
- [onnx.LICENSE](https://raw.githubusercontent.com/microsoft/onnxruntime/v1.28.2/LICENSE)

Run `node scripts/scribe/package.mjs <staging-directory> <local-scribe-repo>`. The script builds a Git archive of the pinned source, compiles the companion, includes the notices and checks the output for local paths. Test the archive on a public sample, commit it and pin that commit, the byte counts and the SHA-256 values in `src/lib/server/scribe-install.js`. Never publish the contents of an existing Scribe installation, key store or test library.
