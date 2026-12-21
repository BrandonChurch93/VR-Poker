# B15218 · Tracked hands approach the starting whiskey bottle squarely

December 20, 2026 MT. MEASURED on 980a0fa55cc8a5d54fe3781cec6c3e0ef9cdbe8c, O (51cc0f74089e92aee776461e6fcd7aab741c9f4b) plus one isolated diagnostic. No product, asset, existing test, rule or configuration change. One new tracked input, right and left in separate fresh nights, fixed seed 19637 as in B15196. No seed search or repeat. Both palms aimed squarely at a flat wall; fingers pointed straight ahead. Open reach from above, closing, lifting, lowering, releasing and withdrawing by joint and wrist inputs only; no writes to the world, held object or displayed hand.

    node_modules/.bin/tsx tests/B15218/flat.probe.ts

Job 27900, clean git status, 17 GiB free, 100/200 s estimate/timeout, exit 1. The diagnostic reports rather than asserts depth failures; the failed right approach sets the exit status. No normal test registration. Node 20.20.2, npm ci --ignore-scripts --no-fund --no-audit (93297, 18 GiB free, 60/120 s, exit 0). Focused strict TS (16705, 17 GiB, 30/60 s, exit 0) on the same probe blob e99ce23cb094f2a57a29da22e313518515ad5e53.

## What happened in the world

- Right: missed. Peak pre-grasp displacement and final miss 98.343 mm. No held ticks, hence no right live mesh depth. Do not substitute the earlier canonical right test. Peak reach 540 mm, minimum head/hand clearance 141.339 mm, under-felt zero.
- Left: peak displacement **31.317 mm before grasp**. The hand took the bottle on tick 499, reached full wrap on 505, and released on 611 (112 held ticks, 106 fully seated). Lift 170 mm, peak reach 540 mm, minimum head/hand clearance 78.212 mm, under-felt zero, upright dot 1, wrist tracking error below 0.00001 mm, skeletal penetration zero. At tick 771 the bottle rested unowned, asleep at the initial [0.328, 0.88, 0.199] m, full return error zero, fill 0.4; ante unchanged, no purchases. The return does not erase the pre-grasp shove.
- Left retained axial angle 0° throughout the hold; seated local position [73, −64, −82] mm, quaternion [0, 0, −0.7071068, 0.7071068], curls [0.1235, 0.2185, 0.2375, 0.2185, 0.19475], around 1 and pinch 0. Measured actual clay at every distinct held pose (relative components rounded to 1e−10 for deduplication). A constant seated relative pose covers 106 ticks. No irregular winding counts. These are deformed clay vertex to triangle depths, not continuous surface intersections, pressure or hardware measurements.

## Left depth in mm

| Tick | Rough mesh | Film mesh | Rough proxy | Film proxy |
|---|---:|---:|---:|---:|
| 499–501 | 0 | 0 | 0 | 0 |
| 502 | 0 | 0.28707 | 0 | 0 |
| 503 | 2.56784 | 2.70887 | 0 | 0 |
| 504 | 3.79704 | 4.32701 | 1.36073 | 1.58027 |
| 505–610 | 4.15454 | 4.67725 | 1.89322 | 2.11641 |

Seated rough: thumb root 4.15454, ring 4.06864; deepest vertex 4186. Film: index 4.67725 (vertex 57093 at [−35.40886, −37.35404, −30.42401] mm), middle 4.63957, ring 4.61509, thumb root 4.20672. Nearest thumb-pad vertex to authored seat 3.08336/2.62470 mm rough/film. Original limits: skin 4 mm, thumb seat 8 mm, blend 0.12 s, return 2 mm. The authored seated target is not a moving surface seat during blending.

## Interpretation

B15180 a7ab01331 found the canonical axes over depth in all four static cells. B15196 f9d70c0736752af0d71f3cea3b020c6bf75a5c13 separately found the default right lift at about 10.35° retained spin **within** depth (2.89257 rough, 3.29723 film). Neither was rerun. The initial right lift is not evidence that every turn works; the failed right tracked reach here is not evidence of a right live penetration.

The profile in pipeline/blender/table/build_props.py has a straight-body half-width of 45.08 mm and exponent 3.3. The analytic corner radius is 45.08 × 2^(1/2 − 1/3.3), about 51.68 mm, versus the 46 mm circular solver. The tessellated GLB, not that analytic envelope, gives the measurements above. src/hands/system.ts aligns the axis while retaining spin; src/hands/grips.ts solves one set of finger curls against the circle. That misses the square corners. The zero-turn left wrap is a demonstrated failing orientation, not proof of the global worst turn. A thumb-only change cannot clear the fingers. No timing-test, paid-bottle, visual, broader gate or headset claim.
