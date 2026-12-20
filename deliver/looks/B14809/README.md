# B14809 · Vince’s roll-clear release envelope

There is no one-size vertical correction. At the required felt finish, hands 15 and 19 cannot keep both original landing times and clear the roll proxy with fixed yaw, the original relative source offsets and the available 60 mm steps. A source-side lateral carry with a change of yaw is geometrically plausible in all four hands. This is a forward constraint calculation on saved poses, not a changed product, replay, IK solve, test pass or proposed set of coordinates.

## Baseline first

Inputs: 11751233f85cd4a787a2ffbabc5fe9ccf249a7c9:deliver/looks/B14802/{rough,film,vertical}.json and c1b3b9dc14073eb5b38f62074383d2ec3e06bcc1:deliver/looks/B14790/e3d4a7570-{rough,film}.json. The source measured by both was e3d4a7570. The before digests, stack identities, targets, touch and release agree. The timing calculation reproduces **all 16 booked and observed landings** before evaluating alternatives.

In src/scenes/table/handsteps.ts:177–183,376–405,459–465,507–511, these are uncut, non-gather calls from existing stacks, not split from-hand moves. The relevant branch uses least 1, 50 mm first-step parameter, no shortened arrival or delayed floor needed. The derived duration is max(1, ceil(2d / 50)) ticks for Euclidean distance d in mm. Thus, for each observed n > 1, use 25(n−1) < d ≤ 25n. The lower boundary is open. At a fixed height each constraint is an annulus in XZ; subtract that layer’s source offset from its target before intersecting the two. No alternate pin or replacement timestamp. A booked floor, a cut or a late arrival would require the other branches; the helper is not general to those cases.

| Hand | Touch → release | Puppet steps | Landings in layer order | Allowed distances, mm |
| --- | --- | ---: | --- | --- |
| 15 | 83512 → 83544 | 8 | 83556 / 83554 | (275,300] / (225,250] |
| 17 | 94548 → 94576 | 7 | 94586 / 94590 | (225,250] / (325,350] |
| 19 | 104588 → 104620 | 8 | 104633 / 104632 | (300,325] / (275,300] |
| 20 | 110712 → 110760 | 12 | 110774 / 110770 | (325,350] / (225,250] |

## Vertical limits

Only Vince.0 interferes in the saved poses. The still roll has centre (−265.5,767,8). With the recorded yaw, both stack footprints meet the 33 mm proxy at original top XZ and restored source offsets. A layered column going over it needs lower centre ≥797, upper ≥803, not 743/749. That leaves the lower stack 54 mm above the felt. Under the actual measured GLB, the upward distances for the two separate stacks at release are 8.739 / 8.739 rough and 10.192 / 10.192 film in H15/17 (still collapsed); 48 / 54 both tiers in H19/20. At the first intersecting pose the larger actual upward distance per hand, rough / film, is 14.961 / 14.902 at 83540, 14.936 / 14.876 at 94572, 52.325 / 52.305 at 104616 and 48.171 / 48.355 at 110752. H20 changes again at 110756 to 48 / 54 for the two layers. See B14802 vertical.json for each held interval. These mesh values are directional, not radius estimates.

Restoring both layers at the proxy top requires top shifts +14.739 rough / +16.192 film in H15/17, +54 both tiers in H19/20. Even waiving felt, the tighter of the two landing-law upper Y caps at unchanged upper XZ and restored offsets is:

| Hand | Rough cap mm | Film cap mm | Consequence at Y=803 |
| --- | ---: | ---: | --- |
| 15 | 876.184 | 868.570 | Same n, fails felt |
| 17 | 809.634 | 793.429 | Film top 10 → 11 ticks |
| 19 | 823.647 | 802.877 | Film top 13 → 14 ticks |
| 20 | 831.169 | 818.226 | Same n, fails felt |

Lifting only the terminal pose also fails the stride budget in H19/20: 54 vertical added to an otherwise level final horizontal stride of at least 55.57 gives over 77 mm. Clearance has to start before the last beat.

## Lateral bounds

