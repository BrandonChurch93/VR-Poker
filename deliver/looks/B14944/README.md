# B14944 · Stereo controller recovery of a ten

The player recovered and physically regripped the same ten, bet it once, and finished the hand. **Late, not visibly early:** the first two-eye exclusion measurement preceded home by 45 simulation ticks. There is a separate reach failure during the later call. This is an IWER controller test, not a hardware test or a recording of displayed pixels.

## Provenance and limits

One visit, clean ceafddba82f166bb5579617189084bb852b46bb1, only tests/stereo-ten-b14944 above c7b76b5f02d38d0390f1b47365a909325e90fa76. Output outside the clean checkout, copied afterwards. Dec 20 2026 16:38–16:39 Mountain. Command: `node tests/stereo-ten-b14944/run.mjs ../out/B14944/visit1.json`. SHA256 of visit1.json: 99b480134b381a22553046d1e8918aeffd6b954fa4a82575e49bb097ec1c8c1d. Git blob d0f54cc7e488479d6c6594c35f060896cbfdba1d.

Browser harness based on tools/emulator/controllers-run.ts, IWER 2.9.2 Meta Quest 3 profile, stereo, local-floor, 320×240 canvas. Real night.later 1987, startNight live, autoplay off, shipped sound manifest loaded, no game renderer or audio playback. Scripted wrist and finger targets drove the emulator controllers by calibrated pointer pose, trigger and squeeze. The game received only its own readHeadsetFrame and headsetSource results. No scripted hold, shortcut, object placement, state injection or stage changes. 6081 game ticks, four additional calibration frames, 12162 eye readings, zero controller losses, peak grip-position discrepancy 0.000000107 m and zero button discrepancy. View matrices are actual emulator samples; dimensions, frame rate, fit and perception on hardware are unknown. One browser resource 404 reported without a URL; not attributed. No replay.

## World ticks (input tick plus one)

| Tick | Measured |
| --- | --- |
| 423 / 1297 | Paid ante. First betting turn with $190 left and $40 in pot. |
| 1330 / 1415 | Left grip on stack.You.12, release into air. |
| 1443 / 1452 | Floor contact, then asleep [−0.309167, 0.003, 1.493207]. All three men's reach envelopes miss this point. Home visible to both eye frusta. |
| 1665 | First measured exclusion in the turn: source sphere outside both frusta by 1053.7 mm; eventual home outside left by 7.009 mm, right by 59.428 mm. Stack still on floor. Head-frame Z of home −592.689 mm. |
| 1710 | One zero-speed felt landing at [−0.3276, 0.779, 0.2859], exactly the predicted home. Source clearance 1273.6 mm, destination 604.3/656.7 mm. Home Z +136.865 mm. |
| 1912 / 1951 | Looked back, no grip; now home inside both frusta. Same left controller closed freshly on #12. |
| 2031 / 2108 | Put #12 down over line. It entered pot on the accepted one-stack bet at 2108 ($180/$50). |
| 3107 / 4108 / 4684 | Knock at draw, call for two, show. |
| 5823 / 5961 / 6081 | Vince owned #12, hand ended, hand 2 ante stage, player $160 and pot zero. |

Physical player worth and pot worth matched the two ledger values at all 6081 ticks. No duplicate or missing #12 after selection, man handback or unpaid transfer during recovery. No second debit from the reader's extra two-stack push recorded at 4399: player remained at 16 stacks and there was no second accepted move. Peak shoulder-to-wrist distance for throw, turn and fresh bet 544.524 mm, but later at 3882 the left arm reached 597.050 mm versus 560 mm nominal. Do not count the entire hand as physically clean.

## What the 45 ticks mean

For each actual eye, the checker extracted the six planes of projection × inverse eye transform. Positive clearance means even the 74.096 mm bounding sphere was wholly outside one plane. The first qualifying tick and the return tick are recorded with full matrices, not a continuous record of intervening eye poses. Endpoint membership is geometric, not an occlusion estimate. No common caption field was used as an exclusion boundary.

src/scenes/table/hidden-cash.ts:70 accepts XR only behind head Z > 134.096 mm, checked for both places and both head samples. At 1665 home failed that test, and at 1710 it cleared it. This demonstrates a delayed opportunity in this emulator setup relative to kit/13-SHOP.md:116, not a proven early visible pop or a latency estimate on a headset. B14906 and B14918 used different engine input paths, B14931 was desktop, and B14940 was an offline comparison only. No production change was made.
