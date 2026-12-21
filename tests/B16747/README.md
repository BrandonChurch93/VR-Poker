# B16747 · Vince’s left roll hid his right dart

The [parent](https://github.com/BrandonChurch93/VR-Poker/blob/3621e09e0629250c6bf2147fc239e8b9a985725f/src/scenes/men/lineplay.ts#L295-L300) returned the whole ball pose before consulting the dart. A left roll deliberately has zero right share. Even after the ball was back on the table this erased the first ten held images of an independently acknowledged right dart in the puppet trace. The [candidate](../../src/scenes/men/lineplay.ts#L300-L315) keeps the left pose and supplies just R from the normal dart path. This is not the B16658 busy-cuff failure, an idle anticipation change, a grip-selection change or a replay of the B16733 mouse visit.

## What was measured

[Test](dual.test.ts) and [combined output](B16747-j3.log) at d7be3999778f8c3ca1bf7b47b7c480ac01b7b075. Each comparison calls the unmodified parent module on the same completed world as the candidate. Counts are tick images, not distinct puppet keys or screenshots. The missing column counts original R share zero when a standalone dart pose exists. Restored means exact equality of the candidate R place (including share, direction and lift) to that original standalone place. L was identical to the original paired L. No other pose difference in these three comparisons.

| Trace | Paired images | Of which held | Parent missing | Restored |
|---|---:|---:|---:|---:|
| Puppet cut and subsequent check | 10 | 10 | 10 | 10 |
| Supplied hand states, dart request 120 | 79 | 24 | 79 | 79 |
| Supplied hand states, dart request 156 | 43 | 24 | 43 | 43 |

The puppet trace supplies a mid-sip state, speaking cue, quiet business interval and a queued check. Production Vince steps cut the sip to idle at image 64. The glass was still registered in carried on R at shop tick 352, not a claim that it was still physically raised. [ballCatchHand](../../src/shop/ballback.ts#L185-L202) prefers R even near L when both hands are available. Here R was unavailable, so L took the request. The table acknowledged the ball at 353. The queue started knock at 356, clearing the carry. The check ran to 420; the ball released at 401. At 441 Vince was idle with left roll recovery still active. The right dart was admitted and acknowledged at 442; images 443–452 overlap the recovery. No occupied arm was retargeted. This demonstrates a reachable puppet transition under supplied inputs, not a whole night or a frequency estimate.

The other two traces explicitly supply R carry and clearance. All three use synthetic bought things, contacts and request timing, not a checkout, flight, or sound trial. They call the relevant reservation predicates and request functions, stepBought, ballStep and sticksStep, and project those responses onto the shop slice. They do not run the whole shop engine. Separate controls check same-R denial and preservation of R recovery after release, pending and stale dart, busy carried R, active cuffs and serialized pose reads. The candidate does not resolve a same-arm conflict.

On the 120 trace the CPU build read both rough and film Vince GLBs. Across 79 paired images per tier the maximum absolute world-matrix component difference was 0 on shoulder, upper arm, forearm and hand against each arm’s own standalone solve, and 0 on non-sided bones against ball-only. Peak adjacent right wrist travel in the sampled sequence was 39.300 mm on each. No change to the arm solver, trunk, admission, tick schedule or game state. These are matrix comparisons, not skin gap, visual approval, physical controller or browser evidence.

## Integrity and budget

- Setup 09:39:12–14 MT, estimate 45 s, cap 90 s, projection +100 MiB. Detached manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 on tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified 15/15. Free space observed before and after branch setup about 12 to 8.2 GiB, larger drop than projected; no attribution to a particular process. Reserve maintained.
- Start 2, 09:39:46 MT, 70 / 140 s, +300 MiB. Sparse git add declined the new path. No compiler or test started. Counted this start. Staged with --sparse and pushed the initial test at 186cfea8766b11a7b2568c3c75de027f01a28331.
- Start 3, 09:41:19–31 MT, 75 / 150 s, +350 MiB. Free 8.2 GiB at both ends. Sparse node_modules/.bin/tsc --noEmit 0, node_modules/.bin/vitest run tests/B16747/dual.test.ts 7/7 in a single invocation. Log SHA-256 ad322f7902df48d58ac21bf4583f9bb6cf0b38f4f02f2749f490f3cf0a33d243.

The normal regression needs only the project. For the extra comparison, the run archived src from 3621e09e0629250c6bf2147fc239e8b9a985725f into a separate out/B16747-parent mirror with the same relative dependencies (links for config, script, pipeline, tools, sound, audio and public). B16747_PARENT named the absolute path to that mirror’s src/scenes/men/lineplay.ts. Verified Git blobs before execution: original 1ebb9d9b2eeb7894248be464a6ea4fa7b2c972e0, candidate ea01324fc7f2cabaa18435c3582ea77d916138fa, test 167bc612193c8a76b6c126489c1bde800f217111. No reruns.
