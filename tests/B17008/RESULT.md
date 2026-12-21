# B17008 — Donnie’s ask before the grin

On 188f8124, seed 3, the idle begun at 94208 follows the ask at 94124. Drawn swap (28 steps), settle (8), grin at 94352. At 94404 Donnie plays his tell step 13. Lean back begins at 94408, 50 steps after idle began. The short history stops at idle (46-step gap rule); at 94508 the long history no longer supplies the ask either. Reading the pose before lean back gives idle HOLD 0. Adding only the ask to long history gives the drawn pose exactly. Original failing night: ../B17002/history3.log.

8e07a620 changes only Donnie’s character retention. For a grin already pending when the rest begins, cover swap, settling, 23 tell steps and up to 8 mixing out. Keep through gap 67 (the pose immediately before the cut); stop at equality at 68. No increase to the 16-entry short-list cap. This bound does not claim to cover arbitrarily late new tells.

Unrendered starts, estimates / caps in seconds. Logs omit ANSI color.

1. 90 / 180: window.log, baseline counterfactual, exit 0.
2. 90 / 180: window2.log, scoped TS, boundary and same live counterfactual on repair, exit 0.
3. 215 / 430: window3.log, scoped TS and 8 selected checks pass. Vince 125/211/204, Donnie 259/472/388 comparisons for seeds 2/1987/3 respectively. Zero differences, zero history or prefix mismatches for all three men. Not a full suite.

    node_modules/.bin/tsx tests/B17008/window.ts --baseline
    node_modules/.bin/tsc -p tests/B17008/tsconfig.json --noEmit
    node_modules/.bin/vitest run tests/men.pacebefore.test.ts -t "B17008 retains"
    node_modules/.bin/tsx tests/B17008/window.ts
    node_modules/.bin/tsc -p tests/B17008/tsconfig.json --noEmit
    node_modules/.bin/vitest run tests/men.pacebefore.test.ts tests/B17002/rest.test.ts -t "B17002:|B17008 retains|beforesLong by its rule for the three men|beforesLong reaches|a long list that befores"
