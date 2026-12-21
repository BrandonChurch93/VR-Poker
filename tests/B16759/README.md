# B16759 · Can Vince pinch the dart without changing the reach?

**No continuous, collision-free pinch was found. No pose was shipped.** On the two recorded mouse catches, moving only the thumb could bring its surface to the dart, but not without also touching or cutting through a finger. Even a diagnostic 15° wrist turn with a compensating index solve cleared the tested fingers only on the first three held ticks of each throw. This is a negative result for the tested family, not a proof that every possible hand pose is impossible.

## Measurements

[Source c8fb65b](https://github.com/BrandonChurch93/VR-Poker/commit/c8fb65b5cbd8d41a52350034afdc02fa7865448e), tree 983b64dcc22d7e2b5a65860b61fa6acdfd94b4bc. The actual Vince body rigs and the shop drawer are unchanged from the [earlier visit](https://github.com/BrandonChurch93/VR-Poker/tree/97c8c6bfb6c59459f1e8a82387212486bec6507b/tests/B16733). That visit was not rerun. Its [image 2102](https://github.com/BrandonChurch93/VR-Poker/blob/97c8c6bfb6c59459f1e8a82387212486bec6507b/tests/B16733/06-sibling.png) shows the original index catch, not any candidate below.

The [rig measurements](envelope.json) give the same maximum radial reach to within 0.001 mm on both tiers: 113.369 mm from thumb_1_R. Two links measure 45 and 37 mm; the terminal skin extends at most 31.3691 mm beyond its pivot. Each of 88 rough and 181 film thumb vertices has a single nonzero thumb weight. During the hold the closest point on the complete dart lay 102.521–109.398 mm from the thumb base. That leaves some nominal reach, not a clear path.

The [control rows](control.json) give a second constraint. For any terminal thumb point to touch a dart triangle, its pivot must be inside the 82.01 mm ball about thumb_1_R and no farther than 31.38 mm from the triangle. Each sampled unit normal gives a necessary half-space for the pivot, by subtracting 31.38 mm from the minimum projection of the triangle. Maximize distance to index_1_R over each resulting spherical cap. Take the tightest upper bound per triangle, then the largest across all dart triangles. With the wrist fixed, the terminal pivot must pass within **29.496 mm and 31.467 mm** of the index base at the respective first held images. This is an upper bound on joint spacing, not a collision test or a measured penetration depth.

| Wrist turn | Held poses reaching both surfaces | Thumb vs index zero gap | No detected finger contact | Held ticks with such a pose | Peak thumb_3 / index_3 travel (mm) | Max index_3 centre error (mm) |
|---:|---:|---:|---:|---:|---:|---:|
| 0° | 4,368 | 4,293 | 0 | 0/48 | 18.716 / 0.000053 | 0.000107 |
| 5° | 6,696 | 6,696 | 0 | 0/48 | 16.118 / 0 | 0 |
| 10° | 6,912 | 6,912 | 0 | 0/48 | 7.660 / 0.107 | 0.107 |
| 15° | 6,912 | 6,891 | 21 | 6/48 | 28.438 / 0.939 | 3.912 |

At 0°, the 75 remaining dual contacts met another finger. At 15°, the only surviving rows were 1579–1581 and 2101–2103. Already at 1582 and 2104, all 144 dual contacts in each 15° row intersected the index. Both final holds (1602, 2124) and first released poses (1603, 2125) also had no clear candidate. On the asked ticks (1578, 2100) the original index skin was still 21.654 and 22.280 mm away. Those are not held ticks. The wrist root moved 0 mm versus each input; no upstream joint was changed. Travel compares independently selected representatives between adjacent held samples within a throw, not a continuous solution or a bound on unsampled motion.

## Method and limits

The [offline control](control.mjs) uses the archived rough hand triangles and digit pivots. The held dart was statically batched: like B16733's digest, use each dart's own measured impact triangles at the same centre for its 24 held samples. Held gaps are estimates, not direct reads of the batch. Impact and release use that tick's own geometry. No film contact sweep or new rendered game still. The [envelope](envelope.mjs) alone uses both tiers.

The trial aims at distinct nearest points on the barrel side triangles, straightens the first two thumb links, and bends the last pad to touch the target with its farthest vertex. It tries a full circle in 30° azimuth steps. The fixed-wrist control preserves the original index. The diagnostic rotations swing the thumb base toward the barrel around the wrist root and solve two rigid index links back toward the centre, rejecting centre misses of 8 mm or more. They are hypothetical controls, not authorization to change the wrist in production. No joint is lengthened. Vertex groups follow their recorded dominant bones; these are geometric trials, not a re-skin or playback of new animation clips.

[Unsigned triangle distance](gap.mjs) includes face crossings and edge pairs. Dual contact means both gaps below 0.001 mm. Zero digit separation disqualifies a trial, whether tangent or penetrating. A clear trial must avoid index, middle, ring and little finger intersections with the thumb, but does not establish palm clearance, anatomically plausible joint angles, or a genuine opposed grip. The saved representative maximizes the clearance flag first, then dual contact and terminal-to-knuckle spacing. Failed candidates were not replaced by a convenient positive frame.

Everything outside tests/B16759 is unchanged on this branch. Thus ball, peanut, rest, other gestures, cue positions, audio, flight, release and game state have no code delta. No new functional runs of those negative controls were made. No production fix, render, game replay, deploy or paid call.

## Record

Dec 21, 2026 MT. Setup 09:49:55 (5 min estimate, 10 min cap), detached copies verified 15/15 before and after. Rig measurement 09:50:48–49 (90/180 s). Fixed control sweep 09:52:41–09:53:33 (240/480 s). More than 15 GiB free before both measurements, 0.25 GiB projected each. Three starts used.

Inputs are B16733's original geometry.ndjson.gz and trail.json, pinned by SHA-256 in the scripts. The measurements were made from the repo root with Node 20, using the archived B16733 folder as the sole argument: `node tests/B16759/envelope.mjs <archive>` (JSON stdout) and `node tests/B16759/control.mjs <archive>` (writes control.json exclusively). The [checksums](SHA256SUMS) cover the record except the inventory itself.
