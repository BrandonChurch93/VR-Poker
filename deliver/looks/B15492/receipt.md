# B15488 / B15492 · Desktop knock at the draw handoff

**B15483 start 2 of 3 passed.** The right hand still hit the felt and lifted. The old Space press no longer answered the new draw. A fresh D kept all five exactly once. Scoped TypeScript also passed. No other fixture, build, render or browser run; this is not a full-room or headset result.

## Evidence

[Pre-fix red](https://github.com/BrandonChurch93/VR-Poker/blob/5e0a5755fa05444741918a89659e405868db9374/deliver/looks/B15488/raw.log) on ca9299dbcee8b16dd4e65da0ba368ddee71eb52e, job 55093, 5.713 s, failed at 101:61 (swaps [0] before D). [Post-fix fixture](https://github.com/BrandonChurch93/VR-Poker/blob/ef4a52abe056a6f9cf28ca7075f4608a816ebd39/tests/B15483/knock-draw.test.ts) is byte-identical: blob c73afa75f16f868c3571e050fa5f74601bb94c1d, SHA-256 c4482413b9bfca7e31f9107c618759ab7be7310ae34fb23d8dc59d401d3f6a57. One fixture start remains reserved, not run.

| Record | 2026-12-21 UTC | Elapsed vs estimate / cap | Result |
| --- | --- | --- | --- |
| [B15488 knock.log](knock.log), 61991 | 04:25:18–24 | 5.908 s vs 30 / 60 s | exit 0; unit 1/1, Vitest 3.71 s |
| [B15492 types.log](types.log), 50798 | preflight 04:25:24; invocation 04:25:25–27 | 2.105 s vs 25 / 50 s | exit 0; no diagnostics, one scoped invocation |

The first 13 event rows, through contact, matched pre-fix exactly. Space down 1752, up 1753. Donnie swapped three and the player's draw began at 1753. Right-hand strike at 1771, [0.1216101,0.74,0.3371359], speed 1.4256. Lift at 1773 cited that strike. World 1774 now remained at step 18 awaiting the player's draw, swapped null, no swaps, no reader move for that lift. At 1774 the new shortcut:5:1:1:18:draw:d produced a single reader knock, player swap count 0 and Sal's draw. World 1775, step 19, Sal due 1913. No same-tick marked exchange was attempted.

## Independent preflights

New clean detached worktree at ef4a52abe056a6f9cf28ca7075f4608a816ebd39, tree 45ee4398012fbe3cb6983cfedacf18369892acc8. Sole parent the red input commit, five source changes, no fixture changes. No new install. Verified before each command: exact commit, tree, parent, fixture, config files, package and lock; all 123 installed lock entries matched versions and integrity. Node 20.20.2, TypeScript 7.0.2, Vitest 4.1.12, Vite 8.4.1. No active Node or TypeScript job at either gate. Clean before and after both invocations. Free bytes 13,126,311,936 and 13,126,295,552 respectively.

Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 unchanged. External whole-copy manifest checked 15/15 before each. GIT_NO_LAZY_FETCH=1, NO_COLOR=1 and VRPOKER_REFERENCE_COPY set to the verified external directory. Only these invocations, in order:

    timeout 60s node_modules/.bin/vitest run --project unit tests/B15483/knock-draw.test.ts --maxWorkers=1 --no-color --reporter=verbose
    timeout 50s node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules src/core/facts.d.ts src/scenes/sal/puppet/system.ts src/scenes/men/physicals.ts tests/B15483/knock-draw.test.ts

Transcript SHA-256: knock.log (4,999 bytes) a57f5ed34c312d92e04ca2a7aa201614fc84e86401d5dfc4b2e29a75638878b8; types.log (1,230 bytes) f2d32f61ac611a7a7f25d82e41d67225127d2e8e1800fc7d55c8bbd0065fb2db. Timings are wall times, not estimates for a full suite.
