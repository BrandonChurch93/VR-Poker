# B16387 — Vince's near side, paid controller sweep (RED)

The adjusted stroke took the powered cutting face into Vince's painted hair without a cut. This is a failing witness, **not** a release candidate. No production change, test waiver, new assets, hardware or rendering. Base a8dd5ed500cfca3a0bcc298665adf6ec59ed7639, tree d4805c80a7cc901873487f1260fa5bbea83142f9.

## One purchase, one inward stroke per trial

night.later 1987, live byHands, no autoplay. The right controller physically pressed the card (buy tick 129, bought.1 clippers $30, balance $170). The left controller squeezed the sleeping item, checked settled at 1006, lifted it and triggered on away from Vince at 1094. Both traces have clip.on and clip.buzz then. The wrist moved inward on ticks 1150–1175, withdrew on 1176–1201, and triggered off at 1202 (clip.off and buzz stop). The path was fixed from one observed head pose before approaching; no continuous head tracking, injected holds, purchases, model writes or scripted reaction. Stock card builder adapted from tests/shop.xr-sal-payment.test.ts, no Sal clipper contact case run.

- First trial, commit 394510e3f7350222404724beb855530876995c9a, [red.log](red.log#L17). Pickup azimuth −88° from graspPose. At 1173 the centre was inside the padded gate (0.99289), cell 7:6 painted. One use.clippers.hair.vince (G5.m04) raised and dispatched 1173, given 1174, mask 2 alone, clip.cut started 1173. Vince's G5.06 gesture and line both carried cue 1173, voice play at 1293. But the tooth midpoint at 1173 was in bare cell 6:7, 15.93 mm up and 48.68 mm forward, and never inside painted hair on the inward stroke. Line 172 failed. Other points on this face were not logged, so this does not establish that the whole face missed.
- Final trial, [final.log](final.log#L17). Turned the requested pickup wrist −125° instead, 28 mm toward the player along the pair; aimed 17 mm farther back with less downward pitch to raise the teeth out of that bare cell. Added face logging; same assertions and timing. Max arm 549.51 mm, lean 349.00 mm, wrist step 18.91 mm. Real left wrist Z moved from 358.00 to 238.19 mm. The tooth midpoint entered painted near-side hair on 1168 and remained there through 1181, spanning eight inward and six withdrawal ticks. All 39 face samples were within the bare ellipsoid 1170–1180. At [1175](final.log#L44), 33/39 also read painted patch 2; the midpoint was at (−118.06, 51.42, 19.06) mm, cell 7:6, bare ratio 0.91148. Yet the closest padded centre ratio was 1.06254. No clipper use, hair mask, cut sound or Vince G5.06 cue/gesture. The use assertion at line 172 failed; later assertions did not execute.

## Why they disagree

The [reader](../../src/shop/hears.ts#L1277-L1284) requires the held centre inside the head half sizes grown by 60 mm before classifying a cut. Vince's [paint](../../src/shop/hears.ts#L878) and [patch](../../src/shop/hears.ts#L1449-L1451) also use that centre. The tooth override is for bald Sal only, after gate admission. Thus a centre just outside can silence actual tooth overlap. Changing the meaning of cheek or expanding the gate everywhere would not distinguish the two ends.

The witness reads post-step poses, not internal branch telemetry. It transforms the [scaled face midpoint](../../src/shop/hears.ts#L1737-L1747) (local Z +85 mm) and, on the second trial, 13 × 3 evenly spaced face points by the held quaternion and position. Subtract the drawn head centre and rotate by its inverse orientation. Divide by half sizes to measure bare ellipsoid radius and look up the film-derived directional [paint and patch](../../src/shop/clipzone.ts#L35-L69). Radius ≤1 means overlap in that model, not a triangle intersection or visual verification. Reaction readings are engine events, not playback checks.

## Starts, Dec 21 2026 MST

1. [Setup](setup.log.gz) 05:50:19–21, estimate/cap 60/120 s, 9670418432 bytes free. Pinned branch, reused install, 15/15 approved copies checked under out; lossless compressed log.
2. First 05:50:55–51:17, 120/240 s, 9670180864 and 9670152192 bytes before test and typecheck. Vitest 1 failed, TypeScript 0.
3. Final 05:52:03–25, 120/240 s, 9669873664 and 9669844992 bytes. Vitest 1 failed, TypeScript 0. No further starts.

The two text logs include test SHA-256, command, raw observations and errors. Each ran only tests/B16387/sweep.test.ts with one worker, followed by npm run typecheck.
