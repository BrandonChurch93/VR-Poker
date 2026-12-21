# B15442 · Rejected before posing a candidate

The frozen seven-variable authoring method could not satisfy its bounded **linear** requirements at the first station (flat). No revised hand was posed. No production, gameplay or model change is supported by this result. The tighter working constraints in this study are sufficient targets for authoring, not necessary conditions on all nonlinear poses.

## Start and provenance

- One authorized offline start, including setup and all stock reads; none prior in this workspace, no retry or alternate fit. Prior distinct starts and uncertainties are in [protocol.md](protocol.md). Nothing here reopens any gameplay or spent fixture.
- Recipe commit c26e33170f6ceb9f2e542d6630e7ddc8f450fc09, tree 6d596130349ea23ec705a5681b960d3661e34a2f, on AD. Protocol blob b7d2c86e71086fcfcfdab146a9dde74a13190bc0. Clean worktree, lazy Git fetch disabled, pre-existing whole external reference copy reverified 15/15 against its manifest, 16,242,606,080 bytes free.
- Job 90497, 2026-12-21 04:04:09–04:04:41 UTC, 32 s by shell timestamps; estimate 180 s, timeout 360 s. `timeout 360s node_modules/.bin/tsx tests/B15442/study.ts` exited 1 at the protocol stop, not a timeout. No install, build, render or game start.
- Merged output 20 lines, 408,148 bytes, SHA-256 0571a8a89d7321405cf51e768df3aeca1a5af4062ff2559ac57c842854dc5bc7. [flat.ndjson](flat.ndjson) is the byte-compared extract of lines 1, 3, 19, 20 (setup, entire rejected stock panel, linear result, end), SHA-256 7fcdf992e9c29b955bbb91a236ba775e352e6eb895a2cf9c58ec25d3328f2998. It includes original vertex indices and positions, nearest triangle indices and nearest points in bottle-local mm for all 16 flat samples. Other panels are summarized below.

## Why flat failed

With the original wrist, seat and spin, the thumb skin at the root is already too deep, yet the pad does not reach the actual wall. This is not a failed 8 mm seat check. All flat skeletal tip seat errors were 2.477679 mm; minimum quarter-link sphere clearance was only +0.036162 mm. The round clay proxy alone underreports the worst overlap. Three far-side finger groups contacted the wall, but some were themselves too deep.

Signed mm, negative inside. Quadrant zero shown; all four quadrants per side/tier agreed to six decimals on these distances. The vertex/face pair is for the deepest mesh witness.

| Side/tier | Worst group, vertex/face | Wall | Thumb root | Thumb pad | Third opposing | Pad to seat | Round clay |
|---|---|---:|---:|---:|---:|---:|---:|
| Left rough | thumb root 4186/63 | −4.154545 | −4.154545 | +0.289954 | −3.880530 | 3.083357 | −1.893226 |
| Right rough | index 1204/90 | −4.177326 | −4.118795 | +0.305272 | −3.887349 | 2.802162 | −2.075951 |
| Left film | index 57093/116 | −4.677254 | −4.206721 | +0.182262 | −4.615088 | 2.624704 | −2.116407 |
| Right film | index 24834/135 | −4.660213 | −4.193685 | +0.249766 | −4.631305 | 2.683555 | −2.110295 |

198,746 submitted inequalities, 39,282 retained. At 512 sweeps the maximum normalized violation was 0.04896267750183218 against 1e−9, at `left/rough/90/sphere/thumb pad#10`. The solver reported a positive all-row dual separation margin of 11.65985165992766 (scaled units, not mm). This is the weighted lower bound minus the maximum weighted dot product over the unit box, as computed in solve.ts. Only the ten largest multipliers were logged, not an independently reconstructible full dual certificate. All ten concern sphere #10; they are not by themselves a conflicting set. The no-new-proxy-penetration requirement was retained, not relaxed.

## Actual comparison coverage

All 17 stock panels completed before the attempted solve; 272 observations, 196 over 4 mm. The stock-safe flag checks the hand against the held object and seat, not surrounding clearance. Only four entire panels met all stock held-object requirements. Angles are relative degrees, left positive and right mirrored, with four quadrants measured separately. Counts are out of 16 per row; depth is maximum penetration in mm, positive here. Missing pad and opposition counts can overlap depth failures.

| Angle | Role | Max depth | Over 4 | Missing pad | Fewer than 3 opposing |
|---:|---|---:|---:|---:|---:|
| −10.347992 | prior turn | 3.297257 | 0 | 0 | 0 |
| 0 | station | 4.677254 | 16 | 16 | 0 |
| 5.625 | midpoint | 5.295136 | 16 | 16 | 0 |
| 11.25 | station | 6.173168 | 16 | 0 | 0 |
| 16.875 | midpoint | 7.068080 | 16 | 0 | 0 |
| 22.5 | station | 7.420299 | 16 | 0 | 0 |
| 28.125 | midpoint | 7.349728 | 16 | 0 | 0 |
| 33.75 | station | 7.397962 | 16 | 0 | 0 |
| 39.375 | midpoint | 6.982632 | 16 | 0 | 0 |
| 45 | station | 5.944199 | 16 | 0 | 0 |
| 50.625 | midpoint | 5.877926 | 16 | 0 | 0 |
| 56.25 | station | 5.725271 | 16 | 0 | 16 |
| 61.875 | midpoint | 5.011334 | 16 | 0 | 16 |
| 67.5 | station | 4.034297 | 4 | 0 | 0 |
| 73.125 | midpoint | 3.175054 | 0 | 0 | 0 |
| 78.75 | station | 3.173088 | 0 | 0 | 0 |
| 84.375 | midpoint | 3.902436 | 0 | 0 | 0 |

The worst stock witness was left film +22.5°, thumb root 50949 against face 98, from [−28.870418, −55.738671, 33.083195] to [−34.117362, −55.738671, 38.330139] mm. The prior right +10.347992° control remained stock, with depths 2.892590 rough and 3.297257 film. Neither observation supports forcing the bottle to a favorable turn.

The fixed home-place envelopes already intersected stock in some rotations: glass 30/272 (worst 38.851460 mm), lighter 49/272 (6.499927), left pile 120/272 (23.997748), right pile 70/272 (16.171649). Felt and dice had no negative readings. These are static envelope comparisons, not observed contacts in a moving game.

No further station solve, candidate panel, interpolation, unchanged-profile verification or candidate neighbour comparison ran. No inference about acquisition, pre-close shoves, live grip, pours, put-down, withdrawal or play improvement. Preserve the existing red evidence and stock successes.
