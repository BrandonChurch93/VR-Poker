# B15035 — served pair on emulated controllers

Held contact passes; approach fails. Base 0400f69da12acf40f970f99134dcc52422129481, new tests only e1919022e346605ceee22ce409a3458e39baca80 then diagnostic b536e9801e550e7c1e1b5d31f5730071dbca3237. No gameplay change. B15011 covered the companion axis, and the original grip limits alone do not establish joined contact for both served dice on both hands. This new route is not another original gate, throw, B14783 probe or #66 attempt.

## Measurement

One shop.buy:dice press per night.later 1987 run. Emulated controller samples with lean drive take, look, wait 1.5 s, put and rest, once per hand. No edits to ownership or poses. From the step after world tick 911 through 1267 left / 1244 right, the CPU drawers supply film and rough transformed vertices in each live die frame. The check uses the fitted 16 mm box and signed box distance to all five fingers' skin-point spheres, not a menu icon or the unscaled asset. These are sample contacts, not full triangle collisions, headset measurements, a render or a visual judgment.

World ticks, release exclusive. Maximum skin depth is across all held samples, including closure, against 4 mm. Every fully closed tick has at least one skin contact on each die on both tiers; this does not require every pad to touch both dice. The primary thumb/index seat limit is 8 mm. Neither relative pose nor spacing drifted beyond test tolerance, and both dice settled asleep on table (faces 6/5). Both primary returns are within 2 mm.

| Hand | Grab / release | Held / closed | Turn rad | Primary / mate max mm | Max closed thumb / index gap on mate mm |
|---|---|---|---|---|---|
| Left | 959 / 1135 | 176 / 170 | 2.947006 | 0.767362 / 1.044704 | 3.531676 / 3.531607 |
| Right | 951 / 1118 | 167 / 161 | 3.133459 | 0.767345 / 0.227512 | 3.531685 / 3.531599 |

## Free-hand failure

Run node deliver/looks/B15035/free-contact.mjs against adjacent approach.log (or pass a new verbose log path). It checks the recorded maxima against individual intersections then requires zero free-hand intersections. Exit 1, eight records, not eight independent ticks. Both tiers agree. Both dice asleep on table, pinch 0.5, exactly one tick before each acquisition:

- Left input 957, world 958: index tip primary 0.292437 mm, middle non-tip mate 1.259546 mm.
- Right input 949, world 950: index tip primary 0.404723 mm and mate 8.140863 mm. Even using the held allowance as a comparison, this mate contact alone exceeds 4 mm. Index sphere radius 9.5 mm, center (0.17575244, 0.75735914, 0.08668673) m; mate center (0.174, 0.748, 0.07960770) m. See approach.log for orientations and wrists.

No withdrawal intersection. Refer to free-hand collision/approach owner: inspect system.ts keepOut, handColliderOffsets and table-port.ts solids with the resting pair, plus pre-close controller reach. This observation does not isolate the cause. The penetration precedes held ownership; changing grips or moving dice in the test would not address it.

## Jobs and attempts

Space checked before jobs (5 GiB minimum); external verified reference copy, no renders. Times below are estimate/cap in seconds. Install 74023 60/120. Typecheck 58026 failed because sparse checkout omitted parts/PARTS.json (types.log); included tracked input, 43918 passed (check.log); final 79613 passed (finalcheck.log), 60/120. No further typecheck attempts.

Joined route 47482 90/180 pair.log 2/2; diagnostic 16068 90/180 approach.log 2/2 with identical summary rows and additional FREE_CONTACT records. Both use node_modules/.bin/vitest run --project unit tests/B15035 --maxWorkers=1 --reporter=verbose --no-color. Offline oracle B15035-free 10/20, 7341264 KiB available, oracle.log red as above, no third route. No other seeds, tracked hands or simultaneous two-hand hold claimed.
