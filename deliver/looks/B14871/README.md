# B14871 · Unmodified shop unit checks

The test checkout is pinned at 2e4a0c8cf539cc4177abd76f31b5770db9599a67, tree da2de69cdf2eb560c7e28160082d4b583b0f6519. Evidence is saved separately so no result comes from a tree containing its own report. No test, source, timeout, or setting in the game was changed. The approved art was verified on an external Git archive copy only (15 manifest entries and 14 configured keys); VRPOKER_REFERENCE_COPY points there.

## Scope

Each .list is the literal file argument list for one invocation. Each matching .log is the combined Vitest stdout and stderr for that group, with color disabled. Commands ran at the repository root, after npm ci --ignore-scripts --no-audit --no-fund, checking clean status and free storage before each group. Group limits are outer wall-clock stops only. Vitest uses the original unit project and individual timeouts:

    NO_COLOR=1 ./node_modules/.bin/vitest run --project unit --maxWorkers=2 --reporter=verbose <files listed in group>

The top-level tests/shop.*.test.ts inventory is 203 paths. Of these, 191 are in scope, plus the two nested reaction-matrix files. No browser tests (canvas, dartsapart, flaredraws, flareglow, flarewall, leveledge, printpicture), night project tests (takeoff-night, takeoff-table, printpicture.film-nights), or previously exhausted shop.darts-live-gap and shop.seated-18 cases were run. Those results are unknown here. The stock suite includes direct engine, scripted, and physical input checks; it is not a claim of physical coverage for every item.

## Group results

| Group | Scope | Files passed | Cases passed | Duration |
|---|---|---:|---:|---:|
| A | Priority checks | 5/5 | 142/142 | 253.52 s |

Group A: comeback 4, items 8, joined-comeback 73, reaction-matrix boundaries 5 and others 52. No failures or skips. The joined suite uses scripted purchase and item actions, checks protected pieces and balances after the hand, and requires the next deal. A green result does not establish mouse targeting for those scripted uses.
