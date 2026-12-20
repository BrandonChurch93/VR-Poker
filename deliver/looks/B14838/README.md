# B14838 — case beer, first held frame only

802f114e207b3ee382032ad9355de4de2dd112cf; source and saved evidence only. **Zero dedicated product attempts found** in the searched public ancestry for this initial depth failure. Two diagnostic plays are not two fixes. This is not a claim about unseen private work.

## Isolated failure

1899f0318:deliver/looks/B14827/{original,free}.log, LIFE.bottle and LIFE.events; e2cb41cc7:tests/grip-life/night.test.ts:64–72 logs local metres, post-step ticks and skin depth in mm. Both runs first hold beer_bottle.0 on the left at 685, depth 31.332 mm, after beer.take on engine tick 684. Only free logs the detailed closure. Its first different placement plan is at 785.

| Observed tick | Local centre mm | Skin mm | Curls |
|---|---|---:|---|
| 685 | 1.117, −20.651, −79.674 | 31.332 | all zero |
| 686 | 6.946, −24.052, −77.974 | 27.624 | all zero |
| 687 | 17.658, −30.301, −74.850 | 18.579 | all zero |
| 688 | 30.342, −37.699, −71.150 | 8.889 | all zero |
| 689 | 41.054, −43.948, −68.026 | 1.590 | fingers closing |
| 691 | 48, −48, −66 | −0.026 | seated |

Wrapped throughout. config/showcase.json:1151–1155 requires ≤4 mm every tick. Both runs have six partial ticks. Original button up 905, release 933 at XZ (−0.2155864,0.4044625), sleep 938 same position, pop 1489, separate late opener carry violation 1650, payment 2081. Free up 905, release 921, sleep 926, no pop; reach already fails at 831. Neither later obstruction nor opener reach explains tick 685. Both verdicts remain red.

## Table-only isolation boundary for B14839

1. src/hands/sources/mouse.ts:377,3326–3351 uses upright carry orientation but puts the **generic** PUSH.grip at the case; :6779–6787,7841 omits a named hold until the hand actually gets something. src/hands/system.ts:644–670,691 skips the opening on the closing tick. src/scenes/table/index.ts:965 runs stepBeers after hand selection. queries.ts:32,81–85 uses the matching local [0,−20,−80] mm offset.
2. Keep beer.ts:61–72,89–106 unchanged: upright available case, legal opening, tracked hand, not recovering closed, fresh close, empty hand, inventory. Only after the unmodified grip point qualified, isolate **initial centre** at :107 for a real reported close (closedAt equals this tick) aligned to the upright wrap. Keep stand-in and misaligned fallback, sealed/full, owner You, where air, from, madeAt and wake. Never reposition an existing bottle. No changes to mouse, FOV, carry, opener, or release. A centre correction necessarily changes the first bottle samples; unchanged player trajectory is not identical bottle pixels.
3. Consider the side-specific gripFor seat for the actual dimensions (table/kinds.ts:46; hands/grips.ts:353–384), not the observed left vector hardcoded or a hand rotated by force. Check open-thumb clearance throughout: wrapGrip solves with around=1, whereas hands/system.ts:942 ramps it. Preserve next-tick candidacy: system.ts:339–349,677–701,715–718 requires palm facing, not carried, in range, correct candidate. Do not require a corrected bottle centre to pass beerCaseAt again: the opening test is for the hand. Do not bypass it either.
4. hands/system.ts:764–787 captures the selected centre relative to clay, :823–835,854,885,927–954 blends from it to the wrap over seven ticks, :1165 writes the held pose. hands/grips.ts:339–349,418–427,448–457 already stops closure at zero if the open finger intersects the round wall. Further curl limiting cannot repair the logged overlap. table/index.ts:825–839,888–904 takes/carries the real ID; acts.ts:46–49 stamps takenTick once. hands/system.ts:636–642 → release.ts:12–17 → table/index.ts:840–860,876–885 handles named destination or motion release; no change needed here.

## Prior scope

- git log 802f114e2 -- src/scenes/table/beer.ts: 88e77d250 creation, 9a59ad7d2 sealed versus purchased, ed4e81bc2 room/physics, 227e8804e reconnect. No later change on this path. Complementary history searched by beer, case, grip and depth subjects.
- 7c763f98f introduced wrap grips; tests/hands.wrap.test.ts:26–43 checks seated skin. 04262c1ed introduced mouse pickup/pop; tests/hands.mouse-beer.test.ts:173–223 and hands.qa5-beer-case.test.ts:137–183 check actual take, not each initial depth. tests/table.beercap.test.ts:36–45,62–96 uses a stand-in. 88944b3d3 addresses withdrawal after placement, not the initial close.
- a3695c41f:deliver/looks/B14799/README.md:17–18 is retakes. 7b7ac7580:deliver/looks/B14803/README.md:22–23 is an inventory. B14827 is the red observation. No build, test, browser, render or product change here.
