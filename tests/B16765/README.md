# B16765 — Vince: the same dart, two different sounds

The occupied hand suppressed the catch, not the sound. At seed 1060 the same bought.1.2 struck Vince on step 3219 at 3.437372076 m/s at identical coordinates. With cuff business active (3204–3240) only darts.bounce played. With his hand free, catch.palm played, the dart was held for 24 steps, and darts.board played after the return. No bounce in that row. See [state.log](state.log) and [browser.log](browser.log).

| Trial | Guarded stereo | T3224 | T3236 |
|---|---|---|---|
| Active cuff | [Bounce](prior.wav) | [Passing](prior3224.png) | [Hand still down](prior3236.png) |
| Free | [Palm then board](free.wav) | [Gripped](free3224.png) | [Wrist turning](free3236.png) |

Each picture is one untouched 1152×864 rough game draw, not a montage. The reduced world supplies only table, Vince, room and shop drawings through buildGameScene, vince.close and Sampler. Across all four, the browser's hand_R and index_3_R world coordinates matched the corresponding independent Node built-rig readings exactly as serialized. No stand-ins reported; the browser logged duplicate Three.js imports across bundles and a ReadPixels performance warning. The earlier sibling dart on the rail is not the intercepted one. The occupied action is logical; ownDrawnAt reports an idle-at-the-table clip, not a proof of a bespoke cuff performance.

## Sample clock

Zero-based stereo frames at 48 kHz; T3208 = frame 0, 800 frames per tick. Sound row tick 3220 (9600), present at end of step T3221 (10400), first pre-guard nonzero at 10496 for both. Offline suspend boundaries are block-quantized. The held dart is already at the drawn free-hand index at T3221, before the palm transient. At T3224 (12800) the first positive-share puppet-key sample in the held list is visible. Prior never acquires it.

| Trial | Guard first nonzero L/R | Pre −45 dBFS L/R | Guard −45 dBFS L/R | Guard −45 ms after publication L/R |
|---|---:|---:|---:|---:|
| Active cuff | 11009 / 11009 | 11477 / 11487 | 11909 / 11919 | 31.438 / 31.646 |
| Free | 10753 / 10753 | 11232 / 11472 | 11664 / 11904 | 26.333 / 31.333 |

First absolute sample ≥ 10^(-45/20), not a perceptual threshold. Both channels in both trials cross 432 frames (9 ms) later after the guard than before it. Free left crosses 23.667 ms before T3224 and 43 ms after the row tick. Tiny first nonzero samples are not treated as audible. The later board strike (row 3256) remains in the free mix; no isolated second-onset claim.

## Scope and provenance

J3 5060d6621f3b2a2175030509098f7a6ad79d6014; shop/system.ts 51a06ac764851c24537f1dda4b4afa820adbddee; B16762 reservation.test.ts c900b3d20d04931c90eec5dd6f8b5d6837f6d1e8. Public tree 36126f62b77ddde4c0d78d257e7be4cc1716c721. Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 checked by detached blob copies (14 config keys, manifest and 15/15). No production or existing test changes.

The instrumented flight in [state.mts](state.mts) inherits J3's controlled purchase history, post-release receipt and business opportunities, then steps actual free physics, Vince and shop independently per trial. World sound events are neither authored nor filtered. The game consumes shop moves; the isolated scheduler's later G3.05 prediction is not a recorded voice. No deal, whole night, live device, speaker latency or listener judgement is tested.

[browser.mjs](browser.mjs) uses one local Chromium 159.0.8154.6 with separate native offline contexts. HRTF readiness is probed separately; no calibration sound enters either file. Native decoded first-set Opus, real player, room on, limiter on, simultaneous pre-guard tap. Started 1/1 and 2/2; zero late, skipped, not fetched, guard holds or over-full-scale samples. The WAVs are unchanged interleaved float32 (90,400 frames including initial silence and 1 s tail). Deinterleaving reproduced all four guarded channel SHA-256s in browser.log. No trims, fades, tone, gain changes, music or postmix.

- prior.wav SHA-256: 3ac80d66a0b85912d3861473b3bb1883a3c62ecb006ec83e729abf9a98605cb0
- free.wav SHA-256: 41e8189a899a6de6e40ccdd574130e33b984d509f06881b4ad4d33f8658cdbf1

## Starts — 2026-12-21 MST

| Start | Time | Estimate / timeout (s) | Free bytes / growth allowance |
|---|---|---|---|
| 1 setup, c8fb65b5 and red fixture inspection | 09:56:54–57 | 120 / 240 | 17261899776 / 1 GiB |
| 2 confirmed J3, tsx tests/B16765/state.mts | 09:57:37–39 | 180 / 360 | 17261666304 / 1 GiB |
| 3 node tests/B16765/browser.mjs including [scene.mjs](scene.mjs) | 09:57:58–09:58:25 | 300 / 600 | 17260998656 / 1.5 GiB |

Three starts, no retries. Intermediate world slices and bundles stayed under out/B16765, outside the receipt.
