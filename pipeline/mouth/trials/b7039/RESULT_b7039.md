# RESULT_b7039.md: B7039 (2) to (5), by file and by pushed prints alone, no start

Written 8:40 AM MT, Dec 12. Root 1972 MB free. Nothing placed, offered or laid; no src line, head, page or check file
changed. Prints pushed as they came before this paper: out/part.out (c15a77875f0e4aa7), out/lo.out (849aea086f55cff0).
Forecasts: (T1), (T2), (T3), (L1), (L2) HELD, 5 of 5; (L2)'s probe half is NOT READ (line 4 below).

## (2) Part 5 for (D7), four lines

1. What it is. MEASURED by file (out/part.out): the 419 points of the rough head's one mesh "head" whose point attribute
   _PART is 5 (804 triangles by the drawer's rule, b6428/apart.out line 1); the number's name is "mouth_interior"
   (pipeline/heads/vince/export_head.py:26; pipeline/blender/look/build_head.py:1771, 1787 to 1789). It has no material
   of its own: the mesh has 1 primitive and 1 material, clay_head (build_head.py:1042; metallic 0, roughness 1, no
   emissive in the head file).
2. The colour term. MEASURED by file (out/part.out): COLOR_0 at all 419 points is [0.0392, 0.0078, 0.0078] (10, 2, 2 of
   255) and the colour texture at their UV is white [1, 1, 1]; the product's luma is 0.01451 at each point, against
   0.24553 for part 3, 0.18543 for part 4 and 0.30733 for skin's middle. The line that sets 10, 2, 2: NOT READ
   (build_head.py:52 gives (0.008, 0.004, 0.004) for that name, which is not the file's value; the rough head is
   another builder's file).
3. The light term. MEASURED by file: src/world/lights.ts at the tip's tree (0743e0b4) line 1388 sets vMouthInside to 1
   where _part is 3, 4 or 5; line 1494 multiplies the four light sums (direct and indirect, diffuse and specular) by
   0.11 there; line 1504 multiplies the felt lamp's term by hfMouthOut, which is 0 inside the box of line 155; lines
   1350 to 1354 turn this on for this head where it carries no shade of its own. That it was on in C7's draw (frame
   20, c1) is MEASURED: b7019/out/f20_c1_seat.with.draw0.vert.glsl line 639. In b6374's own draws (frame 46): STATED
   (same head, same src), not read from those draws. The compiled fragment text was not kept: NOT READ.
4. The lowest value. By C7's pushed uniforms (out/lo.out; frame 20, c1): emissive [0, 0, 0], ambient [0, 0, 0], no
   environment map; 1 point and 7 spot lamps, each of which gives 0 to a point turned away or shadowed; 2 hemisphere
   lights whose lesser colours are [0.0091, 0.0055, 0.0036] and [0, 0, 0]. The least by these is linear
   [1.25e-05, 1.5e-06, 1.0e-06], which is 0.041 of an 8-bit level at the most under the plain sRGB curve (half a level
   stands at 1.5e-04). So [0, 0, 0] is a value part 5's shading can give by the files, and no floor above 0 stands for
   it in lines 1493 to 1504 (the 0.55 floor of line 155's block sits inside the felt term, which hfMouthOut multiplies).
   NOT READ: the tone curve, gain and lift after the draw (src/core/headsetgrade.ts:39 to 43); the uniforms at frame
   46; any probe term (none among the 161 names). MEASURED before, by stills (b7035): the 14 px are [0, 0, 0] and part 5
   is near black as a whole. This names no cause for the 14 px being lower than their neighbours.

## (3) The 5 px that stay under the proposed sentence, one line each

From b7035/out/px.out and b6428/apart.out (pushed prints, MEASURED then; no new read). "Draws it" = the part whose
still passes at the px in b6374's kept stills.

| px | part that draws it | px from the opening | by b6428's lay |
|---|---|---|---|
| c2 (504, 545) | part 5 | 4 | skin nearest in 64 of 64 cells; part 5 behind it by 23.19 mm at the least |
| c3 (497, 527) | part 5 | 2 | skin 64 of 64; behind by 18.50 mm at the least |
| c3 (502, 562) | part 5 | 19 | skin 64 of 64; behind by 46.65 mm at the least |
| c3 (528, 556) | part 2 | 10 | skin 64 of 64; behind by 18.64 mm at the least |
| c4 (540, 566) | part 2 | 11 | skin 64 of 64; behind by 12.00 mm at the least |

## (4) On paper only, NOT GRANTED: the ONE read for the 19's counts with the 1 - x in the lay

What a plain mirror would give, by reading the file and no run (STATED): b6428's lay has 8 x 8 even cells a px
(apart_b6428.py lines 27, 33, 53), so mirroring the cells' places in x within the px only swaps cells among
themselves: each px's count of 64 would be the same. That read tells nothing new.

The ONE read that would tell: apart_b6428.py's lay run again, by file, with C7's finding laid in as it was found: each
cell covered at its place (x, y) as now, and each face's depth there taken from that face's plane at (1 - x, y) within
the px; then, for the 24 px (the 19 and the 5), the count of cells where the px's own part is nearest. One reader of
about 30 lines made from apart_b6428.py, pushed before it runs; no page, no start.
Cost: about 45 to 60 s by file (b6428's read took 45 s, MEASURED then); root untouched (prints small, arrays under /dev/shm).
Forecast, STATED: the 5 stay at 0 cells (their least margins are 12.00 to 46.65 mm and a px is about 1.4 mm wide at
that distance): about 9 in 10. Each of the 19 keeps its own part nearest in 1 cell or more, so the counts stay
0, 1, 3, 1: about 7 in 10. The thinnest are c4 (561, 551) and (562, 551), at 4 and 9 cells of 64; if one falls it is
one of these.
Limits, STATED: C7 read the 1 - x in the reader's own small buffer at frame 20, c1, 4 samples a px; whether b6374's
stills at frame 46 in c2 to c4 carry it is NOT READ. The lay stays by file, with its one fitted number (the lean,
+0.25 degrees). So this read would not make the proposed sentence rest on the page.

## (5) Owed

In c1, px_b7035.py counts part 5 at 144 px where b6374's print gave 155: my reader gives a px that passes in two
stills to the lower part number. Owed as written; not mended.
Owed too, found here: my earlier notes named the rough head's maker as pipeline/heads/vince/tripo/fit_head.py; no
file stands at that path. The part numbers are at pipeline/heads/vince/export_head.py:26.

## Stands

(D6) NOT MET in c2, c3, c4; (D7) NOT MET in c1 to c4, as worded; no limit moves. The gap of frame 20, c1, (472, 535):
UNKNOWN, found, not explained; the chase rests. N2, N3, C6: NOT READ. Frame 46's px by sample: NOT DONE.
Guard: I find no hash, count or name in B7039 that differs from my papers.
