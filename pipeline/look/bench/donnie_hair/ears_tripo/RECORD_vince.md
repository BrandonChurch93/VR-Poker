# Vince's ears from Brandon's own surface, a piece each (B1184, "the same for Vince's")

Written 6:58 PM MT, Dec 5. Every line is MEASURED (a tool printed it; the json in `proofs/` named `vince.*` or `vince_ears.*` holds it), STATED (my eye on a picture, or my choice) or UNKNOWN.

His file: `vince_head_tripo_e754451b.glb` as it came (read from its arrays). The head files the pieces were laid into: `vince-head.film.glb` sha256 fefe6e5e... (9,946,836 B; head mesh 27,244 points, 50,497 triangles, 68 shapes; 8 draws) and `vince-head.rough.glb` sha256 dd74a93b... (3,185,656 B; 7,211 points, 12,692 triangles, 58 shapes; 4 draws), of bfa6a7c2 on `agent/head-vince`. His builder's word (6:07 PM): the same fault as Donnie's (rim ragged and thinner, inner folds smeared, saw-tooth where hair meets the ear); his sheet is 5415236a on his branch.
Frame (his builder's word, STATED; the film piece's points come out at 0.1 mm in the mean from his surface through it, MEASURED): head metres = (his - [0, 0.6083, 0.155803]) x 0.477, no turn.
No glb and no array of his surface is in git; only the tools, the json and the jpg proofs. The commands as run: `run_vince.sh`.

## What differs from Donnie's head, and what was added to the tools for it