The column keeps both original centre offsets throughout, including 6 mm vertical pitch, with 749 / 743 at let-go. A static decorative band rises 0.350 mm above nominal pitch even before touch; this calculation retains that baseline, not a claim of completely disjoint decorative meshes. The measured B14802 collapse adds a full 6 mm and is not allowed.

For fixed yaw, enumerate intersections of the two annulus boundaries, the touch budget circle and both roll exclusions. Each proxy exclusion is an oriented rectangle expanded by a radius-33 disc. A separate sufficient physical exclusion uses the measured stack mesh outer dimensions (half X/Z 67.5 / 31.75, bottom −3, top +3.35) and X-axis roll cylinder (half length 33.001, radius 27.001). Project its height slab and use the rectangle separating axes. Enumerate intersections and nearest stationary points of boundary lines/circles, then filter full shapes. These contain every possible nearest point, since a smooth interior boundary minimum is a normal projection and any other minimum lies at a boundary junction or the original point. Using closed lower radii for the lower bounds can only enlarge the solution set; tolerance 0.0000001 mm. Empty here is a geometric exclusion under the stated assumptions, not proof that every mesh-only design fails.

- H15 and H19: even **proxy alone** has no endpoint in the 480 mm touch chord budget for either tier. Without that budget, the nearest joint clearance endpoints require touch chords of 776.34 and 883.10 mm respectively. This result assumes a shared translation of the original centre offsets; it does not rule out permitted differential shear, palm rotations or a different placement of the roll.
- H17: fixed yaw minimum joint XZ shift 72.133 rough / 73.259 film. The straight chord works in the translational model at 0.00001 mm numerical inset but the source-side endpoint disappears at 1 mm shared slack. Do not tune to that boundary.
- H20: nearest fixed-yaw endpoint shifts 51.602 / 52.502 toward positive Z. Its straight chord crosses the roll and has the wrong launch direction. Staying on the original negative-Z side instead needs at least 120.929 / 120.688 mm at fixed yaw. A 1 mm inset gives 123.603 / 123.411, with modeled wrist step below 47.871 mm.

## Keeping the existing giver holds

**No two-tier alternative with the current giver holds satisfies all four calls.** The existing check requires each centre to be within 30 mm of its hold and independently within 30 mm of a distal pad (tests/men.reserve-payment.test.ts:157–158,309–312). It is enough to disprove the former. The following bounds even allow each layer to move independently in XZ. They do not assume a shared source offset.

| Hand | Tier | Fixed yaw, no dates: minimum distance from hold, mm | Arbitrary yaw with dates: necessary lower bound, mm |
| --- | --- | --- | --- |
| 15 | rough | 62.393 / 65.118 | 48.959 / 53.963 |
| 15 | film | 58.870 / 61.694 | 47.145 / 52.092 |
| 17 | rough | 62.257 / 65.802 | 49.109 / 53.963 |
| 17 | film | 58.740 / 62.342 | 47.833 / 52.092 |
| 19 | rough | 54.830 / 55.342 | 51.833 / 53.195 |
| 19 | film | 53.579 / 54.034 | 53.022 / 55.411 |
| 20 | rough | 38.843 / 40.566 | 28.351 / 29.393 |
| 20 | film | 40.954 / 42.768 | 28.025 / 30.092 |

For fixed yaw, take the signed distance from roll centre to the stack footprint placed horizontally at the recorded giver hold. Distance needed in XZ is 33 minus this signed distance, clamped at zero. Combine with the Y correction to 749/743 by Pythagoras. Every result exceeds the 30 mm limit before checking any date. For arbitrary yaw, relax each stack to its inscribed disc and require only its own landing annulus and a 64.5 mm exclusion around Vince.0. Find the nearest point to the hold projection; include the same Y correction. H20 film’s lower layer still needs at least 30.0917 mm. H20 rough by itself is inconclusive under the relaxation. These are fixed-**giver** bounds, not a proof against retaining the same skinned body while changing its declared hold. B14802 retained minimum pad distances, not the full vertex cloud; a new pad-coverage verdict cannot be extracted from those minima.

