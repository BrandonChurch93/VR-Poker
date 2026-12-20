# B14783 | Core grip and seated input audit

MEASURED on clean detached B14780 e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. The evidence branch starts separately at 802f114e207b3ee382032ad9355de4de2dd112cf. The bundle verified (SHA-256 9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d). The approved tree ID on both is 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; the external archive copy verified 15 entries including contact sheet, covering all 14 configured keys. No master checked out. Root npm ci --no-audit --no-fund; unmodified command and tests, external outputs.

## What the grip gate establishes

MEASURED: npm run hands -- --out <external>/hands.json exited 0 in 8.815 s. All 17 unique config names in order, measured and passing with matching heldIn, no generic fallback. See hands.log and hands.json for ticks, holds, contact, clearance, return and thresholds. All routes are right-handed.

- Card fan uses the real table and game (seed 4), 161 held ticks, 805 card measurements, five returned. Lamp chain uses room systems with mouse input (seed 2), 29 held ticks; the special route measures pull and release, not a table put-down.
- The other 15 are scripted take, look, wait, put and rest on handsBench's fake table (seed 11). These are real grip definitions on surrogate fixtures. The gate checks the radius and half-height within 1 mm, not exact shape equality. It checks each script tick, then advances 30 settling ticks before measuring lag and rest. It does not check the full trajectory of a real table item after release.
- Separate diagnostic shape-check.jsonl: for each non-special THINGS kind, put one fixture at (0.2, 0.3) on a fresh seed-11 bench. Compare the bench port and tablePort.shape on that identical world and ID, field by field via node:util isDeepStrictEqual, and compare gripFor("right", shape). All 15 returned identical right grips. Thirteen shapes matched exactly: banded stack, whiskey glass, whiskey bottle, beer bottle, bottle opener, lighter, peanut, dice, car keys, ranking card, house card, cigar, cigar cutter.
- Single card has 32/0.4 mm radius/half-height instead of 31.75/0.15 mm and lacks flatHalf; roll lacks rollHalf [33,27] mm. Both pass the gate. This comparison does not instantiate real table physics.

UNKNOWN from this gate: left-hand parity, full-scene reach and contact for every grip, semantic uses beyond looking on the bench, every poker move in each input mode, headset hardware and visual quality. This is not Phase 6 or 7 sign-off.

## Original suite run

MEASURED: tests.log, exit 1, 279.34 s Vitest, 207 passed / 6 failed. SEATED18_OUT pointed to the external seated.txt. No changes to tests or product, no increased timeouts. No expected failures counted for the by-hands notMet list (empty).

- tests/crowded-seat/orders.test.ts 2/2: emulated controllers, paid darts held at ante, unpaid fourth boombox expiring and a cheaper order served. Not physical headset use.
- tests/shop.seated-18.test.ts 43/45. Seed 1987, night.later, mouse, buy injected via shop.buy, not a fingertip shopping journey. All 18 items taken with lean on each side, including a look toward the boombox and separate right-hand nut and rim interactions. Ordinary use lines are often printed rather than asserted. Of 39 non-lean attempts including repeats, 37 held nothing and both glass attempts held bought.1.
- Closed #66 remains red, not a new case. tests/shop.seated-18.test.ts:546:62 and :655:42, tests.log:929,1005,1201,1213; seated.txt:375 and :435. No use.firecrackers.string with both items held and lighter lit. Scripted by-hands with the room lighter is a different route. The extra read-only two-row observation launched before the stop message is retained in observe.log, not counted as another suite or fix. No further work on this case.
- tests/shop.by-hands.test.ts 162/166 in the original sparse checkout. Four ENOENT errors at :1406 and :1446 (tests.log:483–489) read the film/rough Donnie head GLBs that were not included in the original sparse patterns. Missing fixtures are not four gameplay failures.
- MEASURED rerun: after adding only public/assets/men/donnie-head.{film,rough}.glb from the same B14780 commit to sparse checkout, the full unchanged tests/shop.by-hands.test.ts passed 166/166, exit 0, Vitest 274.62 s. See by-hands.log for the two blob IDs and all cases. Across the three suites, taking the latest result per file, 211/213 passed, two seated failures remain. This is not a single green run.

## Distinct unladen extinguisher reach

MEASURED from seated.txt:122–132,289–296. Both grabs succeed and stay held after sitting back. Among 44 reported rows, only these two have wrist-ticks more than 2 mm beyond the 560 mm arm. None exceeded the separate 790 mm source distance. The counters are diagnostic, not assertions; BOUND.on and REACH.on false, HOVER.onArm true, unchanged.

| Side | Press | Lean / grasp from leaned shoulder | Empty wrist peak (source shoulder) | Above 562 mm | Hold / E up |
|---|---:|---:|---:|---:|---:|
| Right | 967 | 278 / 439 mm | 594.2 mm at 1008 | 9 ticks, 1004–1012 | 1027 / 1028 |
| Left | 979 | 384 / 465 mm | 612.5 mm at 1010 | 17 ticks, 999–1015 | 1029 / 1030 |

The peaks occur in reach mode, holding nothing, at wrist heights 1432 and 1422 mm. The item is in view and the final grasp is within arm length. This is not the earlier sit-back overextension described in tests/hands.mouse-flame.test.ts:10–11 (606–658 mm after a take), nor a failure of a held extinguisher grip. UNKNOWN when this approach behavior began or how many prior project attempts it has. No fixes attempted here.
