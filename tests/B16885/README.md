# B16885 — private gesture peak hold

Use base d320ddce63590c5e72df56afffb11176b0a5fa79 with this change. Copy
only the five cut WAV/JSON pairs pinned by selection.json from that tree's
audio/voice/cuts into out/work/B16876-input. The stage must not yet exist.

```sh
node pipeline/sound/gesture-batch.mjs --list tests/B16885/selection.json --cuts out/work/B16876-input --out out/work/B16885-stage
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16885/selection.json --cuts out/work/B16876-input --out out/work/B16885-stage
node tests/B16885/check.mjs out/work/B16885-stage
node_modules/.bin/vitest run tests/B16823/stage.test.ts --maxWorkers=1
```

Creation and unchanged verifier returned capsule
4a475c5f03143e03c184eacfcf17bf2a5e7d6bfdf59d3423285028e449cdeef4.
The last two commands passed (10 decodes; 3 staging tests). observed.txt
is the regression's stdout. baseline.json records original standalone
output hashes except audio manifest, and the measured LUFS and sample
peak fields before the change. A first regression attempt erroneously
compared the five-candidate index with each one-candidate index. The
test now pins both inventories independently to the original outputs.

The ordinary B50 path uses the first set's piece for either codec.
Re-encoding at a lower input level can be undone by the loudness target.
Instead, the private generator measures both existing encoded files. Only
when the shared gain would exceed the ceiling does it use an upper bound
in the first file's playback peak slot. Its samplePeakDb preserves the
old rounded measurement; peakBasis explains the distinction. The bound
includes sample peaks, the mixer's 4x interpolated peak and the upper
rounding edge of FFmpeg's EBU R128 reading. It rounds upward to the
existing tenth-dB precision. The per-row receipt's level field records
the two meters, raw levels, gain before and after, and the correction.

The only changes to shared playback gain are F1.11 (+1.1 to +1.0 dB)
and F1.14 (+3.0 to +2.9 dB). Their Opus mixer peaks after gain change
from -0.95496 to -1.05496 and -0.97616 to -1.07616 dBTP respectively.
The latter passed a sample-only test before this change. No encoded
media, cut, timing, pulse, approval or public inventory changed. This
is offline level evidence only, not device playback or listening approval.
