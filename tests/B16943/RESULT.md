# B16943 — packaged desktop, stepped

PASS for one seed and route on [36d0cbae](https://github.com/BrandonChurch93/VR-Poker/commit/36d0cbae36edd8fb28d4f4864fea8d74443884a8), tree 5f8d83b8bfca0389e0866a49f08fe4902bc34e2f. The private B16911 player had 131 files, 143,995,168 bytes and site hash 0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96 before and after. No server misses. SwiftShader, one local Chromium page, 960×540 viewport and 768×432 canvas. One Canvas2D readback performance warning.

Unlike B16934, actual desktop page listeners process Playwright browser input. Unlike B16921, this test does **not** run on the normal clock. After Sit, step(0) stops automatic simulation. Only the project's installFramePump queue holds future window animation callbacks; there is no XR installation. The harness calls step(1) for each tick and still("eyes") for four views. No input API injection, autoplay, scripted take, object edits or forced purchases. Stepping clears the desktop free-look offset. This cannot demonstrate real-time feel, sound playback, audibility, headset behavior or behavior on other seeds.

## Trace

[Browser events](inputs.json) record isTrusted as trusted. All 715 were true: four on Sit, 711 on the game canvas. Observed 671 pointer moves, ten downs, ten ups, ten clicks, seven keydowns and seven keyups. These automated browser events do not establish human operation. [Tick checks](proof.json) cover 7,781 consecutive steps starting at state 13. [Milestones](marks.json) report state indices; a step processing tick 6433 leaves state 6434. [Event rows](events.json) include tonic, G5 and deal play requests, not an audio measurement.

| Processed tick | Evidence |
|---|---|
| 4480 / 5276 / 5494 | $30 tonic purchase; sole right acquisition of bought.1; first T opens cap once. |
| 5959 / 6030 | Separate $20 hairspray order to bring Sal near, then second T held while tracking his head. |
| 6433 / 6445 | One splash and one growth; G5.13 once from Sal.mouth, gain 1, no silent flag. |
| 6521 / 6598 | Same bottle held during withdrawal and carry. Its centre moved from (0.043, 1.310, −0.192) m at growth to (0.401, 0.850, 0.300) m before release. |
| 6599 / 6626 / 6632 | Pointer up, sole release into air, asleep on table. No re-grab or other-hand hold. |
| 6821 / 7312–7553 / 7793 | A key and $10 ante; 20 deal cues; player turn with hair still grown, both hands empty and bottle asleep. |

## Views

The exact [deal PNG](deal.png) is also included. Its SHA-256 is e50536a8ff67762a10c2ff2b5caaec10cf416ff3efdd2a49fa4ddc917ebbd41e.

Uncropped quality-90 JPEG copies: [before, state 5996](before.jpg), [first growth state 6434](growth.jpg), [settled, state 6821](settled.jpg), [deal underway, state 7523](deal.jpg). At growth the raised hand, bottle and sleeve partially obscure Sal on the right of the picture. His new hair is visible there and unobstructed in the last two frames. [Original PNG digests](originals.sha256) correspond to the images in the [run log](run.log).

## Run record

UTC on the same date: setup 19:15:56–19:16:34; run 19:16:37–19:17:26. Wall timestamps are to the second. In simulation ticks, the first T was down 5494–5506. The second pointer down after switching back was 5993, E down 6018 and T down 6030. Head contact followed 403 ticks later. The hair flag switched at tick 6433, with the grown shell present in the first post-contact state; this is a discrete change, not a timed visual ramp. T up 6434, E up 6441. The G5.13 event followed contact by 12 ticks (200 ms at 60 Hz), offsetTicks and fadeTicks both zero. This is game time, not wall time.

December 21, 2026 MST. Start 1 setup 12:15:56–12:16:34, estimate 180 s / cap 360 s. Start 2 single test 12:16:37–12:17:26, estimate 210 s / cap 420 s, measured wall 48.146 s, exit 0. No third start. From the project root:

    timeout -s KILL 420 node --import tsx tests/B16943/stepped.mjs /tmp/B16911/site /tmp/B16943/proof

The output directory must not exist. The script digest for this run is d63267e3068a1f562623f3926d5a0ce307bd2d7898c2d4cb61a475ce41b10f5b.
