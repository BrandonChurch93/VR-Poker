# The table unit's working notes (table_builder_twenty)

A running log so the work can be picked up from the repo alone. Times are Mountain Time, Dec 4, 2026.

- 1:54 PM. Merged `origin/main` (fc7c1554) into `agent/blender-table` (tip c40998ad): merge commit b95384a4. MEASURED: 0 conflicts; `main` changed no file in the table's folders since the merge base 49b92567, and the branch changed no file outside them.
- 1:55 PM. On b95384a4: `npx tsc --noEmit` exit 0 (MEASURED); `npm run build` exit 0 (MEASURED); the whole `npm test` started.
- 2:30 PM. The whole run is still going (browser files). One file has failed so far: `tests/page.contextlost.test.ts`, third test, at 240,008 ms (the test's own limit). The first two tests of that file took 181,921 ms and 183,005 ms. To be settled: whether the table's built models (drawn on this branch, not on `main`) make the page slow enough to cross that limit.
