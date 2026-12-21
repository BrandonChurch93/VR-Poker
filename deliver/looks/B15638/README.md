# B15638 · Vince accepts two paid darts on one hand

Start 1 of 3: RED. One unit file and one test; three failed assertions at lines 247–249. Test-only commit b3699889582ccd80d16e626dbbc04755593b8fd6 (tree 35df869ca02c8d1b680420f4c5f17910822e7bd0) on AT a296a676cf3be97013aecd6a35503bb73b7d25c0. Fixture blob d43af02b8f34a5a7a7aad791b3370ed62490455f. No product changes.

Live engine mode, seed 1060, rough reach registration, simulated tracked controllers, no autoplay. A fingertip purchase cost $20 at 421. Each actual grip, not the nearest intended ID, identifies the throw. Separate left and right triggers opened eight ticks apart on the player's before_draw turn. No direct grip, contact, position, velocity or state writes. Both first surfaces were Vince. This is not a replay of B14858 (one Sal hit plus a second dart on felt), a hardware test, visible mesh proof or audio playback.

| Controller and paid piece | Release | First hit | Held ticks inclusive | Returned from | Board arrival |
|---|---:|---:|---:|---:|---:|
| Left bought.1.2 | 2289 | 2299 | 2300–2323 | 2324 | 2336 |
| Right bought.1.3 | 2297 | 2310 | 2311–2334 | 2335 | 2347 |
| Later left bought.1 | 2572 | 2582 | 2583–2606 | 2607 | 2619 |

At 2310 the previous shop state still held bought.1.2. Both IDs occupied Vince for 13 ticks, 2311–2323. The second got catch.palm at 2311 and left play rather than bouncing. On 2312 the single G3.05 right target was the first dart's from point, switching to the second at 2324. In the summary poses is the shared G3.05 clock sampled while a given dart is held, not evidence of two hand poses. The samples rows show the actual target. Three throws were heard, two use events dispatched (2300 and 2583); the test does not demand repeated dialogue.

First and later independent catch checks passed. The $160 showdown paid You, hand ended at 6024 and the new player turn was checked at 7279 with 52 distinct cards, matching hands and stacks [29,15,15,14,5] (You, Sal, Vince, Donnie, pot). Only overlap, second retention/board and second sound failed.

## Receipt

2026-12-21 UTC 05:27:07.379929877 to 05:27:33.592608220, wall 26.213 s, Vitest 23.31 s, exit 1. Estimate 60 s, ceiling 120 s. Node 20.20.2, Vitest 4.1.12. Verified external whole tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15/15 before and after; available bytes 9344323584 and 8818769920. No retries.

~~~sh
# VRPOKER_REFERENCE_COPY points to the verified external copy.
NO_COLOR=1 timeout -k 2s 118s node node_modules/vitest/vitest.mjs run tests/B15638/dual.test.ts --reporter=verbose --maxWorkers=1 --retry=0 --no-color
~~~

Raw SHA-256 4e8b17f0dcdd5822ad58a12678f213e361d1b44dd22567fc9d3e5d744b7aca67. Published start1.log SHA-256 f9c6c0b6d619bce0f1c02076daa685a33e48b43cfbbc88cc76a218e35e823593. Only the local runner path on line 8 was replaced with <workspace>; byte comparison verified.
