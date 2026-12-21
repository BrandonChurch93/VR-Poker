# B15055 · Core grip checks on F

Measured December 20, 2026 MT on clean 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. Evidence only. The approved tree ID was 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; blob-ID copies in out/work/check matched 15/15 SHA256 entries and all 14 configured filenames. No masters checked out.

The published grip lines pass: Phase 4 **14/14**, Phase 6 **3/3**, Phase 7 **17/17**. These are subsets of one run, not three independent trials or full phase approvals. No configured grip was absent, unmeasured or reported held under a different name. See hands.json and hands.log for the 3,887 route ticks, 2,436 held. The exported gate3.mjs functions gripLine, testsOf and namedLine produced the decisions recorded in lines.json; the split follows LATER_GRIPS and the calls at lines 624, 686 and 743.

## What each route exercised

All rows are checked again in Phase 7. Counts are route / held; signed depth, thumb and final displacement in mm. Negative depth means clearance. Limits: depth 4 mm, thumb 8 mm, close within 0.12 s (7 ticks at 60 Hz), return within 2 mm. Every recorded return error was 0 mm at output precision. Maximum under-felt depth was 0 mm; minimum hand-to-hand and hand-to-head gaps were 36.707 and 249.1 mm respectively.

| First phase | Core reported held | Ticks | Depth | Thumb | Blend ticks | Coverage here and boundary |
|---|---|---:|---:|---:|---:|---|
| 4 | card fan | 259 / 161 | 2.47 | 7.333 | 7 | Real dealt row, 805 card samples, 97 raised ticks, all five back; additional mesh checks below |
| 4 | single card | 213 / 151 | 1.85 | 6.66 | 6 | One flat card; not plucked from the other hand |
| 4 | banded stack | 213 / 151 | −0.01 | 0.14 | 6 | One stack; not a wager or side-by-side cash |
| 4 | roll | 207 / 144 | 0 | 6.23 | 6 | Wrap; no break or payment |
| 4 | whiskey glass | 241 / 160 | −0.04 | 3.95 | 6 | Wrap; no sip or spill |
| 4 | whiskey bottle | 261 / 168 | −0.04 | 2.48 | 6 | Wrap; no pour |
| 4 | beer bottle | 251 / 162 | −0.03 | 3.24 | 6 | Wrap; no uncapping |
| 4 | bottle opener | 206 / 144 | 2 | 0 | 6 | Tool alone; no cap engagement |
| 4 | lighter | 206 / 144 | 0.97 | 0 | 6 | Held, not flicked |
| 4 | peanut | 206 / 144 | 1.31 | 0 | 6 | Single nut; no bowl rim |
| 4 | dice | 206 / 144 | 0.77 | 0 | 6 | One die; no companion, served approach or throw |
| 4 | car keys | 206 / 144 | 0 | 0 | 6 | Isolated keys; not offered as stakes |
| 4 | lamp chain | 374 / 29 | 0.034 | 0.013 | 6 | Real mouse pull, 55 mm once, released, pending decision unchanged |
| 4 | ranking card | 213 / 151 | 1.74 | 0 | 6 | Single sheet; no overlapping sheet |
| 6 | house card | 213 / 151 | 1.77 | 0 | 6 | Single sheet; no purchase action |
| 6 | cigar | 206 / 144 | 0.61 | 0 | 6 | Held, not lit or cut |
| 6 | cigar cutter | 206 / 144 | 3.89 | 0 | 6 | Held, not operated; smallest depth margin 0.11 mm |

Except for the real fan (seed 4) and lamp (seed 2), tools/lib/gate-hands.ts uses seed 11 and a right scripted hand on the isolated fake table. It takes, looks, waits one second, puts down and rests. The radius and half-height check matches the table port to 1 mm; that does not prove full mesh equivalence. The benchmark records skin during holds, thumb seating only after full blend, hand/head and felt clearance via wrist, tip and knuckle balls along the route, and return after 30 extra ticks. It does not enforce contact against every unrelated object, sweep between ticks or assert a functional use for each isolated prop. No physical XR, general left-hand route matrix or full phase gate is claimed.

The additional Phase 4 files passed **31/31** (phase4.hands.vitest.json, phase4.log): fan-hold 17, wrap 10, grips 4. The gate's named thumb/palm check passed both spacings, one to five cards, both hands and both built hand tiers. Wrap covers roll, glass and both bottles on both sides. The four scripted generic checks cover stack, dice, roll and glass, not another 17-route suite.

## Previously unfinished parity

The isolated second test of tests/hands.skip.test.ts passed in 11.12 s on F (skip.log). Seed 2, real table, scripted whole hand: equal hand-ending tick, nonzero skips with the shortcut, identical serialized world.hands and per-thing ID, position and holder on each tick with and without the shortcut. This is not equality of every world field. The previously completed at-rest test was intentionally filtered out. No B15041 route, B15043 J or other spent failure was relaunched.

## Run log

Each job started December 20 MT. Times are estimate / timeout in seconds. All exited 0; no builds or renders. The 5 GiB floor is 5,242,880 KiB.

| ID | Start | Seconds | Free KiB | Command |
|---|---|---:|---:|---|
| 96587 | 18:08:16 | 60 / 120 | 16,904,204 | npm ci --ignore-scripts --no-audit --no-fund |
| 60018 | 18:08:33 | 45 / 90 | 16,511,888 | npm run hands -- --out out/work/hands.json |
| 22814 | 18:08:40 | 75 / 150 | 16,500,408 | node_modules/.bin/vitest run --project unit tests/hands.skip.test.ts -t 'a whole hand by scripted hands on the real table' --maxWorkers=1 --reporter=verbose --no-color |
| 93575 | 18:08:45 | 90 / 180 | 16,411,920 | npx vitest run tests/hands.fan-hold.test.ts tests/hands.wrap.test.ts tests/hands.grips.test.ts --reporter=json --outputFile=out/work/phase4.hands.vitest.json |

Postprocessing at 18:09:02 (10 / 20 s, 16,424,072 KiB) used the gate's pure line readers on the same JSON, not new simulations. Tool blobs: gate-hands.ts dabda8cbbfe1c3e9ba0922d62e22d6d7b62bc63e, grip-routes.ts e74a00a7090bae70b3c9edcea263fee698095cf9, gate3.mjs eb35f12d5af39207594938bb81a098a4713dad13; hands.skip.test.ts 2c8099d02f2229bb28b2f9226249b3a4eea79739.
