# B14825 / B14831 · House-card support — do not promote

The two product candidates both pass the seven B14824 pickup routes without an early shove. Neither is ready to ship. First support limits a deliberate carry to 185.72 mm. Following a drag on the second candidate restores the carry, but after a read and Back it moves the intended home drop far enough to send the opening wrist beyond the sleeve. No threshold, physics, timing constants, stock test, other source or purchase rule changed.

## Frozen trees and limits

Public agent/house-support-b14825 starts at 4bc10f3d7bf1f3fba724b9d0b443e48c8eb36a0d. B14824 test commits 9402e2ada, dd19e555e and 749682b55 were picked unchanged; public test-only tip ba803d2faa70d7afe17aa67eb842a3684156cce4. Original test blobs de30a18ebbc172bb0ae09e33a3740c6370428635 and d204d0ff49887af162cddd7312ddad43523eac12. New B14831 fixture tip 9da67cde57bb40765ff2d960dc5f6b54adf6801a, tests/house-withdraw/night.test.ts blob 26f6fabf8840e1263643008960aae6f4d242d1ed. Before the first fixture run, required an explicit shop.card.put for each release as specified by src/shop/touch.ts. This evidence branch starts separately on 802f114e207b3ee382032ad9355de4de2dd112cf.

Private detached B14826 parent 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, tree 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. All runs used clean committed trees, external verified reference copy, >5 GiB free at each preflight, Vitest 4.1.12, retry 0. No private commit was pushed. In each product join the private served-handle adjustment precedes the new support guard, exactly 34 extra lines in mouse.ts versus the public source.

| Run | Public product | Private tested commit / tree |
|---|---|---|
| B14826 + Back fixture only | none added | d31b5491834ebf6a8aaf76fc8d1515432a43e7a6 / 1b5bb2b07a199379d85db6baf2bc50f7059f5fbc |
| First pickup / stock | 961e2e0d13456f565d9b737173415c24f26c9a69 | bca1461ca45a46159ef5c9cffa57f7aea50051d7 / 940d4e8f0b18ce9470968c4381701bbb0f37ac9c |
| First + B14831 | same product | cad9a581b2ef899314537dc01319259591cd7734 / e74cef79d61ae06685e29aba43c27f75b6bb5a5f |
| Second, all fixtures | 598fa6ff17988a9a1889120b06880b9fdd8060a9 | 1cb19678712ccb52c95a4e34fd689667bd02523e / 32cb95d2d45ea16138ce809970bb3dc88093dc49 |

First mouse blob b5e17d34c72727dde29f2cd15144a31dca0a5010; second 5c19f87f3dff0b52dba48aceab9a2e62206c083e. The second delta has stable patch ID ee52cd1088edb896fc983aa5f14e96d85aa55cb3 on both bases. Independent B14824 control e1f3bc7f5 on B14816 (1/7), then two product trials; stop at three including control. Back was measured once per tree: first, baseline, second. No extra contact trial or withdrawal:135 replay. The earlier B14818 diagnostic concerns different, default-camera pickups. Historical aa6d41f79 (B14414 short tap), d99f30222 (own-place exception) and 9b30cdb92 (square lay) are prior mechanisms, not additional builds in these two trials.

## Pickup and carry

The B14824 control lost provisional tap projection at +14. Seated Tab+0/+6 moved the card at +15, 1.614938 mm before grip. E Tab+0 swept the card 1.440742 mm, E Tab+6 never queued a pickup. With either candidate, ordinary shoulder support starts at the press and survives the tap timer. A real short tap switches to the existing finger trajectory. A short palm arc that would shove the card uses the existing vertical descent. Holding E over the card keeps the original leaning shoulder across Tab; the ray still has to name a real card.

| Both candidates | Grip after down | Max arm mm | Max shift before grip mm |
|---|---:|---:|---:|
| Seated no Tab | 16 | 559.99803 | 0 |
| Seated Tab+0 / +6 | 22 | 559.99481 | 0 |
| E no Tab / Tab+0 / +6 | 22 | 559.99481 | 0 |
| Left taking with right fan | 16 | 559.89454 | 0 |

