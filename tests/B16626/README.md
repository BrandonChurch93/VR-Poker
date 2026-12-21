# B16626: re-scooped quarters, crowded draws and shader console

On 21 December 2026, all 194 selected unit checks in 20 files and all five browser checks in one file passed. The full TypeScript check returned 0 with no diagnostics. No selected test was skipped. This is a focused check, not the entire test suite.

## Exact tree

Measured `lead/join-b16625` at `b96002ce8a4c68de198988a499ba32a401c0e5ed`, tree `9c25c47009c657aef8e1d4894e47c539eb17a9d7`. The first parent was `2f3864037eca483ccbaecf440da319ceb3490513`. The second was `8c46ded8c80e2c99ff3d7ebb4b44f4944702fa5c`.

Against the first parent, the sole production difference is src/sound/quarter.ts (+37/−20 lines, blob `e8bc2bf1a81e5a67613bd753a505152f6e4904a4`). The other three entries are the B16617 test, baseline log and note. Across the four first-parent joins since 09ee0272421342e934072463ec9db3eefa5e431a, the only production paths changed are src/shop/engine.ts, src/sound/quarter.ts, src/sound/things.ts, src/shop/rocket.ts and src/shop/things.ts. [Join history](scope.txt) records the merged parents. No changes in that interval to package.json, package-lock.json, public/audio/manifest.json, tsconfig.json or vite.config.ts.

The evidence branch adds only this directory. The tracked checkout was clean before and after the checks. All tracked files under src, tools and tests were present; no stock test, fixture, timeout, configuration or pin was edited. No standalone build or custom render was run.

## What the tests demonstrated

- A re-scooped miss made four felt landing rows on tick 1739. One new coins.scatter used the first point [0.11775, 0.740875, 0.3225], gain 0.246102, take 0. The earlier roll spill was tick 1290, take 1. A handful hitting Donnie had no extra floor scatter. Concurrent groups, invalidation, replacement, regrip, restamping, timeout and scripted controls passed.
- A single reaching the player's glass played coins.single at tick 1758 at [0.2251161, 0.825, 0.3249523], not the resting centre. A felt landing used its own contact at tick 1739. These are event-log measurements, not listening tests.
- The draw-cap cases retained held and newly served models, priority objects and the rocket pose under crowding. The stock shop, table, sound and mouse cases are enumerated in [selected unit output](unit.txt).
- [Whole-game shader console](console.txt): rough 40 and film 6 ordinary seat frames across hand.ante and hand.before-draw had zero shader faults. At hand.whole frame 1470, tick 5018, the card program linked on both tiers; 52 cards, 5 held by the player, 10 by the men, 37 unheld. Hiding their colour changed 1,625 rough and 1,631 film pixels. The emulated rough session reported 20 two-eye frames and three console lines with zero matching shader faults. The build tool printed its inlineDynamicImports deprecation warning. This does not test a physical headset, certify performance or repeat the separate room.shaders M178 program audit.

## Inputs and verification

Node v20.20.2; the existing dependency tree was copied only after byte-comparing package.json and package-lock.json with the donor. Each of the [123 installed package versions](installed.txt) matched both its on-disk package.json and the root lock entry. All 69 absent lock entries were optional. No dependency installation or update was required. This is a version and lock check, not re-verification of every installed package's tarball.

- Root lock blob `311fe9aedbe1735f976057892739a223459a5644`. The installed lock, root metadata, configuration, 20 unit files, shader test and helper, five production files and audio manifest are covered by [33 SHA-256 hashes](inputs.sha256), unchanged across checks.
- public/audio/manifest.json: blob `c6816c8153126ecab13ea1157950b1a9bbeb37aa`; SHA-256 `82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f`.
- Detached working-copy tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. The copy verified 15/15 at every gate. No reference file is included here.

## Execution

| UTC | Wall | Free bytes before → after | Direct outcome |
| --- | ---: | --- | --- |
| 15:34:41–15:35:11 | 30 s | 10,675,240,960 → 9,480,638,464 | Checkout, exact pin and dependency check |
| 15:35:42–15:42:38 | 416 s | 9,480,560,640 → 9,480,323,072 | Unit 0 and tsc 0; unchanged free-space reading immediately before tsc and at exit |
| 15:42:42–15:49:16 | 394 s | 9,480,323,072 → 9,465,245,696 | Browser 0 |

The second group exceeded its 240 s estimate but completed below its 480 s stop. There were three starts, no retries. Direct exits above were recorded using Bash PIPESTATUS[0] on each original command. The outer polling wrapper separately returned 1 on the two completed check groups despite those direct 0 statuses, full pass summaries and successful hash checks. No code changes were made in response.

```sh
node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/B16617/handful.test.ts tests/B16606/quarter.test.ts tests/table.quarter-flight.test.ts tests/hands.mouse-drop.test.ts tests/shop.made.test.ts tests/sound.things.test.ts tests/B16613/draw-cap.test.ts tests/B16589/singles.test.ts tests/crowded-seat/orders.test.ts tests/table.quarter-scoop.test.ts tests/table.quarterthrow.test.ts tests/shop.quarters-cap.test.ts tests/sound.tablesays.test.ts tests/sound.struck.test.ts tests/sound.breaksays.test.ts tests/B16590/ball-spatial.test.ts tests/shop.things3d.test.ts tests/shop.onecopy.test.ts tests/shop.draw3d.test.ts tests/shop.rocketflight.test.ts --reporter verbose
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run --project browser --maxWorkers=1 tests/join.shaderconsole.test.ts --reporter verbose
```

| Unit file | Passed |
| --- | ---: |
| tests/B16617/handful.test.ts | 14 |
| tests/B16606/quarter.test.ts | 6 |
| tests/table.quarter-flight.test.ts | 7 |
| tests/hands.mouse-drop.test.ts | 9 |
| tests/shop.made.test.ts | 7 |
| tests/sound.things.test.ts | 35 |
| tests/B16613/draw-cap.test.ts | 5 |
| tests/B16589/singles.test.ts | 9 |
| tests/crowded-seat/orders.test.ts | 2 |
| tests/table.quarter-scoop.test.ts | 12 |
| tests/table.quarterthrow.test.ts | 2 |
| tests/shop.quarters-cap.test.ts | 32 |
| tests/sound.tablesays.test.ts | 3 |
| tests/sound.struck.test.ts | 6 |
| tests/sound.breaksays.test.ts | 6 |
| tests/B16590/ball-spatial.test.ts | 6 |
| tests/shop.things3d.test.ts | 12 |
| tests/shop.onecopy.test.ts | 4 |
| tests/shop.draw3d.test.ts | 7 |
| tests/shop.rocketflight.test.ts | 10 |

Raw local transcript SHA-256 (the included extracts omit the workspace path and unit debug chatter):

```text
8a22f21dbd8e584344368824f5f8823e80147e90cd9a8bdcf1e05375320af15b  out/work/unit.log
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  out/work/tsc.log
5703c4744273c326091ec094f0b9ac22583dd0cb9dcd08b4d85b232eb92b6f4f  out/work/group2.log
3049465dbd7f22aab7575b707afebd71265fe6516ea0cb7ce31a81e95811aa27  out/work/console.log
```
