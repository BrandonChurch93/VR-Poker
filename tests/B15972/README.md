# B15972 — One paid dart during Vince's cuffs

The unmodified shop awarded a return without a single held puppet pose. The [shop-only change](https://github.com/BrandonChurch93/VR-Poker/commit/d231bb7d3209748bd0a6400173404488f4501693) instead sends the exact dart through the existing miss path when cuffs started before impact and last at least until release. No other action or projectile acquired this rule.

## Reproduction

Both starts on Dec 21 2026 MST used [the same fixture](cuffs.test.ts), blob `5fc86f7b181a0b6e4d0a2d64c1f2fd33a8fa9440`, on J `0df5bb02224f0ceb82410a564d7eed6f2e5b9648` then J plus the shop change. Each launch record includes clean identities, free bytes (minimum 5 GiB), 15 verified external reference entries, exact command, PGID, timestamps in UTC and raw SHA-256. Estimate 55 s each, hard process-group limit 110 s each. No third start or mixed rerun.

| Start | Checkout | Start MST | Wall | Exit | Evidence |
|---|---|---|---:|---:|---|
| 1 | 632cc111f3933881df8642e689a4b9534adc034f | 01:35:24 | 23.063 s | 1 | [launch](red.launch), [raw](red.log) |
| 2 | e90cc31c7ca3c4a95efcf0bb607bd1c44c84a172 | 01:36:04 | 23.091 s | 0 | [launch](green.launch), [raw](green.log) |

Live night.later seed 1060, rough seating, scripted XR controller inputs for menu, purchase, grasp and throw; poker keys for hand progression. This is not a manual headset, render or listening check. No ball, extra throws, clock, state or random overrides. The first new cuff after the first player turn was used without selecting its duration.

## Single contact

In both runs, one $20 purchase at 421 supplied three darts. Left hand released bought.1.2 at 3159; it hit Vince at 3164 at speed 3.4431063343. His temper rose by one. One use.darts.hit.vince was raised and dispatched at 3165, given at 3166.

- Before: asked 3164, held 3165–3188, zero G3.05 poses on the six held steps 3168, 3172, 3176, 3180, 3184, 3188. The later poses 3192–3244 are not held samples. Palm 3165, board 3201, line start 3210, board credit and dart away.
- After: one bounce for that ID and hit tick, darts.bounce at 3165, dart on table at the impact report. No request, hold, board credit, G3.05 pose or line, palm or board cue through the next settled five.

Showdown at 5833 paid You $160; at hand end 6576 You had $300 and each other seat $160 in both traces. At hand two's settled turn 7834 the passing fixture checked 52 distinct cards, all four hands against their game IDs, every seat's money and the pot against game balances, with no refused move or press. The baseline failed before those final assertions.

## Passive timing and limits

Line 9 of each raw log records passive scheduling questions before each step without projectile memories, not additional throws or a separate no-throw run. Availability uses gestureFree after stepping on multiples of four only, within [catch, throw). Both action traces show uninterrupted cuffs from T=3156 until idle at T=3192. Men write T=t+1 before shop, so the first post-step idle row is labelled t=3191; there was no intervening cut. See [puppet timing](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/sal/puppet/system.ts#L1034), [expiry](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/sal/puppet/system.ts#L1694-L1714) and [held pose](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/men/lineplay.ts#L119-L126).

| Impact | Catch | Throw | Free held steps | New cuff reservation |
|---|---|---|---|---|
| 3157–3167 | 3158–3168 | 3182–3192 | none, including equality | yes, all 11 |
| 3168 | 3169 | 3193 | 3192 only | no |
| 3190 | 3191 | 3215 | 3192–3212, six | no |

All 40 rows strictly after onset through impact 3196 matched the zero-free-step rule; the original reserved none. The equal-onset passive row 3156 has zero free steps but remains unreserved, outside that assertion. Impact 3155, when men could first write the cuff with actionSince equal to catch, was not sampled. Neither onset case is covered by this fix. Future cuts, later business starts and actual catches on partial windows are not proved by these observations. The earlier [mixed failure](https://github.com/BrandonChurch93/VR-Poker/blob/325776c1317dcf5105a0c4cd70489e7c39f6fea7/tests/B15966/README.md) remains a separate historical result.
