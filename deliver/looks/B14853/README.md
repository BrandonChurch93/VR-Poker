# B14853 · Sal’s cigar, independent live-engine input check

MEASURED on 20 December 2026, 3:20–3:21 PM MT. **One failure, four passes** on the frozen B14851 suite; the left hand did not accept the first G. The second G reached it. No source change or test rerun.

- Base: `802f114e207b3ee382032ad9355de4de2dd112cf`.
- Detached clean run: `39cf6b5b6845be561803677267c27fc17d48de57`. Only addition: `tests/first-cigar/service.test.ts`, SHA-256 `219ed465a98b1bc77e6cc9615099a3fcfcff337022d0e8844a71a09756754423`.
- External archive verified: 15/15 manifest checks, 14/14 configured key names. Sparse checkout excluded approved originals. Node 20.20.2, npm 10.8.2, `npm ci --ignore-scripts --no-audit --no-fund` on the identical base lockfile. Explicit external VRPOKER_REFERENCE_COPY. No rendered model, headset or browser test.
- Live night.later seed 1987, autoplay off, player at ante, mouse source and physical house-card flare order. Engine mouse events are automated, not manual play. Times below are simulation ticks. Values in millimetres.

## Matched cases

At tick 373 before service, left needed 1093.156 and right 1108.438. Both rejected G with zero pinch and no hand events. The right-side service control with no G at 1055 produced no grab, answer or H1.16 and temper stayed zero.

| Measure | Left | Right |
|---|---|---|
| First G, 1055 | 565.804, rejected | 556.917, accepted |
| Fresh G | 1057: 552.941, accepted | 1109: 664.977, rejected during H1.16 |
| Pinch and grab / delivered | 1077 / 1078 | 1075 / 1076 |
| Action at pinch | take the money | take the money |
| Real / clay wrist gap | 142.785 / 311.148 | 128.857 / 128.857 |
| H1.16 start / end | 1078 / 1241 | 1076 / 1239 |
| Named answer start / end | 1248 / 1344 | 1248 / 1344 |
| Max extra retreat while speaking / over observation | 16.902 / 183.962 | 17.148 / 189.491 |
| Answer retreat from pre-close head position | 569.001 | 574.005 |
| First blocked by Sal / count | none / 0 | 1077 / 14 |
| Ticks off mouth after close | 0 | 0 |
| First failed assertion | service.test.ts:197, first acceptance expected true, got false | none |

The left first sample exceeded the 560 mm sleeve limit by 5.804 mm. This is consistent with the reach gate, not evidence that a reachable first sample was lost (src/hands/sleeve.ts:24–25; src/hands/sources/mouse.ts:4010–4040). Shop contact uses the real wrist within 200 mm, not the drawn clay wrist (src/shop/hears.ts:1440,1697–1704). The left trace also contains lamp.reach at 1065; no claim of visible finger contact. The no-G baseline is right-handed only, so the left extra-retreat comparison is not side-matched.

Each grip trace showed one cigar event, one H1.16 lasting 163 ticks and one 96-tick answer after the line, temper 1, peak arm 559.999, no held item or changed ante. These are observations from the JSON, not passes of assertions after the left failure. The large absolute retreat includes ordinary service motion; it is not the incremental reaction.

## Logs

- run.log: complete primary run, all five JSON traces, failure and passing TypeScript check.
- adjacent.log: guard-salfree and own-warning 17/17; by-hands ownership group 6/6 (160 other rows filtered out). All 23 selected checks passed.
- install.log: locked package installation. Raw logs captured externally, copied into a separate evidence worktree after all tests. Clean status before and after each suite.
