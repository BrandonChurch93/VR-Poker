# U room tone: the browser wrapped at the exact stereo frame

In a single dry offline render, every one of 48,000 output sample values matched the expected decoded samples across the loop point. No missing, extra or shifted sample was observed on either channel. The step at the join was smaller than ordinary nearby changes on each channel. This is not a listening test.

## Which frames played

The [U package](../B16043/README.md) lists bed.room_tone as a 31 s file with a 30 s loop from **0.5 s inclusive to 30.5 s exclusive**. At 48 kHz both codecs decoded to 1,488,000 stereo frames. The loop runs from frame 24,000 through 1,463,999. The nearest samples at the turn are recorded under before and after in the [raw observations](raw.ndjson), with the four actual output values around the turn in actual.

The [player](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/player.ts#L892-L901) uses the listed loop points within decoded duration. The [bed request](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/system.ts#L94-L109) uses the [default rate](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/src/sound/log.ts) of 1. To isolate the turn, two browser AudioBufferSourceNodes started at 30.375 s, 6,000 frames before the boundary. Channel splitters kept each side separate, feeding a single 12,000-frame four-channel OfflineAudioContext. Direct Float32 comparison of each output channel to the decoded tail then head used no tolerance or rescaling. No invalid decoded samples. This measures one wrap at source rate, not repeated cycles, fades, game mix, −6 dB bed trim, limiter, master shaping or speakers.

## Channel differences

Step is the absolute adjacent-sample difference at the turn. Ratio divides it by the largest neighboring step in the 50 ms windows. End difference compares first and last second RMS levels in the loop region.

| Codec | Channel | Step | Neighbor max | Ratio | End difference (dB) |
|---|---|---:|---:|---:|---:|
| Opus | Left | 0.00108245 | 0.00327459 | 0.33056 | 0.22907 |
| Opus | Right | 0.00070650 | 0.00300109 | 0.23541 | 0.57589 |
| Opus | Mono | 0.00089448 | 0.00309831 | 0.28870 | 0.24700 |
| MP3 | Left | 0.00109358 | 0.00325297 | 0.33618 | 0.21237 |
| MP3 | Right | 0.00073368 | 0.00298661 | 0.24566 | 0.69869 |
| MP3 | Mono | 0.00091363 | 0.00311734 | 0.29308 | 0.30360 |

Only the mono rows are compared to the kit's 1.0 ratio and 1 dB limits. Both fall within them. The [shipping check](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/pipeline/sound/lib/ship.mjs#L974-L981) uses the wrapped inner mono region; the [join definition](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/tools/lib/audiochecks.mjs#L220-L234) is reproduced here on browser-decoded audio, not by running that pipeline. Individual channel figures are diagnostic only.

The outer half-second guards are not exact duplicates of the inner material after decode. Largest absolute guard differences were 0.00391539 for Opus and 0.00098638 for MP3. The dry render used the inner samples at the turn, not those outer copies. The loop times and starting offset are exactly representable binary fractions. Encoded byte matching and sample comparison are distinct: neither lossy codec is assumed to reproduce its source WAV or the other codec.

## Reproducibility

The [diagnostic](loop.mjs) ran from clean U ba78d060fb91e3c572c35cbac211088c4c00a130. It pinned [U.tsv](../B16043/U.tsv), checked every asset SHA256 and length, and confirmed seal 3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87. The production index supplied each byte offset and length. Both slices exactly equaled their public files. The browser independently checked both SHA256 values before decode. Raw i=0 means Opus, i=1 MP3; c=0 left, c=1 right. The complete browser-visible JSON paragraphs were collected after confirming the diagnostic tree.

21 December 2026 UTC, sandbox Chrome user agent 156.0.0.0, loopback 127.0.0.1:33191, three responses: diagnostic plus two slices. PID/PGID 15497; 45 s estimate, 85 s hard deadline. Ready 09:33:34.931, closed 09:33:40.910 after the owned tab closed. Browser interval 314.4 ms, job elapsed 6.527836 s, exit 0. Free bytes before/after 14,726,361,088 / 14,726,246,400. U stayed clean. One audio render job, no retries, game visit, voice alignment, playback, upload or rebuild.

SHA256: loop.mjs a8f99da798fb8e81d186c5ce0ebf42f23a31e73cc3f3f972fabb2a63dc7be108; raw.ndjson 775fc9afa97718ea916ba455ffa8d240622875cec4798c9d7dba8af8efaeec19.
