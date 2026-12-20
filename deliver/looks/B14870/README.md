# B14870 · Capture and lobby gates

The four priority files passed. The wider original unit selection remains red: ten assertions at two already conflicting timing checks. No new behavioral failure was established. The red cases do not certify behavior beyond their first failed assertion.

## Measured on Dec 20, 2026

Clean before, between and after runs: lead/join-b14869 commit `2e4a0c8cf539cc4177abd76f31b5770db9599a67`, tree `da2de69cdf2eb560c7e28160082d4b583b0f6519`. This evidence is a subsequent change, not the revision tested. Tracked test inputs included kit/07, out/night, Tripo metadata, pipeline and audio. External verified approved copy via VRPOKER_REFERENCE_COPY, not included. Node 20.20.2, Vitest 4.1.12, 12 GiB free before both batches.

| Selection | Files passed/red | Tests passed/red/unknown | Elapsed | Exit |
|---|---:|---:|---:|---:|
| Priority | 4/0 | 34/0/0 | 497.80 s | 0 |
| Rest including engine.test.ts | 35/2 | 341/10/0 | 779.21 s | 1 |
| Combined | 39/2 | 375/10/0 | | |

Literal engine.*.test.ts and game.*.test.ts unit subtotal: 38 green files, 2 red, 351 passed tests, 10 red, 0 unknown. The extra engine.test.ts contributed 24 passes. Four browser files in vite.config.ts:124–127 are outside the unit project and unmeasured. This is not a full Phase 7 sign-off, browser visit, headset run or deployment check.

Priority: capture 4/4 (departure, reproducible natural endings, later nights, persistence), lobby reset 4/4, keysnight 3/3 (including seeds 5 and 3 through ticks 51400 and 93500), game.night 23/23. See files.tsv for blob IDs, per-file results, Vitest endTime minus startTime in ms and failing positions. Parallel file durations overlap. Each batch has its input ledger, untouched verbose log and JSON with individual case durations and errors.

One invocation per batch, from the tested root. Substitute the explicit paths in the corresponding inputs log (not a directory filter), with proof pointing to the external output directory. No timing or test edits, retries or new controller-window runs.

~~~sh
timeout 600 node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose --reporter=json --outputFile.json="$proof/priority.json" "${priority_files[@]}"
timeout 1200 node_modules/.bin/vitest run --project unit --maxWorkers=2 --reporter=verbose --reporter=json --outputFile.json="$proof/rest.json" "${rest_files[@]}"
~~~

## Current failures

- Earliest observed divergence in game time: tests/game.controller-swap-exit.test.ts:42:16, both stay and leave. The replay prefix and swap [2913,1] checks pass. Paid is [2837,10], expected [2802,10]: same amount, 35 worlds later. Subsequent arrival and refund assertions are not reached.
- First red in execution order: tests/game.controller-late-exit.test.ts:27:50, via tests/swap-exit-controllers.ts:72. Exits 3138, 3149, 3150, 3151, 3166, 3175, 3181 and 3191 all fail at world 3137 before Leave. Card.33 is still on the deck (spot deck, seat empty), not scheduled with pathT0 3148, pathFly 24, pathSlide 17. The 3135 pending swap and sound checks passed. Exit 3137 passes and bypasses the later-exit precondition. These failures alone do not show a lost refund, sound leak or failed Leave.

The helper injects the beer buy press at input tick 2800 (tests/swap-exit-controllers.ts:63); watch actions use emulated controller poses, not hardware. The price guard in src/shop/system.ts:310 and src/shop/buying.ts:778–790 delays a normal order during Sal's action. The waiting draw follows dealer availability in src/scenes/table/index.ts:393–417. The separate tracked controller-exit-windows/windows.test.ts (under tests/, blob c692ee5aae4c2a823efc676362e50350167f0fb9) lines 10–13, 56–67 and 126–128 expects a nudge until 2836, debit at 2837, take through 3140 and Card.33 at 3141. This explains the conflict, not a measurement here of the later arrival.

## Historical comparison only

Read main at 27af80417d6c9bef9e6599cce8eebe082e8df9ec, kit/PROGRESS.md blob ee56c05e0d14c1f006b3c167199b21855b056f10. Line 754 records B14291-watch.json.gz (prefix 47d8b8ab518d) on d02b2c427, seed 1987: 23 exits with one $10 refund each, deck through 3153 versus departure from 3154, one beer when staying. Line 990 records B14564's conflicting same-input oracles, 2802 vs 2837 and 3137 vs 3141. This is a log comparison, not a new verification of that archive or a replay. None of those historical passes count toward this run; the original ten reds stand.
