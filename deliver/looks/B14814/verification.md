# B14814 · The first free step after a turned grip

Do not join the B14809 turned witness as-is. It preserves the derived landing dates, but changing the giver alone leaves the wrong orientation. Turning only the held pieces creates a discontinuity. Even matching the release heading on both sides does not make the existing inward launch safe. These are offline calculations, not a product trial or a claim about all possible routes.

## Reproduce

From the repository root run `node deliver/looks/B14814/seam.mjs` with these public evidence commits available to git show:

- agent/roll-envelope-b14809 9cc0f97f029224d8ae833b5229ca0a3c892e4e49, B14809/forward.json
- agent/reserve-origin-b14802 11751233f85cd4a787a2ffbabc5fe9ccf249a7c9, B14802/{rough,film}.json
- agent/vince-flight-proof-b14790 c1b3b9dc14073eb5b38f62074383d2ec3e06bcc1, B14790/e3d4a7570-{rough,film}.json

The input observations are the fully registered seed 93 calls, not generated poses from a changed build. The helper checks matching pre-release digests, IDs, destinations, rotations and landing durations. Output fields in order:

    tier hand id ticks distance nearestTimingBoundary push releaseYaw degreesPerMovingBeat
    releaseGapOldYaw releaseGapTurned seamDegreesOldFlight cornerChord seamDegreesRebased
    route firstY firstGapFrozen firstGapRebased

Positions in mm, angles in degrees. Horizontal gaps use a 134 × 63 mm footprint and radius 33 mm, not triangle geometry. Negative means overlap in plan, with −33 a saturated value for a centre inside the rectangle. All the first centres are below 797 mm, so vertical clearance does not excuse these gaps. The script includes the earlier rough probe’s rounded destination headings; film angular and rebased-spin results are conditional on the same headings. Timing, fixed-yaw release and frozen first-step gaps do not need those headings. Repeated reduction took under a second with 13 GiB available. The approved archive copy under out/ap814 passed 15/15 hashes and 14/14 keys.

## Hold and release

Code readings below use public f3a23739c43f85cd12981b016f83b045bbbefad5. In src/scenes/table/onmove.ts:1315–1351 a standing or riding stack keeps fromYaw, even if the hand changes position. A position-only change to the candidate release gives horizontal gaps −33 to −15.76 mm. The closest oriented equivalent to a table-parallel box is π in H15/17 and 0 in H19/20. Do not freely swap these: the face artwork is oriented. Spreading that turn over all but the last puppet beat costs 4.77–9.13° per moving beat, leaving the final push straight. The candidate’s release gaps are then +1.00 to +3.54 mm.

In src/scenes/men/reach.ts:640–650,2126 onward, pacedReserve gates both the laid height and the finger calculation using the top stack's fromYaw. The earlier two grips do not take the same paced route as H19/20. The hand, transformed footprint, grip pads and stack motion would need a common pose at each beat; overwriting source data would also change the waiting poses. The separate night-actions referee reports actual hand/roll intersections for the translated witness on both tiers. No hand or mesh check is inferred from the box calculation here.

## Seam and timing

Both paymentFan (onmove.ts:1304–1306) and ordinary uncut flight use the shortest turn here, at fraction 1 − (1 − 1/n)² on the first tick. If flight still starts from the stored source heading, the first free pose jumps 46.85–71.92° from the turned release, a 58.86–86.95 mm corner chord from rotation alone. This is not a centre-speed test. Replacing only the flight start heading reduces the jump to 0.56–27.09° but leaves the following issue.

| Hand | Original n, upper / lower | First upper gap, frozen, rough / film | First gaps with rebased turn, upper / lower, rough (film if different) |
|---|---|---|---|
| 15 | 12 / 10 | −1.76 / −1.73 | −1.90 / −2.69 (−1.86 / −2.30) |
| 17 | 10 / 14 | −25.21 / −25.21 | −33 / −29.05, nominal only |
| 19 | 13 / 12 | −0.38 / −0.38 | −9.33 / −18.16 |
| 20 | 14 / 10 | −1.14 / −1.14 | −2.52 / −3.41 |

The column rows assume acceptance by paymentFan:1244–1306, including the tall obstacle veto not simulated here. First movement is 10 mm inward plus a rise limited by the incoming push. The largest push is only 47.76 mm; even a purely vertical step would need 54 mm to clear both layers from 749/743. H17 has unequal target levels and is not this column path. Its numbers show only the ordinary nominal chord before obstacle adjustments, not an observed hit under the full solver.

All 16 candidate distances d meet 25(n−1) < d ≤ 25n, nearest boundary 1.00 mm. This preserves the inferred uncut landing dates under the B14809 law, not the intervening clearance or grip. At landing onmove uses toYaw directly. Any future study must preserve that endpoint, avoid using source yaw for turned obstacle queries, and check actual cuts, swept intervals, props, hand recovery and approach to rest. No new coordinate, clock, gameplay exception, source modification or product replay here.
