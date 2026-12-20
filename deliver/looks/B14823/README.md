# B14823 · Keep the eyes clear of the parked ranking hand

The first product trial removed all 730 nonpositive head gaps in B14820's 20,522 ticks. All 14 interruption cases, four ordinary rank-arm cases and 37 selected stock tests passed. The three stock house-card pickup cases were not run. This is a bench clearance result, not a headset, mesh or visual signoff.

## Change and provenance

- Public agent/rank-safety-b14823 at 4bc10f3d7bf1f3fba724b9d0b443e48c8eb36a0d, tree 66f589492e6bff407600d7a769ee961dd64495de. Parent d2fafd7bac168c4ed4ca7096e523d7968d594c28 adds the unmodified B14820 suite atop B14807 c4df2c62f. This proof ref descends directly from 802f114e207b3ee382032ad9355de4de2dd112cf.
- Tested on detached B14816 d5fe7e2f6a21610dec5d3b4ebc1711878df8294f (base tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63), with only the same mouse.ts edit and the additive tests/rank-interrupt/night.test.ts. Stable patch ID 904cd6c83d761e745aadf42038bd827fe925caf3 on both bases. Tested mouse blob 5fa2dacc817d10de9e6cd63c2caf433d1e655e64. Interruption test d1a717cfdcb53cc31dd644d4b44a19036a863b9d; rank-arm test 28ea5517b5e7c2411359333eb062d04dc8eb214c. No private history on either public ref. No additional test run on the standalone public branch.
- Control: B14820 evidence 91aff87c20f85ed9a24bd28d0691cc33f695840e (8 red, 6 green). No replay of that red. Tab or blur latches a wrist in room coordinates. The old rank support controller then leaned back toward the pickup or followed E on the newly selected side. The change keeps the current lean for a latched ranking read under the existing non-auto branch, including a mid-rise pause. The fresh press resumes carry, reverse restores normal support. No alteration to grabs, poses, free wrist targets, physics, reach limits, geometry, timing, release, shop, or tests.

## Before and after

Each row applies to both sides. The first two gap columns are minima during the latch in mm. E blur includes E up before cancel. Rising was a passing control, not a settled failure.

| Gesture | Before | After | Bad ticks per side before → after |
|---|---:|---:|---:|
| Tab | −13.009 | 160.756 | 82 → 0 |
| Blur | −13.009 | 160.756 | 78 → 0 |
| E Tab | −93.636 | 160.756 | 127 → 0 |
| E blur | −22.517 | 160.756 | 78 → 0 |

Across all interruptions the smallest head gap was 102.917 mm, inter-hand 37.328 mm. Mid-rise E blur held 123.604 mm left and 112.222 mm right while parked; whole-route minima decreased from 118.949/110.758 to 106.411/102.917 mm, still positive. Empty and committed opening controls also passed. Maximum latch wrist and eye drift each measured 0 mm. Maximum actual and drawn shoulder spans 559.999 mm; peak wrist speed 2.199992 m/s rounded up and eye speed 0.700000 m/s rounded up. Thumb error and pre-grip displacement 0 mm, held skin depth at most 1.743 mm. No shop activation or unasked action. All routes ended with one deliberate $10 ante.

Both hands' held IDs matched the control every tick. Pickup, interruption, resumption, pointer up, free, HOME, disarm, wager, stop, moves and ante arrays were identical in all cases. See [comparison.csv](comparison.csv); run `node deliver/looks/B14823/compare.mjs` from this checkout with the B14820 evidence commit available locally. [Results](results.ndjson) and ticks/ use B14820's schema; [rank-arm](rank.ndjson) has four ordinary cases with zero contacts and read face dot ≥0.942736.

## Verification

Node 20.20.2, Vitest 4.1.12. External VRPOKER_REFERENCE_COPY verified against all 15 checksums, over 15 GB free at preflights. Commands on the private base plus patch and test, no retries:

~~~sh
npm run typecheck
./node_modules/.bin/vitest run tests/rank-interrupt tests/rank-arm --maxWorkers=1 --retry=0 --reporter=verbose
./node_modules/.bin/vitest run tests/hands.mouse-lean.test.ts tests/hands.mouse-switch-pickup.test.ts tests/hands.qa5-watch-rank.test.ts tests/hands.mouse-readhand.test.ts tests/table.rankingput.test.ts -t '^(?!.*the house card:)' --maxWorkers=1 --retry=0 --reporter=verbose
~~~

[Typecheck](typecheck.log) exit 0. [Strict](runner.log) 18/18 in 80.21 s. [Stock](stock.log) 37 passed, three deliberately excluded house pickups in 80.71 s. B14818 77193df77919d10d66cabf7793640e31d3f8d208 documents the separate empty borrowed right hand's +15 shove after provisional projection expires. This change does not address its 1.614937603 mm displacement. No simultaneous second-hand automatic reach was exercised while latched. Blur is modeled by input cancellation, not real OS focus loss.
