# B16793 — isolated native scheduling bench, not gameplay

One preselected seed (1), Chromium 159.0.8154.6, 48 kHz live AudioContext, production manifest and default 96 MiB line cache on 105735f78b4818bd8ca833dc3ebcb5a64dd32064. Harness pinned at 4ef67aa47d1869037f3d8f8ad6e9b08bc5f18899 before execution. No browser retry. The isolated game slot emits night 2 and two scripted ten-stack Donnie awards with antes and pushes, no table view, no forced line, no cache pressure or script selection. Real adapter, talk scheduler, engine.follow, sound log, loader and player. No scene, gameplay or device-output recording.

The first award (840) produced A7.07, A10.22 (1067) then Vince's A10.22a (1262), both A10 lines set off at 840. The second award (1920) yielded A10.20 at 2028. This identifies a trigger, not a frequency estimate. At 109 the reply was fetched but not decoded; at 110 it was decoded. All three normal decodes began at 108 without a borrowed attempt. Three buffer hits, no target demand logpoint, no singleton admission. The cold path was **not exercised**. No measured optimization delta or A/B claim. Recorded decoded bytes stayed at 100,619,712 across both awards and line starts (43,584 below 100,663,296); reported file bytes stayed at 26,562,905.

## Timing and scope

All three player calls used offset 0, rate 1 and lateTicks 0. Minimum frame per id and tap is used because Chromium sent repeated meter messages while connected. Times below are relative to requested start, not acoustic arrival. Instrumentation itself may add latency.

| Line | First source / stereo HRTF delay, frames | Source / HRTF above −45 dB, ms |
| --- | ---: | ---: |
| A10.22 | 0 / 256 | 26.35 / 32.60 |
| A10.22a | 128 / 384 | 32.77 / 37.23 |
| A10.20 | 0 / 256 | 28.83 / 35.00 |

Reply first sample at 1,004,800 vs requested 1,004,672; its source threshold follows by exactly the decoded PCM's 1,445 frames. This is a 2.67 ms start delay, not a 128-frame skip. The logged target was Vince.mouth at approximately (−0.90, 1.13, 0); the panner's immediate pre-start AudioParam reads were zero. Stereo output was measured but final spatial position and animated mouth tracking were not verified.

## Retained failure and independent comparison

The original command from repo root was `node tests/B16793/run.mjs ../out/B16793` (fresh output path for generated index). It completed with exit 1. All 11 composite checks include an invalid auxiliary comparison: page.mjs reads a.moment but src/talk/adapter.ts:238 emits momentId. The hook returns were not saved separately and cannot be independently reconstructed. The harness and errors are preserved, not corrected or rerun. Raw native.log SHA-256: 32708d9758134e728f965858b87dcd3f2e8798fab9bd93ede56ac550619dd354.

The separate read-only command `node tests/B16793/receipt.mjs` reads that log only. All 11 production talk starts agree with their sound play rows on tick, ID, speaker key, mouth source, zero offset and silence flag, including the unrelated not-loaded E3.04 at tick 12. No scheduler or clock mismatches in 2,640 ticks. In-step scheduler and world use tick t; after the step world and clock are t+1 and lastInputs.tick remains t (src/core/engine.ts:79–86). Final engine/world 2640, scheduler 2639. This is not a green composite test.
