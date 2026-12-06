# Donnie's ears from Brandon's own surface, a piece each (B1184)

Written 6:02 PM MT, Dec 5. Every line is MEASURED (a tool printed it; the json beside this file holds it), STATED (my eye on a picture, or my choice) or UNKNOWN.

His file: `donnie_head_tripo_5b6fceb5.glb` as it came (read from its arrays: 2,547,792 points, 4,995,584 triangles; its colour, rough/metal and normal pictures).
The head files the pieces were laid into: `donnie-head.film.glb` sha256 180d6a20... (9,977,896 B) and `donnie-head.rough.glb` sha256 7b0f7b3b... (3,068,752 B), of d946d098 on `agent/head-donnie`.
No glb and no array of his surface is in git; only the tools, the json and the jpg proofs.

## How (tools, in order)

1. `ear_cut.py`: his triangles that are not hair and not cloth, behind z -90 mm and between y -84 and 40 mm in the head file's own frame (the ear, the skin behind it to his hair, a strip of cheek and neck before and under it) are the piece's core; a 4 mm margin goes with it. The head's triangles that go: all-skin triangles with a point whose nearest place on his surface is the core.
2. `ear_reduce.py` (Blender): his triangles of the piece reduced (film 1,400 asked a side, rough 600), unwrapped as its own charts (outer face, in two halves on film; back). THE WELD: along the run of the hole's edge that lies on his skin (within 0.3 mm of his surface) the piece ends at the head's own edge points, at their places to the float; the run takes one point more at an end where the head's skin goes in under his hair's edge (`--weldPast 1`). Past the run's ends, under his hair, the piece laps 0.3 mm under.
3. `ear_bake.py`: his colour (mean in linear light) and his normals (three.js's rule for a net without TANGENT) read from his surface onto the piece's own tile.
4. `ear_in_head.py`: the head's triangles that go are taken out, the piece's points are added to the head's own `head` mesh and its tile is laid into the free part of the head's own colour and normal pictures: 0 more draws, 0 more pictures. `--follow bound` or `still`.
5. `ear_seat.py` (Blender, Cycles, the head builder's even light of 15bdad7a's sheet: white sky 1.0 alone, Standard) and `ear_sheet.py`: the stills and the sheets. `ear_chk_weld.py`: a reduced piece against his surface.

## (1) The bars

| | film, his left | film, his right | rough, his left | rough, his right |
|---|---|---|---|---|
| points / triangles of the piece (MEASURED) | 788 / 1,463 | 795 / 1,470 | 346 / 635 | 348 / 635 |
| every point to his surface, mean (bar 0.2 mm) (MEASURED) | 0.084 | 0.090 | 0.122 | 0.127 |
| 95th (bar 0.6 mm) (MEASURED) | 0.308 | 0.315 | 0.333 | 0.351 |
| most (MEASURED) | 2.772 | 1.704 | 0.914 | 1.135 |
| points standing on the head's edge points (MEASURED) | 29 | 28 | 17 | 17 |
| triangles of the weld's strip / of those facing against his surface (MEASURED) | 71 / 1 (0.37 mm2) | 70 / 1 (11.94 mm2) | 36 / 0 | 36 / 2 (1.55, 7.31 mm2) |

The numbers of the first three rows are with the rim's lap turned 0.3 mm under; as reduced the means are 0.053 / 0.054 / 0.102 / 0.100 and the 95th 0.119 / 0.120 / 0.243 / 0.264 (MEASURED).
The "most" is the one point a side taken past the run's end: it is a point of the HEAD's skin where that skin goes in under his hair's edge, 0.9 to 2.8 mm off his surface (MEASURED). Without it (`--weldPast 0`) the most was 0.44 to 0.58 mm and 0 strip triangles faced against his surface on all four, but a slit showed under the sideburn's lower edge (see the seam).
The strip triangles that face against his surface lie at the run's ends under his hair's edge: film left (106, -31, -89) mm, film right (-106, -29, -89), rough right (-91, -84, -132) and (-90, -84, -129) (MEASURED). NOT MENDED.
1 to 3 triangles a piece from the reducer itself face against his surface inside the ear's folds (MEASURED; not looked at one by one).
Texels: film 3.191 a mm on the piece's tile against 4.15 of his own colour there, held by the height of the free band of the head's 2048 picture (283 rows); rough 2.548 a mm (2.6 asked) (MEASURED).

The seam to the head's skin, from the seat (1.241 m, 46.34 degrees to his left, 20 mm under his eye line) at 3x, the head turned by the game's own turns as the faces' owner measured them (to the player +30.09 degrees to his left and 0.55 down; to Sal -29.15 and 0.85 down), `proofs/donnie_ears_turns.jpg`:
- film, at rest, to the player, to Sal: no line on the skin between the ear and the cheek or neck (STATED, my eye at full size). At the sideburn's lower edge a thin light sliver with a short dark tick; a sliver of the same kind is there on the tier today (STATED).
- rough, at rest and to Sal: one faint slanted crease on the cheek before and under the lobe (STATED). To the player: none seen (STATED). At the ear's top, slivers of skin show under the rough hair's edge (STATED).
- at 6x from the side (`proofs/donnie_ears_sheet.jpg`): film: no line on the cheek; a faint dark hairline at the hair's edge up before his left ear; a small dark tick under his right lobe at the hair. Rough: faint creases on the cheek and on the ear's rim, flat facets on the rim, a dark tick under his right lobe (all STATED).
- At 14x a slit under the sideburn's lower edge was seen with `--weldPast 0` and not with `--weldPast 1` (STATED; his left on film alone was drawn at 14x).
- The camera is carried round the still head by the turn's inverse about the upright line through the point 80 mm behind the eyes; the neck's bones are not turned (STATED). The shoulders' part and the head's part of the turn are summed.
- UNKNOWN: the seam in the game's own drawing (three.js), in motion, and under the room's light. Nothing was drawn in the browser.

Triangles and bytes, and what they add (MEASURED):

| | film | rough |
|---|---|---|
| the two pieces alone: points / triangles | 1,734 / 2,933 | 740 / 1,270 |
| the two pieces alone as a glb with their own pictures | 478,380 B (points and triangles 73,086; colour 151,525; normal 252,166) | 302,772 B (31,300; 95,774; 174,103) |
| the head's triangles that go | 2,895 | 1,249 |
| the head's `head` mesh, triangles before -> after | 26,772 -> 26,810 (+38) | 10,634 -> 10,655 (+21) |
| points before -> after | 16,548 -> 16,563 (+15) | 6,206 -> 6,173 (-33) |
| the head's file, the piece bound | 9,977,896 -> 9,963,884 B (-14,012) | 3,068,752 -> 3,299,572 B (+230,820) |
| the head's file, the piece still | 9,977,896 -> 9,613,704 B (-364,192) | 3,068,752 -> 3,151,092 B (+82,340) |
| the head's colour picture | 452,105 -> 489,510 B (jpeg) | 421,701 -> 515,400 B (png) |
| the head's normal picture | 1,275,897 -> 1,350,157 B (jpeg) | 853,871 -> 1,037,958 B (png) |
| draws (the file's meshes counted) | 7 -> 7 | 4 -> 4 |
| pictures | 4 -> 4 | 2 -> 2 |

0 more draws on both tiers: the piece rides in the head's own mesh, material and pictures. On film the tile lies at (0, 1765) of the 2048 pictures, 2048 x 283; on rough at (399, 602) of the 1024 pictures, 617 x 414; 0 texels there were other than the fill before (MEASURED).
The film pictures were written again as jpeg by my tool (the same picture written again unchanged by it: colour 452,956 B, normal 1,276,717 B); the head's builder said that if texels go into his film pictures he lays them in before they are encoded: the tiles (`donnie_ears.<tier>.colour.png`, `.normal.png`) are handed to him for that.

## (2) How the piece follows the head (the 67 names on film, 57 on rough)

Both ways were written and measured; the stills are of `bound`.

BOUND: each ear point takes the move of the nearest place on the head's skin as it came (that skin triangle's three points, weighed by the place), in every shape. The welded points take the head's own edge points' moves row for row (read back from the file written: 0 apart at rest, in every shape and in the normal, MEASURED).
- film: 26,436 rows written, 370,104 B; every one of the 1,734 ear points moves in some shape; the most an ear point moves in one shape at full 7.644 mm (a taken-out point of the head: 7.777 mm). At the laugh (jawOpen 0.5, mouthSmile L/R 1, cheekSquint L/R 0.75, mouthLowerDown L/R 1): ear points up to 2.916 mm (the head's taken-out points up to 2.975 mm; the hole's edge up to 1.553 mm).
- the part of the hole's edge on the skin that is NOT welded (14 points on film, 12 on rough, at his hair) to the piece under it, more than at rest: film at most 0.884 mm in one shape at full (jawOpen), 0.387 mm at the laugh; rough 0.656 mm (jawOpen), 0.223 mm at the laugh.
- what is lost: the move an ear point takes is the move of the game net's skin 2.3 mm from it in the mean and up to 13.0 mm (film; rough 2.6 and 14.7), since the game net's ear does not lie where his does. It is the game net's ear's move by place, not a move made for his ear. UNKNOWN how it looks moving: no shape was drawn.

STILL: the ear points carry no rows; the welded points alone move with the head's edge.
- saves 350,180 B on film and 148,480 B on rough against `bound`.
- what is lost: the head's skin at the weld moves up to 3.782 mm in one shape at full (jawOpen; 2.202 mm of it across the skin) and up to 1.553 mm at the laugh, on film, while the next ring of the ear stands: the strip's triangles take all of it. 22 shapes move a point of the hole's edge more than 0.3 mm (film), 18 (rough). The edge not welded parts from the piece by up to 1.931 mm (film, jawOpen), 2.029 mm (rough), 0.775 / 0.712 mm at the laugh.

My choice: `bound` (STATED): the film file stays under 10,000,000 B with it (9,963,884 B) and the seam's part that is not welded parts less than half as far.

## (3) The sheets

- `proofs/donnie_ears_sheet.jpg`: his file | the tier today | the tier with the piece; the head from the seat at rest at 3x, his left ear and his right ear from the side at 6x; film above, rough under.
- `proofs/donnie_ears_turns.jpg`: the tier with the piece from the seat at 3x, at rest, turned to the player, turned to Sal; film above, rough under.
- His file is drawn from its arrays (his triangles under y 0.05 m of his own frame are left out: the jacket's lower part), since his glb is not on this disk. The tier with the piece is the `bound` file. Each still was looked at and holds the head (STATED).

## (4) Handed to Donnie's builder

`donnie_ears.<tier>.glb` (the two pieces alone, their own pictures), `.npz` (points, normals, unwrapping on the tile, triangles, side, the head point each welded point stands on), `.colour.png`, `.normal.png`, `.json`; the cut's lists of the head's triangles that go; the tools. Nothing is named to the joiner.

## ROUND 25 (B1641 (3), B1673 (6): Donnie's locks on the rough hair, a trial, not bound), 10:59 to 11:24 AM MT, Dec 6

Every file here is a trial copy outside git; nothing is bound. Head: `donnie-head.rough.glb` sha 62dd2623… (head commit 4331d1cb), game tree 4bd5686b (`/tmp/join`).

**The bake** (`tools/hair_normal_bake.py --lockMm L`, `--times 1`: the 1024 normal picture stays 1024): each texel of the crown and sides (2,581 rows, 111,732 texels; the fringe is not baked) takes the mean of his points' normals (turned by his own normal picture) within 3 sigma of the texel's foot on his surface, under a bell of sigma 0.187 x L mm. RECKONED: such a bell keeps half the height of a wave L mm long, 0.84 of one twice as long, 0.06 of one half as long. MEASURED mean texel 1.418 mm in the baked rows.
- `lock3` (L = 3 mm, sigma 0.561 mm; `proofs/donnie.r25.bake.lock3.json`; his points used for a texel 0 / 38 / 188 least, middle, most; 7,103 texels with no point of his facing the row laid flat; normal PNG 882,473 -> 887,222 bytes). 3 mm is 2.1 texels: NOT "4 texels or more".
- `lock6` (L = 6.3 mm, sigma 1.178 mm; `proofs/donnie.r25.bake.lock6.json`; points used 0 / 186 / 663; 6,373 laid flat; PNG 882,473 -> 858,722 bytes). 6.3 mm is 4.4 texels.
The order's two halves ("3 mm apart or more", "a lock spans 4 texels or more") cannot both hold at 1024: at 1.418 mm a texel, 4 texels are 5.7 mm. Both were baked; `lock6` is the trial in the blind sheet.

**Stills** (`game_three_views.mjs`, 1x = the seat's 70 degrees, 3x = 9.6 degrees, at rest and turned to the player): SEEN at 3x, `proofs/donnie.r25.locks.lock3_lock6.rough.jpg` (not blind): lock3 shows rows of texel-sized beads along his directions (as b1 did); lock6 shows broad smooth ridges with no fine lines and fewer beads than the bound file; at 1x I do not tell lock6 from the bound file at a glance. Blind sheet `proofs/donnie.r25.locks.blind.rough.jpg` (his file, the bound file, lock6; lot 2864 row by row; one px a px; cut above the eyes), key `proofs/donnie.r25.locks.blind.rough.key.json`.
TOOL'S FLAW FOUND (not mended): the stills' records give the head's forward in the room: at rest 1x -0.02 degrees, toPlayer 1x 31.76, at rest 3x -1.77, toPlayer 3x 31.86 against 0 and 30.09 asked: up to 1.8 degrees off the asked turn after the first still of an opening. The same in every kind of the sheet (MEASURED: the records agree to the last digit). Cause UNKNOWN.

**Clip** (30 frames at 1x, yaw 0 to 30.09 and pitch 0 to 0.55 in even steps; MEASURED from the records: the head's forward goes -0.02 to 30.14 degrees in steps of 1.03 to 1.12, the same in all five clips to the last digit; each still cut to the box 1440,360,1840,700 of the 1920 x 1080 frame; hair right of x 1840 in the first frames is outside it). The same view drawn in two openings of the page: 0 px differ (`proofs/donnie.r25.clip.same_view_twice.json`), so what changes from frame to frame is the turn.
`tools/clip_flicker.py`: a px flickers at frame t when its luma is above both t-1 and t+1 by N or more, or below both by N or more, and it is hair at all three (hair = a mask copy of the head drawn in the same frames, `proofs/donnie.r25.hair_mask_copy.json`, taken 2 px in from its outline; the fringe is in it). 19,228 to 30,853 hair px a frame; 691,781 px x frames counted. `proofs/donnie.r25.locks.clip_flicker.json`, picture `proofs/donnie.r25.locks.clip_flicker.heat.jpg` (N = 16).

| kind | N = 8: px x frames (in 1,000) | px that flicker at least once | N = 16 | at least once | N = 32 | at least once | luma step frame to frame, mean / p95 |
|---|---|---|---|---|---|---|---|
| his file | 27,817 (40.21) | 15,493 | 9,286 (13.42) | 6,769 | 1,185 (1.71) | 1,049 | 5.01 / 20.91 |
| bound file | 6,214 (8.98) | 4,745 | 1,606 (2.32) | 1,446 | 126 (0.18) | 122 | 2.27 / 9.98 |
| lock3 | 6,288 (9.09) | 4,947 | 1,455 (2.10) | 1,296 | 124 (0.18) | 121 | 2.45 / 10.48 |
| lock6 | 3,424 (4.95) | 2,948 | 728 (1.05) | 689 | 100 (0.14) | 98 | 1.86 / 7.85 |

What the count is and is not: the head turns about 1 degree a frame, so a ridge passing over a px inside three frames counts too; the count tells the kinds apart at the same turn and is not a count of faults. The mask is the built head's for his file as well (UNKNOWN how many of his px it takes that are not his hair). A slower turn (0.1 degree a frame) was planned and is NOT drawn.

`tools/hairline_strands.py`: the colour picture's own bytes are kept when 0 texels are written (B1655 (5)); the json names the rows of hair and skin points (`proofs/vince.r25.front_rows_of_hair_and_skin.rough.json`, sent to Vince's head's builder at 11:05:54).

THE DRAWING TOOL'S FLAW (B1701 (3)), found. `tools/game_three_views.mjs` turned the head by a group between the mount and the head, set from the mount's turn in the room as the still BEFORE had left it.
- MEASURED (`proofs/donnie.r25.tool_forward_flaw.json`; the bound rough head of 4331d1cb, one opening, 1x rest, 1x toPlayer, 3x rest, 3x toPlayer): the mount's own turn in the room moves IN the still, by the same angle the head's turn is then off the one asked: 0.0277 / 0.0192 degrees at the first still, then 1.6691 / 1.6690, 1.7652 / 1.7651, 1.7700 / 1.7699. The middle of the two eyeballs moves 4.9 mm along x and 12.2 mm along z between rest and toPlayer.
- STATED from the game's code, not isolated by a test of its own: the page's look reads where the man's eyes stand in the room and turns his neck and head by it (`src/scenes/donnie/built/man.ts`, the second reading of the face; `src/faces/body.ts` `applyBody`). The group carries the eyes with the head, so the page answers the tool's turn with a turn of its own, about 0.05 of it.
- THE MEND: `--settle N` (3 unless given; `--settle 0` is the tool as it was): the group is set again from the mount's turn as the still left it and the still is drawn again, until the head's turn is within 0.02 degrees of the one asked. MEASURED: 1.669 -> 0.084 -> 0.004 degrees (toPlayer), 1.681 -> 0.098 -> 0.006 (3x rest); forward's yaw 30.09 and -0.01 for 30.09 and 0 asked (were 31.76 / 31.86 and -1.77). Each view whose turn changes now costs up to three stills. Every record now holds `stillsOfThisView` (each pass: the mount's move in the still, the eyes' place, the head's turn off the one asked).
- UNKNOWN: why the tool's two readings of one and the same move differ by up to 0.016 degrees (0.0199 against 0.0043 at the last pass). With `--on-top` (Vince) no whole turn is asked, so nothing is off by definition; the mount's move is recorded all the same.
- Sheets drawn before this (the locks' blind sheet and clip, Report 72) stand as reported: every kind of a sheet was drawn at the same forward, up to 1.8 degrees off the one asked.

WHERE HIS FILE'S STRANDS LIVE, AND THE MIPS (B1713 (4)).
- MEASURED (`tools/his_hair_where.py`, `proofs/donnie.r25.his_hair_where.json`): his hair is 1,175,190 points and 2,299,051 rows, a row's side 0.26 / 0.49 / 0.95 mm (10th, middle, 90th); his pictures are 4096, 0.246 mm a texel in the hair. His point normal against the mean of his point normals within 1.5 mm: 2.1 / 11.1 / 36.3 degrees; within 3 mm 3.8 / 17.7 / 46.1. His normal picture turns a point's normal by 0.29 / 0.64 / 0.93 degrees. His colour picture's luma less its mean within 1.5 mm: sd 1.48 of 255 (the hair's mean luma 45.1). So: the strands live in his MESH; his normal picture and his colour picture hold next to none of them.
- MEASURED (`tools/normal_mips.py`, `proofs/donnie.r25.normal_mips.bound.rough.json`): the bound rough head's all-hair rows (2,728) have sides of 5.6 / 17.9 / 37.9 mm, so its mesh holds no strand; its strands are in the 1024 normal picture alone, 1.418 mm a texel in the baked crown and sides (1.551 the middle over all hair rows). A span of 3 mm: 6.1 of his rows' sides and 12.2 of his texels; 2.1 texels of the bound rough head.
- MEASURED in the page (`proofs/donnie.r25.page_pictures.bound.rough.json`): both pictures of the head's draw are held with mips made, read linear between mips when drawn smaller, linear when larger, anisotropy 1. A px at the head: 1.49 mm at 1x, 0.179 mm at 3x. RECKONED from those: at 3x a px is 0.13 texel, the picture is drawn larger and no lower mip is read; at 1x a px is 1.05 texels face-on, so level 0 there and levels 1 and 2 only where the surface turns away (60 and 75 degrees).
- MEASURED, what box-made mips of the bound normal picture hold in the hair: the sideways spread of the normal at levels 1, 2, 3, 4 is 88.9 / 71.6 / 52.1 / 34.1 in 100 of level 0, the middle tilt 21.5 -> 18.2 -> 13.3 -> 9.2 -> 5.8 degrees; the mean vector is shorter by 0.026 / 0.060 / 0.088 / 0.103. Nothing in the head's material takes that loss up (roughness is one number, 0.72, no roughness picture): a lower mip draws the hair smoother, not rougher.
- RECKONED, not measured: his file's strands are mesh, which no mip filters; at 1x his rows (0.49 mm) are a third of a px, which fits the rows of dots and stair steps the reader saw.

### B1713 (3): where his fringe's shape is lost (written 11:58:32 AM MT; reader `tools/fringe_counts.py`, json `proofs/donnie.r25.fringe_counts.json`)
Head commit 4331d1cb, rough sha 62dd2623...; the box is the one the normal bake leaves alone (x -56 to 56, y 58 to 100, z over -40 mm, the head file's frame); 3 mm of slack is not added.
- MEASURED, rows of the fringe in that box: his file 67,623 rows (35,554 points, a side 0.22 / 0.38 / 0.76 mm); my film piece 816 rows (506 points, a side 1.7 / 5.1 / 10.0 mm); my rough piece 112 rows (83 points, 4.8 / 13.9 / 25.1 mm); the bound rough head 147 rows (108 points, 3.1 / 13.2 / 25.1 mm; the rim's rows are in the count). One row of the bound rough head stands for 460 of his.
- MEASURED, the outline (sides that belong to one hair row only): his file 2,499 sides, 1,321.9 mm, a side 0.46 mm middle; film piece 51 sides, 302.6 mm, 5.3 mm; rough piece 14 sides, 231.9 mm, 16.4 mm; bound rough head 29 sides, 497.7 mm, 17.1 mm middle (3.8 / 30.5 at the 10th / 90th). The head's material has no alpha mode, so the outline drawn IS those 29 straight sides: the straight cuts the reader saw are rows' sides 17 mm long, 86 of his sides to one.
- MEASURED, the ridges: his fringe's points stand 0.48 mm (middle), 1.19 (90th), 6.67 (most) off the bound rough fringe; his point normal stands 8.2 / 30.3 / 77.9 degrees off the flat of the rough row under it. The bound normal picture turns the rows' normal by 7.0 / 31.8 / 73.3 degrees there, so the roundness is in the picture, but the fringe's rows hold 2,144 texels in all (0.377 texels a mm2, 1.63 mm a texel) against his 35,554 points: one texel for 17 of his points.
- So, MEASURED by count, the shape is lost in two places and both are mine (the reduce step of my piece, `tripo/donnie.hair.reduce.json`, not the binding): (a) the outline, at the reduction of the rows, 2,499 sides to 14 (rough piece) and 29 (bound); (b) the ridges, at the unwrapping's share, 2,144 texels of 1,048,576. The film piece loses the outline at the same step (51 sides).
- The bound film head of the game tree 4bd5686b (sha e8d939c5...) carries no _PART marks in its head draw; its fringe rows are NOT read by this reader. UNKNOWN by this reader.
- NOT yet tried, STATED as what the counts point to: keep his outline (reduce the fringe's rim apart, a side 2 mm or less: about 660 sides for 1,322 mm, some 1,500 to 2,500 rows more on rough against the bar of 8,000 points) or cut it by an alpha picture; and give the fringe's charts 0.75 mm a texel or less (4.7 times the texels, about 10,000 texels).

### B1713 (5): the row for Donnie's strands, written 11:58:32 AM MT before its reader is run on any trial
The frame: 1x (the seat's 70 degrees) and 3x (9.6 degrees upright), at rest and toPlayer, drawn with the tool of 7db7d114 or later, `--settle` on, every kind in the same frame, the hair's mask drawn in the same frame from a mask copy. Reader: `tools/hair_turns.py` (committed before any number of this row is sent). Luma = 0.299 r + 0.587 g + 0.114 b of the still's px, 0 to 255. Only px under the mask shrunk by 2 px are read.
- T1, turns at 3x. Lines: every 4th px row and every 4th px column; on a line only runs of 20 px or more on end under the mask. No smoothing. A TURN is ONE change: walking a run, a turn is counted each time the luma has come back from its last extreme by 6 or more (light to dark, or dark to light). Turns per 100 px = 100 x turns / px walked, stated for the px rows and the px columns apart; the measure is the greater of the two in his file's still, taken the same way in the others. BAR: the trial's turns at least 0.8 of his file's, at rest and at toPlayer each.
- T2, turns at 1x, the same count: stated for the bound file, his file and the trial side by side. No bar.
- T3, rows of dots at 1x. A LIGHT PX: luma over the mean of the 7 x 7 px round it by 8 or more. A DOT: a joined piece (8 neighbours) of 1 to 6 light px whose box is 3 px or less both ways. A ROW OF DOTS: 4 dots or more in a chain, each next dot's middle 2 to 6 px from the last, the chain bending by 25 degrees or less at each dot; a dot counts in one chain only, the longest first. BAR: 0 rows of dots.
- T4, stair steps at 1x. A TREAD: 3 to 12 light px on end in one px row with no light px straight over or under any of them (or in one px column, none straight left or right). A STAIR: 3 treads or more on end, each next one beginning within 1 px of the last one's end and exactly 1 px off it sideways, all stepping the same way. BAR: 0 stairs.
- THE COUNTS' OWN TEST, before any trial: the reader mo2 saw rows of dots at the crown and stair steps at the side in his file at 1x (B1713 (2)). T3 and T4 are first run on his file's 1x stills of sheet d2; each must read over 0 there and the bound file's reading is stated beside it. If either reads 0 on his file the count is changed by an amendment committed before any trial is read. T1 and T2 are first run on d2's stills and stated beside mo2's 6.7 and 9.7 against 2.4 to 4.3, and 40 and 49 against 15 to 25; how mo2 counted is UNKNOWN to me until his lines come (B1720 (2)).
- WHAT I HOLD ON THE BARS, RECKONED before the trial from MEASURED sizes (a px at the head 0.179 mm at 3x; bound 1.418 mm a texel): 0.8 of his file's 6.7 and 9.7 is 5.4 and 7.8 turns per 100 px, one turn every 3.34 and 2.31 mm on the head. If mo2's turn is one change, a lock (light and dark) is 6.7 and 4.6 mm, and at 4 texels a lock (B1701) needs 1.67 and 1.16 mm a texel: 1024 (1.418) reaches the first and not the second, twice the texels (0.709) reaches both. If mo2's turn is a pair of changes, a lock is 3.34 and 2.31 mm and needs 0.84 and 0.58 mm a texel: 1024 reaches neither, twice the texels reaches the first only, four times (0.354) reaches both. Which holds is UNKNOWN until mo2's lines.

### The row's counts run on sheet d2's own stills (written 12:02:20 PM MT; reader `tools/hair_turns.py`, jsons `proofs/donnie.r25.hair_turns.d2.<frame>.json`)
Head commit 4331d1cb (bound rough sha 62dd2623...), his file his.inframe.glb sha 0e612e02..., trial copy lock6 (not a bound file), game tree 4bd5686b. 1x = the seat's 70 degrees, 3x = 9.6 degrees upright. d2's stills were drawn before the tool's settle pass, so the mask was drawn with `--settle 0` to lie in their frame (forward at rest -1, 0, -0.0003; toPlayer -0.8493, -0.0096, 0.5278). The hair's px are the BOUND file's hair (mask copy sha 3ba81211...) in every kind; where his file's outline differs (the fringe) some of his px read are skin.
- mo2's own count (his mail of 11:59 AM MT: px rows every 4th, mean of r, g, b, steps over 1.0 level, a turn = ONE change), run on the still's px. 3x with his 3 px box: his file 6.58 at rest and 9.42 toPlayer (mo2 on the sheet: 6.7 and 9.7), bound 2.78 and 4.37, lock6 2.19 and 3.49 (mo2: 2.4 to 4.3). 1x with no smoothing: his file 28.73 and 40.59 (mo2: 40 and 49, on cells of another size), bound 15.06 and 19.15, lock6 12.27 and 16.61 (mo2: 15 to 25). MEASURED: the two counts agree at 3x within 0.3.
- T1 at 3x (come back by 6; the greater of px rows and px columns in his file): at rest his file 8.42, bound 3.98, lock6 3.13; toPlayer his file 8.96, bound 3.95, lock6 3.15. The bar for a trial is 0.8 of his file's in the trial's own frame; in d2's frame that is 6.74 and 7.17. The bound file stands at 0.47 and 0.44 of his file's, lock6 at 0.37 and 0.35.
- T2 at 1x: at rest his file 31.97, bound 14.94, lock6 11.98; toPlayer his file 34.71, bound 12.07, lock6 10.30.
- T3 at 1x, rows of dots: at rest his file 14 (60 dots in them, the longest 6), bound 1 (4 dots), lock6 1 (5 dots); toPlayer his file 6 (24 dots), bound 0, lock6 1 (4 dots).
- T4 at 1x, stairs: at rest his file 7 (the longest 6 treads), bound 0, lock6 0; toPlayer his file 5, bound 0, lock6 0.
- THE COUNTS' OWN TEST: T3 and T4 read over 0 on his file's 1x stills (14 and 6; 7 and 5), so the counts stand as written. SEEN in `proofs/donnie.r25.hair_turns.d2.x1.rest.rest.marks.jpg` (his file first): the dots counted lie at the crown's front, the back edge and the long hair behind the ear; the stairs at the side over the ear.
- A BAR I HOLD TO NEED A WORD, with the numbers: T3's bar is 0 and the bound file itself reads 1 row of dots (4 dots) at 1x at rest, lock6 1 and 1. A chain of 4 dots, the least that counts, turns up in hair the readers do not call beaded. The row stays as written until the lead rules; what I would ask is "no more rows of dots than the bound file's in the same frame, and none of more than 4 dots".
- Hair's px, mean r, g, b at 1x at rest: his file 35.3, 15.2, 19.2; bound 39.7, 18.6, 22.0; lock6 39.0, 18.3, 21.6 (mo2 on the sheet: 42, 20, 24 against 52, 26, 30).
- A RECORD FLAW of the tool, MEASURED: the still's record json holds under `camera` the same aim (0.999, 1.345, -0.205) and 9.6 degrees for the x1 stills as for the x3 stills of Donnie; SEEN the x1 stills are the seat's 70 degree view. So that field does not say the camera drawn; the file's name does. Not mended yet.
- CORRECTION (12:02:35 PM MT) to the forwards named above: I wrote two; the jsons hold four, one a frame, the same in the mask and the stills of each frame: 1x at rest -1, 0, -0.0003; 1x toPlayer -0.8502, -0.0096, 0.5263; 3x at rest -0.9995, 0, -0.0308; 3x toPlayer -0.8493, -0.0096, 0.5278.

### B1726 (4): T3's bar as ruled (12:08:01 PM MT)
- T3's bar is now, by the lead's ruling B1726 (4): no more rows of dots than the bound file reads in the same frame, and none of more than 4 dots. T4 stays 0, T1 stays 0.8 of his file's at 3x, T2 stays stated. His file's own 14 and 6 rows of dots and 7 and 5 stairs at 1x may not come to the seat.

### B1726 (3): the row for the fringe's rim, written 12:08:01 PM MT before its reader is written or run
The frame: as the strands' row (1x and 3x, at rest and toPlayer, settle on, every kind in one frame). Reader: `tools/outline_runs.py` (committed before any number of this row is sent).
- THE FRINGE'S OUTLINE in a still: inside a box of the still named in the json (the forehead under the fringe, the same box for every kind in a frame), the px whose mean of r, g, b is under 70 are dark; the dark px joined (8 neighbours) to the largest dark body of the box are the hair; the outline is the hair's px that have a px that is not hair beside them (4 neighbours) and do not lie on the box's own side.
- A STRAIGHT RUN: the outline is walked px by px along each of its joined lines; a run grows while every px of it lies within 1.0 px of the straight line between its two ends; when one does not, the run ends and the next begins there. A run's length is the distance between its ends.
- O1 at 3x, BARS: the longest straight run no longer than 1.5 times his file's longest in the same frame; the outline's px lying in runs of 30 px or more (5.4 mm at the head) no more than his file's share plus 10 in 100.
- O2 at 1x: the longest run and the share of the outline in runs of 6 px or more (8.9 mm), stated beside his file's and the bound file's. No bar: at 1x the two readers did not tell outlines apart beyond 62 to 126 px.
- O3, stated: the outline's length in px against his file's, and the px that are hair in one and not in the other (mo2's measure, 3,600 to 7,100 px at 3x between the bound file and his).
- THE COUNT'S OWN TEST: run first on d2's stills; the bound file's longest run must read longer than his file's (the readers saw straight cuts in the bound file and rounded locks in his). If not, the count is changed by an amendment committed before a rim trial is read.
- Each rim trial is stated with its cost beside today's: points (bar 8,000), MB on the card (texels x 4 bytes x 4/3), and draws.

### The rim's row: its own test on d2's stills, and the amendment (12:10:42 PM MT; before any rim trial exists or is read)
Reader `tools/outline_runs.py`; d2's stills at 3x (drawn before the settle pass; forwards -0.9995, 0, -0.0308 at rest, -0.8493, -0.0096, 0.5278 toPlayer); boxes 700,400,1380,660 at rest and 700,380,1500,700 toPlayer; jsons `proofs/donnie.r25.outline.d2.<frame>.json`, marks beside them.
- THE COUNT AS FIRST WRITTEN FAILED ITS OWN TEST, MEASURED (`...asFirstWritten.json`, at rest): his file's longest straight run 116.1 px, the bound file's 91.2. His locks' sides are long straight lines too; and the lighter ridges inside his hair counted as outline (165 lines against 55). SEEN in the marks: what differs is the locks' ENDS (his rounded, the bound file's pointed) and the bound file's blades' sides made of few long straight pieces.
- AMENDMENT to O1, O2, O3: (a) a px is hair when it is not skin or wall (skin or wall: r > 110 and r - b > 30), not by the dark bar, which called lit places of the hair not hair; (b) the hair body's inner holes are filled, so only the border against skin or wall is the outline; (c) the bar on the longest run is DROPPED; (d) POINTS are counted: a px of the outline where the turn between the 12 px before it and the 12 px after it is 110 degrees or more and the greatest within 12 px.
- O1 at 3x, BARS as amended: the outline's px in straight runs of 30 px or more no more than his file's share plus 10 in 100; the points no more than his file's plus 2. O2 at 1x: the same two with runs of 6 px and the turn over 4 px, stated, no bar. O3 unchanged.
- THE AMENDED COUNT ON d2's STILLS, MEASURED, at rest / toPlayer: share in runs of 30 px or more: his file 36.4 / 34.9, bound 53.1 / 53.4, lock6 53.1 / 53.4. Points: his file 3 / 4, bound 10 / 7, lock6 10 / 7. Px that are hair in one and not in his file's: bound 7,504 / 8,780 (mo2 at 3x: 3,600 to 7,100). So the bound file fails both bars in both frames and his file is the measure; the count stands as amended.