- Vince's hair is INSIDE the `head` mesh (by `_PART`: skin 0, hair 6, brow 7), there is no free band in his pictures, and his rough skin stands off his surface (cheek median 0.65 mm, 90th 5 mm) (MEASURED). So: `ear_cut.py --onSkin/--onSkinFar`; `ear_in_head.py --grow 1` makes the head's own pictures taller by the tile and scales every v (film 2048x2048 -> 2048x2448, every v x 0.8366; the pictures are then not square and not a power of two); the nearest-skin search of `bound` is over skin points only (before this the hair inside the mesh gave ear moves of 17 mm: a fault of my tool, mended before any number here).
- `ear_reduce.py`: `--samePlace 1` (head points at one place across a UV seam are one edge point, so the weld's run does not stop at the seam), `--weldBridge 1`, `--weldOver`, `--weldPastMm`, `--twin 1|2` (a second copy, wound the other way, of the triangles that face against his surface; 2 = of every strip triangle too). All default off; Donnie's pieces were NOT re-run with them.
- `ear_cover.py` (new): triangles of the head inside the cut that the reduced piece does not cover stay in the head (`stays`). `ear_slits.py` (new): the measure of see-through, the places shut in by surface where nothing faces the eye, seen from the side at 10 dots a mm, with the one-sided material's culling. `ear_hand.py` (new): the pieces in HIS frame and units for his builder's `fit_head.py --piece`.

## (1) The bars

| | film, his left | film, his right | rough, his left | rough, his right |
|---|---|---|---|---|
| points / triangles of the piece as reduced, without / with twins (MEASURED) | 801 / 1,472 / 1,476 | 797 / 1,468 / 1,473 | 279 / 483 / 543 | 290 / 506 / 589 |
| every point to his surface, rim turned 0.3 mm under: mean (bar 0.2 mm) (MEASURED) | 0.118 | 0.105 | 0.346 | 0.362 |
| 95th (bar 0.6 mm) (MEASURED) | 0.309 | 0.305 | 1.269 | 1.886 |
| most (MEASURED) | 3.199 | 2.32 | 5.344 | 3.48 |
| as reduced (no lap): mean / 95th (MEASURED) | 0.089 / 0.181 | 0.081 / 0.179 | 0.331 / 1.269 | 0.353 / 1.886 |
| points standing on the head's edge points (MEASURED) | 39 | 40 | 36 | 49 |
| those points to his surface, mean / most (MEASURED) | 0.403 / 3.199 | 0.219 / 2.32 | 1.236 / 5.344 | 1.139 / 3.48 |
| triangles facing against his surface (each has its twin) (MEASURED) | 4 | 5 | 8 (60 twins with the strip's) | 19 (83 twins) |
| triangles of the cut left in the head (`stays`) (MEASURED) | 16 (431.3 mm2) | 31 (778.8 mm2) | 21 (999.7 mm2) | 32 (1,679.7 mm2) |

- FILM meets the two distance bars (MEASURED). ROUGH DOES NOT: mean 0.346 / 0.362 against 0.2, 95th 1.269 / 1.886 against 0.6. The cause, MEASURED: the points that stand on the HEAD's own edge points are where that skin is, 1.1 to 1.2 mm from his surface in the mean and up to 5.3 mm; the bar and the weld cannot both be kept on a skin that is itself off his surface. An earlier run of the rough pieces (470 triangles asked) had the points NOT welded at mean 0.196 / 0.189 and 95th 0.479 / 0.426; that split was not measured again for the 425 run that is handed over: UNKNOWN for these files.
- Rough was lowered from 520 to 425 triangles asked a side for the point budget his builder named (133 points to spare under 8,000): the trial head grows by 117 points (MEASURED).
- Triangles and bytes (MEASURED): film piece 1,753 points after the seams, 2,949 triangles; alone as a glb 706,128 B (points and triangles 73,790 B; pictures 248,321 + 382,413 B). Rough 618 points, 1,132 triangles; 251,560 B (26,568; 92,494 + 130,912).
- Texels: film 3.257 a mm on a 2048x400 tile against 4.15 asked; rough 1.672 a mm on 1024x256 (MEASURED). NOT MET on either.

### In the head (trial files of my tool, not his build)

| | film bound | film still | rough bound | rough still |
|---|---|---|---|---|
| bytes before -> after (MEASURED) | 9,946,836 -> 10,080,296 (+133,460) | 9,719,032 (-227,804) | 3,185,656 -> 3,348,120 (+162,464) | 3,252,392 (+66,736) |
| draws (the file's primitives) before -> after (MEASURED) | 8 -> 8 | 8 -> 8 | 4 -> 4 | 4 -> 4 |
| pictures (MEASURED) | 3 -> 3 | 3 -> 3 | 2 -> 2 | 2 -> 2 |
| head mesh points (MEASURED) | 27,244 -> 27,494 (+250; 1,860 to spare) | same | 7,211 -> 7,328 (+117; 133 to spare) | same |
| head mesh triangles (MEASURED) | 50,497 -> 50,668 | same | 12,692 -> 12,792 | same |
| triangles / points taken out; left in (MEASURED) | 2,778 / 1,503; 47 | same | 1,032 / 501; 53 | same |

- 0 more draws and 0 more pictures on both tiers (MEASURED).
- FILM BOUND IS OVER 10,000,000 B by 80,296 B in my trial (MEASURED). The trial writes the head's pictures again taller (colour 308,853 -> 351,621 B, normal 1,122,394 -> 1,198,325 B, rough/metal 148,284 -> 169,054 B) and adds 27,804 shape rows for the ear points (389,256 B) less the rows of the points taken out. His build carves its own tile and writes its own pictures, so his bytes are UNKNOWN until he builds.

### The seam from the seat at 3x

Sheets: `proofs/vince_ears_sheet.jpg` (his file | the tier today | the tier with the piece; each ear at 6x from the side and the head from the seat at 3x; film and rough) and `proofs/vince_ears_turns.jpg` (with the piece: at rest, turned to the player -30.04 deg yaw and 1.38 down, turned to Sal +29.10 and 1.70 down: the faces' owner's numbers of the game's own turn, not 40 degrees). Light: the head builder's even light of 15bdad7a's sheet (white sky 1.0 alone, Standard). The seat is in Vince's own axes (-0.898, -0.05, 0.859) m: his RIGHT ear is the one the seat sees.

- STATED, by my eye on the sheets: his file's ears are whole and smooth; the tiers' ears today are ragged and broken, as his builder said. With the piece the ear is whole on both tiers.
- FILM, STATED: small skin-coloured shards stand at the ear's top front (the helix root, under his hair's edge) at 6x. They are the head's own triangles with both hair and skin points ("mixed"), which my cut leaves in, and the triangles of `stays`. From the seat at 3x I see the piece's edge there as a thin line at the hair, at rest and turned to Sal; turned to the player the ear is nearly edge-on.
- ROUGH, STATED: dark shards and specks at the helix root of his right ear at 6x, and small dark ticks there from the seat at 3x at rest and turned to Sal. THE BAR "not seen from the seat at 3x" IS NOT MET ON ROUGH; on film it is met for the skin's seam at the cheek, neck and lobe and NOT at the helix root under the hair.
- See-through, MEASURED (`ear_slits.py`, yaws 0, -35, 35, 14, 44, 74 deg; the seat's views of his right ear are about 14 / 44 / 74): the head as it came: 0 places on both tiers at every yaw. Film with the piece: his left at yaw -35: 2 places, 0.11 mm2; every other 0. Rough with the piece: his left at yaw 0: 1 place of 2.47 mm2, at yaw 14: 3.93 mm2; his right at yaw -35: 0.07 mm2; his right at 0, 14, 35, 44, 74: 0. So the dark ticks seen on the rough right ear are not see-through by this measure; what they are (the dark inside of the hair's own triangles, or shade between the shards) is UNKNOWN.
- Folded triangles (facing against his surface) are in the pieces and each has a twin wound the other way so that neither side is see-through; under a two-sided light they shade as his surface's other side. NOT MENDED.

## (2) How the piece follows the head

His shapes: film 68, rough 58. MEASURED from `vince.ears.in_head.<tier>.<follow>.json`:

| | film | rough |
|---|---|---|
| ear points welded / head edge points they stand on; read back from the file, most apart at rest and in any shape | 83 / 79; 0.0 | 88 / 80; 0.0 |
| STILL: the most a point of the hole's edge moves in one shape at full | 3.232 mm (jawForward; 1.998 across the skin) | 1.851 mm (mouthSmileRight; 0.344 across) |
| shapes that move the seam over 0.1 / 0.3 mm | 36 / 25 | 14 / 10 |
| a point taken out moved up to | 3.439 mm | 3.375 mm |
| BOUND: rows written / their bytes | 27,804 / 389,256 | 8,220 / 115,080 |
| the most an ear point moves | 3.469 mm | 3.284 mm |
| unwelded edge to the piece at rest, mean / most | 0.052 / 0.256 mm | 1.255 / 3.688 mm |
| more than at rest, one shape at full: bound / still | 0.236 (jawOpen) / 3.037 (jawForward) | 0.164 (mouthSmileLeft) / 1.851 (mouthSmileRight) |
| the laugh mix: a taken-out point / an edge point / an ear point bound | 2.031 / 1.668 / 2.109 mm | 1.999 / 0.996 / 2.331 mm |
| the laugh: edge to piece more than at rest, bound / still | 0.13 / 0.94 mm | 0.098 / 0.996 mm |

- STILL loses: the seam parts by up to 3.0 mm (film) and 1.9 mm (rough) in one shape, 0.94 / 1.0 mm at the laugh; the ear no longer rides the jaw's and the cheek's moves that the game net's ear had (up to 3.4 mm).
- BOUND loses: bytes (the rows above); the ear takes the nearest skin's move, which is not his ear's own (the ear points lie 3.0 mm in the mean and up to 15.9 mm from the skin they are bound to, MEASURED).
- My choice, STATED: bound, as for Donnie. In his builder's route (`put_piece`) the piece has no shape moves; the follow there is his to write.

## (4) Handed to Vince's builder

`vince_ears.<tier>.his.npz` (film 144,680 B sha256 ad0ad66d..., rough 58,073 B sha256 faf7a67e...): co, no, tri, uv in HIS frame and units, uv in the piece's own tile with v down (tile film 2048x400, rough 1024x256), side, weld (the head point each rim point must stand on, by number in the files above, and weldPlaceHis: its place), goes and goesPlacesHis (the head's triangles that go), stays; the tile pictures (colour, normal; roughness) as png; this record and the two sheets. Nothing is named to the joiner by me.

## Not met, in one place

1. Rough points to his surface: mean 0.346 / 0.362 (bar 0.2), 95th 1.269 / 1.886 (bar 0.6).
2. The seam at the helix root under the hair is seen from the seat at 3x on rough (dark ticks) and as a thin line on film.
3. Rough see-through on his LEFT ear from the side: 2.47 mm2 (yaw 0), 3.93 mm2 (yaw 14). Film his left 0.11 mm2 at yaw -35.
4. Film bound trial 10,080,296 B, over 10,000,000 by 80,296.
5. Texels 3.257 a mm (film) and 1.672 (rough) against 4.15 asked.
6. Folded triangles in the pieces (4 / 5 film, 8 / 19 rough before the strip's twins).
7. Donnie's pieces were not re-run with the tools as changed here (new options default off; `ear_in_head.py`'s nearest-skin search now reads skin points only): whether his numbers of 3554488f come out the same is UNKNOWN.
