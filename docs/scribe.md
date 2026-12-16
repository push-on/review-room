# Scribe in Review Room

Open **Transcript** on a video or audio version. Choosing **Generate transcript** always applies to that version. An existing transcript stays available after cancellation or a failed replacement. Search, seek, copy, captions and downloads work across providers.

## On this computer

Review Room checks for [Scribe 2](https://github.com/push-on/scribe) when you open the panel. It checks a host override, the models folder's bin directory, standard local program folders, PATH and the Voice Models installation. Set `REVIEWROOM_SCRIBE` to the absolute path to `scribe.exe` and, if needed, `SCRIBE_MODELS` to the model root on the server. The app checks for Parakeet and Canary separately. Local jobs explicitly select the offline engine. They never fall back to a paid provider.

On Windows x64 the owner can choose **Install Scribe…** when the offline engine is missing. Review Room asks first. Confirming downloads the add-on and starts that version's offline transcript automatically. Cancelling leaves existing Scribe folders untouched. Review Room shows measured download, extraction and recognition progress where available and a labelled activity bar elsewhere.

- Allow 435 MB free during installation. The 165 MB download leaves about 234 MB under `%LOCALAPPDATA%\ReviewRoom\Scribe\2.2.1-canary-1`. No administrator access, global PATH changes or compiler are required. FFmpeg and the Windows tar utility must be available.
- A pinned build of Scribe 2.2.1 ships separately with Review Room's CPU companion. The public Scribe repository excludes the original offline executable. The companion runs [NVIDIA Canary 180M Flash](https://huggingface.co/nvidia/canary-180m-flash) through [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), with segment-level timestamps. It supports English, French, German and Spanish. A full Scribe installation can also provide Parakeet.
- Setup verifies SHA-256 for the three downloads and each installed file. See `NOTICES.txt` in the add-on folder for credits. To remove the add-on, close any active transcript job and remove just the versioned folder above. Leave the sibling keys folder and independent installations alone.
- No network is required for installed offline recognition. A failed verification stops the job. If you need a repair, move the damaged versioned folder aside and reopen Transcript to start a new installation.

## Cloud options

**ElevenLabs API** uses an optional per-tab key or the host variable `ELEVENLABS_API_KEY`. **Scribe · Deepgram** and **Scribe · Gemini** use the Scribe key manager on the host. **Manage keys** opens that app's own window. Review Room does not import saved keys. For mixed Bangla and English select Deepgram and set language to **bn**. Speaker labels are available in the direct ElevenLabs API.

Only use a cloud service when you have permission to send the audio. The provider may charge for work already submitted before cancellation. Review Room stages a generic audio file and omits video, filenames, project details and embedded metadata. Local models receive the same isolated input. Temporary files are released when the job stops.

## Agents

Read `get_transcript` before generating. The response includes installed model availability in `app`. Pass `provider: "local"` and `model: "accurate"` for Parakeet or `model: "fast"` for Canary. A local generation still requires `consent: true`. Setup can only be approved in the owner's UI. Never choose a cloud provider automatically. For compatibility the older call without a provider uses ElevenLabs.