## Source-side option if orientation may change

The lower bound uses the nominal stack’s inscribed radius 31.5 plus 33 mm for the roll, independent of yaw. It retains the landing bands, source side, offsets and available steps. The constructive column turns each stack by the shortest box-equivalent yaw toward an axis parallel to the roll, reducing projected Z span. Both landings have at least 1 mm of radial slack, as do the nominal roll separations at the sampled poses. This is an explicit sensitivity allowance, not a product constant. The choice of side is the sign of the source Z relative to Vince.0, not the sign of its old release point.

Each interval below is lower bound → constructive estimate, in mm, of the correction at let-go relative to the saved pose. Stack shifts include restoring the collapsed layers. Wrist intervals are conditional on translating the saved wrist by the top displacement plus the nominal fingertip gap correction; they are not anatomical minima.

| Hand / tier | Upper XZ | Upper XYZ | Lower XYZ | Wrist model XYZ | Largest wrist step |
| --- | --- | --- | --- | --- | ---: |
| 15 rough | 28.35 → 29.67 | 48.43 → 49.21 | 54.34 → 55.27 | 46.22 → 47.04 | 48.67 |
| 15 film | 28.03 → 29.08 | 47.06 → 47.70 | 53.08 → 53.70 | 44.80 → 45.47 | 48.71 |
| 17 rough | 29.98 → 32.32 | 49.40 → 50.85 | 53.41 → 54.52 | 47.24 → 48.76 | 48.01 |
| 17 film | 30.57 → 33.06 | 48.62 → 50.22 | 52.21 → 53.46 | 46.44 → 48.11 | 48.47 |
| 19 rough | 53.54 → 55.77 | 53.54 → 55.77 | 53.54 → 55.77 | 53.54 → 55.77 | 46.81 |
| 19 film | 55.74 → 58.03 | 55.74 → 58.03 | 55.74 → 58.03 | 55.74 → 58.03 | 47.18 |
| 20 rough | 99.46 → 102.58 | 99.46 → 102.58 | 99.46 → 102.58 | 99.46 → 102.58 | 45.46 |
| 20 film | 99.04 → 102.74 | 99.04 → 102.74 | 99.04 → 102.74 | 99.04 → 102.74 | 45.23 |

For a straight centre chord, reserve a final push equal to the larger nominal quadratic first free stride d(2/n−1/n²); distribute the remaining distance uniformly over the earlier beats. Turn linearly over the earlier beats only. This keeps every final dot product toward its own target positive. Peak centre step 47.757 mm; even the conservative corner-travel bound (centre step plus rotation arc) is at most 58.020 mm. For each interval and both rolls the interpolated projections separate by at least 0.749 mm. The bound uses the axial centre separation at its minimum over each linear segment, minus midpoint box support, corner-radius times half angular travel and 33.001 mm roll support; subdivision is available when needed. Both tiers preserve all derived landing ticks in this model.

The product does **not** currently offer this turning route: src/scenes/table/onmove.ts:1322–1337 fixes source yaw during rides and starts flight from it. Changing the giver alone does not turn the stacks. A coordinated design must preserve grip, touch, the release seam and subsequent flight. The wrist estimate uses the previously covered fingertip set; turning a stack can change that set. It does not prove IK reach, wrist recovery, hand/prop clearance, other piles, flight acceleration under overrides, audible stamps or a gameplay result. No product code or trial was run.

## Saved calculations

From this directory in a clone containing both evidence commits, using Python 3 and NumPy:

    python -B envelope.py
    python -B bounds.py
    python -B forward.py
    python -B hold.py

Their JSON outputs are endpoints.json (without the reach cap), bounds.json (cap, fixed yaw, vertical limits and directional failures), forward.json (source-side bounds and interval certificates) and hold.json (existing giver bounds). Each first validates the recorded baseline. Running all four offline reductions took about 3.5 seconds with 15 GiB available as displayed by df -h. No images, product changes, tests, simulations, repins or new address.
