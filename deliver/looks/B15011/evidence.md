# B15011 · Keeping the companion die outside the pinch

MEASURED Dec 20 MT. Base L f61b14f98e931ae7ce7a3dabcb382cad50e67450. Product only 797e4bd161ab8db2f1dc607bd5c7bbdce67a4ad5 (src/scenes/table/dice.ts and index.ts); regression only 9c819a67e3b4cc9ac67c564a218a2c21c5a5baab (tests/B15011/paired-grip.test.ts). Separate baseline and executable probe: agent/grips-b15007 7a0cf68055df24feff225abe1552f5f8b8187523, deliver/looks/B15007/evidence.md.

## Defect and change

The die turns into the nearest of 24 equivalent orientations. Its numbered +X face could land against the thumb or index finger. The second die followed that face into the finger. At L, B15007 job 84799 found a fingertip center only 0.425 mm from the companion's center; three routes exceeded 4 mm for 437 of 589 ticks combined. The gate's single-die measurement could not catch this.

The table now reads the original pickup orientation at grab and applies the same turnInto as the hands. It translates the authored lateral axis into a signed cube face once, keeps +X when already lateral and otherwise mirrors by hand. The mate follows that face rigidly at 17 mm, rotating with the first. Nondefault face data is cleared at release or hand change. No changes to the primary, die bodies, single-hand grip rules, budgets, times, toss calculation, script or existing tests. The fixed-grip table-only fixture without a hands source retains +X.

History reviewed: f7eaf11e5 pair, 2ee8916a3 throw separation, a8027434b join, 8dbc489c4 cleanup. No earlier mate-finger repair found on L's dice.ts path or in the current journal. Jobs 49062 and 32527 evaluated signed axes and authored turns before editing. One earlier shell extraction stopped on quoting before running the read-only probe. One product attempt. Clean sparse worktree from L, no references checkout. Previously verified archive tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 unchanged. Job 28595 npm ci --ignore-scripts --no-audit --no-fund (123 packages); 16 GiB free.

## Independent geometry

Job 86200 on the product used the unchanged B15007 probe at the original tick (silent lengths). Job 92945 on the tests commit used readTheList, waited for the player's ante and ran all four night.later seed 1987 hands from take through look, one-second wait, put at original XZ, rest, plus 90 settling ticks. Each tick reads actual transforms, all five fingers' skin samples, oriented-box signed distance independently of the held-object helper. Units mm except the last column. Worst combined penetration 0.768 mm rounded up, against 4 mm. No skipped actions, no unpaired ticks, both bodies asleep on the table after release.

| Hand · target | Held / closed | Mate at L | Primary now | Mate now | Primary final XZ error | Peak drift of relative center (m) |
|---|---:|---:|---:|---:|---:|---:|
| Right dice.0 | 144 / 138 | 17.075450 | 0.767363 | 0.227524 | 0.0001 | 8.846e-17 |
| Right dice.1 | 145 / 139 | 0.287291 | 0.767361 | 0.287291 | 0 | 9.924e-17 |
| Left dice.0 | 148 / 142 | 17.075551 | 0.767354 | 0.227518 | 0.0001 | 8.887e-17 |
| Left dice.1 | 152 / 146 | 17.075546 | 0.767363 | 0.227522 | 0 | 8.562e-17 |

All 1,178 body-ticks within limit per run. The fifth regression is separate: 24 equivalent closed poses per hand, both bodies touching and neither over limit. This is pose coverage only, not a claim to have played every initial tilt or transition.

Job 14404 independent desktop control on 9c819a6: list read, first ante, same seed, room.v1 ahead, 16:9 eyes FOV, mouseHands. For left switch down one tick, up 20; aim 24, wait 10, lean 60, aim 18, wait 10, aim 6, wait 10, press until pickup, release lean, carry 90, button up, settle 120. Each requested primary was taken for 106 ticks; both returned to table. depthInHeld against each actual die transformed to the wrist frame, maxima primary/mate mm: R0 0.767334/0.227494, R1 0.767364/0.287283, L0 0.767342/0.227500, L1 0.767348/0.227500. No exceedance in 848 body-ticks.

## Unchanged controls and replay

Job 39579 at 797e4bd, nine original files 86/86 in 47.09 s. Paid Donnie throw at offset 0 released 1080, mate hit 1080 then primary 1081. At +0.260 m released 1082, mate alone hit 1092. One hands.throw.donnie each. House paired launch and tracking-loss abort, paid companion after tracking loss, release provenance, paid floor cleanup, table, mouse and QA5 checks passed. No browser or renderer. Vitest Node API without Vite config to avoid the reference bootstrap. Commands from root:

```sh
node --input-type=module -e 'import {startVitest} from "vitest/node";const v=await startVitest("test",process.argv.slice(1),{config:false,watch:false,run:true,maxWorkers:2,reporters:["dot"]});await v.close()' tests/dice-*/*.test.ts tests/table.dice.test.ts tests/hands.mouse-dice.test.ts tests/hands.qa5-dice-lighter.test.ts
node --input-type=module -e 'import {startVitest} from "vitest/node";const v=await startVitest("test",["tests/B15011/paired-grip.test.ts"],{config:false,watch:false,run:true,maxWorkers:1,testTimeout:30000});await v.close()'
npm run typecheck
npm run hands -- --out out/work/B15011-hands.json
```

Job 92945 added checks 5/5 in 15.74 s. Jobs 17832 and 91930 typecheck exit 0 on product and regression commits. Job 96964 stock hands 17/17 on 9c819a6, JSON SHA256 0d87e4fb12ff2df984b9cfdd8ef263f2ba08c80ca54147a3f2cc3ac69d7ef863 identical to L. This does not resolve the separate B15007 drink offsets or 23 outstanding sound parts. Final mesh, headset tracking, all possible controller transitions, and full-suite behavior remain unverified.
