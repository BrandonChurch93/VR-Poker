# B15638 · Two impacts, one available right hand

Start 2 GREEN, 2/2 in one invocation. Start 1 RED is preserved in README.md and start1.log from d0fecf72e0c982cf4abd1db09989643509a79b03. No third run. Simulation only, not hardware validation, a visible mesh catch or an audible playback check.

Product 51285ceaff61e31e7ee6dfd0b321f811c5f4295d, tree c090089c8ffa9fe385b5b3155f96b68a7922904c, direct child of the red test b3699889582ccd80d16e626dbbc04755593b8fd6. Only src/shop/system.ts changed in production. A Vince request in toCatch or catching reserves R. A held Vince dart occupies R only if its throwTick is strictly later than the next catch tick. Otherwise the existing push and card-wait guards apply. Uses the existing jacket bounce with no other handling changes.

| File | Start 1 Git blob | Start 2 Git blob |
|---|---|---|
| tests/B15638/dual.test.ts | d43af02b8f34a5a7a7aad791b3370ed62490455f | d43af02b8f34a5a7a7aad791b3370ed62490455f |
| tests/B15638/window.test.ts | absent | c77e410b48ce7a806dea05a3852dc12d094a1c61 |
| src/shop/system.ts | cf9490ccdad79e293ec69e92795023088fac9ce6 | 4ceed27abca6e7761ba3448afbf34d1841f6804c |

## Matched engine traces

Byte comparison of every B15638 served, grip, pre, release, first and settled row matched. Three controller hits were heard; the same two G3.m04 dispatches occurred at 2300 and 2583. No new line was required inside the existing debounce. Both logs record the same $20 purchase, $160 showdown, hand end 6024, next turn check at 7279 and matching stacks. Both independent catch controls still held for 24 ticks and reached the board. Window is a pure scheduling test of Sal exclusion, same-step and pending requests, last occupied tick, release and next tick; it does not simulate additional projectiles.

| Observation | Start 1 | Start 2 |
|---|---|---|
| First bought.1.2 | Hit 2299, board 2336 | Unchanged |
| Second bought.1.3 | Hit 2310, catch.palm 2311 | Hit 2310, darts.bounce 2311 |
| Second disposition | Taken away 2311, board 2347 | No request, hold, removal or board; on table at 2653 |
| Concurrent holds | 13 ticks | 0 ticks |
| Later bought.1 | Hit 2582, board 2619 | Unchanged |

## Start 2 receipt

2026-12-21 UTC 05:28:48.829631909 to 05:29:16.791834383. Wall 27.962 s, Vitest 25.69 s, exit 0. Estimate 70 s including setup, ceiling 140 s; shorter execution guard below. Preflight restored the unchanged tracked fixture into the sparse checkout before launch. External copy tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15/15 before and after, available bytes 7498817536 and 6969548800. No retries, no broader suites.

~~~sh
# VRPOKER_REFERENCE_COPY points to the verified external copy.
NO_COLOR=1 timeout -k 2s 90s node node_modules/vitest/vitest.mjs run tests/B15638/dual.test.ts tests/B15638/window.test.ts --reporter=verbose --maxWorkers=1 --retry=0 --no-color
cmp <(rg '^B15638 (served|grip|pre|release|first|settled) ' start1.log) <(rg '^B15638 (served|grip|pre|release|first|settled) ' start2.log)
~~~

Raw log SHA-256 8ca628c570becc75a41590c4a688afd92bbae9029662a40f6f1e33b3d970a490. Published start2.log SHA-256 4c34e0534d9ecead4b50ddb62d09d895ed68fb66ef243d373a38957999d8dfa0. Replaced only the local path on line 12 and checked byte equality with that substitution.
