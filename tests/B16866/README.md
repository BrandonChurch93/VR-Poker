# B16866 — Sal public-edge playback, not cleared

The offline batch passed. The public-edge audio/face check is **red**. On the tested F1.07 raise there is voice output but no added jaw motion before Donnie speaks. Do not infer listening quality, approval or release readiness from this evidence.

The test uses the untouched WAV and JSON pairs from `audio/voice/cuts` at 92ff5701b4fa72243eec530ee3765de80e9b89a8. Put only those four files under `out/work/B16866-input`. The ordered selection pins SHA-256s. Use the joined e4f851a3526e1da8723da8ce4f2881622d925358 checkout plus these tests. Outputs remain scratch only.

```sh
node pipeline/sound/gesture-batch.mjs --list tests/B16866/selection.json --cuts out/work/B16866-input --out out/work/B16866-stage
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16866/selection.json --cuts out/work/B16866-input --out out/work/B16866-stage
B16866_EDGES=1 node_modules/.bin/vitest run tests/B16866/edges.test.ts --maxWorkers=1
node tests/B16866/check.mjs out/work/B16866-stage
```

The capsule hash was `b07176da1ac8a066ee50dedb75aa71daf44384b0b218027c9ad9acc55cb13a31`. The staged manifest added two candidates to 635 prior rows, leaving silent acts intact. Each immutable pulse alias had a nonzero jaw curve and equal timing JSON across both encodings. Decoded sample peaks below include the shared playback gain, not true-peak certification.

|ID|Seconds|Pulse frames|Adjusted Opus / MP3 dBFS|First nonzero jaw frame|
|---|---:|---:|---|---:|
|F1.07|0.78|48|−4.77858 / −5.45333|14|
|F1.09|1.07|65|−4.40541 / −4.00623|12|

The timed engine test used the unchanged public list with autoplay, no visual rendering. The audio probe separately reconstructed the public facts, mouth coordinates and dialogue ages with a live-world fixture. It exercised the real loader on the five relevant items using each codec as the selected set, idle gesture decoding, explicit test-only acceptance, the actual witness selector, pulse sampler, player, limiter and room. It did not test full-site load contention. Ordinary speech starts on the draw following the logged play tick. Audio observations are Chromium 159.0.8154.6 offline 48 kHz samples, not a hearing or device test.

- Seed 1987, hand 3, tick 16847: Donnie raised Sal's bet. A6.54 was logged at +11. The draw at +12 allowed only 200 ms plus the 5 ms audio release. The first nonzero baked jaw sample is at 233 ms. Opus produced two starts in total, pre-interruption feed peak .57686, final peak .55938 and zero added jaw. No approval, duplicate acceptance, wrong target, stale event and cold onset gave zero output. Maximum native unity-speed feed error was 3.15e−8; speech-subtracted fade error was 1.52e−7 with zero remaining feed after the ramp.
- Seed 2, hand 2, tick 14264: public showdown, You won, Sal was not shown, push pending. Vince A9.09 was logged at −46, Sal A7.11 at +44. The F1.09 file's first jaw frame precedes the +45 reply draw. This establishes a possible window, not a verified full pass.

All four browser rows returned and passed in-page speed, edge-selection and key-retirement assertions. The Node reporter then stopped on the first F1.07 Opus jaw assertion, before printing the other three rows. Their numerical values and remaining gates are unverified. Keep the failure visible. Review a naturally longer public window or separately investigate why the original F1.07 pulse starts after the sounding onset; do not move speech, stretch the gesture or mark it accepted on this evidence.
