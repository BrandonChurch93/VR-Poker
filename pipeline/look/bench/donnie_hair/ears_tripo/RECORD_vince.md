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

## B1248 (the lead, after 7:18 PM MT, Dec 5): the ROUGH piece again

Everything in this section is read on the head files of merge 4 (`agent/tripo-heads-in-game` 2a4d43b1: `vince-head.rough.glb` 3,534,024 B sha256 e9b23ff1..., `vince-head.film.glb` 9,947,004 B sha256 c83cc874...). MEASURED: their points, triangles, unwrapping and normals at rest are the same as the merge-3 files'; the rough file now carries a second unwrapping row (TEXCOORD_1, every point 0.5, 0.5) reading a 4x4 roughness picture. Everything above this section was read on merge 3 and stands as it was on that day; the "Not met" list above is of e6e18fa8.

Run: `B1248=1 sh run_vince.sh` (the block at its end). New tool `ear_shards.py`; new options, all off unless given: `ear_cut.py --alsoGo/--alsoGoReach`, `ear_bake.py --weldToHis/--under`; `ear_in_head.py` and `ear_hand.py` honour them.

### The shards' cause (MEASURED, `proofs/vince.ears.shards.rough.before.json`, the pieces as of e6e18fa8)

`ear_shards.py` reads every head triangle that stays at 7 places against the piece: a place is "over the ear" when it stands more than 0.3 mm on the outer side of the piece, off the piece's rim, where the piece is Brandon's bare skin.

| what the head triangle is | his left: triangles / area over the ear mm2 (where the piece faces outward) / most mm | his right |
|---|---|---|
| left in by my `ear_cover.py` | 16 / 204.1 (158.7) / 7.86 | 17 / 226.5 (92.9) |
| the hair's edge join (hair and skin points) | 18 / 215.2 (159.6) / 4.92 | 45 / 539.8 (359.7) / 7.19 |
| the hair cap (all points hair) | 9 / 115.0 (9.3) / 17.84 | 25 / 334.1 (138.5) |
| skin outside the cut | 23 / 161.3 (118.5) | 26 / 225.5 (124.2) |

