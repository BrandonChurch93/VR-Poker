# B16786 — a late first file through an entire exchange

The third turn moved only for the same performance. Later turns returned to their original times. Both shipped sets gave the same effective starts and marked gaps. These are isolated guarded playback measurements, not an intelligibility, headset or full-hand test.

| Natural exchange | Direct starts, ticks | First decode held, ticks | Held word gap 2→3 left / right |
|---|---|---|---|
| D1.m07 shuffle, seed 16797 | 0, 146.08, 211.04, 282.08, 403.04, 479.04 | 72, 187.08, 220.04, 282.08, 403.04, 479.04 | 168 / 139 frames (3.50 / 2.90 ms) |
| B12.m01 player broke, seed 16786 | 0, 148, 438.08, 731.04, 818.08 | 90.08, 193.12, 462.08, 731.04, 818.08 | 143 / 119 frames (2.98 / 2.48 ms) |
| B2.m01 first win, seed 16786 | 0, 151.04, 329.12 | 72, 151.04, 329.12 | Scripted second-line cut-in unchanged |

Starts are relative to the first line due, at 60 ticks/s and 48 kHz, using max(call time, scheduled time). The browser suspends on 128-frame boundaries. D1's second call at 146.08 ticks needs 41 extra ticks, not the ideal clock's 42. Its first-to-second gap is only 40 / 69 frames. The third needs another 9 ticks past its own due frame. B12's second speaker is Sal again: the existing same-key wait leaves 352 frames between files, then the third voice is scheduled 19,200 frames later than its call.

The noncausal arm changes only the third speaking record's setOffTick by one. Third starts revert to direct time; summed pairwise marked overlaps return (D1 5112 / 5141 frames, B12 14880 / 14880). No marked overlaps in either full causal chain. This does not mean silence: D1.43 and .44 active spans overlap by about 186–228 ms depending on codec and ear. The last active 80 ms of .43 is heavily mixed; after numerical removal of the shifted direct .44 contribution, correlation with the shifted direct .43 tail is at least 0.999999. These are not perfect isolated stems: the whole “Handled.” mark also includes earlier sound and its two-reference residual is about −40 dBFS. No subtraction on the listening files.

## Captures and evidence

Each WAV is the entire native destination rounded to stereo PCM16 with no trims, boosts or clipping. The first line is due at 1 s. Select the codec and direct or held arm in the filename. Compare [D1 direct](D1.m07-opus-direct.wav) and [held](D1.m07-opus-held.wav) near 4.8 s in the held file; [B12 direct](B12.m01-opus-direct.wav) and [held](B12.m01-opus-held.wav) near 8.75 s. All twelve WAV hashes and readback errors, including MP3 fallback and B2 controls, are in [measure.log](measure.log).

All 16 arms have one native start per entry, zero offsets, unit rate, no stop, skip or pending voice at exit. Limiter on, no unseen guard time. Guard activity is real: 1–3 holds including direct cases; guarded stereo peaks −1.35 dBFS. The final half second is zero. The loader gets only shipped items for each exchange, zero preload budget, all future ids requested. Only first-file submission is held; the MP3 condition withholds only the Opus probe. The real talk bench supplies the complete transcript; replay bridges just that moment to fixed production mouths. Not live network timing.

The [J2](B16786-browser.log) and [J3](B16786-j3.log) receipts include source hashes, triggers, rows, native frames and guard counters. Per-ear lags maximize absolute native mono vs output correlation over 0–2048 frames. Each line window in measure.log is [mark, from, to, RMS dBFS, native correlation, shifted direct correlation]. Word marks come from the checked manifest. Active bounds use −45 dBFS.

## Pin and runs

Parent f858c0f90e9729ef947e154260d57f461a612acc, tree 6c217e89495090a3f949e69f709e3288e621ee83, player c4c728fce6821709dc4c2547728f334a94f68305. Detached reference tree and manifest, 15 copies, 14 keys and contact checked. Dec 21 MT:

1. 10:17:42–46 setup, sparse tsc --noEmit including B16782 passed. Estimate 60 s / kill 120 s.
2. 10:18:27–47 ten B12 and B2 arms captured. J2 exited 1 because the first harness waited only one second plus bench.settle (levels 1–2), too short for level-3 D1; no D1 audio rendered. Estimate 120 s / kill 240 s.
3. 10:19:21–36 D1 only, additional 15 s simulation clock for level 3, then all saved float analyses and stereo exports. Both exits 0; estimate 90 s / kill 180 s.

Equivalent final commands with a new output root: `node tests/B16786/run.mjs out/B16786/native B12.m01 B2.m01`, `node tests/B16786/run.mjs out/B16786/chat/native D1.m07`, `OPENBLAS_NUM_THREADS=1 python -u tests/B16786/measure.py out/B16786`. Chromium 159.0.8154.6, serial native contexts. No product edits.
