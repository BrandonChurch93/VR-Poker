# B15995 · Cut ends before natural expiry

The [recorded hand](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed/sound-events-api.json) supplies three event rows, not evidence of a denied wake. The [fixture](refused-cut.test.ts) uses the production live player and visibility owner, a test loader boundary with manifest timing, FFmpeg-decoded shipped Opus (114240 and 113280 frames at 48 kHz), a simulated graph and clock, a rejected resume and the trusted-handler retry API. No browser input, listening, device output, gameplay replay or estimate of field incidence.

The first play tick is 3520. Stop 3648 and A2.01 occur together. A draw at 3652 is three ticks past the stop read and must keep the four-tick fade; 3653 is four ticks past it. Without the stop, D4.05 ends at 3664 (143 ticks after its on-time read). The test steps every tick. For the cut sweep through 3664, first removal was 3664 before and 3653 after. On retries at 3653 and 3663 the stale source previously had a route to the destination before the next draw; now disconnected at the frozen time. The graph test advances one audio tick before that draw, not a measurement of emitted audio. Each case sees Sal's buffer start once and checks its event log.

Ten controls passed both times: short fade, external suspension, owned hidden and pending wakes, no stop at 3663/3664, held start, key reuse before stop, and the separate six-tick seek at rate 1.03 with natural boundaries 3653/3654. No changes to existing tests. The [product](https://github.com/BrandonChurch93/VR-Poker/commit/b77881f3bf6f14286ebb38533b6c5f55719c441f) contains no test files; this proof branch contains no product change.

## Two starts on Dec 21 UTC

Base L 523e2e362b92d322c562bceb0fb756d1af6750e0 tree cb266575090286439eaa57deafca68a98a8518e5. Identical fixture blob c002b97f3769dc92865f4e1f6ee460bc3379ed51 (SHA-256 7e32c0c0a47929f5997ff61d3a074f954abf53892c5dc3c913af0e41bfcc4f1f), tracked on red, untracked beside the product on green. Logs below omit terminal colors and surrounding whitespace.

- [Red](red.txt) 08:52:13, 1d5b490f2d4a94ebd5842bdcbfb43449039200e4 tree 9c3df8f635c18950a42b8f2df2c2a05a8b2bd1b5. Exit 1, 10/13 passed, 943 ms Vitest, 3.111 s wall. 7227 MiB available, load 0.55.
- [Green](green.txt) 08:52:30, b77881f3bf6f14286ebb38533b6c5f55719c441f tree 32d0dbaed52761cbe55b52151a0fa79ae377cb89. Exit 0, 13/13 passed, 907 ms Vitest, 3.109 s wall. 7222 MiB available, load 0.43.

Both checks: verified external reference copy 15/15, 14 GiB free, no competing named process seen. Estimate 15 s, process-group cap 30 s, CPU limit 30 s, Node old space limit 1536 MiB. No third start.

    timeout --signal=KILL 30s node_modules/.bin/vitest run --project unit tests/B15995/refused-cut.test.ts
