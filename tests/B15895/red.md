# B15895 · House card tap evidence, start 1 of 3

Base: `a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed`, no product changes. The new isolated test has SHA-256 `84ecace78300aaff0a7337cc53003b4dfd484f53e0f92040c603c7ed4c52fed8`.

With a verified reference copy, 8,780,914,688 bytes available, a 35 s test limit and a 70 s process limit:

```sh
B15895_RED=1 npm test -- --project unit tests/B15895/menu.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
```

Result: exit 1 at menu.test.ts:103, expected all four ranks, got only 0. Test 30.35 s; Vitest 34.33 s. No retry.

| Seed | Accepted menu.tap rows | Takes | Gains | Book in use |
| --- | ---: | --- | --- | --- |
| 1987 | 11 | 0 0 0 0 0 0 0 0 0 0 0 | 1 throughout | 0 3 2 1 |
| 1987 | 11 | 0 0 0 0 0 0 0 0 0 0 0 | 1 throughout | 0 3 2 1 |
| 2 | 11 | 0 0 0 0 0 0 0 0 0 0 0 | 1 throughout | 0 3 2 1 |

Each run used page-camera mouse rays with the real fingertip reader at ante. Opening gave one menu.pick. Selecting Fun and games gave a tap, repeating it gave none and advanced neither tap stream, and five ball detail/back pairs gave ten more taps. No order or spend; still waiting at ante. This is event-log evidence, not listening or a browser run.

The array in red.json is the verbatim set of B15895_FIXED digest values in run order. The default invocation (omit B15895_RED) checks it before checking variation. Each digest covers game and card snapshots, sampled poker streams, shop hooks, all other sound events, the interleaved event log with only menu.tap take and gain normalized, press and menu histories, money equality inputs, orders, spends, pending action and no-op stream stability.
