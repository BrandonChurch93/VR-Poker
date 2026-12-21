# B16646 — independent joined check, not green

Exact tested parent lead/join-b16640 2e602d67086cfc51983c3cb6ac78d2d198446e10, tree f7cad0d3da7551aebf0d761c7385950d7df31d36. This child contains only receipts. No implementation, stock tests, thresholds, dependencies or pins changed.

Full npm run typecheck (tsc --noEmit) passed in 8.666 s. The unit matrix failed: 44 of 45 files passed, 399 of 401 tests passed. All 45 requested paths were present and executed. The complete unfiltered log includes the path list, measured values, both error diffs and statuses. No retry. Invocation: node_modules/.bin/vitest run --project unit [45 paths in logged order] --maxWorkers=1 --retry=0 --no-color.

## Only failures

Both from tests/shop.rocketrelease.test.ts (3 of 5 passed), on later.more.seen.solids 60 ticks on:

| Assertion | Expected | Received |
| --- | ---: | ---: |
| 247:56, launch vs manual opening | 192.9578567228496 | 299.0180641294543 |
| 261:56, matched surroundings | 220.69080862192175 | 326.75101602852635 |

The first comparison logged stageSince and letGoAt 1344 vs 1345, then those two and seen.solids at +60. The second stops before the later differing-key assertion. Both solids discrepancies are about +106.0602074. The stock helper at lines 58–73 sums tablePort.solids; src/hands/system.ts:298–310 additionally sums settled dice. This is a source distinction, not an isolated causal proof or a waiver.

## Scope and starts

B16613 5/5, B16617 14/14, B16622 1/1, B16629 4/4, B16630 1/1. Joined section 7 6/6, held awards 16/16, held stack 8/8, floor visibility 5/5, stray deadline 3/3, missing money 8/8. CPU room.surfaces 7/7 does not establish M178 browser shader compilation. No browser, rendering, audio audition or deployment.

Each start reserved 5 GiB plus 1 GiB growth. The first two setup errors count; neither reached checkout or a test process. No hard timeout.

| Start | Estimate / cutoff seconds | Free bytes before phases | Seconds | Exit |
| --- | --- | --- | ---: | ---: |
| 1 fetch and create fresh worktree; shell quoting error | 60 / 120 | 14852837376 | 0.815 | 2 |
| 2 incorrect nonempty prefix guard on flat reference tree | 120 / 240 | 14852739072 | 0.104 | 1 |
| 3 direct blob copies, sparse checkout, full typecheck, unit matrix | 720 / 1440 | 14852734976 / 14401699840 / 14401708032 | 924.318 | 1 |

Start 1 streams transcribed separately from command output. Start 2 setup-tsc.log stops before tsc. Start 3 combined.log records detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verification by manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 SHA-256 checks before checkout. Existing dependency directory linked with unchanged package files. Setup and typecheck succeeded, Vitest exit 1, combined exit 1.

SHA-256 combined.log: 65182d8dd1535b1003849ffae1ddf2b505a89edee7a971cbb90a3e2c07161d39. SHA-256 setup-tsc.log: dd3cd1041e625280f80792bbe5e006eba465b75ec7422f16d39705a75b30cc6d.
