# B16763 — a held second spoken line

PASS on development c8fb65b5cbd8d41a52350034afdc02fa7865448e (tree 983b64dcc22d7e2b5a65860b61fa6acdfd94b4bc) plus only the new test, blob 7f1c278a25c32a13558b245849e0d2d5d5a725e1. No product change. This does not change or requalify B16705. Its natural schedule produced no later hold; existing synthetic predecoded B15724 and wiring tests did not supply this forced comparison.

## What the test measures

The actual talk bench opens hand 5 before shuffle, seed 16763. The D1.m15 siren starts at tick 271. The test bridges the bench's own replies to world speech and sound events, not a whole page or night. Both arms use the same three shipped rows, real loader (zero preload budget), actual player including later-line wants, and a FakeAudio graph. Only pageWants' set-off reader changes. There is no wordless cue. Both ask for Sal at +432; the page already finished Donnie. Service time is the measured per-file median plus an injected 1000/3500/0 ms stall respectively, rounded up to ticks on one virtual FIFO. These are not device latency estimates.

| Line | Decode ms | Frames | First…last over −45 dB | Due | Older ready/start | Page ready/start |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Donnie D1.164 | 4.5 | 108960 | 1660…103311 | 432 | 493/493 | 61/432 |
| Sal D1.165 | 3.3 | 88800 | 1339…83315 | 688 | 704/704 | 643/688 |
| Vince D1.166 | 2.7 | 69120 | 1764…63776 | 811 | 705/811 | 644/811 |

Times relative to siren, 60 Hz. Sal is held 16 ticks on the older control; seeking by the hold would skip 12,800 frames including his onset. Both arms instead schedule every source exactly once from sample zero, non-looping at rate 1 with no stop, reachable each tick through natural completion. Never started, held unheard, late discards, not loaded and residual waits all zero. The PCM is FFmpeg-decoded shipped Opus, mono 48 kHz; indices are zero-based. This measures source scheduling and connectivity, not speaker output, a same-key interruption, or a rendered mix.

## Starts and lineage

- #1 setup and static review, estimate 5 min cap 10 min. Detached copies verified; previous failure read at b10a24d7cdacbff2d0f633dc5e907e37f9aa88f0:tests/B16705/README.md. No previous seed replay.
- #2 and #3 each estimated 90s cap 180s, >11 GB free before each, <0.25 GiB projected. #2 emitted no exchange after a full bench deal. #3 isolates the cue before shuffle (one exchange per hand) and uses the actual siren start rather than due tick. Same service times, files and seed. Logs normalized for ANSI and trailing whitespace. Three starts consumed, no render.
- Each run: VRPOKER_REFERENCE_COPY=$PWD/out/work/B16712 exported; node_modules/.bin/vitest run tests/B16763/held-witness.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose then node_modules/.bin/tsc --noEmit.

Input Git blobs at the tested parent:

```
100644 blob 7231b0180100a0cdb774c6bae7f706ae863ef9cb	pipeline/sound/lib/decode-ms.json
100644 blob c6816c8153126ecab13ea1157950b1a9bbeb37aa	public/audio/manifest.json
100644 blob e602b19e41b07678320281e7591d373164b3b517	public/audio/opus/voice/D1.164.ogg
100644 blob 29ecfaa619000a7630275848adc33f3d1b55965f	public/audio/opus/voice/D1.165.ogg
100644 blob cf7898e4c21ec12cbd4d9a14baa061169b875ad9	public/audio/opus/voice/D1.166.ogg
100644 blob 03b94527a9d439330998bc5d8968d482299c4f16	script/lines.json
100644 blob 7c32903545f243a2d328db08936084c095736931	script/moments.json
```
