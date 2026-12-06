# Sal's ears from Brandon's own surface (B1184, B1272 (5)): record, 8:45 PM MT, Dec 5

Every number here is read on the head of 3bd9ca54 (agent/blender-look, `public/models/sal/`), not merge 4.
Words: MEASURED = read by a tool from a file; STATED = what I say I see in a picture; UNKNOWN = not read.

## The files
| file | bytes | sha256 |
|---|---|---|
| sal_ears.film.his.npz | 370,424 | 39a87d32181548cb7a0c10c6f049c38fd4e9b972830b03784bde4f4f2204fdcd |
| sal_ears.rough.his.npz | 46,118 | 3b38a06e493f59e51438771bf801eb1d1dcac1cfab67fbb772662b0070b60144 |
| sal_ears.film.colour.png (2048 x 400) | 212,508 | 9f01c24ab48d5d48... |
| sal_ears.film.normal.png | 340,668 | dc1cac740b1b2730... |
| sal_ears.film.rough.png | 179,676 | da003dfaa9d94da3... |
| sal_ears.rough.colour.png (1024 x 256) | 96,786 | 56d9ffa37aab0661... |
| sal_ears.rough.normal.png | 160,409 | 1359d938dbbe4b9f... |
| sal_ears.rough.rough.png | 86,597 | 8d71933e8c7ecfcc... |
| sal_ears_pair_6x.jpg (the pair) | 485,869 | 2507f7c039bbbb04... |

