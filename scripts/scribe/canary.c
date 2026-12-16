// Review Room's optional Scribe 2 offline companion for Windows x64.
// Scribe delegates to scribe-local.exe, which is not in the public Scribe
// source tree. This companion accepts only the private 16 kHz mono PCM file
// prepared by Review Room, and writes Scribe-compatible timed JSON to stdout.
#include <windows.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include "c-api.h"

enum { RATE = 16000, BLOCK = RATE / 50, WINDOW = RATE * 10 };
static int16_t pcm[WINDOW];
static float samples[WINDOW];

// Keep memory bounded on long videos. Cut at the quietest 20 ms near the
// end of this chunk. Avoid leaving a very short tail for the final decode.
static int boundary(int64_t remaining) {
    if (remaining <= WINDOW) return (int)remaining;
    int best = 0;
    double minimum = HUGE_VAL;
    for (int i = RATE * 6; i <= WINDOW && remaining - i >= RATE; i += BLOCK) {
        double power = 0;
        for (int j = i - BLOCK; j < i; j++) power += (double)pcm[j] * pcm[j];
        if (power <= minimum) {
            best = i;
            minimum = power;
        }
    }
    return best;
}

static void quote(const char *text) {
    putchar('"');
    for (const unsigned char *p = (const unsigned char *)text; *p; p++) {
        if (*p == '"' || *p == '\\') putchar('\\');
        putchar(*p < 32 ? ' ' : *p);
    }
    putchar('"');
}

int main(int argc, char **argv) {
    SetErrorMode(SEM_FAILCRITICALERRORS | SEM_NOGPFAULTERRORBOX);
    const char *lang = "en";
    int input = 0;
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--lang") && i + 1 < argc) lang = argv[++i];
        else if (!strcmp(argv[i], "audio.pcm")) input++;
    }
    if (input != 1 || (strcmp(lang,"en") && strcmp(lang,"de") && strcmp(lang,"es") && strcmp(lang,"fr"))) return 2;
    FILE *in = fopen("audio.pcm", "rb");
    if (!in || _fseeki64(in, 0, SEEK_END)) return 3;
    const int64_t total = _ftelli64(in) / 2;
    if (total <= 0 || _fseeki64(in, 0, SEEK_SET)) return 3;

    // Use a Unicode Windows path for the installed directory. No media paths
    // are passed to the model, and no temporary audio is written by this code.
    wchar_t folder[32768];
    DWORD length = GetModuleFileNameW(NULL, folder, 32768);
    if (!length || length >= 32768 || !wcsrchr(folder, L'\\')) return 4;
    *wcsrchr(folder, L'\\') = 0;
    if (!SetCurrentDirectoryW(folder)) return 4;
    SherpaOnnxOfflineRecognizerConfig config = {0};
    config.decoding_method = "greedy_search";
    config.model_config.provider = "cpu";
    config.model_config.num_threads = 2;
    config.model_config.tokens = "tokens.txt";
    config.model_config.canary.encoder = "encoder.int8.onnx";
    config.model_config.canary.decoder = "decoder.int8.onnx";
    config.model_config.canary.src_lang = lang;
    config.model_config.canary.tgt_lang = lang;
    config.model_config.canary.use_pnc = 1;
    const SherpaOnnxOfflineRecognizer *asr = SherpaOnnxCreateOfflineRecognizer(&config);
    if (!asr) return 4;

    printf("{\"mode\":\"fast\",\"model\":\"canary-180m-flash\",\"lang\":\"%s\",\"segments\":[", lang);
    int lines = 0;
    for (int64_t start = 0; start < total;) {
        int n = total - start < WINDOW ? (int)(total - start) : WINDOW;
        if (fread(pcm, sizeof(int16_t), n, in) != (size_t)n) return 5;
        int count = boundary(total - start);
        if (count < n && _fseeki64(in, (start + count) * 2, SEEK_SET)) return 5;
        int first = count, last = 0;
        for (int i = 0; i < count; i++) {
            samples[i] = pcm[i] / 32768.0f;
            if (abs((int)pcm[i]) > 128) {
                if (first == count) first = i;
                last = i;
            }
        }
        if (last - first >= BLOCK) {
            const SherpaOnnxOfflineStream *stream = SherpaOnnxCreateOfflineStream(asr);
            if (!stream) return 6;
            SherpaOnnxAcceptWaveformOffline(stream, RATE, samples, count);
            SherpaOnnxDecodeOfflineStream(asr, stream);
            const SherpaOnnxOfflineRecognizerResult *result = SherpaOnnxGetOfflineStreamResult(stream);
            if (!result || !result->text) return 6;
            if (result->text[0]) {
                printf("%s{\"start\":%.3f,\"end\":%.3f,\"text\":", lines++ ? "," : "",
                    (double)(start + first) / RATE, (double)(start + last + 1) / RATE);
                quote(result->text);
                putchar('}');
            }
            SherpaOnnxDestroyOfflineRecognizerResult(result);
            SherpaOnnxDestroyOfflineStream(stream);
        }
        start += count;
        fprintf(stderr, "rr-progress %d\n", (int)(100 * start / total));
    }
    fclose(in);
    SherpaOnnxDestroyOfflineRecognizer(asr);
    puts("]}");
    return ferror(stdout) ? 7 : 0;
}
