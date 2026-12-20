# B14871 · Unmodified shop unit checks

MEASURED: 190 files passed and three failed. Across 2,128 cases, Vitest reported 2,106 passed, four expected failures and 18 failures. No skips, todo cases, missing selected files, timeouts, or collection failures. The failures fall in three previously documented scenarios. This run is not green. No new failure class was established.

The test checkout is pinned at 2e4a0c8cf539cc4177abd76f31b5770db9599a67, tree da2de69cdf2eb560c7e28160082d4b583b0f6519. Evidence is saved separately so no result comes from a tree containing its own report. No test, source, timeout, or setting in the game was changed. The approved art was verified on an external Git archive copy only (15 manifest entries and 14 configured keys); VRPOKER_REFERENCE_COPY points there.

## Scope

Each .list is the literal file argument list for one invocation. Each matching .log is the combined Vitest stdout and stderr for that group, with color disabled. Commands ran at the repository root, after npm ci --ignore-scripts --no-audit --no-fund, checking clean status and free storage before each group. Group limits are outer wall-clock stops only. Vitest uses the original unit project and individual timeouts:

    NO_COLOR=1 ./node_modules/.bin/vitest run --project unit --maxWorkers=2 --reporter=verbose <files listed in group>

The top-level tests/shop.*.test.ts inventory is 203 paths. Of these, 191 are in scope, plus the two nested reaction-matrix files. No browser tests (canvas, dartsapart, flaredraws, flareglow, flarewall, leveledge, printpicture), night project tests (takeoff-night, takeoff-table, printpicture.film-nights), or previously exhausted shop.darts-live-gap and shop.seated-18 cases were run. Those results are unknown here. The stock suite includes direct engine, scripted, and physical input checks; it is not a claim of physical coverage for every item.

## Group results

| Group | Scope | Files passed | Cases passed | Duration |
|---|---|---:|---:|---:|
| A | Priority checks | 5/5 | 142/142 | 253.52 s |
| B | a–d | 45/46 | 616/618, one expected failure, one unexpected failure | 704.51 s |
| C | e–l | 44/44 | 442/442 | 490.49 s |
| D | m–r | 48/49 | 413/431, three expected failures, 15 unexpected failures | 419.67 s |
| E | s–z | 48/49 | 493/495, two unexpected failures | 433.84 s |

Each group ran once. Groups A and C exited 0, B, D and E exited 1. Each file list was compared as a set with the paths in the captured case rows, with no omissions or extras and no duplicates across groups. The game checkout was clean after E. No selective reruns.

Group A: comeback 4, items 8, joined-comeback 73, reaction-matrix boundaries 5 and others 52. No failures or skips. The joined suite uses scripted purchase and item actions, checks protected pieces and balances after the hand, and requires the next deal. A green result does not establish mouse targeting for those scripted uses.

## First unexpected failure in Vitest, known from earlier runs

Group B, shop.broken-cap.test.ts:152 calling order at line 85, seed 7 (B12335). The first lighter order reached TABLE'S FULL; no lighter or order remained and only the eight beers had been charged. All eight broken bottles then went away, and no extra payment was recorded through line 151. Three ticks after a fresh scripted shop.buy:lighter the plate read BUY, not ORDERED. This is an assertion at 25.71 s, not a timeout. The later delivery, zero balance and glass assertions were not reached.

The other two cases in this file passed, including seed 1987's queued lighter. The plate implementation (src/shop/plate.ts, plateFromWorld) returns BUY if no visible order or serve and no refusal badge are present. The output does not report wallet, pending poker decision or refusal reason at the fresh press. It cannot distinguish a game regression from a stale autoplay assumption. No retry. The separate expected failure is the existing shop.drawnhead-asks.test.ts B4501/B4556 case.

Historical comparison only: [the main journal](https://github.com/BrandonChurch93/VR-Poker/blob/27af80417d6c9bef9e6599cce8eebe082e8df9ec/kit/PROGRESS.md) records B14332 (48f8bc7731a5) and B14559 (57ebd8933ef2). In that seed-7 route the unpaid lighter expired with $30 at 13087, the wallet emptied at 16264, shards were cleared at 17600 and the retry was refused at 17602. This matches the failing scenario, not evidence of a newly introduced regression. Those historical ticks and balances are not measurements from B.log.

## No-money checks

All 15 group D failures are assertions in shop.nomoney.test.ts (19/34 passed; SHA-256 a7eba83086cc846cace884485589b298d6dceecf6463dee8a243acf617dc4d92). In log order, the nine order/plate scenarios were seeds 18, 41, 198, 35, 22, 93, 122, 51, 30. The six reply scenarios were 18, 41, 198, 35, 22 and 166. The details differ by case: seed 18, for example, produced a boombox row instead of the expected hairspray. These are not 15 proven payment bugs. Compare B14294 and B14714 in [the main journal](https://github.com/BrandonChurch93/VR-Poker/blob/27af80417d6c9bef9e6599cce8eebe082e8df9ec/kit/PROGRESS.md): both recorded the same pass count. No claim that every historical value is identical. The three separately expected failures are shop.print.test.ts B2025 (two) and B2343. In group C the six shop.fuzz cases passed.

## Early controller contact

Group E includes unmodified shop.xr-sal-payment.test.ts. The two early cases fail at line 123: the fixed controller approach yields cutAt = -1, not a side cut. Both recorded the two buys at 129 and 1542, a clipper switch click at 1371, and use.clippers.skin.sal. The smallest normalized payment distances were 0.85726 right and 0.86004 left. Reaching the blade zone does not show hair contact. The six late, off and short controls passed. See E.log lines 1242–1304 and the final failure summary. This is the controller issue described in [the journal, #1030 and B14554](https://github.com/BrandonChurch93/VR-Poker/blob/27af80417d6c9bef9e6599cce8eebe082e8df9ec/kit/PROGRESS.md), not a physical headset test. No new motion, timing, geometry or target experiment was performed.
