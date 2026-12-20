# B14802 · Vince’s seed 93 reserve calls through release

Both stacks cut through the stationary roll.Vince.0 before Vince lets go in all four calls. This is a real rendered intersection, not just a loose circular bound. It starts four ticks before release in hands 15, 17 and 19, eight ticks before release in hand 20. Both tiers give 48 stack-versus-roll contact ticks each, including eight at release. A flight-only change cannot clear these. Separately, two calls collapse the held pair into one position. The other two retain normal layer spacing.

## Roll witnesses

Order is mvNth 0, 1; prefix each stack with stack. Both stacks in each row have the same last clear tick, first intersection and release. All eight are drawn as rides at let-go. Both rolls stayed on the table with identity quaternion throughout all four recorded windows, in mm: Vince.0 (−265.5,767,8), You.0 (−165,767,292). Every tested stack against You.0 has a separating axis (at least 132.53 mm gap). We measured integer ticks, not interpolated sweeps.

| Hand | Stacks, in order | Touch | Last clear vs Vince.0 | First crossing | Last held, inclusive | Last post proxy from B14790 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 15 | Donnie.6, Sal.14 | 83512 | 83539 | 83540 | 83544 | 83546 |
| 17 | You.12, Donnie.12 | 94548 | 94571 | 94572 | 94576 | 94577 |
| 19 | Donnie.39, Sal.1 | 104588 | 104615 | 104616 | 104620 | 104621 |
| 20 | Sal.5, Sal.13 | 110712 | 110751 | 110752 | 110760 | 110761 |

Last clear has a certified mesh projection gap of at least 29.066 mm across all eight stacks and both tiers. From the stated first crossing through release every pose has a strict open edge crossing a triangle interior on the actual GLB meshes. The final column comes only from c1b3b9dc14073eb5b38f62074383d2ec3e06bcc1:deliver/looks/B14790/e3d4a7570-{rough,film}.json records[].props; these ten later contacts are proxy readings, not new mesh measurements. The last true post-release mesh crossing is not determined here.

### Depth in mm

For a fixed orientation and horizontal position, the table gives the vertical displacement needed to put the entire stack above the roll (↑), or below it (↓) over their common projected footprint. These are **directional** separations from the actual faces, not shortest 3D displacement or recommended motions. Down through the felt is not an available route. vertical.json gives both directions. The final column instead uses the earlier test's nominal margin at release: the smaller of vertical penetration and horizontal radius minus distance from roll centre to oriented stack footprint. These different quantities need not agree.

| Hand | Tier | First crossing, ↑ | Release, ↑ | Release, ↓ | Release proxy margin |
| --- | --- | --- | --- | --- | --- |
| 15 | rough | 14.961 / 14.644 | 8.739 / 8.739 | 51.393 / 51.405 | 8.739 / 8.739 |
| 15 | film | 14.902 / 14.513 | 10.192 / 10.192 | 49.967 / 49.967 | 10.192 / 10.192 |
| 17 | rough | 14.936 / 14.816 | 8.739 / 8.739 | 51.394 / 51.399 | 8.739 / 8.739 |
| 17 | film | 14.876 / 14.726 | 10.192 / 10.192 | 49.967 / 49.967 | 10.192 / 10.192 |
| 19 | rough | 46.024 / 52.325 | 48 / 54 | 12.292 / 6.294 | 12 / 6 |
| 19 | film | 46.154 / 52.305 | 48 / 54 | 12.213 / 6.217 | 12 / 6 |
| 20 | rough | 42.684 / 48.171 | 48 / 54 | 12.127 / 6.141 | 12 / 6 |
| 20 | film | 42.954 / 48.355 | 48 / 54 | 12.155 / 6.150 | 12 / 6 |

The proxy uses a 134 × 6 × 63 box and a disc of radius 33, half-height 27 (src/scenes/table/kinds.ts:39–43 and tests/pot-flight/geometry.ts:propContact). The oriented stack and roll GLBs actually span 134.575 × 6.350 × 63.499 and 66 × 54 × 52.646 rough, 134.966 × 6.350 × 63.281 and 66 × 54 × 54 film, local XYZ. The disc is not the roll's shape. Here the integer tick classifications agree with independent mesh witnesses despite different margins.

## Distinct held-pair issue

H15 is nominally clear through 83515; 83516 first overlaps by 0.857143 mm, rising to the full nominal 6 mm on 83540–83544. H17 is clear through 94551; 94552 first overlaps by 1 mm and reaches 6 mm on 94572–94576. This matches B14778's 29 + 25 held pair ticks; post-flight is separate. The pairs converge to coincident centres in both calls: rough (−260.673,788.261,43.826), film (−263.804,786.808,44.435) mm. The two yaw angles need not match. Separating the top mesh upward takes 6.350 mm at release. Bottom faces sit 45.261 / 43.808 mm above the 740 mm felt (rough / film), not on it.

H19 and H20 never have nominal pair penetration through release; centres stay 6 mm apart vertically and finish at 749 / 743 mm. All four pairs have small actual surface crossings even standing before touch: lifting the upper mesh 0.350 mm separates the decorative high points from its neighbour. This persists in H19/20. It is a real modelling detail at standard pitch, not a newly collapsed layer and not grounds to count 54 more failures. In H15/17 the 0.350 baseline grows by an additional 6 mm. See vertical.json pair[0] for every distinct pose.

