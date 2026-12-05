# Brandon's Tripo heads: the kinds of triangle (B972 (5)(a))

Words: MEASURED = a number a tool here printed; STATED = seen by eye in a picture named beside it; UNKNOWN = not looked at.
The three files are in the repo's draft release `tripo-heads-20261205` and never go into git. They are worked on in `/tmp/tripo`, outside the tree.
Clock readings are Mountain Time.

## Tools (this folder)

- `tripo_load.py`: the file to arrays (points, normals, unwrapping, triangles) and its three pictures, in a work folder outside the tree.
- `tripo_feat.py`: for each triangle his colour, his roughness and metal (read from his pictures at the triangle's middle in the unwrapping), its middle, its area; the points welded by place so that joined pieces can be found.
- `tripo_kinds.py --file <glb> --work <folder> --name <man> --out <folder> [--set '{...}']`: the kinds. Writes `<man>.kinds.2048.png`, `<man>.kinds.json`, `<man>.kinds.tri.npz`.
- `tripo_draw.py --work <folder> --name <man> --out <jpg> [--face [--box x0,x1,y0,y1]]`: front, his left, back, his right by the triangles' middles; top row his own colours, bottom row one colour a kind.

## What is written for each man

- `<man>.kinds.2048.png`: one grey level a kind in the file's own unwrapping, 2048 square. Row 0 is v = 0 and column 0 is u = 0, as his own three pictures lie. Bled outward 2 px.
  Grey: 0 no triangle, 28 skin, 56 hair of the head, 84 brow, 112 moustache, 140 eye, 168 lip, 196 cloth, 224 chain, 255 not told.
- `<man>.kinds.tri.npz`: array `kind`, one number a triangle in the file's own order of triangles (0 none, 1 skin, 2 hair, 3 brow, 4 moustache, 5 eye, 6 lip, 7 cloth, 8 chain, 9 not told).
- `<man>.kinds.json`: the counts by kind, the numbers used, what was found on the way (eyes' places, pieces).
- `<man>.kinds.views.jpg`, `<man>.kinds.face.jpg`, `<man>.kinds.chest.jpg`: the drawings.

## How the kinds are told (the order of the steps in `kinds_of`)

1. By his colour and roughness pictures at each triangle: dark (the largest of red, green, blue under `darkMax`) and less rough than `roughSplit` = hair-like; dark and rougher = cloth; light and not pink = white cloth, or in the upper half and on the front the white of an eye; metal over `metalLeast` or yellow = chain; pink = skin.
2. A joined metal piece whose middle colour is not yellow (the zip's teeth) goes to the cloth.
3. The two whites give the eyes' places and the distance between them; every box after is in that distance.
4. Hair-like triangles are split into pieces joined across shared points. The largest is the hair of the head. A piece in the brows' box is a brow, in the moustache's box the moustache, in an eye's box the eye. A small one elsewhere on the face goes to what lies round it. Any other piece takes the kind most triangles round it have.
5. What is still not told takes the kind most of its neighbours have, in rounds.
6. A joined piece of skin or cloth that is not the largest of its kind and is not on the face takes the kind round it.
(Added with Vince and Sal, 12:46 PM; Donnie's kinds were run again with the changed tool and came out the same triangle for triangle, MEASURED.)
A cloth of skin-like colour is told by his roughness picture where a number is given for it (`clothRoughLeast`: Vince's roll-neck, Sal's shirt). A dark piece of some size below the cloth's top is cloth whatever lies round it (Sal's tie). A hair-like piece with nothing told round it is asked again after step 5 (the hollows of Vince's ears went to skin this way).

7. Lip: skin in a box under the moustache that is redder or less rough than `lipRoughMost`; only the largest joined piece stays.
8. Light triangles in the upper half that are not on the front lie inside the head: left as not told.

## Donnie (`donnie_head_tripo_5b6fceb5.glb`), run at 12:33 PM

MEASURED: sha256 `dbde8338...0e03`, as in his list. 2,547,792 points (2,497,660 welded by place), 4,995,584 triangles. Box x -0.5 to 0.5, y 0 to 0.8528, z -0.3136 to 0.3136, in the file's units. y up, face toward +z, his left at +x.

MEASURED (`donnie.kinds.json`):

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 435,079 | 8.71% | 16.82% |
| hair of the head | 56 | 2,358,419 | 47.21% | 37.81% |
| brow | 84 | 37,934 (two pieces 18,447 and 18,778) | 0.76% | 0.44% |
| moustache | 112 | 38,518 | 0.77% | 0.44% |
| eye | 140 | 5,672 | 0.11% | 0.11% |
| lip | 168 | 14,934 | 0.30% | 0.45% |
| cloth | 196 | 2,016,748 | 40.37% | 43.07% |
| chain | 224 | 81,074 | 1.62% | 0.72% |
| not told | 255 | 7,206 | 0.14% | 0.15% |

- MEASURED: eyes at (0.0853, 0.5159, 0.2034) his left and (-0.0912, 0.5162, 0.2042) his right, 0.1765 apart.
- MEASURED: the hair of the head is one joined piece of 96.48% of all hair-like area; the brows and the moustache are pieces of their own, not joined to it or to each other.
- MEASURED: hair against the black jacket is told by his roughness picture: the hair's roughness lies near 162 to 165, the black cloth's near 212 to 214; the split is 190. Their colours are close (hair about (75, 39, 43), jacket about (42, 24, 34)).
- MEASURED: of 415 hair-like pieces not joined to the hair (31,748 triangles), 30,097 triangles went to the cloth by what lies round them (dark, less rough bits of the jacket), 9 to skin, 4 to the chain, 1,638 to not told.
- MEASURED: 19,220 metal triangles in 30 pieces that are not yellow (the zip's teeth) went to the cloth. The chain is one joined piece.
- MEASURED: the share not told is 0.14% of triangles (7,206): 5,350 light triangles and a dark piece of 1,638 joined to them, which lie inside the head behind his right eye (x about -0.05, y about 0.51, z -0.12 to 0.01), and 218 more that touch nothing told.
- STATED from `donnie.kinds.views.jpg`, `donnie.kinds.face.jpg`, `donnie.kinds.chest.jpg` beside his own colours: the hair's edge follows his drawn fringe and sideburns and its lower edge on the collar; the ears and the neck are skin; the collar's edge is the cloth's edge.

Weak, said plainly:

- The lip is the weakest kind: told by redness and roughness in a box, its lower edge is ragged and its sides reach as far as the moustache's ends (STATED from `donnie.kinds.face.jpg`).
- The eye is the white and the dark of the eye inside the whites' box; the lids are skin. The eye's edge was not checked closer than the face drawing.
- CORRECTED at 12:46 PM: the band of metal triangles in the chain's piece that runs straight across from one corner of the chain to the other is NOT under the shirt. MEASURED (for its middle part, |x| < 0.06, y > 0.08, 6,819 triangles): none of it has cloth in front of it; its colour in his colour picture is (225, 200, 196), the shirt's ((227, 201, 197) just above it); its metal in his metal picture is 201, the chain's (203), where the shirt's is 2. So it lies at the surface, wearing the shirt's colour and the chain's metal, and it cannot be told by a place under the cloth. It is left as chain. It could be told by colour (not yellow) if that is wanted. `donnie.chain_behind_cloth.png`: the chain's triangles from the front, yellow = no cloth in front, blue = cloth in front by less than 0.005 units, pink = by more (14,468 triangles, at the two corners where the chain goes behind the jacket's edge, and a few at the bottom).
- Where a zip's tooth touches the chain it stays chain.
- The stubble's dots on the cheeks and neck are skin.
- The numbers are Donnie's. Vince's and Sal's files have their own, below.

## Vince (`vince_head_tripo_e754451b.glb`), run at 12:43 PM

Numbers that differ from Donnie's (`vince.set.json`): roughSplit 113, clothRoughLeast 170, and for the lip lipY [-1.0, -0.83], lipXMost 0.44, lipRedOverGreenLeast 81, lipRoughMost 0.

MEASURED: sha256 `7c04bca4...5af6`, as in his list. 2,531,473 points (2,499,863 welded), 4,999,726 triangles. Box x -0.4725 to 0.4725, y 0 to 1.0, z -0.3545 to 0.3545.

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 886,818 | 17.74% | 27.26% |
| hair of the head | 56 | 2,066,717 | 41.34% | 30.54% |
| brow | 84 | 75,187 (two pieces 32,562 and 42,232) | 1.50% | 0.69% |
| moustache | 112 | 0 | | |
| eye | 140 | 12,833 | 0.26% | 0.24% |
| lip | 168 | 11,125 | 0.22% | 0.21% |
| cloth | 196 | 1,946,203 | 38.93% | 41.06% |
| chain | 224 | 0 | | |
| not told | 255 | 843 | 0.02% | 0.01% |

- MEASURED: eyes at (0.1137, 0.6041, 0.2126) his left and (-0.1318, 0.5995, 0.2042) his right, 0.2455 apart.
- MEASURED: his hair and his jacket are the same colour (hair about (39, 27, 38), jacket about (41, 28, 39)); they are told apart by his roughness picture alone: the hair's roughness lies 102 to 110, the jacket's 118 to 126, with a dip at 112 to 114 (19,773 dark triangles in that step against 671,109 and 395,467 at the two peaks). The split is 113. This gap is narrow.
- MEASURED: the hair of the head is one joined piece of 96.89% of the hair-like area; between it and the jacket lies the neck's skin all round (STATED from the back and side drawings).
- MEASURED: the roll-neck has a skin-like colour (about (177, 125, 110)) and is told by roughness: 242 to 251 against the skin's 80 to 103; the split is 170.
- MEASURED: 2,695 hair-like triangles (the hollows of the ears) went to skin, 11,518 to cloth.
- Weak: the lip. His lips are hardly redder than his skin (red over green 82 to 87 at the mouth against 72 to 82 round it); the lip kind is a thin band at the mouth's line. The eye as for Donnie.

## Sal (`sal_head_tripo_d1bfb1bd.glb`), run at 12:43 PM

Numbers that differ from Donnie's (`sal.set.json`): darkMax 145, roughSplit 210, clothRoughLeast 190, moustacheXMost 0 (no moustache), and for the lip lipY [-1.14, -0.92], lipRedOverGreenLeast 71, lipRoughMost 0.

MEASURED: sha256 `cafbfc00...89cc`, as in his list. 2,533,952 points (2,499,942 welded), 4,999,882 triangles. Box x -0.5 to 0.5, y 0 to 0.7091, z -0.3426 to 0.3426.

| kind | grey | triangles | share of triangles | share of area |
|---|---|---|---|---|
| skin | 28 | 1,487,397 | 29.75% | 28.60% |
| hair of the head | 56 | 930,558 | 18.61% | 7.22% |
| brow | 84 | 86,704 (two pieces 48,255 and 38,274) | 1.73% | 0.48% |
| moustache | 112 | 0 | | |
| eye | 140 | 13,818 | 0.28% | 0.14% |
| lip | 168 | 20,811 | 0.42% | 0.23% |
| cloth | 196 | 2,457,786 | 49.16% | 63.30% |
| chain | 224 | 0 | | |
| not told | 255 | 2,808 | 0.06% | 0.03% |

- MEASURED: eyes at (0.0793, 0.4929, 0.2486) his left and (-0.0839, 0.4910, 0.2489) his right, 0.1632 apart.
- MEASURED: his hair is brown (about (110, 66, 72), roughness 150 to 190); his suit is darker (about (86, 50, 69), roughness 240 to 256). The split is 210. The hair is lighter than Donnie's, so the dark line is 145.
- MEASURED: the hair of the head is one joined piece (the ring round the back from temple to temple; the crown is skin), 72.49% of the hair-like area. The rest of the hair-like area is the tie (dark red, roughness 122 to 146, like hair by the numbers): 154,461 triangles went to cloth by the rule of a dark piece below the cloth's top.
- MEASURED: the shirt is cream (about (208, 159, 136) to (230, 188, 163)), close to his skin in colour, and is told by roughness: 190 and over against the skin's 120 to 150.
- STATED from `sal.kinds.chest.jpg`: a few skin-coloured specks stay on the collar's edges and on the tie's knot; the nostrils' shadow under the nose shows as a dot of not told.
- Weak: the lip (a band at the mouth's line, the lower lip mostly). The eye as for Donnie. Light streaks in the brows were given to the brow by their neighbours.

## Donnie's hair as a piece of its own (B972 (5)(b) and (c)), run 12:49 to 1:03 PM MT

The numbers and proofs of this run are superseded by the run of 1:25 to 1:29 PM MT under B1002 (last section but one of this file names what changed); the `donnie.hair.*` files in this folder are the later run's.

The two files are outside git, in `/tmp/tripo/out/hair/` (sha256 in `donnie.hair.SHA256SUMS.txt`); they are made again from his file by the five tools below and `donnie.kinds.tri.npz`.

How it is made:
1. `tripo_hair_prep.py`: the triangles of kind 2 (hair of the head), welded by place. MEASURED: one joined piece, 2,358,419 triangles, 1,182,162 points, area 0.88833 square units, 5,919 edges on the cut, no edge shared by more than two triangles; box x -0.2445 to 0.2404, y 0.1961 to 0.8528, z -0.2805 to 0.2420; his mean roughness on it 0.638, metal 0.008, mean colour (71.9, 37.1, 41.3) of 255. His normals at points welded to one place part by 0.03 degrees at most.
2. `tripo_hair_reduce.py` (Blender): reduced by edge collapse to 240,000 triangles, then for each tier the cut's edge evened (its edges shorter than 0.006 units for film, 0.014 for rough, drawn together to their middles: the cut is a saw of his tiny triangles and the reducer does not move an edge, so without this the film tier spent 3,070 of its edges on the saw; with it 364), then reduced to the tier's count. MEASURED (`donnie.hair.reduce.json`): one piece each, no edge of more than two triangles.
3. `tripo_hair_bake.py` (Blender): unwrapped by Blender's minimum-stretch unwrapping with no seam at all (the piece is a sheet with holes, so it opens flat as one chart), packed in the unit square; his colour and his normals (his file's own normals at the points and his normal picture on top) drawn onto it by Cycles' rays from a cage 0.012 units (film) or 0.02 (rough) outside the tier inward, 16 rays to a kept texel (drawn at 4 times the kept size); then the rim: every point of the cut's edge again, 0.003 units inward along the surface's normal, one band of triangles, with the edge's own unwrapping and normals (no new chart, no seam, no bend in the light).
4. `tripo_hair_pack.py`: the rays reduced to the kept pictures and the GLB written (one mesh, one primitive, POSITION, NORMAL, TEXCOORD_0, no tangents, one material `donnie_clay_hair` with roughness 0.638, metal 0, one-sided), in the file's own frame and units.
5. `tripo_hair_check.py`, `tripo_hair_views.py`, `tripo_hair_sheet.py`: the measures and the pictures.

MEASURED (`donnie.hair.film.json`, `donnie.hair.rough.json`, `donnie.hair.check.json`; counts read back by Blender's own glTF reader as well):

| | film | rough |
|---|---|---|
| points in the file (after unwrapping and rim) | 11,295 | 1,906 |
| triangles (of them the rim) | 22,228 (728) | 3,691 (242) |
| charts; seam edges | 2 (one large, one scrap that hangs by a point); 0 | 2 (the same); 0 |
| share of the square the charts fill; any triangle over another | 78.0%; none (drawn 0.7802 against summed 0.7798) | 78.2%; none (0.7816 against 0.7813) |
| stretch by area at the 5th, 50th, 95th hundredth (1 = mean) | 0.46, 0.79, 2.19 | 0.41, 0.80, 2.30 |
| points to his nearest point: mean, 99th hundredth, most (mm at 529.262 to a unit) | 0.19, 0.46, 1.34 | 0.44, 1.38, 2.61 |
| the cut's loops (points) | 328, 30, 3, 3 | 113, 8 |
| pictures | 1024 colour JPEG 94,599 bytes and 1024 normal JPEG 496,718 bytes, inside the GLB | none inside; 512 colour and normal beside it as files |
| GLB bytes (points and triangles alone) | 1,087,684 (494,811) | 84,336 (83,140) |
| rays inside the chart that found no hair | 0.27% | 0.82% |
| rays that met a side of his hair turned away (not meaned in) | 1.33% | 0.58% |
| kept texels held to the most tilt of 70 degrees | 0.09% | 0.39% |
| texels more than 30 degrees off the middle of their eight neighbours: mean of 16 rays against one ray a texel | 0.85% against 2.02% | 4.40% against 8.83% |
| normal JPEG against the PNG, degrees, mean and 99th hundredth | 1.89, 6.99 | 2.61, 8.28 |

Budgets, STATED by Donnie's head builder at 12:50 PM: film at most 13,000 points after seams, one draw, pictures at most 1024, under 1.5 MB with pictures; rough at most 2,600 points and 3,800 triangles, no draw and no pictures of its own, few large charts in the unit square. The old hair's budget was 10,895 points for film; this film tier is 400 over that and 1,705 under his.

The second loop (30 points on film) is a hole at the hair's lower edge on his left, middle (0.216, 0.212, -0.084); the two loops of 3 points are single missing triangles.

`donnie.hair.views.jpg` (rows front, side, back; columns the sheet's panels from copies in /tmp/ref, his file whole, his file's hair cut out, film, rough; 1.5 px a mm, 340 by 400 mm, eye line on the middle row; lamp 35 degrees up and 30 degrees left of the camera in every view; a side of the hair seen from inside is drawn as the ground). STATED from the picture: the three hair columns show the same outline and the same strands at this size; the rough tier shows a thin dark upright line inside the opening in the front view; small dark scraps of the lower edge show along the collar line in all three; the file's hair is maroon and the sheet's is brown; the sheet's profile draws larger than his file at the same millimetres to the pixel.
`donnie.hair.pictures.jpg`: the film tier's colour and normal pictures and the rough tier's, each drawn at 512. STATED from it: outside the chart the fill shows light streaks in places: the cut's outermost texels carry his skin's or his shirt's colour there (the kinds' border runs a little past the hair), so light specks can show at the hair's edge.

UNKNOWN: how either tier draws in the game (no game build was made); how three.js' own tangents (none are in the file) agree with the tangents the normals were drawn in; whether the one-sided material shows a gap from below the fringe.

## What B1002 changed in the hair tools (1:06 to 1:26 PM MT)

`tripo_hair_all.sh <work> <name> <out> [film triangles] [rough triangles] [below y] [underTo y] [mm to a unit]` runs one man from the arrays to the two files. Built into the tools for every man:

1. `tripo_hair_prep.py`, the edge pulled in off the skin's and shirt's colour: a triangle of the hair on the cut whose colour is lighter than a line set by the hair's own colour (the hair's middle luminance plus 2.5 times the step from the middle to the 99th hundredth) is taken off, round after round, until none is left on the cut. Then, if asked, a plane (`--below`), the under-turn of the strand tips (`--underTo`: triangles at the cut, below that height, whose normal points toward the upright axis), and the largest joined piece. `<name>.hair.kept.npz` says which of the file's triangles are in the piece; `<name>.hair.prep.json` has the counts.
2. `tripo_hair_reduce.py`, triangles the reducer folded over: a triangle whose own normal stands against the normal of the 240,000-triangle hair nearest its middle is mended by turning one of its edges, else taken out and its hole filled; holes of at most 8 edges are filled; an edge of more than two triangles loses its smallest; groups hanging by one point are dropped; the winding is made one. Counts in `<name>.hair.reduce.json`.
3. `tripo_hair_bake.py` and `tripo_hair_pack.py`: the tangents the normals were drawn in (Blender's MikkTSpace, one a point) are written as TANGENT into the film file and as `ta` into both npz files.
4. `tripo_hair_views.py --sideFaces right` and `tripo_hair_sheet.py --panels <file>` for a man whose head builder has no panels.json.

## Vince's hair as a piece of its own, run 1:23 to 1:26 PM MT

`sh tripo_hair_all.sh /tmp/tripo vince /tmp/tripo/out/hair 10600 3450 -1e9 0.46 477`. No plane (his hair's lowest point is y 0.364, his head builder's collar cut y 0.216 to 0.340, STATED by him).

MEASURED (`vince.hair.prep.json`, `vince.hair.reduce.json`, `vince.hair.film.json`, `vince.hair.rough.json`, `vince.hair.check.json`):

| | film | rough |
|---|---|---|
| points in the file (after unwrapping and rim) | 5,578 | 1,867 |
| triangles (of them the rim) | 10,973 (362) | 3,638 (188) |
| charts; seam edges; loops of the cut | 1; 0; 1 (181 points) | 1; 0; 1 (94 points) |
| share of the square the chart fills (drawn against summed) | 78.5% (0.7850 against 0.7846) | 79.2% (0.7923 against 0.7919) |
| stretch by area at the 5th, 50th, 95th hundredth | 0.74, 0.96, 1.43 | 0.65, 0.90, 1.67 |
| points to his nearest point: mean, 99th hundredth, most (mm at 477 to a unit) | 0.19, 0.44, 0.60 | 0.33, 0.96, 1.71 |
| folded over by the reducer, before and after the mend | 18, 3 | 19, 3 |
| GLB bytes (points and triangles alone) | 839,392 with TANGENT and the two 1024 pictures (333,588) | 82,764 (81,572) |
| texels more than 30 degrees off the middle of their eight neighbours: mean of 16 rays against one ray | 0.04% against 0.12% | 0.48% against 1.69% |
| sha256 | fd7663e3cc1d0ed243103c8200549284d1f301dfea83c10a876dce1a97298e86 | 650d80d4581c8b203c798877d18f7e8d52c67bc63e132ea368efb230005518da |

Prep: 2,066,717 triangles of kind 2; light line 49.7 (hair's luminance 31.2 at the middle, 38.6 at the 99th hundredth); 5,140 triangles pulled off the edge in 10 rounds; 316 of the under-turn; 3 in scraps; the piece 2,061,258 triangles, one loop.

Material `vince_clay_hair`, roughness 0.4183 (the mean of his file's roughness picture over the hair), metal 0, one-sided. His head builder's own names are `clay_head` and, for the old hair, `clay_hair`: the name is a word in `tripo_hair_pack.py` and his to change.

Budget: the film tier was built at 10,600 triangles so that it stands at his old shell's count (5,615 points, STATED by him), because a piece at 13,000 points does not fit his film bar of 30,000 points. Whether the piece takes the shell's place is the lead's to rule.

`vince.hair.views.jpg`: rows front, side, back; columns the sheet (copies of F2 and P2), his file's hair cut out, film, rough. The sheet's panel numbers are in `vince.hair.panels.json` and were MEASURED by the hair's builder from the eye marks, not by his head builder. STATED from the picture: the three hair columns show the same outline and the same strands; his file's hair is violet-black where the sheet's is black; in the front view of both tiers a thin line runs round the opening down to the nape (the turned-in rim and the lower edge seen from in front, with no head inside); the rough tier's front view shows one small dark speck inside the opening on the picture's left; light specks stand at the tips of the sideburns in all three.

UNKNOWN: how either tier draws in the game; how it sits on his reduced head.

## Donnie's hair piece again under B1002, run 1:25 to 1:29 PM MT (this takes the place of the 1:03 run above)

`sh tripo_hair_all.sh /tmp/tripo donnie /tmp/tripo/out/hair 21500 3250 0.212 0.275 529.262`. The plane y 0.212 is agreed with his head builder (his own collar plane y 0.1882 drops nothing of the hair; he set his piece to the hair's line, STATED by him at 1:08 PM). The rough tier's own triangles were lowered from 3,450 to 3,250 because the under-turn cut made the cut's edge, and so the rim, twice as long.

MEASURED (`donnie.hair.prep.json`, `.reduce.json`, `.film.json`, `.rough.json`, `.check.json`, `.lower_edge.json`):

| | film | rough |
|---|---|---|
| points in the file (after unwrapping and rim) | 11,490 | 2,011 |
| triangles (of them the rim) | 22,462 (1,040) | 3,770 (508) |
| charts; seam edges; loops of the cut (points) | 1; 0; 516 and 4 | 1; 0; 254 |
| share of the square the chart fills (drawn against summed) | 78.1% (0.7810 against 0.7807) | 78.9% (0.7893 against 0.7889) |
| stretch by area at the 5th, 50th, 95th hundredth | 0.38, 0.72, 2.67 | 0.21, 0.51, 3.81 |
| points to his nearest point: mean, 99th hundredth, most (mm) | 0.19, 0.46, 1.37 | 0.44, 1.57, 3.66 |
| folded over by the reducer, before and after the mend | 69, 6 | 76, 22 |
| GLB bytes (points and triangles alone) | 1,224,340 with TANGENT and the two 1024 pictures (686,296) | 88,164 (86,972) |
| rays inside the chart that found no hair | 0.26% | 0.82% |
| rays that met a side of his hair turned away | 0.80% | 0.21% |
| texels more than 30 degrees off the middle of their eight neighbours: mean of 16 rays against one ray | 1.21% against 2.64% | 3.59% against 8.64% |
| sha256 | 656cf03909ade5754e3b8e8c1f54a23f3c606025bc88ef5f37f7eeb228917e95 | 2e2c430e4e786fde4e83219e5c6c28195a2fba600070f91cb0ba7c355932c596 |

Prep: 2,358,419 triangles of kind 2; light line 61.9 (hair's luminance 48.7 at the middle, 54.0 at the 99th hundredth); 7,546 triangles pulled off the edge in 9 rounds; 10,649 below the plane; 33,004 of the under-turn; 8,169 in scraps; the piece 2,299,051 triangles, one loop of 7,653 points.

The rough tier's dark upright line inside the opening, cause MEASURED on the 1:03 mesh: one tall thin triangle at the back's middle groove (middle (-0.003, 0.323, -0.256), y 0.261 to 0.370) whose own normal stood against his hair's nearest normal (dot -0.92): the reducer had folded it over, and from in front its wrong side showed. STATED from `donnie.hair.views.jpg`: no upright line stands inside the opening of the rough tier's front view now.

The dark scraps along the collar line. STATED from the picture: in the column of his file's hair cut out they no longer show between the two side locks (two small bits stay at the foot of each lock). In the film and rough columns a thin wavy dark line still runs between the locks at that height. MEASURED (`donnie.hair.lower_edge.json`): behind the head's middle and below y 0.26 the film tier has 315 triangles of the turned-in rim and 228 of the hair whose own normal faces the front; the rough tier's counts are in the same file. So the line in the tiers is the rim, with what the reducer left of the under-turn. It is seen only where no head stands inside; whether the neck and collar hide it on his reduced head is UNKNOWN.

STATED from the pictures, further: the rough tier shows a field of small dots on the crown in its side and back views (the film tier does not); cause not yet named. In `donnie.hair.pictures.jpg` the light streaks outside the chart are fewer than at 1:03; light patches stay at two places on the film's edge, and one small light speck stands inside the rough tier's chart.

UNKNOWN: how either tier draws in the game; whether the one-sided material shows a gap from below the fringe. Both are his head builder's to draw (B1002 (3)).

## Sal's hair as a piece of its own, run 1:30 to 1:32 PM MT

`sh tripo_hair_all.sh /tmp/tripo sal /tmp/tripo/out/hair 10000 1600 -1e9 -1e9 535`. No plane and no under-turn cut. The tiers' sizes are the hair builder's own first guess (his hair is a band round the back of a bald head, 0.144 square units against Donnie's 0.860): film 10,000 triangles, rough 1,600, before the rim.

MEASURED (`sal.hair.prep.json`, `sal.hair.reduce.json`, `sal.hair.film.json`, `sal.hair.rough.json`, `sal.hair.check.json`):

| | film | rough |
|---|---|---|
| points in the file (after unwrapping and rim) | 5,294 | 934 |
| triangles (of them the rim) | 10,390 (392) | 1,776 (180) |
| charts; seam edges; loops of the cut | 1; 0; 1 (196 points) | 1; 0; 1 (90 points) |
| share of the square the chart fills (drawn against summed); the chart's box | 16.9% (0.1692 against 0.1689); u 0 to 0.275, v 0 to 1 | 17.5% (0.1754 against 0.1751); u 0 to 0.281, v 0 to 1 |
| stretch by area at the 5th, 50th, 95th hundredth | 0.88, 0.98, 1.17 | 0.85, 0.99, 1.21 |
| points to his nearest point: mean, 99th hundredth, most (mm at 535 to a unit) | 0.12, 0.28, 0.83 | 0.24, 0.68, 1.01 |
| folded over by the reducer, before and after the mend | 22, 3 | 11, 0 |
| GLB bytes (points and triangles alone) | 585,608 with TANGENT and the two 1024 pictures (316,454) | 41,728 (40,544) |
| texels more than 30 degrees off the middle of their eight neighbours: mean of 16 rays against one ray | 0.11% against 0.33% | 1.73% against 4.55% |
| sha256 | b68a89e2f498eed01def00267a051557ce835e79cb7fc424896fabd2a4d3c3ce | 6b53c21663a529bfd3512bc559f52766cf88e2872da87d98788b7bb12ee0ba58 |

Prep: 930,558 triangles of kind 2; light line 114.8 (hair's luminance 79.0 at the middle, 93.4 at the 99th hundredth); 4 triangles pulled off the edge in 2 rounds; the piece 930,554 triangles, one loop of 3,567 points.

The band unwraps with no seam as one tall strip, so the chart stands in the left 28% of the square and the rest of the picture is fill. Texels to a square unit of hair are still more than Donnie's (about 1.2 million against 0.95 million at 1024). A head builder who joins it into his atlas takes the chart's box alone.

Material `sal_clay_hair`, roughness 0.6637 (the mean of his file's roughness picture over the hair), metal 0, one-sided.

`sal.hair.views.jpg`: rows front, side, back; columns the sheet (copies of F1 and P1), his file's hair cut out, film, rough. The sheet's profile faces right, so the side view is drawn from his right (`--sideFaces right`). The sheet's panel numbers are in `sal.hair.panels.json`, MEASURED by the hair's builder from the eye marks, the profile's eye column by eye. STATED from the picture: the three hair columns show the same outline and the same strands in all three views; his file's hair is rose-brown where the sheet's is grey-brown; in the front view of the rough tier a thin dark line runs across the opening from one side tuft to the other, and fainter bits of the same in the film tier (the turned-in rim of the band's upper edge seen from in front with no head inside).

UNKNOWN: how either tier draws in the game; how it sits on his reduced head.

## B1017 and B1021: the three pieces again, the head builders' rooms, the dots, the pages (run 1:37 to 1:45 PM MT; this takes the place of the three runs above)

What changed in the tools:

- `tripo_hair_reduce.py`, the test for a folded triangle is stricter. Before, a triangle counted as folded when its own normal stood against his file's normal at the nearest place to its middle. Now it also counts when its own normal, dotted with the mean of his file's normals at its middle and at its three corners, is under 0.1. Cause, MEASURED on Vince's rough tier of 1:26: triangle 833 at the back (middle -0.098, 0.684, -0.337; y 0.652 to 0.708; area 0.000138 square units) had its own normal (-0.71, -0.34, +0.62) facing the front while the normals at its three points faced back (z -0.78, -0.30, -0.96); it lay folded inside a groove, and the old test let it by because the nearest place to its middle was the groove's wall (dot +0.53). Seen from the front with no head inside it drew as the dark speck at px 178 to 183, 230 to 239 of the rough front view. In the new rough front view that place holds background only (MEASURED: every pixel of the 22 x 26 px box about it is within one level of the background, least 41, middle 42, the same as in the still of his file).
- `tripo_hair_pack.py --foot <texels>` and the tenth word of `tripo_hair_all.sh`: the kept normal of a texel is the mean of the rays over foot x foot texels about its middle, not over its own texel alone. Used for Donnie's rough tier only (2 texels). The ninth word of `tripo_hair_all.sh` is the least edge on the rough cut's edge (0.014 units unless said).
- `tripo_hair_page.py`: writes `<man>.hair.PAGE.md` (B1017 (5)) and copies the cut's loop of each tier beside it as `<man>.hair.<tier>.edge.npy`.

The runs:

```
sh tripo_hair_all.sh /tmp/tripo vince  /tmp/tripo/out/hair 10600 2500 -1e9 0.46 477
sh tripo_hair_all.sh /tmp/tripo donnie /tmp/tripo/out/hair 20300 2500 0.212 0.275 529.262 0.02 2
sh tripo_hair_all.sh /tmp/tripo sal    /tmp/tripo/out/hair 10000 1600 -1e9 -1e9 535
```

MEASURED, from each man's `.film.json`, `.rough.json`, `.check.json`, `.reduce.json` beside this record:

| | Vince film | Vince rough | Donnie film | Donnie rough | Sal film | Sal rough |
|---|---|---|---|---|---|---|
| points in the file | 5,578 | 1,385 | 10,882 | 1,531 | 5,294 | 934 |
| triangles (of them the rim) | 10,973 (362) | 2,678 (180) | 21,258 (1,016) | 2,861 (398) | 10,390 (392) | 1,776 (180) |
| the head builder's room, STATED by him | 5,578 fits | 1,500 points, 2,750 triangles | 11,000 points | 1,600 points, 3,800 triangles | fits | fits |
| charts; loops of the cut (points) | 1; 181 | 1; 90 | 1; 499, 5, 4 | 1; 199 | 1; 196 | 1; 90 |
| GLB bytes | 839,476 | 61,580 | 1,193,540 | 67,352 | 587,280 | 41,728 |
| points to his surface, mean / most, mm | 0.19 / 0.60 | 0.39 / 1.71 | 0.19 / 1.37 | 0.51 / 4.47 | 0.12 / 0.83 | 0.24 / 1.01 |
| stretch by area, 5th / middle / 95th | 0.74 / 0.96 / 1.43 | 0.55 / 0.81 / 1.99 | 0.38 / 0.73 / 2.65 | 0.46 / 0.77 / 2.50 | 0.88 / 0.98 / 1.17 | 0.85 / 0.99 / 1.21 |
| folded triangles found / left after the mend | 21 / 3 | 19 / 5 | 89 / 14 | 102 / 22 | 28 / 3 | 13 / 1 |
| dots in the normals, in 100 (see below) | 0.04 | 0.57 | 1.19 | 0.20 | 0.10 | 1.70 |

The sha256 of every file are in each man's `PAGE.md` and `SHA256SUMS.txt`.

What the longer edge costs Donnie (B1021 (2)): the cut at the collar line and behind the under-turned strip made the rough tier's edge 199 points where the first piece's was 121, so the rim is 398 triangles where it was 242. In his head builder's room of 1,600 points that is 78 points more spent on the rim's second ring, which is about 156 of the hair's own triangles (a point holds about two), and 156 triangles more of rim. The rough tier's own hair is 2,463 triangles in this cut. On film the edge is 508 points where the first piece's was 364: 144 points, about 288 of the hair's own triangles.

Donnie's film tier, the two small loops: the cut walks as three loops, the edge itself (499 points) and two small ones at the lower edge, of 5 points at about (0.169, 0.240, -0.176), 0.5 mm across, and of 4 points at about (-0.188, 0.257, -0.103), 3 mm across. The hole-filling step (holes of at most 8 edges) did not close them. UNKNOWN whether they are holes or places where the edge touches itself at a point; they carry 18 of the 1,016 rim triangles. Not mended in this run.

The dots on the crown of Donnie's rough tier (B1021 (4)). The count used here is `lone()` in `tripo_hair_pack.py`: for each kept texel whose 3 x 3 lies inside the chart, the angle of its normal against the per-channel middle of its eight neighbours; the share over 30 degrees. This is the hair's builder's count; the head builder's own tool was asked for at 1:44 PM MT and not yet run on these pictures, so the two numbers are not yet one. MEASURED by this count on the rough piece of the 1:36 probe (same cut, old fold test, 1,601 points):

| the rough normal picture | all | crown (y over 0.74) | the rest |
|---|---|---|---|
| 512 px, one texel's rays a texel (as before) | 3.67 | 12.83 | 2.73 |
| 1024 px, one texel's rays a texel | 2.04 | 9.70 | 1.26 |
| 512 px, rays of 1.5 x 1.5 texels | 0.99 | 3.32 | 0.75 |
| 512 px, rays of 2 x 2 texels | 0.10 | 0.15 | 0.10 |
| 512 px, rays of 3 x 3 texels | 0.01 | | |

Texels to a mm (5th / middle / 95th hundredth over the triangles): Donnie rough 0.44 / 0.68 / 1.86 over all and 0.43 / 0.50 / 0.69 over the top fifth by height; Donnie film 1.14 / 1.57 / 3.01; Vince rough 0.87 / 1.02 / 1.40. The cause as measured: one chart with no seam gives the crown about half a texel to a mm at 512 px, the strands' ridges there are narrower than a texel, so neighbouring texels take their normals from opposite walls of a ridge. A wider footprint takes them out by this count; a larger picture takes out only part. The piece of this run is drawn with 2 x 2 texels and reads 0.20 in 100 over all (the bar: under 5). The cost: softer strands on the rough tier. STATED from `donnie.hair.views.jpg` and a 1.5 times crop of the crown: no lone light or dark texels seen on the rough crown in front or back view; the strands there are broader and softer than the film tier's. If the head builder draws the rough normals again from his own surface into his own atlas, this mend is not in his picture and has to be made in his bake.

STATED from the three `views.jpg`: each still holds the three hair columns with the same outline in every view. Vince: the dark speck is not seen in the rough front view. Donnie: the upright dark line is not seen; the thin wavy dark line at the lower back edge, seen from in front with no head inside, is in both tiers (B1021 (1): judged on the head, not cut here). Sal: the thin line across the opening in the rough front view is as before.

UNKNOWN: how any tier draws in the game or on its reduced head; whether the sideburns' tips pass B1017 (4)'s count (it is read on the head builder's still from the seat, not here); what the head builder's dots count reads on these pictures.

## B1042: Sal's piece not kept; a tool to lay a piece on a head builder's own scalp (2:06 to 2:12 PM MT)

STATED by the lead (B1042 (3)): Sal's head builder tried the 1:46 PM set at about 2:02 PM MT and did not keep it. Turned 42 degrees either way the crown splits into an island with 15 to 25 px of skin through it from the seat at 3x; patches of 20 to 40 px above and behind the ear from the side; a jagged open edge at the nape. Cause stated by him: the rigid shell against his fitted scalp, -5.40 mm at the 5th hundredth to +5.98 at the 95th. Sal's own hair stays. `sal.hair.PAGE.md` now carries this and his head's origin as he stated it.

The cause is in the piece's make and holds for all three men: the piece is the outside of the hair as it stands in the Tripo file, with no scalp under it, in the file's frame. One scale and one origin put it on another head rigidly.

`tripo_hair_fit.py` (new): moves the points of a piece so that it follows a scalp given as `co` and `tri`. The edge points within `--pull` mm of the scalp (the hairline) are laid on it; that move is carried into the piece as a harmonic field; wherever the scalp then comes nearer than `--gap` mm the points are pushed out along the scalp's normal, the push spread over `--reach` mm; the rim's second ring moves with its edge points; normals and tangents turn with the surface. Points, triangles, unwrapping and order do not change, so the pictures stand. It writes `<stem>.fit.npz`, `<stem>.fit.glb` and `<stem>.fit.json` with the distances before and after.

MEASURED so far: the tool's mechanics only, on a made-up scalp (an ellipsoid fitted to Vince's hair with a ripple, which is not a head): the laid edge ends 0.0 mm from it, no point of the piece under it, none short of its gap; the GLB written holds the same POSITION, NORMAL and TANGENT as the npz. That says the tool runs and does what its steps say; it says nothing of a real head.

UNKNOWN: what it does on Vince's or Donnie's scalp. Both head builders were asked at 2:08 PM MT for their scalp (skin with no hair, `co` and `tri`), its frame and the gap they want; nothing has come yet. Corrected here: the rim's second ring stands 0.003 units under the edge, which is 1.4 mm on Vince and 1.6 mm on Donnie, not the 3 mm written in those two messages.

## B1055 (2): the footprint of Donnie's rough normals, dots and relief together (2:13 to 2:16 PM MT)

Vince's head builder's trial (STATED by him 2:13 PM MT) did not keep the piece on Vince; the first cause he gave is relief, read as the mean step of luma in the hair. So the same reading was taken here, on the stills of `tripo_hair_views.py` (the piece alone, this bench's light, the piece's own normal picture and tangents): the mean absolute step of luma between neighbouring pixels, both inside the hair (the drawn pixels, three px in from the outline), across and down.

MEASURED, front / side / back:

| | the Tripo file's hair | film tier | rough tier |
|---|---|---|---|
| Vince | 2.945 / 7.789 / 4.451 | 3.116 / 7.906 / 4.526 | 3.242 / 7.537 / 4.732 |
| Donnie (rough with 2 x 2 texels, as sent 1:44) | 3.609 / 3.095 / 3.631 | 3.328 / 2.963 / 3.421 | 2.340 / 2.284 / 2.441 |

Donnie's rough piece (1,531 points, 2,861 triangles; npz 38900209..., glb 990caae1..., neither changes) with its normal picture drawn three ways. Dots: `lone()`'s count, share of texels over 30 degrees off the middle of their eight neighbours, in 100; crown is y over 0.74 in the file's frame.

| the texel's normal is the mean of the rays over | dots, all | dots, crown | dots, the rest | relief front / side / back | sha256 of the normal PNG |
|---|---|---|---|---|---|
| 1 texel | 4.88 | 11.93 | 3.43 | 2.904 / 2.717 / 3.008 | 61ceefa087ce95c4dde543ca4395feb0738ed5b5a752d94d7ab0e1b31c7ad883 |
| 1.5 x 1.5 texels | 1.59 | 4.31 | 1.04 | 2.587 / 2.493 / 2.715 | baafc8b75cdbae81eda339c8c4eb8a70deaf12b6f205df34cc5c8952cd3bc6dd |
| 2 x 2 texels | 0.20 | 0.56 | 0.15 | 2.340 / 2.284 / 2.441 | 4f36372c59306fbd448a9ed2a1304f929844490693038088fbf1ece50234201c |

The 2 x 2 run gave the same bytes as the picture sent at 1:44 (the run repeats). Read plainly: each step of the dots' mend costs relief; the one-texel picture is a fifth under the file's reading, the 2 x 2 picture a third under. Against the bar "under 5 in 100" over the rough hair, the one-texel picture passes by 0.12 and has the most relief, but its crown, where the dots were seen, reads 11.93; the 1.5 picture is the first that is under 5 on the crown too. All three pictures went to Donnie's head builder at 2:16 PM MT as attachments.

UNKNOWN: what his own count reads on any of the three; how any of them draws on his head.

## B1055 (1) and B1057: Vince's second trial, the file's strands drawn into HIS unwrapping (2:19 to 2:27 PM MT)

Vince's builder did not keep the 1:43 piece (his reading: the mean step of luma in the hair under his own shell's at 6 of 6; skin patches of 5 and 4 px on the rough head against a 2 px bar). The lead ruled a second trial: no new cut; the Tripo file's normal strands drawn into his own hair's place and atlas, one picture a tier.

What he sent (2:19): `vince_head_hair_place.film.npz` (sha256 b4fdcdb8..., 5,989 points, 10,779 triangles) and `.rough.npz` (0f3ddd5c..., 1,438 points, 2,314 triangles); keys `co`, `no`, `uv`, `tri`, atlas 1024 x 1024; his frame, to the file's by co / 0.477 + (0, 0.6083, 0.1558). STATED by him: his file has no TANGENT; three.js makes the frame at each pixel from the surface's and the uv's slopes and the interpolated normal, tangent along +u, bitangent toward the picture's top; not MikkTSpace.

The tool: `tripo_hair_redraw.py` (new). In Blender, 16 rays a texel from his surface along his normals to the file's full hair, the hit's normal kept in the file's frame; in plain python each ray's normal is written in the frame above by the triangle it lies in, meaned to the texel, the lean held to 85 degrees in the picture's own numbers, alpha 255 on the texels his hair triangles cover and on a ring of 4 px filled from the nearest drawn texel. `--frame mikk` writes Blender's tangent frame instead. `tripo_hair_redraw_back.py` reads a picture back as the page would; `tripo_hair_step.py` is the luma reading used since Report 21, now a file.

MEASURED (jsons `vince.hair.redraw.film.json`, `.rough.json`; sheet `vince.hair.redraw.views.jpg`: the file, his film mesh, his rough mesh; front, side, back):

| | film | rough |
|---|---|---|
| picture's sha256 | 38936e42ce87e2f9803e89929c570e293ab22b4e4300cca9d48f4c8ddd29f617 | d65ec3b45b37c5c29bddad176dcaa2ce730f959cd52d4d5e7d9b45ad53853500 |
| texels his hair triangles cover / with a ray of their own / ring | 239,264 / 235,756 / 20,481 | 156,639 / 153,677 / 18,457 |
| share of his atlas | 22.8 in 100 | 14.9 in 100 |
| texels a mm, 5th / middle / 95th by area | 0.44 / 1.13 / 1.64 | 0.29 / 0.81 / 1.52 |
| read back against the rays, degrees: middle / 95th / 99th; over 10 degrees | 0.22 / 2.92 / 8.80; 0.81 in 100 | 0.27 / 7.73 / 20.75; 3.45 in 100 |
| dots, on the normals read back in the file's frame | 0.72 in 100 | 1.05 in 100 |
| dots counted on the picture's own numbers (takes the frame's jump between triangles for a dot; not offered as the count) | 1.93 | 5.54 |
| held to the most lean | 0.10 in 100 | 0.40 in 100 |
| his triangles whose winding opposes their normals (rays in them) | 28 (2,146) | 13 (13,520) |
| mean step of luma, front / side / back (the file: 2.945 / 7.789 / 4.451) | 3.890 / 7.174 / 4.630 | 4.416 / 6.190 / 4.649 |

Limits, said to him: the luma reading is from Blender stills drawn with a twin picture of the same rays in Blender's own tangent frame; the pictures sent, in three.js's frame, have not been seen on a page by me. The first pack held the lean to 70 degrees as the pieces' own pictures do; in three.js's frame the two slopes are neither square nor of one length, so that held 4.98 in 100 of the rough texels (read back: 4.80 in 100 over 10 degrees); at 85 it is 0.40 (3.45). Where the rough tier's remaining texels over 10 degrees lie: UNKNOWN, not looked at (a texel that straddles two triangles holds a mean of two frames). The front reading stands over the file's on both tiers; why: UNKNOWN (his place reaches to 14.85 / 12.91 mm from the file's hair at the sideburns' tails, which my stills of the file do not hold).

Sent to him at 2:27 with the sheet. His skin without hair came at 2:24 (film c8cccc30..., rough e884831c...; open under the crown, STATED by him); by B1057 (4) the fit is run only if his second pair shows skin over 2 px through the piece. Not run.

## The fit on Donnie's real scalp (B1055 (4)), 2:21 PM MT

Donnie's builder sent his skin with no hair attached in the file's frame (`donnie_head_skin_no_hair.film.npz` 13,424 points / 26,772 triangles, 1,221 marked under the hair; `.rough.npz` 4,078 / 8,081, 599 marked). STATED by him: under the file's hair his skin is sunk 0.8 mm for each mm from the hair's edge, less 0.5, up to 5.0 mm; gap 1.5 mm; he does not wait for a fitted piece and takes one only if his 42-degree stills show skin through.

`tripo_hair_fit.py --mm 529.262 --gap 1.5 --freeBelow 0.28`, MEASURED (jsons `donnie.hair.fit.film.json`, `.rough.json`):

| | film before | film after | rough before | rough after |
|---|---|---|---|---|
| piece points under his skin | 95 | 0 | 25 | 0 |
| piece points nearer than the gap | 65 | 0 | 5 | 0 |
| edge points laid on his skin, of the edge's | - | 247 of 508 | - | 72 of 199 |
| laid edge to his skin, mm, 5th / middle / 95th | -2.06 / 0.37 / 5.12 | 0.00 at most | -2.84 / 0.54 / 5.80 | 0.00 at most |
| points moved, mm, 5th / middle / 95th / most | - | 0.13 / 0.49 / 2.25 / 7.29 | - | 0.18 / 0.61 / 2.37 / 7.52 |
| triangles turned over by the move | - | 7 | - | 0 |
| his under-hair skin points against the piece, mm, 5th / middle / 95th (my reading, nearest point) | -5.51 / -4.64 / -0.61 | -5.69 / -4.49 / -0.49 | -8.33 / -5.38 / -0.55 | -8.42 / -5.03 / -0.14 |
| of them outside the piece / by over 1 mm / most | 34 / 2 / 1.70 mm | 29 / 4 / 1.78 mm | 20 / 3 / 3.72 mm | 27 / 7 / 3.29 mm |

Read plainly: his skin under the hair already lies about 5 mm inside the unfitted piece (my reading agrees with his -5.51 / -4.65 on film), so the fit's work is at the edge: the piece's points that lay under his skin or inside the gap, and the edge laid down. The fitted film piece has 7 triangles turned over by the move, which is a fault of the fit as it stands; the fitted files are not sent unless he asks. The count of his skin points outside the piece by my nearest-point reading does not fall with the fit (it is taken against the rim's normals at the edge and is coarse there). The tool's own "skin points outside the piece" (250 before, 306 after, to 24.9 mm) takes in skin not marked under the hair (ears, brow, neck) and is not a count of skin showing through.

## What the builders answered on Donnie's rough pictures (2:21 PM MT) and the lead's word (B1057)

- STATED by Donnie's builder: his dots tool was a /tmp script never committed; my `lone()` count stands as the one count (the lead: B1057 (2)). He does not redraw rough normals: his `hair_in.py` lays my colour and normal pictures into his rough atlas unturned, my square at side 0.385224 of his 1024, that is 394 px for my 512. What that smaller drawing does to dots and relief: UNKNOWN, not measured.
- The lead's word (B1057 (1)): the bar is read on the crown as well as over all the rough hair; the 1.5 x 1.5 picture is the one (1.59 over all, 4.31 on the crown; relief 2.587 / 2.493 / 2.715 against the file's 3.609 / 3.095 / 3.631); the relief's cost stays open as a difference.
- B1057 (3), the crown given about twice its texels inside the same 512 chart: not started (see Report 22).

## B1057 (3): the crown given about twice its texels inside the same 512 chart (2:30 to 2:34 PM MT)

One trial, as ruled. Donnie's rough piece (1,531 points, 2,861 triangles, one chart, 512 x 512) with points and triangles unmoved and only the uv changed: `tripo_hair_crown.py --warp` makes the stretch of the chart the crown lies in 1.414 times as long along u (0.521 to 0.890) and along v (0.465 to 0.798) and shortens the rest (to 0.758 along u, 0.794 along v). The crown is every point over y 0.74 in the file's frame (364 points, 723 triangles). Both rows below are drawn by `tripo_hair_redraw.py --frame mikk --foot 1.5` (16 rays a texel, Blender's tangent frame, as the piece's own pictures) so that they are one tool's rows; the first is the control with the uv as it stands. Dots by `tripo_hair_crown.py --dots`; relief by `tripo_hair_step.py` on the stills of `tripo_hair_views.py`.

| uv | mean over | crown's texels | dots, all | dots, crown | dots, rest | relief front / side / back | texels a mm 5th / middle / 95th |
|---|---|---|---|---|---|---|---|
| as it stands (control) | 1.5 x 1.5 | 31,557 | 1.60 | 4.27 | 1.06 | 2.553 / 2.461 / 2.691 | 0.62 / 0.82 / 1.47 |
| crown stretched | 1.5 x 1.5 | 60,586 | 1.64 | 3.14 | 1.00 | 2.734 / 2.505 / 2.844 | 0.65 / 0.92 / 1.28 |
| crown stretched | 1 texel | 60,586 | 4.76 | 8.14 | 3.32 | 2.954 / 2.699 / 3.058 | the same |

The file's hair: 3.609 / 3.095 / 3.631. The control stands within 0.04 of the 1.5 row drawn by the piece's own tool (1.59 / 4.31 / 1.04; 2.587 / 2.493 / 2.715), so the two tools read alike here.

Read plainly: at 1.5 x 1.5 the stretched crown reads 3.14 in 100 against 4.27 and the relief rises by 0.18 / 0.04 / 0.15; the dots over all do not fall (1.64 against 1.60). The crown's texels are 1.92 times the control's; the chart's covered texels rise from 192,731 to 206,088 (the square is better filled). At 1 texel the stretched crown is still over the bar (8.14). The stills are front, side and back: none looks down on the crown, so the relief reading does not say what the crown itself gained; that is UNKNOWN.

Not built: a rough piece file with this uv. It would be a new npz and glb (the same points and triangles; new uv, new tangents, both pictures drawn again), and Donnie's builder would lay the new pictures in. Sheet `donnie.hair.crown.views.jpg` (the file, the control, the stretched crown); pictures `donnie.hair.crown.pictures.jpg` (control left, stretched right).

## B1068 (1): Donnie's rough hair drawn straight into HIS rough atlas; the 394 px lay-in beside it (2:43 to 2:51 PM MT)

The lead's worry: the 1.5 footprint was taken on rows at 512; laid in at 394 px a strand of 1.5 texels becomes about 1.15 of his. Ruled: draw straight into his atlas at his texel size, 1.5 of HIS texels, no laying in or resampling after; one row of the lay-in as it stands beside it.

His file, read (not written) from origin/agent/head-donnie at dc6730dd by `tripo_hair_place.py` (new), MEASURED (`donnie.hair.inhisatlas.place.json`): the `head` primitive carries NO TANGENT; material donnie_clay_face, doubleSided true; atlas 1024 x 1024; the hair is _PART over 5: 1,531 points, 2,861 triangles, my rough piece in the same order (within 0.025 mm with his move taken off); his square side 0.385224, corner [0.001724, 0.583755] (found from the file, the same as he stated). STATED by him at 2:45: the page lights the rough hair by the frame the shader makes from the slopes, normalScale [1, -1], flipY false, mipmaps on.

So the picture laid in until now (drawn for Blender's tangents on my own uv) is read by the page in another frame. Both rows below are read the same way by `tripo_hair_redraw_back.py` (rewritten): the picture put through the shader's frame at each texel centre to normals in the file's frame; dots counted on those (crown: triangles whose points' mean y is over 0.74); relief from stills of `tripo_hair_views.py --space object` (new switch), lit by those read-back normals, his file's colour picture under both.

| picture in his atlas | dots, all | dots, crown | dots, rest | relief front / side / back | against the rays' own normals, degrees: middle / 95th; over 10 degrees |
|---|---|---|---|---|---|
| the lay-in as it stands in dc6730dd (my 512 picture at 1.5, brought to 394 px by his `hair_in.py`) | 1.28 | 2.63 | 1.00 | 2.170 / 1.942 / 2.221 | 5.74 / 20.51; 26.22 in 100 |
| drawn straight in, 1.5 x 1.5 of his texels (sent) | 1.75 | 3.58 | 1.37 | 2.240 / 2.145 / 2.320 | 2.03 / 12.43; 8.79 in 100 |
| drawn straight in, 1.25 x 1.25 (not sent) | 3.63 | 8.24 | 2.67 | 2.383 / 2.262 / 2.477 | 2.11 / 10.58; 5.84 in 100 |
| the rays' own means, one texel of his (no picture made) | 6.22 | 13.65 | 4.66 | - | - |

The file's hair: 3.609 / 3.095 / 3.631. His texels a mm on the hair: 0.48 / 0.63 / 1.13 (5th / middle / 95th by area).

Read plainly: the lay-in was NOT over the dots bar (the bringing down to 394 px means again, so its dots fell, not rose); what was wrong with it is the frame, a middle of 5.74 degrees off the rays' normals against 2.03. The straight drawing at 1.5 is under 5 at both places and has 0.07 / 0.20 / 0.10 more relief than the lay-in; at 1.25 the crown is over the bar (8.24), so 1.5 stands and B1068 (2)'s larger share for the crown is not called for. Against the 512 rows the relief is lower (2.553 / 2.461 / 2.691 for the 512 control): his 394 px hold fewer texels a mm. Both rows stay under the file's; that difference stays open.

Sent to Donnie's builder at 2:51: `donnie_hair_normal_in_his_atlas.rough.png`, sha256 a60639892d59221106fb29356fd8980135d810c1dd1926dd09d2151cc9cf6f07, 289,839 bytes, RGBA 1024 x 1024, alpha 255 on 119,512 texels (114,527 under his hair triangles, a ring of 4 px), none of them on a triangle of his that is not hair (MEASURED). Sheet `donnie.hair.inhisatlas.views.jpg`: the file; the lay-in; the straight drawing. UNSEEN on a page by me.

Limit of the reading: the stills are Blender's, lit by normals I computed from the picture with the shader's formula as I understand it (three.js getTangentFrame; green up with normalScale y -1); the page itself has not drawn them. Mipmaps are not modelled.

## B1068 (6): what draws the thin wavy line under the front of the rough rows

MEASURED on the delivered rough piece's front still (`/tmp` views of 1:45): the line lies between the side locks 149 to 163 mm under the eye line, 2 px thick in the middle (5 at most), 329 pixels. A plain z-buffer of the piece in the same camera gives the nearest triangle at each of them: 302 a rim triangle facing the camera, 23 a body triangle facing the camera, 3 facing away, 1 none. So it is the turned-in rim of the piece's lower edge at the back (1.6 mm deep), seen from the front through the open inside where the still has no head or neck. It is geometry: not the alpha's edge (the piece has no alpha) and not the normal picture's border, so drawing into his atlas does not remove it. On the page the material is double-sided, so the inside of the back hair is drawn there too; how the line reads on his head is his still's to say.

Also MEASURED in my own pieces: triangles whose winding opposes their normals: rough 209 (199 of the 398 rim triangles, 10 body triangles, 258 mm2 in all), film 519 (508 of 1,016 rim, 11 body, 4.9 mm2). Double-sided, the page turns the normal inward on them. Not mended.

## B1068 (5): the 7 turned triangles of the fit on Donnie's film piece: tried, NOT mended

The 7 (MEASURED): thin triangles near the edge, 1.6 to 7.5 mm2 with heights of 0.4 to 1.5 mm, their points moved 0.03 to 5.7 mm; five have two or three edge points. Tried in `tripo_hair_fit.py --mend 1` (off unless asked): the moves of their points and neighbours meaned, edge points laid again, then the three points of each still-turned triangle given one move. Result: 7 came to 2 by the tenth round and stayed at 2 to the sixtieth, and 7 points went under the scalp, the laid edge up to 4.05 mm off it. Worse than unmended on what the fit is for, so it is not the default. Also tried without the mend: the edge's pull reach 6 and 3 mm (6 and 7 turned), the gap's ramp 12 mm (6 turned). The rough piece's fit has none turned. The fitted film piece as it stands: 7 of 21,258 triangles turned, none under the scalp, none short of the gap.

## B1081 (1): body triangles whose winding opposed their normals, re-wound in the pieces (2:57 to 3:03 PM MT)

`tripo_hair_rewind.py` (new, numpy only): a triangle is opposed when the normal its winding gives points against the mean of its three points' normals. In the body (the triangles before `trianglesBeforeTheRim`) each opposed triangle has its second and third points changed over. No point, normal, tangent or uv is touched; the glb is the same file with only its index bytes changed. `tripo_hair_winding_test.py` (new): a made-up shell first, then the six pieces by name.

MEASURED (`<name>.hair.<tier>.rewind.json`, each with the triangles' numbers, their points before and after, and the sha256 before and after; `hair.winding.test.json`, the test's run on the pieces as they now stand, PASSED):

| piece | opposed in the body, before | after | area re-wound, mm2 | rim's triangles opposed (not changed) | edges two triangles run the same way, before | after |
|---|---|---|---|---|---|---|
| Donnie rough | 10 | 0 | 258.5 | 199 of 398 | 0 | 28 |
| Donnie film | 11 | 0 | 4.9 | 508 of 1,016 | 6 | 37 |
| Vince rough | 4 | 0 | 7.7 | 90 of 180 | 0 | 10 |
| Vince film | 3 | 0 | 1.9 | 181 of 362 | 0 | 9 |
| Sal film | 1 | 0 | 0.7 | 196 of 392 | 0 | 3 |
| Sal rough | 0 | 0 | none; the file is not changed | 90 of 180 | 0 | 0 |

Read back for each changed piece, MEASURED: the glb's triangles are the npz's; every other key of the npz and every other view of the glb is byte for byte what it was; the triangles are the same sets of three points.

The rim's opposed half, named: the rim is the strip turned in under the cut edge, two triangles to each edge point. MEASURED on Donnie's rough: each point of its second ring carries its edge point's normal exactly; STATED: so one triangle of each pair reads against its normals and the other does not. Left as it is.

How narrowly the test decides, MEASURED after the re-winding: re-wound triangles whose winding's normal still stands more than 60 degrees from the mean of their points' normals: Donnie rough 8 of 10 (least 30, most 89 degrees); Donnie film 8 of 11 (least 24, most 89 degrees); Vince rough 0 of 4 (least 38, most 58 degrees); Vince film 2 of 3 (least 50, most 85 degrees); Sal film 0 of 1 (least 44, most 44 degrees). These span creases where the three points' normals part from each other; the re-winding puts them on the side of the mean, by a small margin in those.

The last two columns, MEASURED, are the cost: before, the triangles of each piece agreed with their neighbours about which side is the front across every edge (all but 6 on Donnie's film). The opposed ones were triangles the reducer left folded over under normals that point outward. Re-wound, each shows its front to the side its normals point to and so disagrees with its neighbours across those edges. STATED: a page draws each triangle on its own, so I know of no effect there; whether a tool of a head builder that walks the surface for one winding minds is UNKNOWN.

On my stills (Donnie, the same camera and lamp, the file's own column the same at every pixel in both runs), pixels that differ by more than 8 of 255 between the piece before and re-wound: rough front 5, side 33, back 0; film 0, 0, 0. The two large rough triangles (109 and 41 mm2, above the forehead) are not the nearest surface in the front view.

New sha256 are in `<name>.hair.SHA256SUMS.txt` and the three pages. The pieces before are kept at `/tmp/tripo/out/hair_b1081_before/`. Not done: the fitted pieces of 2:21 (unsent) are of the old winding; Donnie's rough hair as it stands inside his head's file carries the old winding until his builder changes the 10 triangles there (the points do not change, so the picture a6063989 stands).

## B1081 (2): the thin wavy line: one trial with the rim of the back's lower edge left out

Choice: the rim is cut off, not closed against the scalp. Closing needs new points laid on his scalp, which changes the points' numbers his builder pastes by, and the fit to his scalp is not taken. Here: the rim's triangles whose middle lies behind z -0.02 in the file's frame (10.6 mm behind its origin; the front of the eye is at +0.2268) are left out of the triangle list (`tripo_hair_rewind.py --cutRimBehind -0.02`). Their points stay in the file unused, so no number changes. Rough: 308 of 398 rim triangles left out, 153 points unused. Film: 682 of 1,016, 340 unused. A trial: the pieces are at `/tmp/tripo/hair/rw/donnie_hair.<tier>.norim.{glb,npz}`, not delivered.

`tripo_hair_seen.py` (new): a plain z-buffer in the views tool's front camera; the line is the still's pixels 149 to 163 mm under the eye line, columns 135 to 395, luma under 30 (ground 46). The 329 and 302 of 2:52 PM were counted by a rule that was not kept in a file; this rule gives 340 and 312 on the same still.

MEASURED (`donnie.hair.rim.trial.json`, `donnie.hair.rim.trial.jpg` the band at 3x, `donnie.hair.rim.trial.views.jpg` the rough piece whole, re-wound above, trial below):

| front still | line pixels | nearest a rim triangle facing the camera | a body triangle facing it | facing away | none |
|---|---|---|---|---|---|
| rough, before | 340 | 312 | 27 | 0 | 1 |
| rough, re-wound | 340 | 312 | 27 | 0 | 1 |
| rough, trial | 17 | 0 | 17 | 0 | 0 |
| film, before | 453 | 440 | 10 | 1 | 2 |
| film, trial | 9 | 0 | 9 | 0 | 0 |

Over the whole front picture, pixels whose nearest triangle is of the rim and faces the camera: rough 1,732 before, 538 in the trial (688 and 0 inside the band); film 1,904 and 338 (982 and 0). The ones left (35 triangles on rough) lie in front of z -0.02, along the hairline at the temples and forehead, from 100 mm above the eye line to 33 mm under it: the front edge's own rim, seen from outside, not through the open inside.

What stays on the line: 17 pixels (rough) and 9 (film) of body triangles facing the camera, which is what the reducer left of the under-turn.

The cost, MEASURED on the stills, pixels that differ by more than 8 of 255 between re-wound and trial: rough front 1,147, side 161, back 21; film 1,442, 235, 28. UNKNOWN: how the back's lower edge reads with no turn-in from behind and below at the seat, and whether any of this is seen at all once the head and neck stand inside (my stills hold the hair alone; on the page the material is double-sided, so the inside of the back hair is drawn there whatever the rim does).

## B1093: the rim behind z -0.02 left out of the delivered pieces (3:07 to 3:11 PM MT)

STATED by the lead (B1093 (1)), having looked at the two trial pictures (not blind, no score): from the front the wavy line is gone in the trial on both tiers but for a few scraps; side and back read the same in his eye. The trial's cut becomes the delivered Donnie piece on both tiers. (3): the same count on Vince's and Sal's pieces, cut the same way only where the count shows a line. (4): the 17 and 9 pixels of body triangles on Donnie's line stay.

`tripo_hair_seen.py` now holds the z-buffer as `seen()` and counts apart the rim's triangles that face the front camera with their middle behind z -0.02 of the file's frame: the rim seen through the open inside. `tripo_hair_rim_test.py` (new, beside the winding's): a made-up piece first, then on the six pieces 0 such pixels in the whole front picture, and on Donnie 0 pixels of any rim triangle facing the camera in the band 149 to 163 mm under his eye line. `tripo_hair_rewind.py --cutRimBehind` now lists the numbers and the points of the triangles it leaves out.

MEASURED before the cut (front camera, 510 x 600, 1.5 px a mm; `hair.rim.cut.json`, `donnie.hair.rim.trial.json`). In Donnie's band of rows the other two men read 0, because their lower edges stand higher, so the count is over the whole picture:

| piece | pixels with a rim triangle facing the camera nearest, its middle behind z -0.02 | their rows, mm under the eye line (5th, middle, 95th hundredth) | the fullest row, px | after the cut |
|---|---|---|---|---|
| Donnie rough | 1,194 (688 of them in his band) | -6.7, 151.3, 160.7 | 48 | 0 |
| Donnie film | 1,566 (982 in his band) | -3.8, 152.0, 161.3 | 65 | 0 |
| Vince rough | 920 | 21.3, 95.3, 115.3 | 125 | 0 |
| Vince film | 895 | 21.1, 97.3, 115.3 | 137 | 0 |
| Sal rough | 951 | -48.0, 31.3, 54.0 | 77 | 0 |
| Sal film | 697 | -34.0, 47.3, 54.0 | 54 | 0 |

STATED from the stills of 1:45 PM: Vince's front views show a dark line running round under the hair where the back's lower edge is, on both tiers; Sal's show a line across the top of the opening (plain on rough, faint on film) and a fainter one under it. So the count shows a line on all four, and all four are cut the same way. On Vince and Sal the edge runs on round the head past z -0.02, so the rim simply ends where the edge crosses that z on each side.

MEASURED, the pieces as they now stand in `/tmp/tripo/out/hair/` (both tests PASSED on them: `hair.winding.test.json`, `hair.rim.test.json`):

| piece | rim triangles left out | of | triangles now | points (not changed) | points left unused | lowest unused point's number |
|---|---|---|---|---|---|---|
| Donnie film | 682 | 1,016 | 20,576 | 10,882 | 340 | 10,374 |
| Donnie rough | 308 | 398 | 2,553 | 1,531 | 153 | 1,332 |
| Vince film | 186 | 362 | 10,787 | 5,578 | 92 | 5,397 |
| Vince rough | 96 | 180 | 2,582 | 1,385 | 47 | 1,295 |
| Sal film | 220 | 392 | 10,170 | 5,294 | 108 | 5,110 |
| Sal rough | 96 | 180 | 1,680 | 934 | 45 | 855 |

In every piece the body's triangles keep their numbers and are the same sets of points as before; every unused point is a point of the rim's second ring, numbered after every point of the body; the unwrapping's box over the points in use is what it was. The npz and glb of each hold the same points, normals, uv, tangents (film) and triangles (read back), and Blender's glTF importer opens all six.

A thing a builder must know, MEASURED: Blender's glTF importer does not bring in the unused points (Donnie film 10,542 of 10,882 points arrive, rough 1,378 of 1,531). Read that way the kept points of the rim's second ring get new numbers; the body's points keep theirs. The npz holds all the points.

What is left of the rim facing the front camera, in front of z -0.02 (the front hairline's own, seen from outside; counted, not tested): Donnie rough 538 px, film 338; Vince rough 474, film 385; Sal rough 481, film 513.

The cost on the stills (pixels differing by more than 8 of 255, before the cut against after; `vince_sal.hair.rim.cut.jpg` the four front views side by side): Vince rough front 791, side 195, back 232; Vince film 802, 309, 235; Sal rough front 600, back 0; Sal film 470, back 82. Sal's side is not compared: the 1:45 PM side still was drawn with other side arguments (the file's own column differs between the two runs). STATED: on Vince's back and side stills, before and after side by side, I see no difference at this size. UNKNOWN for all three men: how the back's lower edge reads from behind and below at the seat with the head and neck inside; it is the head builders' to draw (B1093 (2)).

Sal: B1042 (3) had his piece not kept and no more work on it; this cut is on B1093 (3)'s word. The pieces before this are at `/tmp/tripo/out/hair_b1093_before/` (re-wound, rim whole) and `/tmp/tripo/out/hair_b1081_before/` (as of 1:45 PM). The unsent fitted pieces of 2:21 PM are of neither.

## B1096: the unused points taken out; the rim's ends on Vince and Sal; the fit made again (3:16 to 3:20 PM MT)

(1) Asked at 3:16 PM: does your tool or the page's loader drop the points no triangle uses. Both builders answered at 3:18 PM, STATED by them: NO on both (Donnie's `fit.py` keeps every point of the npz in its order; Vince's reader takes accessors whole; three.js GLTFLoader takes each accessor whole; neither re-ran it today). The lead's condition for writing the pieces again (a yes, or no answer by 3:25) is therefore NOT met by its letter. Both builders asked for the points out all the same, because unused points count against their points bars (Donnie: 30,000 film, 8,000 rough, film tight; Vince: rough at 7,986 of 8,000 with his own shell), and Donnie's builder asked for them sent. They are written and sent on that asking; the pieces of 3:12 PM stand whole at `/tmp/tripo/out/hair_b1096_before/` and in the builders' hands.

`tripo_hair_compact.py` takes out the points no triangle uses and keeps the others in their order. MEASURED, read back from the written files:

| piece | points before | taken out | points now | triangles | first point whose number changes | points whose number changes |
|---|---|---|---|---|---|---|
| Donnie film | 10,882 | 340 | 10,542 | 20,576 | 10,374 | 168 |
| Donnie rough | 1,531 | 153 | 1,378 | 2,553 | 1,332 | 46 |
| Vince film | 5,578 | 92 | 5,486 | 10,787 | 5,397 | 89 |
| Vince rough | 1,385 | 47 | 1,338 | 2,582 | 1,295 | 43 |
| Sal film | 5,294 | 108 | 5,186 | 10,170 | 5,110 | 76 |
| Sal rough | 934 | 45 | 889 | 1,680 | 855 | 34 |

In all six: every triangle holds the same places, normals and uv as before (compared triangle by triangle); the body's triangles are the same numbers; no point is unused; glb and npz hold the same points and triangles; the glb's lengths agree; Blender's glTF importer now brings in every point (10,542; 1,378; 5,486; 1,338; 5,186; 889). Both tests run again on these files: `tripo_hair_winding_test.py` PASSED (0 opposed body triangles in six), `tripo_hair_rim_test.py` PASSED (0 pixels with a rim triangle behind z -0.02 facing the front camera nearest, in six). The old number of every point whose number changed: `<name>.hair.<tier>.compact.json`. sha256 in the pages and `<name>.hair.SHA256SUMS.txt`.

(2) Where the kept rim ends (the edge point shared by a kept rim triangle and one left out), MEASURED, `vince_sal.hair.rim.ends.json`; crops 3x of the side stills before and after, `vince_sal.hair.rim.ends.jpg`. Vince has two ends (one a side, at the lock by the ear, 40 to 43 mm under the eye line); Sal has four (one a side by the ear, 3 to 9 mm over the eye line; one a side on the upper edge, 58 to 65 mm over it). The end point stands from 7.5 mm in front of the line (Sal rough, his right ear) to 6.3 mm behind it (Vince rough, his left), because a triangle is kept or left out by its middle. Pixels of the 40 x 40 mm crop that differ by more than 8 of 255, before to after:

| end | film | rough |
|---|---|---|
| Vince, his left, at the ear | 78 | 44 |
| Vince, his right, at the ear | 0 | 6 |
| Sal, his left, at the ear | 2 | 0 |
| Sal, his left, upper edge | 28 | 54 |
| Sal, his right, at the ear | 32 | 25 |
| Sal, his right, upper edge | 0 | 0 |

What the crops show, read by eye and not measured: on Sal's left upper edge a thin dark line stands over the hair across the whole crop before the cut and stops in mid-air at the end point after it (both tiers). On Vince's left a thin lighter line along the lock's rear edge is there before and not after. At the other ends I see no line that stops. No head is in these stills: what the stopped line looks like against a scalp is UNKNOWN.

(3) The fit of 2:21 PM made again on the pieces above (same arguments; `donnie.hair.fit.<tier>.json` are now these runs; files at `/tmp/tripo/hair/dfit4/`, UNSENT). MEASURED: rough 1,378 points, 72 of 199 edge points laid on the scalp, 0 points under the scalp after (25 before), 0 triangles turned over, 0 body triangles opposed to their normals; film 10,542 points, 247 of 508 edge points laid, 0 points under the scalp after (95 before), 7 triangles turned over by the move and 7 body triangles opposed to their normals after (1678, 1753, 2266, 3928, 8862, 9513, 16794; 12.43 mm2), standing as named in B1081 (3). Against the run of 2:21 PM the fit's numbers differ only here: scalp points outside the piece, rough 183 before and 197 after then, 178 and 196 now (over 1 mm: 173 and 174 then, 170 and 172 now), film unchanged (250 and 306); rough normals turned at the 95th point in a hundred 4.31 degrees then, 4.32 now. sha256: film glb a903dd28c3a52416ccc6911e1134cbd8b9c16939e687d4c6da1003d262a30881, npz 4c4d4e4de9f265beb570a7da23d224203d35a7b39e80b8f248abbc382e213feb; rough glb aadffdf8cc93329ed46a9f5ed9f1c6939e4dd8e77ef9196bafcf774c753d9ac7, npz 5aec0f6dbcfb8f1a3ab4fcbeccd837c6829303d7fc122f8ef21b1c9617a012a3.

(4) The back's lower edge from behind and below on a head: no still has come yet (Donnie's builder: after his rebuild). UNKNOWN.

`tripo_hair_views.py` has two new options, `--only side` (that view alone) and `--skip his` (that column not drawn); the stills it drew before are not changed by them.

## B1111 (4): the compact pieces laid by my fit on the builders' own head files, drawn by me (3:24 to 3:36 PM MT)

The hair builder's reading, not the builders' proof. Head files read from the branches by `gh api` raw: Donnie's at 3a9782c5 (`pipeline/heads/donnie/tripo/donnie-head.{film,rough}.glb`, sha256 2e557e6b... film as his json says), Vince's at 8a3f09d3 (`pipeline/heads/vince/tripo/built/vince-head.{film,rough}.glb`, 73ba2210... film, 4f501e90... rough as his json says). Nothing of theirs is in this branch; the copies are in `/tmp/tripo/hair/b1111/`.

How (`on_head/prep.py`, `on_head/weld.py`, `tripo_hair_fit.py`, `tripo_hair_on_head.py`, `on_head/hair_numbers.py`, `on_head/sheet.py`; the four in `on_head/` are kept as they ran, with their `/tmp` paths):
- The frame from my file to each head, `hair.on_head.frames.json`. Donnie: least squares of his film hair mesh on my piece of 1:45 PM, point for point: 0.529262 m a unit, left over 0.000015 mm at most (MEASURED), so the hair in his head file at 3a9782c5 IS my piece of 1:45 PM (old winding, whole rim), film and rough (rough checked: 0.000014 mm at most). Vince: his own rule in `fit_head.py put_piece` (origin 0, 0.6083, 0.2166 - 0.029/0.477; 0.477 m a unit).
- The scalp for the fit: the head's mesh without the builder's own shell (Donnie film: his `head` mesh, the hair being a node of its own; Donnie rough and Vince: the triangles with no point of `_PART` 6), points at one place made one. MEASURED: on Donnie's film scalp left unwelded the same fit turns 70 triangles and moves a point 41.74 mm; welded it gives the numbers of 2:21 PM and 3:19 PM to the last figure.
- Vince's head has no skin under his own shell: without the shell the skin ends in open edges at the hairline (497 film, 361 rough open edges in all), and the middle distance from my piece to any skin is 36 to 41 mm. My fit as it stood took the far inside of his face for a scalp over the piece: with the first of the two rules below alone it still moved points up to 133.95 mm on film and 134.16 mm on rough and turned 809 and 180 triangles (MEASURED, on the first pass's scalp, which had lost the brows too: 607 and 425 open edges). With neither rule I read about 156 mm on the screen and kept no file of it (STATED). Two options were added to `tripo_hair_fit.py` for a head like that, both off unless asked: `--openScalp 1` (a point whose nearest place on the scalp is on an open edge has no scalp under it) and `--underReach <mm>` (skin farther than that is another part of the head). Vince's fits here: `--openScalp 1 --underReach 15`. Donnie's: as at 2:21 PM.
- Drawn by `tripo_hair_on_head.py`: Blender's glTF importer brings in the head file with its own materials and shapes at rest; the builder's shell is made unseen (Donnie film: the node not drawn; the others: its triangles found by their middles, 2,861, 11,130 and 2,571, each found, and given a see-through material); my fitted piece with its colour picture and no normal picture; the proof lamp of my views tool, not the game's. Five views of 510 x 600 px: from behind and below (orthographic, looking forward and 35 degrees up at the back's lower edge), his left side, the front, and from the seat (1.22 m from the head's root, 400 mm of height at that distance, the camera 0.01 m under the eye line for Donnie and 0.085 m for Vince as their seat cameras stand to their aims) with the head turned 40 degrees to his left and to his right about the upright line through its root's origin (STATED: my choice of line; the lamp turns with the camera). A second picture a view tells which side of which triangle is the nearest hair.

Sheets: `donnie.hair.on_head.jpg`, `vince.hair.on_head.jpg`; the back's lower edge at 2x: `donnie.hair.on_head.under.jpg`, `vince.hair.on_head.under.jpg`. Numbers: `hair.on_head.numbers.json`, `hair.on_head.pixels.json`. All MEASURED:

| | Donnie film | Donnie rough | Vince film | Vince rough |
|---|---|---|---|---|
| edge points laid on the scalp | 247 of 508 | 72 of 199 | 180 of 181 | 86 of 90 |
| points under the scalp, before / after the fit | 95 / 0 | 25 / 0 | 141 / 2 | 51 / 0 |
| points short of the 1.5 mm gap after | 0 | 0 | 5 | 0 |
| triangles turned over by the fit | 7 | 0 | 54 | 21 |
| body triangles whose winding opposes their normals after | 7 (12.43 mm2) | 0 | 10 (45.86 mm2) | 10 (72.37 mm2) |
| points moved by the fit, mm (5th, middle, 95th in 100, most) | 0.13, 0.49, 2.25, 7.29 | 0.18, 0.61, 2.37, 7.52 | 0.79, 2.18, 4.11, 16.43 | 0.69, 2.49, 4.66, 15.34 |
| my piece before the fit to the builder's shell, mm | 0, 0, 0, 0 | 0, 0, 0, 0 | 0.05, 0.61, 2.48, 6.48 | 0.11, 1.22, 4.33, 8.03 |
| my fitted body points to the builder's shell, mm | 0.02, 0.23, 1.40, 7.12 | 0.03, 0.32, 1.58, 5.93 | 0.10, 1.19, 3.93, 13.49 | 0.08, 1.51, 5.07, 12.67 |
| the builder's shell's points to my fitted body, mm | 0.02, 0.25, 1.78, 5.32 | 0.03, 0.38, 2.24, 7.20 | 0.14, 1.35, 6.69, 22.91 | 0.13, 1.70, 8.39, 25.14 |
| of them over 10 mm from my body | 0 | 0 | 82 | 51 |

Pixels where the nearest hair is the body seen from inside (the rim seen from inside in brackets), of 306,000 a view:

| view | Donnie film | Donnie rough | Vince film | Vince rough |
|---|---|---|---|---|
| from behind and below | 1,114 (0) | 1,039 (0) | 177 (0) | 540 (0) |
| his left side | 47 (1) | 78 (0) | 169 (6) | 428 (12) |
| front | 3,471 (0) | 3,106 (0) | 808 (0) | 1,882 (11) |
| seat, head 40 degrees to his left | 924 (1) | 861 (0) | 692 (0) | 1,689 (2) |
| seat, head 40 degrees to his right | 1,000 (1) | 989 (0) | 686 (0) | 2,824 (2) |

What the stills show, read by eye and not measured:
- Donnie, from behind and below, both tiers: the back's lower edge is the body's own edge against the neck, with no rim there (0 rim pixels); the neck under it lies in the hair's shadow; I see no line apart from the edge itself. At both ends of that edge, where the side locks hang, the inside of the body is seen and is drawn dark. From the front and from the seat the inside of the body shows at the tips of the long side locks, both sides, and nowhere else that I see.
- Vince, from behind and below, both tiers: the neck's skin stops short of my piece's lower edge in dark three-cornered gaps (the skin's own open edge, where his shell joined it); through one of them on film a grey round thing inside the head is seen, which I take for an eyeball or the mouth's inside. From the front, the side and the seat: dark gaps at the hairline by the temple and before the ear where neither his skin nor my piece covers, larger on rough; the inside of the body shows along the front hairline.

UNKNOWN still: how the page draws the inside of the body (one side or two); the look in the game's light and with the normal pictures; whether the 24 px of room on rough at rest seen by Donnie's builder are this edge (his stills have not come).

## B1126: how the page draws the inside of the hair; the same sheet for Sal (3:41 to 3:47 PM MT)

(1) One-sided or two-sided, read in the code and in the files (MEASURED; `on_head/mats.py` prints the files' material entries). The page sets no side on a head's material: `src/faces/head.ts` line 84 loads the head by three's GLTFLoader (three 0.185.0), and `node_modules/three/examples/jsm/loaders/GLTFLoader.js` lines 3610 to 3612 make a material two-sided only when the file's material says `doubleSided: true`. No `.side` is set on a head's material in `src/faces` or `src/scenes/*/built`; the wear step keeps the head's file material (Donnie's names are not in `WORN`, `src/scenes/donnie/built/wear.ts` lines 10 to 14 and 66 to 68; Sal's `clay_head` is in `KEPT`, `src/scenes/sal/built/wear.ts` line 29). So the head FILE decides, the same on both tiers of a man:

| head file | material of the hair | `doubleSided` | the inside of the hair in the game |
|---|---|---|---|
| Donnie at 3a9782c5, film | `donnie_clay_hair` (node `hair`) | true | drawn and lit |
| Donnie at 3a9782c5, rough | `donnie_clay_face` (part 6 of the head mesh) | true | drawn and lit |
| Vince at 8a3f09d3, both | `clay_head` | not set | not drawn |
| Sal at 639f809d, both | `clay_head` | true | drawn and lit |

"Lit": on a two-sided material three turns the normal toward the viewer on a back face (`normal_fragment_begin.glsl.js` lines 14 to 16), so the inside takes light as a surface facing the viewer; it is dark only where the lamp is on the other side or something shades it. STATED from the same lines and not drawn in the page: a triangle whose winding opposes its normals is drawn on a two-sided material with its normal turned inward; on a one-sided material it is not drawn from outside.

(2) Sal: my compact piece on his pushed head at 639f809d (`public/models/sal/sal-head.{film,rough}.glb`, sha256 aed9d988... and 364fbbf5...), read by `gh api` raw; nothing of his is in this branch. MEASURED unless said:
- His head has no hair shell of its own. Its head mesh carries parts 0 to 5 (skin, upper teeth, lower teeth, tongue, gums, the mouth's inside); his hair is in the skin. So nothing of his is made unseen, my piece is drawn over his own hair, and the mm are against his skin, not against a shell.
- Frame: his statement of about 1:57 PM MT (498.95 mm a unit, origin -0.0018, 0.4738, 0.1993 in the file's frame). In that frame my piece's body points lie 0.14, 1.84, 5.49, 7.94 mm (film; 5th, middle, 95th in 100, most) and 0.14, 1.75, 5.65, 9.44 mm (rough) from his skin. A closest-point fit for the record (scale, turn, shift) would turn the piece 4.5 degrees (film) and 3.9 (rough) and bring the middle to 0.74 and 1.00 mm; it was not used.
- Fit: as Donnie's (`--mm 498.95 --gap 1.5 --ramp 6 --reach 30 --pull 12`), without the two new rules; scalp = his skin, points at one place made one. Seat views: the camera 0.05 m under the eye line, my choice (STATED: I have no figure of his seat camera).

| | Sal film | Sal rough |
|---|---|---|
| piece: points / triangles / body | 5,186 / 10,170 / 9,998 | 889 / 1,680 / 1,596 |
| edge points laid on the scalp | 196 of 196 | 90 of 90 |
| points under the scalp, before / after the fit | 2,583 / 40 | 358 / 1 |
| points short of the 1.5 mm gap after | 52 | 2 |
| triangles turned over by the fit | 373 | 19 |
| body triangles whose winding opposes their normals, before / after | 0 / 162 (939.07 mm2) | 0 / 12 (140.81 mm2) |
| points moved by the fit, mm | 0.93, 4.23, 12.91, 25.25 | 0.72, 3.01, 7.47, 14.49 |
| my piece before the fit to his skin, mm | 0.14, 1.84, 5.49, 7.94 | 0.14, 1.75, 5.65, 9.44 |
| my fitted body points to his skin, mm | 0.51, 3.62, 8.90, 23.18 | 0.00, 2.95, 5.71, 8.18 |
| his skin's points under the piece that stand outside it, before / after (over 1 mm; most) | 6,911 / 2,703 (2,341; 25.0 mm) | 236 / 63 (52; 25.0 mm) |

Pixels where the nearest hair is the body seen from inside, of 306,000 a view (the rim from inside is 0 in every view): film 278 / 49 / 24 / 110 / 26 (from behind and below / his left side / front / seat turned left / seat turned right); rough 2 / 0 / 1 / 2 / 0.

Sheet `sal.hair.on_head.jpg`; from behind and below and the side at full size, `sal.hair.on_head.under_side.jpg`; numbers `sal.hair.on_head.{numbers,pixels,frames}.json`. By eye, not measured: on rough the piece lies as a smooth band round the back and sides, its lower edge standing proud of the skin with a shadow line under it, the ears clear of it. On film the piece is crumpled over the top of his left ear (a ragged dark patch where it folds) and at the two ends of the back's lower edge, where the inside shows; that is where the 373 turned triangles would be, which I have not placed one by one. Under the piece's lower edge at the back a paler band of his skin shows on both tiers; the dark slit and the grey shapes on the nape below it are his head's own and not my piece.

`tripo_hair_on_head.py` now draws a head with neither `--his` nor `--hisHairNode` (nothing made unseen). `tripo_hair_fit.py` is as at 87406403: the two options stay, off unless asked (B1126 (3)).


## B1131 and B1141 (4:01 PM MT): Vince's own shell read; the pair on Donnie; the fit is not taken

Rulings: Vince keeps his builder's own shell and my compact piece does not go on his head; `--openScalp` and `--underReach` stay in `tripo_hair_fit.py`, off unless asked. Sal's piece is not laid on his head (B1141); his file is one-sided from b6079cdb (STATED by the lead), so my line on Sal's sides holds for 639f809d only. No more work of mine on Vince's or Sal's hair.

### Vince's builder's own shell at 8a3f09d3 (MEASURED; sent to `/root/vince_head_builder` at 3:51 PM with `vince.own_shell.opposed.json`)

The shell is taken as the triangles of his head mesh with a point of `_PART` 6: 11,130 on film, 2,571 on rough. A triangle is counted when its winding opposes the mean of its three points' normals in his file (`on_head/b1131_vince_shell.py`).

| | film | rough |
|---|---|---|
| triangles whose winding opposes their normals | 31 | 16 |
| their area, mm2 (largest one) | 44.26 (7.76) | 460.60 (85.30) |
| forelock | 1 (0.04 mm2) | 2 (80.29) |
| temple | 14 (24.83) | 3 (20.78) |
| crown | 2 (7.81) | 3 (88.74) |
| back (a fifth place of mine) | 9 (10.13) | 6 (225.63) |
| nape | 5 (1.46) | 2 (45.17) |
| over 120 / over 150 degrees from their normals | 15 / 7 | 6 / 1 |

Places by the triangle's middle in his file's frame, the first that holds: forelock z > -0.03 and |x| < 0.06; temple |x| >= 0.06 and z > -0.10 and y < 0.09; crown y >= 0.09; nape y < -0.03; back all else. His material `clay_head` is one-sided (no `doubleSided` in his file), so the page does not draw such a triangle from outside. Limits: the test is against his file's own normals, not against the true outside; I drew none of them one-sided; whether each shows as a hole to the eye is UNKNOWN.

### The pair on Donnie's head file at 3a9782c5 (`tripo_hair_pair.py`, `pair/`)

Six pictures `pair/donnie.<film|rough>.<seat0|seatL|seatR>.pair.jpg`, nothing written on them: left the builder's file as it is, right the same file with his shell's points moved to my fit's places, his own materials and pictures on both halves. From my seat set-up at 3x (1,530 x 1,800 px a half before the crop), head at rest, 40 degrees to his left, 40 degrees to his right. My camera, lamp and room, not the game's. In the right half the triangles of his shell that my compact piece no longer has (the cut rim and unused points: 681 on film, 307 on rough) are not drawn; a third drawing, not in the pictures (`<view>.compact`, those triangles not drawn and no point moved), separates that from the move.

MEASURED: film shell 21,258 triangles, 10,882 points, 10,542 matched to my piece, moved 0.12 / 0.49 / 2.29 / 7.29 mm (5th, middle, 95th, most); rough 2,861 triangles, 1,531 points, 1,378 matched, moved 0.18 / 0.62 / 2.50 / 7.52 mm. Points off the fit's place after the move: 0.00002 mm at most.

Where the points under the scalp lie (MEASURED, `pair/donnie.under_the_scalp.places.json`, `on_head/b1131_where95.py`; his file's frame, x his left, y up from the eye line, z forward):

| place | film points (deepest mm) | rough points (deepest mm) |
|---|---|---|
| behind the ear and the back of the head, his left | 22 (5.05) | 3 (3.52) |
| behind the ear and the back of the head, his right | 23 (4.50) | 8 (2.07) |
| hairline at the temple above the ear, his left | 16 (1.74) | 5 (3.21) |
| hairline at the temple above the ear, his right | 30 (1.43) | 6 (2.86) |
| nape and the hanging locks, his left / his right | 2 / 2 (2.47) | 2 / 1 (5.61) |
| all (on the edge of the piece) | 95 (79) | 25 (23) |

Rays, 510 x 600 a view (`pair/donnie.pair.inside.json`, `on_head/b1131_inside.py`), each cell as is / rim not drawn, no point moved / fit:

| view | skin nearest with hair 0.05 to 10 mm behind it, px | farthest such px from bare skin or the room, px | of them over 2 px from it | in patches wholly ringed by hair, px | hair nearest, px |
|---|---|---|---|---|---|
| film, at rest | 492 / 492 / 476 | 10.6 / 10.6 / 2.0 | 29 / 29 / 0 | 4 / 4 / 0 | 51756 / 51743 / 52225 |
| film, 40 degrees to his left | 215 / 194 / 84 | 6.7 / 6.7 / 2.2 | 36 / 36 / 1 | 1 / 1 / 0 | 70020 / 70003 / 69931 |
| film, 40 degrees to his right | 154 / 138 / 50 | 2.8 / 2.8 / 2.8 | 10 / 10 / 1 | 0 / 0 / 3 | 69483 / 69467 / 69775 |
| rough, at rest | 674 / 674 / 834 | 7.1 / 7.1 / 8.1 | 213 / 213 / 106 | 0 / 0 / 0 | 50882 / 50867 / 50634 |
| rough, 40 degrees to his left | 547 / 543 / 425 | 6.7 / 6.7 / 5.0 | 208 / 208 / 63 | 0 / 0 / 1 | 68797 / 68785 / 68367 |
| rough, 40 degrees to his right | 414 / 404 / 307 | 8.1 / 8.1 / 5.0 | 154 / 151 / 25 | 0 / 0 / 1 | 68496 / 68454 / 68438 |

Limits of this count: it takes in the ears where they stand before the hair, and on the fit the strip where the hair's edge is laid at 0 mm on the skin; "far from bare skin" also counts a strip that lies between the hair's body and a lock of the forelock. It does not by itself say that skin is seen through the hair.

By eye, not measured (the six pictures and crops of them at full size): in no view, on either tier, do I see a patch of skin inside the hair in the left half. Where the count finds skin before the hair, it lies as a strip 1 to 4 picture points wide (of 510) along the hairline at the temple and at the corner where the forelock leaves the hair's body: in the left half the hairline stands that much further back than in the right. On rough, head 40 degrees to his left, the left half's edge at his right temple stands off the skin with a dark line along it and a dark gap at the top of the ear; in the right half the edge lies on the skin with a thin pale line. The places behind the ears I do not see in any of the three views: the ear and the hanging hair stand before them.

My answer by the lead's test (skin through the hair on the left and not on the right): NO. The fit is not taken; the pieces of 2aa19b98 stand as they are in his files; the fit's 7 turned film triangles were not brought to 0 and no commit is named to Donnie's builder. UNKNOWN: the look in the game's own light and camera.