The only shop action on each pickup was shop.card.pick at grip. E Tab+0 now uses the six-tick vertical descent, not its former low sweep. The tests measure both active and drawn shoulders. [First pickup](first/house25a.json) 7/7. [First guards](first/guards25a.json) 36/37, failing only hands.house-card.test.ts:259 (185.720727 mm against >200). [First withdrawal](first/house31a.json) 7/9: far 185.669180 mm and Back failed. The first fixed support runs out during a longer drag.

The second candidate advances the shoulder along the changing sightline only during a held, face-down drag beyond the current arm. [Second drag](second/drag25b.json) 19 passed: all seven pickup routes, two ranking retakes, two stock house tests, and eight other withdrawal routes. Stock carry 306 mm from either hand selection, 505 blended ticks plus 12 blending, no points through either face ([log](second/drag.log)). B14831 far reaches 305.834195 mm, actual and drawn arms 559.996413 mm, peak speed 2.1999893 m/s. Short tap, cancel, Tab during withdrawal, E up immediately before and after pointer up, and centered house / ranking retakes pass. Back was run separately, not waived.

Both product typechecks exited 0. The [remaining second guards](second/guards25b.json) passed 33/33 in 176.71 s: mouse-price 11, house-card-tap 5, mouse-readhand 6, house-reconnect 2 and shop.tracking-return 9. The seven pickup meta.trace objects serialize identically on both candidates. Second totals, counting each case once across complementary filters: 52 passed and one failed, not a whole-suite result.

## Back: two separate failures

[B14826 baseline](baseline/house31base.json), [first](first/house31a.json), [second](second/back31b.json). All three use the same mouse fixture and produce pick, category, ball, Back and put, no order or charge. All three report the same one-tick interhand sphere overlap −0.656497518 mm at t702 during the category tap, before Back. Left wrist [−.041583,.9997555,.5571506], right [.0999998,.9099998,.4399998]. This is not mesh evidence. No fingertip change was attempted.

| Back run | Peak reach mm | Card offset at t1330 mm | Released | Peak wrist speed m/s |
|---|---:|---:|---:|---:|
| Baseline | 1032.510 | 1.051 | 1346 | 2.199990 |
| First | 559.9991 | 0.952 | 1346 | 2.199990 |
| Second | 801.487 | 57.539 | 1372 | 13.033727 |

At t1286 the print has been turned back down and the pointer is still over its previous menu location. The fixture aims home in 24 moves and settles 20 ticks before up. On the second candidate this return starts a fresh forward lean along the changing pointer ray. At t1330 the eye has shifted from [.0005766,1.1470095,.8291922] to [.033178,1.0743451,.6851792]. The card center is [.0369882,.7705002,.238172], not the intended [.005,.7405,.286]. That horizontal miss exceeds the 50 mm own-place region (mouse.ts:4556 checks the proposed laid center, not the observed center). The following opening travels to a different free place, x/z [.1635798,−.2338682]. This interpretation is from source and the physical trace; no internal placement hook was added.

First and second recorded rows are identical through t1286 and diverge at t1287, the first move toward HOME. The queued reach exceeds the sleeve for 48 consecutive ticks t1343–1390, through release and withdrawal. At t1374 the right wrist is [.1635798,.766,−.099379] and the arm reaches 801.487 mm. At t1380 the card is at [.1635798,.7405,−.2338682]. At t1390 the hand goes free still 766.641 mm out. As the support disarms, correction moves the wrist from [.1635798,.7979969,−.069379] to [.182601,.8321472,.1443037] in one tick. Eye and pointer are restored by t1511, which does not cancel those failures.

## Reading the receipts

In each Vitest JSON select testResults[].assertionResults[] by title and use meta.trace. B14831 rows are [tick, phase, active, x, y, eye, houseReach, rankReach, leanTo, feltTap, left, right, houseCenter, rankCenter, headGap, handsGap, cardOpen]. Hand entries are [heldID, mode, wrist, actualArm, drawnArm, speed, pendingPickup]. Distances are metres, speed m/s. The phase called rest starts when waiting for the put-down to complete, not when the hand first becomes empty. JSON paths are normalized to <checkout>; case timings and all trace values retained.