## Giver constraints

The source is e3d4a7570. src/scenes/table/handsteps.ts:449–486 uses source + hold(t) − hold(touch) through let-go. A constant translation of a given hold from touch onward cancels for these already-lying stacks; changing only the final pose misses the earlier roll crossings. Moving the hold relative to touch changes the release position; changing its touch reference changes the whole carry. A shared translation alone cannot restore collapsed layers. The two near-side stacks have identical vertical offsets from their respective holds at touch (−0.654 rough, −0.103 film) and the holds converge. The far-side stacks instead retain 0 and −6 mm vertical offsets. src/scenes/men/reach.ts:640–650,2126–2132,2262–2306 distinguishes paced reserve holds, uses a common top and laid height under that condition and links the skinned pad correction to it.

All eight touch top gaps are within 0.0001 mm of the 0.5 mm nominal target. H15 and H17 each have 17 held gap misses per tier at 0.005 mm tolerance. Signed minimum gaps are −6.049 rough / −6.484 film and release gaps −2.257 / −2.352. H19/20 remain within 0.0002 mm throughout. This metric uses the lowest skinned distal vertex over the nominal 134 × 63 footprint minus nominal top, not the raised band. Moving cash without its hand cannot be presumed to preserve it. Moving just the hand leaves cash collisions unresolved.

| Hand | Max wrist, rough / film mm | Max stack step, rough / film mm |
| --- | --- | --- |
| 15 | 49.639 / 49.676 | 55.083 / 54.710 |
| 17 | 50.138 / 50.191 | 58.611 / 57.703 |
| 19 | 55.087 / 55.416 | 59.000 / 59.000 |
| 20 | 53.928 / 53.910 | 56.037 / 55.580 |

From touch through let-go, wrist is the larger of one-tick and four-tick distances; stack step uses the preceding tick. Both limits are 60 mm. Nearest distal vertex to centre never exceeded 17.995 mm and hold distance never exceeded 6.822 mm (30 mm limits). H19 has only 1 mm of stack stride headroom; simply adding 54 mm of lift to its otherwise level final 59 mm stride would exceed 79 mm and break felt height. The B14778 wrist outlier at 100076 was a different ante in recovery, not one of these calls.

The move stamps are world data, not written by the drawing (handsteps.ts:514–521,989–1010). Touch and let-go depend on action timing and late steps (reach.ts:2267–2272). Changing only spatial hold values without changing scheduling does not itself rewrite those action stamps, but release position feeds goTicksBy and landingTickOf (handsteps.ts:402–405,459–465,507–511). Therefore a changed giver cannot be assumed to preserve landing/sound or later gameplay. No counterfactual was run. The joined paymentFan branch in onmove.ts:1312–1318 applies strictly after release; this evidence does not reopen flight trials.

## Reproduction and record format

One continuous seed 93 capture per tier on detached e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. Full seatThree with registerSalHandSteps, all three registered before startNight and at each observed group; readTheList before the nights. The observer selected B14790 identities and call ordinals, never sought or replaced ticks. It recorded each group from the first registered move to let-go inclusive (48, 44, 64 and 80 frames). No post-release contact sampling. Both through-release pose digests match B14790's before hash: rough 234e477fed5eedc61e1ae14966b4f8dc1c5d91ad93f9e7ceac5a314ad3a58ea9; film d90dca9c457e0d35a905bed2c6e6a210f69474be1b51efe8539e630730782ecb. These corroborate provenance, not the measurements.

From the measured checkout after npm ci --ignore-scripts --no-audit --no-fund, with VRPOKER_REFERENCE_COPY pointing to the verified external out/fresh, OBS the absolute tests/reserve-origin directory on this branch and OUT a fresh output directory:

    node --import tsx "$OBS/record.mjs" "$OUT"
    node --import tsx "$OBS/solid.mjs" "$OUT" solids.json
    node --import tsx "$OBS/vertical.mjs" "$OUT"

Recording took 108.804 s; the two offline geometry reductions took 2.565 and 0.966 s. At least 15 GiB available as shown by df -h. The scripts are diagnostic, not passing assertions of clearance. Neither product nor existing tests changed. The evidence branch itself starts at 802f114e207b3ee382032ad9355de4de2dd112cf.

rough.json and film.json retain SI poses and fingertip metrics. solids.json groups identical stack poses except at touch; use raw frames for per-tick wrist and gap values. Each contacts list is pair, stack 0 and 1 vs You, then stack 0 and 1 vs Vince. Nominal is the signed proxy margin, support a signed bound from selected mesh projection axes (negative proves separation, positive does not prove penetration). Witness is triangle i, directed edge 0/1/2 and triangle j crossed, with world point in mm; reverse swaps meshes. No tested case lacks either a strict witness or a separating axis. vertical.json gives [up,down] mm from the extrema of triangle height differences over intersecting projected footprints. It only computes the roll distances for crossed poses; null is not a numeric gap.
