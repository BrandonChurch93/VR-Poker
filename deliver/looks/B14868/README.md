# B14868 · Two purchases and a repair from the seat

MEASURED: two of two passed on clean bc569d17ae39ef3b46f03d8d0e973e269baee9a7. The only difference from 802f114e207b3ee382032ad9355de4de2dd112cf at that commit is tests/tonic-table-b14868/paid.test.ts. The two rows are separate continuous games, not one pair shared by two men. B14791 tested scripted purchases; this test instead uses the normal mouse source from the first tap on the card through the end of hand one. No gameplay, timing, script, or existing test changed.

## What happened

Each run used night.later, seed 1987, live mode, byHands, autoplay off, room.v1 at 16:9 with the sound list read. The only control events were pointer moves, down/up, Tab, E and T. Targets were projected into the picture from the current card layout, served things, drawn head, stack and dealt card. No injected commands, shop uses, hits, payments, poker moves, or changes to world state. These are engine tests of desktop input, not browser, image, headset, or sound-quality checks.

Both runs observed the fingertip pick at 433, Bad ideas at 591, clippers tile at 749, Buy at 907, Back at 1065, tonic tile at 1700, Buy at 1858 and Back at 2016. The game charged $30 at each of 963 and 1859; the shop reported delivery at 1517 and 2388. The player's balance, physical pile and card agreed at $170 after the first delivery and $140 after the second, from $200. Each tool was gripped throughout the working stroke, then put down.

| Tool and hand | Grip | Change seen | Reply start | Recovered by |
|---|---:|---:|---|---:|
| Donnie, right, clippers | 2670 | 2977, mustache only | G5.05 at 3052 | 3420 |
| Donnie, right, tonic | 3703 | 4070, mustache back | G5.11 at 4071 | 4429 |
| Vince, left, clippers | 2683 | 2990, hair cut | G5.06 at 3110 | 3349 |
| Vince, left, tonic | 3632 | 3999, hair back | G5.12 at 4044 | 4298 |

Times are world ticks sampled after each step. The spoken line's setOffTick is checked against dispatch, one tick before the logged observation. Recovered means released, event delivered, no pending reply to that trigger and the man's action idle when sampled. Vince's stroke also reached skin at 3025, triggered temper step two, and started H2.04 at 3169. No second hair loss. All six hair flags matched their initial values after repair and again at the second ante prompt.

| Game | Left hand holding stack.You.13 | Ante paid | Fold | Hand ended | Second ante requested |
|---|---:|---:|---:|---:|---:|
| Donnie | 4693 | 4938 | 6187 | 9177 | 9439 |
| Vince | 4575 | 4820 | 6069 | 9061 | 9323 |

Both runs ended at the second ante request, with $130 in the game and $130 on the table. No claim of a second deal, Sal's growth, a new night or a production defect from these rows.

## Reproduction and trace history

External reference copy in out/ with 15 hashes and 14 configured paths checked, VRPOKER_REFERENCE_COPY set. Run from the clean commit with dependencies installed:

    NO_COLOR=1 ./node_modules/.bin/vitest run tests/tonic-table-b14868 --maxWorkers=1 --reporter=verbose
    ./node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/tonic-table-b14868/paid.test.ts

- run1.txt, 8d18c50eb1a9748cdf3cfa981108d70fa54687be: sparse checkout missing dependencies; no tests collected. Targeted type check also lacked the Sal and Vince JSON and audio format. Added those tracked files and the public audio manifest to the sparse selection only.
- run2.txt, same clean commit: targeted type check passed. Both repairs worked. Both tests failed at the assumption that the right hand must be holding the stack. The guide allows the nearer free hand to take cash.
- run3.txt, bc569d17ae39ef3b46f03d8d0e973e269baee9a7: strict targeted type check passed, Vitest 2/2 in 48.20 s. Same inputs and timing. Checked the exact stack in the active hand, observed left in both, and required the additional Vince skin event and matching warning. Added checks for the cause of each reply and per-purchase reconciliation. Run logs are unedited.
