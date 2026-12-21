# B16021 — Direct Phase 6 shop tests on R

Clean 3aac0ae8f17139aab6d6deba5c8840052cbc8451, tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. No fixture, product or test changes. One serial unfiltered invocation, no retry. Files as listed at tools/lib/gate3.mjs:678.

    node_modules/.bin/vitest run tests/shop.items.test.ts tests/shop.comeback.test.ts tests/shop.gags.test.ts tests/shop.disposal.test.ts tests/shop.flow3d.test.ts tests/shop.buying.test.ts --no-file-parallelism --maxWorkers=1 --retry=0 --reporter=verbose

Passed 6/6 files, 163/163 tests (items 8, comeback 4, gags 135, disposal 7, flow3d 3, buying 6). Includes the standard Sal glass gag and section 7 comeback. This does not supersede the separate red B16021 first-touch fixture, or claim the entire gate, visual quality, hand contact or headset performance.

Disk 17 GiB free, estimate 420s, PGID 19392, TERM at 838s and KILL after 2s, elapsed 246.573s, exit 0. See shop.log (terminal colors and trailing whitespace removed).