The npz, all in HIS frame (Brandon's file; head metres = his x 0.5077899 + [0.00062, -0.251687371, -0.1004234995], no turn):
`co`, `no`, `tri`, `uv` (0..1 across the tier's own tile, v as in the png read top to bottom: the same as the pieces handed for Vince), `side` (0 his left, 1 his right),
`weld` (the head point of 3bd9ca54 a piece point must stand on, -1 = none), `weldPlaceHis` (that head point's place),
`weldToHis` (true = the pair is set on Brandon's surface: the head's point moves to the piece's point, not the piece to the head),
`goes` (head triangles of 3bd9ca54 that go) with `goesPlacesHis` (their three corners' places, to find them by place on a rebuilt head), `stays` (triangles of the cut left in).

## MEASURED
| | film | rough |
|---|---|---|
| built head of 3bd9ca54 | 9,306,240 B, sha256 fbb85205485e..., 44,750 points, 67,393 triangles, 7 draws | 3,403,252 B, sha256 bfcd5528bb12..., 7,899 points, 14,746 triangles, 5 draws |
| piece | 2,225 points, 3,826 triangles | 739 points, 1,303 triangles |
| every point to Brandon's surface, his left: mean / 95th / most (mm) | 0.067 / 0.222 / 0.324 | 0.153 / 0.342 / 0.807 |
| the same, his right | 0.058 / 0.196 / 0.378 | 0.148 / 0.339 / 0.743 |
| bars 0.2 mean, 0.6 at the 95th | inside | inside |
| texels a mm (4.15 asked) | 4.15 | 1.887 (NOT MET) |
| head triangles that go / left in | 13,761 / 140 | 194 / 18 |
| points that stand on a head point | 118 on 115 head points | 30 on 30 |
| head points that move with them, mean / most (mm) | 63, 0.213 / 3.132 | 15, 0.744 / 5.333 |
| welded piece points whose head point goes with the triangles taken out | 5 | 1 |
| my trial head, piece bound to the head's shapes: bytes | 9,085,280 (220,960 fewer; under 9,500,000) | 3,673,072 (269,820 more) |
| the same, piece still | 8,994,308 | not written |
| trial head: points | 44,750 -> 40,289 | 7,899 -> 8,567 |
| trial head: triangles | 67,393 -> 57,458 | 14,746 -> 15,855 |
| trial head: draws / pictures | 7 -> 7 / 7 -> 7 | 5 -> 5 / 6 -> 6 |
| read back from the file written (rest, any shape) | 0.0 | 0.0 |
| the head's own triangles still standing over the ear's bare skin: left in by my tool, his left / his right | 0 / 0 | 4 (186.2 mm2) / 2 (76.0 mm2) |
| the same: hair and skin in one triangle | 0 / 0 | 0 / 3 (452.1 mm2) |
| the same: hair | 0 / 13 (13.6 mm2) | 0 / 0 |
| the same: skin outside the cut | 3 (13.0 mm2) / 1 (9.9 mm2) | 33 (454.8 mm2) / 44 (200.2 mm2) |
| see-through inside the ear's outline, from the side, his left (mm2) | 1.61 (largest place 1.2) | 29.11 (largest 21.69, under the lobe at y -89 mm) |
| the same, his right | 13.91 in 11 places (largest 3.24) | 53.75 (33.63 and 19.43, under the lobe at y -90 mm) |
| the same on the head as it came | UNKNOWN | 0 |

## NOT MET, said plainly
1. ROUGH IS NOT SOUND. Holes under the lobe on both sides (29.11 and 53.75 mm2 of see-through from the side, where the head as it came has 0). Cause, MEASURED: the rough head is so coarse at the ear (47 / 45 head points, triangles of up to about 1,000 mm2) that a triangle that goes takes away skin far past the piece's edge; only 11 / 19 points of the hole's edge lie near Brandon's surface and could be welded. Around the ear the head's own large flat triangles of skin and hair stay.
2. FILM: see-through 1.61 mm2 (his left) and 13.91 mm2 (his right, 11 places). The mixed hair-and-skin triangles I took out to bare the ear (51 / 64) were closing part of it: with them left in the right side read 8.01 mm2.
3. One run of 9 points of the hole's edge on film, his right, is not welded (no edge of the piece runs near it).
4. The seam from the seat at 3x, at rest and with Sal's turns (toDonnie +29.05 / -0.85, toVince -29.10 / -1.70): NOT DRAWN, UNKNOWN.
5. In 3bd9ca54's film file the head mesh's `_PART` and `COLOR_0` rows are 45,398 long against 44,750 points (MEASURED; 309f4982 the same). My trial cut them to the points' length; whether the game's loader minds: UNKNOWN.

## STATED, from the pair (looked at 8:44 PM MT, even light, from the side, head at rest)
With the piece, on both tiers, each ear is one whole ear whose folds follow the file's; the built ear of 3bd9ca54 is broken on both tiers (film: torn, with dark slivers across the bowl; rough: flat facets with the ear's picture smeared over them).
Film with the piece: his left, a black gap and torn hair behind the lower helix; his right, torn hair slivers in front of and above the helix and dark slits under the lobe.
Rough with the piece: dark holes under the lobe on both sides, large flat triangles of the head's skin under and behind the lobe, dark hair slivers above the ear.

## How made, and what was tried (all on the head of 3bd9ca54)
`run_sal.sh` holds the lines. The pieces and tiles are not in git (they went to Sal's builder as attachments, 8:45 and 8:46 PM MT); in `proofs/`: `sal_ears.<tier>.json` (the bake), `sal.ear_cut.<tier>.json`, `sal.also_go.<tier>.json` (the head's triangles named to go), `sal.ears.shards.<tier>.after.json`, `sal.ears.in_head.film.{bound,still}.json`, `sal.ears.in_head.rough.bound.json`, `sal.slits.*.json` (see-through from the side), `sal.hand.<tier>.his.json`, `sal.frames.json`, `sal_ears_pair_6x.jpg`.

Rough, four cuts between 8:12 and 8:44 PM MT, MEASURED see-through from the side at yaw 0 (mm2, his left / his right):
| cut | his left | his right |
|---|---|---|
| 1: no triangles named, the unwrapping of the back chart blew up (texels 0.003 a mm) | 22.0 | 248.9 |
| 2: 57 / 59 triangles named, reach 30 mm | 29.11 | 34.01 (at yaw -35: 42.53) |
| 3: 53 / 56 named (the large ones under the lobe left to the head) | 29.11 | 83.37 |
| 4: as 3 with the skin reach 2.5 / 6 mm (handed) | 29.11 | 53.75 |
Cut 2's right side reads less from the side at yaw 0 than the one handed; it was not handed because of its 42.53 mm2 at yaw -35 and I did not compare the two further. UNKNOWN which reads better from the seat.

Film: the first run of the reducer on his right stopped (`ear_reduce.py`: a run of the head's edge with no edge of the piece near it); the tool now leaves such a run unwelded and counts it (`runsOfTheHeadsEdgeWithNoEdgeOfThePieceNearLeftUnwelded`: [9]).
`ear_shards.py --drop 1` run a second time used to undo the first go's hair-and-skin triangles; it now adds to them.

## A second reading of the distances
Every point of each piece file (twins at the unwrapping's seams counted, so more points than the bake's own count) against Brandon's surface as cut, read by a separate few lines, MEASURED 8:47 PM MT: film his left 1,138 points mean 0.066 / 95th 0.223 / most 0.324 mm, his right 1,087 points 0.057 / 0.194 / 0.378; rough his left 368 points 0.153 / 0.342 / 0.807, his right 371 points 0.148 / 0.338 / 0.743.

## Not done
The 3x seat sheets (rest, toDonnie, toVince), the tier-today column at 3x, the piece still (not bound) on rough, the same on merge 4.
