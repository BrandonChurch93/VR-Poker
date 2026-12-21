# B16713 — Vince's right hand and the paid dart

There is an initial gap and, separately, **one missing hand pose on the last
held image**. This is the bounded scripted B16641/palm.test.ts route, not
desktop, browser or XR evidence. Nothing was rendered. No production or
existing test changed. The test validates the encounter and records the
geometry; green does not mean the grip was good.

Base a872da67105c94e81646d74f153c9dcc210d6d44. Measured at
10f9905306f4d3deb6eed111574e988a37d66e99. Read the sound list, seed
1987, night.later preset, accepted two-stack game spend, bought.1. Scripted
left hand takes it and tosses it toward Vince's eyes. One hit 1126, one
catch.palm 1127, 24 held ticks 1127–1150, released 1151, board 1163.

## Measurements in mm

Image is the completed world's tick, one more than the shop's step. Index
is the stock index_3_R bone to dart middle, not the distance to its surface.
The other columns are unsigned triangle-to-triangle distances. Zero denotes
contact or a crossing, not necessarily a proper grip or zero penetration.

| Shop | Image | G3.05 | Rough skin | Film skin | Index |
|---|---|---|---:|---:|---:|
| 1124 | 1125 | incoming | 40.103 | 40.000 | 188.47 |
| 1125 | 1126 | incoming | 38.509 | 38.509 | 197.93 |
| 1126 | 1127 | hit | 29.318 | 29.213 | 193.27 |
| 1127–1129 | 1128–1130 | held 0 | 16.230 | 15.701 | 166.72 |
| 1130–1133 | 1131–1134 | held 1 | 0.133–0.165 | 0 | 129.86–129.87 |
| 1134–1137 | 1135–1138 | held 2 | 0 | 0 | 94.07–94.08 |
| 1138–1141 | 1139–1142 | held 3 | 0 | 0 | 59.00 |
| 1142–1145 | 1143–1146 | held 4 | 0 | 0 | 24.28 |
| 1146–1149 | 1147–1150 | held 5 | 0 | 0 | <0.001 |
| 1150 | 1151 | still held, no pose | 29.876 | 29.730 | 193.59 |
| 1151 | 1152 | return 0 | 0 | 0 | <0.001 |
| 1152 | 1153 | in flight | 99.096 | 98.072 | 184.58 |

The dart middle stays at [-0.661537003, 0.860240675, 0.114516503] m
through the last held image and first flight image. The gap is not a jump
in the dart centre. src/core/engine.ts:79–85 advances the world after step;
src/shop/draw3d.ts:2664–2668 uses that completed step and the held rows.
src/scenes/men/lineplay.ts:119–138 instead requires image tick strictly
less than throwTick for a held row. At equality the stuck row does not yet
exist. The recorded applied flag is false at that image, then true again.
This terminal loss is distinct from the initial six-step reach ramp.
tests/men.catches.test.ts:67–102 samples every fourth world tick and measures
the index miss only at full share; world tick 1151 is not such a sample.

## Evidence

Each tier uses seated built Vince body and head with reachVince, drawAt on
the real world, no forced performance. Shop drawer gives the unique model
with matching thingId. Read posed world vertices for all three corners
dominated by right hand / finger bones as in holds.tool.ts:309–345.
994 rough or 1780 film hand triangles against 132 dart triangles. Bounds
prune pairs; test edge crossings, vertex-to-face and interior edge pairs.
The nearest bone label identifies one witness only, not all intersections.
No claim about left hand, fingertip pressure or real-life catchability.

B16713-result.log includes per-image WITNESS rows from incoming through
landing. Starts: #1 sparse setup and detached copy verification, #2
npm test -- tests/B16713/skin.test.ts (1/1), scoped strict tsc including
src/core/facts.d.ts and src/scenes/sal/puppet/system.ts (0). No rerun.
Result log SHA256 2747c595ccba2c6d4ccaa823761accae4f0787f96c83047d8aee3e27e046e756.