STATED: the shards across the ears' upper part are the HEAD's own triangles standing over the piece (the hair's edge join first, then the triangles my own tool left in, then the hair cap), not the piece's own triangles. A second cause of the distance bars missed: the piece's welded rim points stood where the game net's edge points are, up to 3.4 mm off his surface.

### The mend

1. The head triangles named over three rounds of `ear_shards.py --drop 1` (`proofs/vince.also_go.rough.json`: 51 his left, 72 his right; those under y -75 mm left out, because taking them opened a hole under the right lobe) go with the cut (`ear_cut.py --alsoGo`, margin 7 mm), and his surface under them joins the piece.
2. `ear_bake.py --weldToHis 10 --under 0.2`: each welded pair (a rim point of the piece and the head's edge point under it) is set ON his surface with his normal; the head's edge point, and every head point at its place, must move there (key `weldToHis` in the handed file). The lap under the skin is 0.2 mm.
3. A last `ear_shards.py --drop 1`.

### MEASURED after (`proofs/vince_ears.rough.json`, `vince.ear_cut.rough.json`, `vince.ears.in_head.rough.*.json`, `vince.ears.shards.rough.after.json`)

| | his left | his right | bar |
|---|---|---|---|
| every point of the piece as written (twins counted) to his surface: points | 305 | 314 | |
| mean | 0.196 mm | 0.186 mm | 0.2: MET |
| 95th | 0.508 mm | 0.461 mm | 0.6: MET |
| most; points over 0.6 mm | 0.745 mm; 6 | 0.642 mm; 3 | |
| the same over the points that are not welded: mean / 95th | 0.221 / 0.516 mm | 0.208 / 0.470 mm | the mean is over 0.2 without the welded points (they stand at 0.000) |
| the piece's surface between its points (168,831 / 163,044 places): mean / most | 0.396 / 6.499 mm | 0.209 / 2.933 mm | no bar named |
| welded pairs set on his surface; the head's edge point moves, mean / most | 34; 0.947 / 3.139 mm | 31; 1.026 / 3.405 mm | |
| head triangles that go (by `--alsoGo`) / left in / more by the last drop | 560 (32) / 8 / 2 | 610 (53) / 21 / 6 | |
| triangles against his surface in the piece | 10 | 6 | |

The piece: 619 points, 1,119 triangles; alone 271,452 B (pictures 98,137 + 145,197; points and triangles 26,522); 1.706 texels a mm against 4.15 asked (NOT MET, the 1024x256 tile).

Head triangles over the ear after:

| | his left | his right |
|---|---|---|
| left in by `ear_cover.py` | 0 | 0 |
| the hair's edge join | 0 | 0 |
| the hair cap | 7 triangles, 41.6 mm2 (12.0 outward), most 4.23 mm | 14 triangles, 406.1 mm2, most 5.86 mm |
| skin outside the cut | 14, 107.9 mm2 (70.3 outward) | 20, 247.8 mm2 (192.6 outward) |

Where the rest stands (MEASURED, triangle centres in the head's frame, mm): his right hair cap: 12 of the 14 behind and under the lobe (y -69..-91, z -131..-162: the nape hair over the neck skin behind the ear), 2 at the helix's upper back (y -12, -18; z -158, -162); his left hair cap: 4 at the helix's front (y -18..-36, z -89..-99), 3 behind and under the lobe. Skin outside the cut: under and in front of the lobe on both sides (y -36..-92, z -87..-121). None of it is taken out by me: the hair cap is the head's, and under the lobe a hole opens when the skin triangles go. NOT MENDED.

In the head (trial, `ear_in_head.py --grow 1`):

| | rough (the mended piece) | film (the piece of e6e18fa8, unchanged) |
|---|---|---|
| bytes before -> bound / still | 3,534,024 -> 3,692,988 (+158,964) / 3,572,204 (+38,180) | 9,947,004 -> 10,080,460 (+133,456; over 10,000,000 by 80,460) / 9,719,200 |
| draws / pictures | 4 -> 4 / 3 -> 3 | 8 -> 8 |
| points | 7,211 -> 7,253 (+42; 133 were to spare under 8,000) | 27,244 -> 27,494 |
| triangles | 12,692 -> 12,662 | |
| head triangles out / left in / head points out | 1,149 / 29 / 577 | |
| welded ear points / head edge points; read back from the file, most apart at rest and in any shape | 68 / 65; 0.0 | |
| STILL: the most a point of the hole's edge moves in one shape | 2.639 mm (mouthSmileRight) | |
| BOUND: rows / bytes; the most an ear point moves | 9,985 / 139,790 B; 4.831 mm | |
| unwelded edge to the piece, more than at rest: bound / still; at the laugh | 0.223 / 1.395 mm; 0.162 / 0.773 mm | |

The 4x4 roughness picture of the rough head is made 4x5 by `--grow` (2 texels laid in); the ear points take the TEXCOORD_1 row of the nearest kept head point.

See-through from the side (`ear_slits.py --box -175,-90,-88,30`, yaws 0, -35, 35, 14, 44, 74): the heads as they came 0 everywhere. Rough with the piece: his left 3.24 mm2 at yaw 0 (2 places, y 12.7 mm, over the ear's top front in the hair) and 6.65 mm2 at yaw 14; none at the other yaws; his right (the ear the seat sees) none at any yaw. NOT MET on his left. Film with the piece: his left 0.11 mm2 at yaw -35.

### The film piece, same measure (`proofs/vince.ears.shards.film.json`), NOT mended

| | his left | his right |
|---|---|---|
| left in by `ear_cover.py` | 4 triangles, 38.6 mm2 (29.2 outward) | 10, 95.4 (23.9) |
| the hair's edge join | 31, 240.2 (175.5) | 35, 233.3 (193.8) |
| the hair cap | 53, 166.1 (70.9) | 49, 150.3 (144.6) |

STATED: the lead's small dark slivers at the film ear's rim by the hair have the same cause. The same mend on film would change the film file his builder holds (sha256 ad0ad66d...); not done without the word.

### Sheets (drawn again, merge 4)

`proofs/vince_ears_sheet.jpg` and `proofs/vince_ears_turns.jpg`, as above (even light, the faces' owner's turns). STATED from my own look at the stills at full size: the picture holds the head in every cell. Rough with the piece, each ear at 6x: no shard across the upper part of either ear; the ear's outline against the hair is ragged (the hair cap's own triangles), with dark bits at the left ear's helix top front and a small dark triangle at the right ear's upper front rim; a skin-coloured flap of the head's own skin under the left lobe. From the seat at 3x (his right ear): the hair's edge beside the ear is ragged at rest and in both turns; at rest a faint step in the shading where the lobe meets the cheek. Whether that passes "not seen" is the lead's to say.

### Not met after B1248, rough

1. See-through on his LEFT ear from the side: 3.24 mm2 (yaw 0), 6.65 mm2 (yaw 14).
2. The hair cap's and the outside skin's triangles still over the ear (table above).
3. Texels 1.706 a mm against 4.15.
4. Triangles against his surface in the piece: 10 / 6.
5. Points over 0.6 mm from his surface: 6 / 3 (the bar is the 95th, which is met).
6. The film piece is not mended the same way; film bound trial 10,080,460 B.

### Handed again to Vince's builder

`vince_ears.rough.his.npz`, 62,046 B, sha256 755cebb88da9aaa4...: as before, with `weldToHis` (true for the 68 welded points: the head point `weld` and every head point at its place must move to the piece point's `co` and take its `no`), `goes` 1,149 head triangles, `stays` 29. `proofs/vince_ears.rough.his.json`.

## B1272 (3) (the lead, after 8:14 PM MT, Dec 5): the FILM piece cut again, on the head file of merge 4
Head: `vince-head.film.glb` of agent/tripo-heads-in-game 2a4d43b1, 9,947,004 B, sha256 c83cc874... Handed to Vince's builder at 8:23 PM MT as an attachment: `vince_ears.film.his.npz`, 148,000 B, sha256 d14501542a338526572dec5d6f453e8ec6657b9ec47d40315cbc4ef4314bdd7f (it replaces ad0ad66d...). The lines: `run_vince.sh` with B1272=1.

Made the same way as the rough piece of B1248: the head's triangles that stood over the ear's bare skin are named to go (`proofs/vince.also_go.film.json`, 40 / 49), the cut's margin is 7 mm, each welded pair is set on Brandon's surface (`--weldToHis 10`), the lap is 0.2 mm, `ear_shards.py --drop 1` once.

MEASURED (all on merge 4):
| | his left | his right |
|---|---|---|
| points of the piece file (twins at the unwrapping's seams counted) | 881 | 886 |
| to Brandon's surface, mean / 95th / most (mm), read again at 8:47 PM MT | 0.094 / 0.238 / 0.399 | 0.096 / 0.242 / 0.419 |
| the same by the bake's own count (805 / 812 points) | 0.095 / 0.239 / 0.399 | 0.097 / 0.246 / 0.419 |
| the head's triangles over the ear: hair's edge join, before -> after | 31 -> 0 | 35 -> 0 |
| the same: left in by my tool | 4 -> 0 | 10 -> 0 |
| the same: the hair cap (Vince's builder's) | 44 (76.4 mm2) | 53 (155.8 mm2) |
| the same: skin outside the cut | 0 | 23 (102.4 mm2) |
| head triangles that go (named) | 1,408 (33) | 1,488 (38) |
| see-through from the side (mm2) | 1.04 (yaw 0), 0.99 (yaw 14) | 1.31 (yaw 0), 1.63 (yaw 35), 1.70 (yaw 14) |

Piece: 1,767 points, 2,990 triangles, alone 752,020 B, texels 3.257 a mm (4.15 asked: NOT MET). Hand file: goes 2,872, stays 24, welded 104 on 95 head points; 102 head points move, mean 0.316 / most 3.199 mm.
My trial head: bound 10,071,248 B (124,244 more; 71,248 over the bound of 10,000,000, which Vince's builder carries in his bytes work by B1272 (3)), still 9,724,428 B; draws 8 -> 8; pictures 3 -> 3; points 27,244 -> 27,458; triangles 50,497 -> 50,615; read back 0.0.

NOT MET: the see-through above (the bar is none seen at 3x; whether 1.04 to 1.70 mm2 shows at 3x or 6x: UNKNOWN, the film head with this piece was not drawn by me); texels. In `proofs/`: `vince_ears.film.json`, `vince.ear_cut.film.json`, `vince.ears.shards.film.{before,after}.json`, `vince.ears.in_head.film.{bound,still}.json`, `vince.slits.vince-head.film.ears.bound.json`, `vince.hand.film.his.json`.


# The film piece's see-through on merge 4: cause and trials (8:49 to 8:57 PM MT, 5 December 2026). Nothing handed.
MEASURED cause: under head triangles named to go (left 18674, 20911; right 19083, 19084, 19149) the reduced piece's rim stands 0.3 to 1.2 mm inside the head's edge.
Trials with `ear_skirt.py` (a strip on rim edges near a read hole; near / out / down in mm), see-through left / right from the side, and the strip seen (mm2, `ear_strip_seen.py`):
| strip | see-through left | right | strip seen left | right |
|---|---|---|---|---|
| none (the piece handed, d1450154...) | 1.04 | 1.31 | - | - |
| the whole free rim | 0 | 0 | 142.9 | 236.1 |
| 2 / 2.5 / 0.4 | 0.24 | 0 | 0.9 | 42.35 |
| 2.5 / 1.2 / 0.4 | 0.21 | 0 | 0.89 | 23.79 |
| 2.5 / 1.5 / 1.0 | 0.25 | 0 | 0.87 | 23.14 |
| 3 / 2 / 1.5 | 0.28 | - | - | 32.38 |
Not handed: the strip seen on his right is far larger than the hole it closes, and Vince's builder STATED (8:49 PM MT) that he finds no see-through hole in his two film cells with the piece handed. `ear_putback.py` and `ear_untwin.py` (made for Sal after) are not yet tried on Vince.


# The film piece again, B1299 (5): strip at the read holes and twins out (9:28 to 9:34 PM MT, 5 December 2026). Handed to Vince's builder 9:34 PM MT.
`vince_ears.film.his.npz` 148,390 B sha256 c93db57b4cbdeb77b567aa7a677fc37d5dc4d3819040b55730adcd7525be9532, against merge 4's film head (c83cc874...). The piece of 8:23 PM with `ear_skirt.py --near 2.5,0.5 --out 1.0 --down 0.3` (left, right: 1 and 7 rim edges, 13 points, 16 triangles) and `ear_untwin.py --keep facing` (15 of 29 out). `ear_putback.py` finds nothing to put back (no triangle was dropped on film). The head's triangles that go (2,872) and the welds (104 on 95) are the same.
MEASURED (trial join, bound; his left / his right, mm2):
| | his left | his right |
|---|---|---|
| see-through from the side (was 1.04 / 1.31) | 0.27 | 0 |
| at 14 (was 0.99 / 1.70) | 0.26 | 0 |
| at the game's turns +30.04, +29.1 (right was 1.93, 1.98) | 0.23 | 0 |
| at -30.04, -29.1, -35, 35, 44, 74 | 0 | 0 |
| strip seen from the side | 0.85 | 9.91 |
| strip seen at +30.04 / +29.1 | 0.60 / 0.61 | 4.57 / 4.68 |
| every point to his surface, mean / 95th / most (mm) | 0.094 / 0.240 / 0.399 | 0.098 / 0.252 / 0.419 |
| drawn more than 3 mm deeper than his surface, from the side (`ear_pits.py`; with the piece of 8:23 PM 51.87 / 69.69) | 51.0 | 68.07 |
The second count's large places are in front of the ear at the sideburn (y -36 to -39: 15.71 and 12.74 left, 63.13 right) and in the hair above the left ear; not traced, UNKNOWN whether the hair cap lies deeper than his file's hair there.
Trial head 10,071,248 -> 10,075,052 B bound, draws 8 -> 8, piece 1,780 points / 2,991 triangles.
STATED from `proofs/vince_r2_film_mend_6x.jpg` (looked at 9:32 PM MT; side, rest, 6x): his right, two or three black marks in front of the ear above the tragus with the piece of 8:23 PM are not there with this one; dark hair slivers and a pale strip behind the helix's top in both. His left: no difference seen; a pale sliver at the helix's top front in both. No turned view, no laugh drawn.

# B1302 (2): the trace of the three large places of the second count (10:31 PM MT; nothing built)

Read on merge 4's film head (c83cc874...) with the piece c93db57b in my trial join (10,075,052 B), from the side at rest. Tool `ear_pit_trace.py`; json `proofs/vince.trace.film.earbox.merge4.json` (the ear's box), `proofs/vince.trace.film.sideburn.merge4.json` and `proofs/vince.pits.film.sideburn.merge4.json` (box z -110 to -55, y -60 to 0); picture `proofs/vince_film_sideburn_trace_6x_merge4.jpg`.

MEASURED, each place (in the ear's box; all three are cut by the box's front edge at z -88):
| place | where (mm) | Brandon's surface there | nearest thing shown | it lies behind his surface, median / worst | the hair cap there, median / most behind his surface | the piece there |
|---|---|---|---|---|---|---|
| his left 15.71 mm2 | y -41.9 to -36.4, z -94.0 to -88.1 | his hair, every dot | head's skin 15.32, hair cap 0.39 | 3.18 / 4.68 mm (skin) | 5.61 / 9.21 mm | none |
| his left 12.74 mm2 | y -39.6 to -31.1, z -95.7 to -91.9 | his hair, every dot | head's skin 10.60, hair cap 2.14 | 3.19 / 3.56 mm (skin) | 3.89 / 5.51 mm | none |
| his right 63.13 mm2 | y -42.9 to -29.0, z -95.3 to -88.1 | his hair, every dot | head's skin 40.85, hair cap 11.58, cap and skin mixed 10.70 | 3.78 / 6.56 mm (skin) | 4.62 / 10.25 mm | none |

The deepest mesh at each is the hair cap; the head's skin lies over it. The places are the lower end of his sideburn, in front of the ear and outside the ear's cut. With the box carried forward to z -55 they are whole: his left 109.21 mm2 (y -42.5 to -33.4, z -94.0 to -75.7; worst 6.51 mm) beside the 12.74; his right 151.83 mm2 (y -43.0 to -29.0, z -95.3 to -77.3; worst 7.26 mm).
MEASURED cause (`proofs/vince.trace.cap_against_handed_piece.merge4.json`): at the sideburn (y -46 to -10, z -100 to -80) the hair piece as I handed it lies 0.13 to 0.45 mm (mean; most 1.48) from Brandon's hair; the cap's points in the built head lie 0.55 to 4.83 mm (mean; most 6.57) from his hair and as far from my handed piece. Over the whole cap, its points within 2 mm of where the cap ends lie 3.22 mm (mean; 95th 9.78) from my handed piece, those more than 30 mm in 0.47 mm (95th 1.36). His hair stands 3.8 mm (left) and 5.3 mm (right) proud of his skin at y -40. Which step of the head's build moves the cap's edge: UNKNOWN to me (not read).
Also in the forward box, his left only, two places where Brandon's surface is his SKIN (50.21 and 18.60 mm2 at y -29 to -12, z -72 to -65) and the head's skin lies 3.0 to 3.15 mm behind it; not part of this trace.

## B1272 (4) / B1320 (1) (the lead, after 10:42 PM MT, Dec 5): the ROUGH piece a third time: the left ear's see-through and the texels

Everything here is read on merge 4's rough head (`vince-head.rough.glb`, 3,534,024 B, sha256 e9b23ff1...). The piece replaces the rough piece handed as 755cebb8. Hand file `vince_ears.rough.his.npz` 65,294 B, sha256 d5860057e43680fee94a083f6b479502bf8f45ed264828e5ea519322c294c800 (tiles 1024x640: colour 198212b1..., normal 1dc53c1b..., rough da0b397f...). The files are not in git. Run: `R3=1 sh run_vince.sh`.

### The see-through (bar: 2 mm2 a side or less; from now with the game's two turns)

MEASURED cause, his left (`proofs/vince.r3.slits_handed_piece.rough.json`): the see-through of the handed piece (3.24 mm2 from the side, 6.65 at 14 degrees, 9.68 at the turn to Sal +29.10) is not at the piece's rim: `ear_skirt.py` finds no rim edge within 2.5 mm of it. It is the hole left by five of the head's own triangles of hair and skin mixed (2005, 2011, 4554, 4569, 5416 in merge 4's rough head) that `ear_shards.py --drop` took out because they stood over the ear's skin. Brandon's surface under that hole is his hair, which the piece (his skin) does not carry and the head's cap does not reach.

Tried and not taken: putting the five back (`ear_putback.py`) gives 0 / 0 / 0.59 mm2 but lays a patch of hair and skin smeared together over the helix's front top (STATED by eye from the 6x still).

Taken: new tool `ear_plug.py`: each named head triangle is cut into small triangles (edges of 3 mm or less), every point set on Brandon's surface and 0.4 mm under it, and a small triangle kept only where all three points stand on his hair. 219 made, 97 kept, 203.8 mm2, 78 points; colour one square of 24 px (rgb 39, 26, 36: the head's cap paint within 25 mm) in a free corner of the tile (`proofs/vince.r3.plug.rough.json`). By edge length: 6 mm leaves 2.25 / 2.95 / 2.6 mm2, 4 mm leaves 0.31 / 0.42 / 0.36, 3 mm and 1.5 mm leave 0.

His right: head triangles 5709 and 5745 (skin under the lobe, not mixed) are left in again (`putBack` and `stays`; `proofs/vince.r3.lists.rough.json`); 2109 (mixed, 63.5 mm2, 3.22 mm over the ear) still goes. `ear_skirt.py --near 2.5 --out 1.2 --down 0.4`: 4 rim edges given a strip, 8 points, 8 triangles (`proofs/vince.r3.skirt.rough.json`).

| see-through mm2 (`ear_slits.py`, yaw 0 = from the side) | 0 | 14 | 44 | 74 | -35 | 35 | to Player -30.04 | to Sal +29.10 |
|---|---|---|---|---|---|---|---|---|
| his left, the piece as handed | 3.24 | 6.65 | 0 | 0 | 0 | 0 | 0 | 9.68 |
| his left, the piece now | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| his right, the piece as handed | 0 | 0 | 0 | 0 | 0 | 0 | 2.23 | 0.27 |
| his right, the piece now | 0 | 0 | 0 | 0 | 0 | 0 | 0.40 | 0 |

Bar MET by this measure on both sides in every view read (`proofs/vince.r3.slits.rough.json`). The right's 0.40 mm2 at -30.04 (y -83.9) is the hole of dropped triangle 2109; putting it back gives 0.11 mm2 and a 63.5 mm2 mixed triangle over the ear, so it stays out.

### The texels (asked 4.15 a mm; read 1.706)

MEASURED: the tile is now 1024x640 and the bake gives 2.715 texels a mm (1024x256: 1.706; 1024x512: 2.454; 1024x768: 2.944). 4.15 is NOT MET. Cause: `ear_bake.py` lays the charts side by side in one row, so the tile's WIDTH of 1024 (the head's own picture's width) is the limit: about 3.13 a mm at most at any height. For comparison, read the same way: Vince's film piece 3.257, Donnie's rough piece 2.548, the rough head's own skin beside the ears 1.139 (median 0.898), the film head's 2.147. 4.15 would take a two-row packer (not written) and a tile of about 1024x1500 (ESTIMATE; about 0.4 MB more, ESTIMATE).

### What it costs (`proofs/vince.r3.in_head.rough.json`)

| | head of merge 4 | with the piece as handed | with the piece now |
|---|---|---|---|
| bytes | 3,534,024 | 3,692,988 | 3,893,400 (+359,376) |
| draws | 4 | 4 | 4 |
| head points (bar 8,000) | 7,211 | - | 7,342 |
| head triangles | 12,692 | - | 12,769 |
| piece points / triangles | - | 619 / 1,119 | 705 / 1,224 |
| the head's pictures | 1024x1024 | 1024x1280 | 1024x1664 |

The piece's points to Brandon's surface (`proofs/vince.r3.bake.rough.json`, `vince.r3.skirt.rough.json`; bar 0.2 mean / 0.6 95th): his left 0.196 / 0.508 / most 0.745 mm, his right 0.189 / 0.458 / most 0.642 mm, the strip counted, the plug not. The plug's 78 points stand 0.4 mm under his hair by design; counted in, his left's mean is 0.237 mm (COMPUTED from the two counts), over the 0.2 bar. The 68 welded pairs read back 0.0 m apart at rest and in every shape.

### What stays (`proofs/vince.r3.shards.rough.json`, `vince.r3.pits.rough.json`, `vince.r3.pit_trace.rough.json`)

- Head triangles still over the ear: his left none left in by `ear_cover.py`, mixed 0, hair cap 7 (41.6 mm2), skin outside the cut 14 (107.9 mm2, most 7.51 mm over); his right left in 2 (121.0 mm2, 0.82 mm over: 5709 and 5745), mixed 0, hair cap 14 (406.1 mm2), skin outside the cut 20 (247.8 mm2).
- Second count (more than 3 mm behind his surface, from the side): his left 209.71 mm2 in 30 places, his right 158.6 in 33. Of the places of 5 mm2 or more: left 6 places 196.97 mm2, all the head's (hair cap 90.98, mixed 20.56, head's skin 85.43); right 7 places 142.19 mm2 (hair cap 92.99, head's skin 39.45, the PIECE 9.75: two places behind the right helix's top, y 15.7 z -137.8 5.07 mm2 and y 9.8 z -153.9 6.7 mm2, where the reduced helix's outline stands inside his). These counts include the sideburn's lower end (54.5 left / 20.95 right), which is Vince's builder's (Road A).

### The eye

`proofs/vince_r3_rough_earL_6x_turns_merge4.jpg`, `proofs/vince_r3_rough_earR_6x_turns_merge4.jpg`: each ear at 6x at rest, to the Player (-30.04 / +1.38) and to Sal (+29.10 / +1.70); columns Brandon's file, merge 4's built head, the piece as handed, the piece now. STATED from them: on the left the black openings at the helix's front top in the handed column are a hair-coloured patch in the last column; the hair's edge in front of both ears stays jagged, with a brownish band at the sideburn on the right (the head's cap and mixed triangles, not the piece).


## B1331 (5): the two places of the piece behind his right helix's top (12:35 AM MT, Dec 6)

Every number here is MEASURED on merge 4's rough head (`vince-head.rough.glb` sha256 e9b23ff1..., 3,534,024 B, 7,211 points, 12,692 triangles) with the piece laid in by `ear_in_head.py` (a trial join, not the head's builder's binding). Run: `R4=1 sh run_vince.sh` after `R3=1`.

### The cause

MEASURED with `ear_pit_trace.py`: along his right helix's top and its upper back the reduced piece's points lie on Brandon's surface but not on his OUTLINE as the eye has it from the side, and the straight edges between them cut inside his curve by up to about 1 mm. Through that thin band the eye meets the piece's own skin behind the helix, 8 to 13 mm behind his surface: 9.75 mm2 of the piece's in two places of 5.07 and 6.7 mm2.

### The mend: `ear_outline.py`

Each edge of the piece that is an outline edge from the side is split at its middle and the new point set out on Brandon's outline (three rounds); an end of such an edge is moved out too, on his left everywhere and on his right only on the helix's upper back (y 3 to 14, z -161 to -146). No welded point, no strip point and no plug point is moved. The piece: 705 -> 785 points, 1,224 -> 1,368 triangles; 10 points moved; the moved and new points stand 0.017 mm (mean) / 0.341 mm (most) from his surface (`proofs/vince.r4.outline.rough.json`). The tiles are the ones handed with a9d45479, byte for byte.

### The count (`proofs/vince.r4.pits.rough.json`, `vince.r4.pit_trace.rough.json`, `vince.r4.pit_trace_from_0.3mm2.rough.json`, `vince.r3.pit_trace_from_0.3mm2.rough.json`)

| second count (more than 3 mm behind his surface, from the side) | the piece of a9d45479 | the piece now |
|---|---|---|
| his right, all places | 158.6 mm2 in 33 | 149.33 mm2 in 32 |
| his right, the piece's, in places of 5 mm2 or more (the count the bar was set on) | 9.75 mm2 in 2 places | 0 mm2 |
| his right, the piece's, counted down to places of 0.3 mm2 | 12.23 mm2 in 6 places | 5.36 mm2 in 4 places |
| his left, all places | 209.71 mm2 in 30 | 207.2 mm2 in 26 |
| his left, the piece's, in places of 5 mm2 or more | 0 | 0 |
| his left, the piece's, counted down to places of 0.3 mm2 | 2.38 mm2 in 4 places | 0 mm2 |

Bar (0 mm2 of the piece's in that count): MET in the count as it was made, places of 5 mm2 or more. NOT 0 below that floor: on his right 2.94 mm2 at y 5.0 to 10.5, z -158.8 to -153.9 (what is left of the second place), 1.96 mm2 at y 15.7 to 16.2, z -139.1 to -133.4 (what is left of the first), 0.33 mm2 at y -6.6, z -147.7 (the helix's inner fold edge, left alone, see below) and 0.13 mm2 of a 1.07 mm2 place at y -16.7, z -165.5. Places under 0.3 mm2 were not counted on this piece (UNKNOWN; on an earlier variant single dots of 0.01 to 0.23 mm2 along the outline summed to 1.84 mm2 left and 1.35 right). What stays in places of 5 mm2 or more is the head's: left 6 places 196.97 mm2 (hair cap 90.98, cap and skin mixed 20.56, head's skin 85.43), right 5 places 130.42 mm2 (hair cap 92.99, head's skin 37.43).

### Tried and not taken (each STATED from a 6x still, the measures beside it)

- Every outline edge, the folds inside the ear too: the count fell to 0, and a dark sliver opened on the LEFT helix's inner edge. The tool now leaves an edge beyond which the piece's own surface stands less than 6 mm behind, or that looks toward the ear's middle, or that the eye does not see.
- The ends moved everywhere on his right: the piece's count in places of 0.3 mm2 or more fell to 0.33 mm2, and a dark tick, then a thin darker wedge, ran in from the RIGHT helix's top at rest and to the Player. MEASURED cause (two halves of front triangle (320, 351, 338) had turned 75 degrees from the triangle as it came, the turns adding up over the rounds). With a guard against turns of over 60 degrees from the triangle as it came the wedge still stood, fainter. So on his right the ends are moved only on the upper back, and the helix's top keeps 1.96 mm2.
- No end moved at all: no mark, and the second place stays at 5.3 mm2 (bar not met).
- A fourth round: 2.94 -> 2.82 mm2 for 136 triangles more.

### The other bars with this piece

| | bar | read |
|---|---|---|
| see-through, his left, yaws 0, -35, 35, 14, 44, 74, -30.04, 29.10 | 2 mm2 | 0 in all eight |
| see-through, his right, the same | 2 mm2 | 0 in seven, 0.40 mm2 at -30.04 (the hole of dropped triangle 2109, as before) |
| the piece's points to his surface, his left (347 points, the plug apart) | 0.2 mean / 0.6 95th | 0.175 / 0.497, most 0.745 mm |
| the same, his right (360 points) | 0.2 / 0.6 | 0.170 / 0.457, most 0.642 mm |
| texels | 2.5 a mm | 2.715 (tiles unchanged) |
| head points | 8,000 | 7,422 |
| head triangles | - | 12,913 |
| bytes | 10,000,000 (film's bound; the rough has none named) | 3,907,716 (+373,692 over merge 4's; +14,316 over the piece of a9d45479) |
| draws | 0 more | 4 -> 4 |
| welded pairs | 0 apart | 68 pairs, 0.0 apart at rest and in every shape |

THE PLUG, counted apart (B1331 (3); his left only; `proofs/vince.r4.distance.rough.json`, `vince.r4.plug_seen.rough.json`): 78 points, 97 triangles, 203.8 mm2 (bar 250 a side: MET); every point 0.394 to 0.400 mm under Brandon's hair, none above it (bar 0.2 to 0.6: MET); its mean colour in the stills against the hair within 6 mm of it (`ear_plug_seen.py`): most a channel 8.3 at rest (plug 61.2, 55.4, 59.0; hair 69.5, 56.5, 58.4), 9.3 to the Player, 11.3 to Sal (bar 12: MET by this measure; to Sal it is 0.7 inside the bar).

Head triangles still over the ear are as in the third piece (`proofs/vince.r4.shards.rough.json`): the tool does not touch the cut.

### The eye

`proofs/vince_r4_rough_earL_6x_turns_merge4.jpg`, `proofs/vince_r4_rough_earR_6x_turns_merge4.jpg`: each ear at 6x at rest, to the Player and to Sal; left column the piece of a9d45479, right column this one. STATED from them and from 12x crops of the right helix's top and upper back: the two columns read alike; no dark tick, wedge or sliver is seen at the right helix's top or on the left helix's inner edge; at 12x a faint lighter crease runs in from the right helix's top at rest. What the lead named at B1331 (4) (jagged hair edge before both ears, the brownish band, the slivers below the lobe, the pale notches) is not touched by this and stands as it stood.

### The hand-over

`vince_ears.rough.his.npz` sha256 8d6235b5943b6b1d8083ffc7fc0cd19eb5c328613b0c666de294f7f2a6e6efbe (785 points, 1,368 triangles, 68 must stand on a head point), `vince_ears.rough.his.json` (`proofs/vince.r4.hand.rough.json`), tiles colour 198212b1..., normal 1dc53c1b..., rough da0b397f... (unchanged). It replaces the hand file of a9d45479 (d5860057...). The head triangles that go and the welds are the same as in that one.

## B1278 (3): the rough hair's smeared streaks and the ticks at the hair's edge (`hair_stretch.py`)

MEASURED on merge 4's heads (Sal's on b1cb722c), `proofs/hair_stretch.<man>.<tier>.json`; a hair triangle is one whose three points have hair of Brandon's file nearest:

| | hair triangles | longest edge, median | texels a mm, least way / most way (medians by area) | area stretched over 3 to 1 | area under 0.5 texel a mm the least way |
|---|---|---|---|---|---|
| Vince rough (1024 picture) | 2,331 | 27.7 mm | 0.37 / 1.85 | 78.0 % | 69.0 % |
| Vince film (2048 picture) | 10,387 | 9.1 mm | 1.85 / 2.91 | 17.0 % | 9.5 % |
| Donnie rough (1024) | 4,012 | 22.7 mm | 0.54 / 0.92 | 11.0 % | 38.4 % |
| Sal rough (1024) | 544 | 7.6 mm | 0.41 / 1.70 | 76.8 % | 56.8 % |

The cause, in one line: on the rough head the hair cap is thinned to long triangles (Vince: 2,331 of a median 27.7 mm) whose unwrapping gives the picture unevenly, so over 78 % of Vince's hair area one texel is drawn out more than 3 to 1 (0.37 texel a mm one way, a texel 2.7 mm long, against 1.85 the other) and reads as a streak; and the hair's edge lies inside triangles that span hair and skin (Vince: 513, a median 19.1 mm long, 0.24 texel a mm the least way, a texel 4.2 mm long), so the edge is drawn in steps of that length, which are the ticks. STATED, not measured: that the streaks in the stills run the least way of each triangle (no still was traced for it). UNKNOWN to me: whether the thinning kept the finer cap's unwrapping or the rough's own was laid so; the head's builder has that step. Sal's 544 is low because his cap stands off his file's hair; his row reads only those 544.
