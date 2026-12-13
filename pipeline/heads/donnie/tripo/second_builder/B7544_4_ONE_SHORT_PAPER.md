# B7544 4: one short paper, zero starts, 12:54 AM MT Dec 13

By file (the join's tree 0743e0b4e, read only), by my kept prints, and by
ONE short read pushed first (rule 9010b9bc1; b7544_one_read.reads.json).
No start. Nothing MET.

## My misses first

1. My forecast "PATCH 0 px in the lip knee" FELL: 129 px. The two others
   held (0 px of either set in the forehead knee).
2. The mouth box catches 0 of ALL 19,720 skin px of the fit. A seen mouth
   should catch some. So either the fit's x, y, z are not the shader's, or
   the box sits off this head's mouth: NOT KNOWN which. The gate counts in
   (ii) are second-rank; do not lean on them.
3. My checkout is NOT the tree the stills were drawn from. All line numbers
   in my papers are the join's tree's, 0743e0b4e; it does not lie under my
   branch's tip. (iv) gives both.
4. My first git log on my checkout printed nothing: the path was typed from
   my folder. Typed again from the root.
5. GUARD: your "eight files". My B7515 paper has eight ROADS; they lie in
   THREE files. A fourth path was read for the seats' lines.
6. I wrote "0 layers lines found" before reading the count; it printed 1,
   a comment at 997. Mended before the push.

## (i) One line

The 0.92 is Y's cheek reading 1.6703 (red over green, all 1,527 px, 1,187
of them clipped) over P3's own cheek reading 1.8205: 0.9175. It is low
because the clip cuts red; Y's 340 unclipped px read 2.0811, 1.1431 times.

## (ii) Lights and terms

LIGHTS, all made in src/world/lights.ts (strength set at the second line):
- lamp, a spot, 906; 1051. Casts shadow, 908. look.json 10, 11 (72 deg).
- lamp-wide, a spot, 916; 1063.
- men's top, one a man, 925, 950 to 959; placed 1073, strength 993.
  look.json 44 to 52 (16 deg, 6.2). Top alone casts shadow, 1074.
- men's fill, one a man, same lines; placed 1075. look.json 64 to 72.
- neon, a point, 962; 1082. flare, a point, 965; 1085, 1088.
- fill, a sky light, 967; 1091. look.json 112 to 115.
- lamp-bounce, a sky light, 969; 1092. look.json 25 to 28.
The file's one "layers" word is a comment at 997; no light's layers are
set, so by file every one enters the skin's sum; which px each reaches is
the head's place and shadow.

MEASURED by kept stills, one light at 0 each (mean R, G, B of the set;
cheek's clipped px):
  still             PATCH                CHEEK
  A as it stands    160.9  87.2  61.0    244.5 181.2 150.4   466
  man-top at 0      157.7  85.4  59.5    206.8 126.2  92.9     0
  man-fill at 0     159.4  86.1  60.1    242.4 178.6 148.0   466
  fill at 0         147.8  78.4  54.2    242.7 178.2 147.1   369
  lamp-bounce at 0   59.3  22.8  13.6    230.1 159.2 126.6    84
  felt term at 0    155.2  83.2  57.8    243.6 180.1 149.4   466
  grade off         109.2  43.0  30.5    220.7 129.4 100.8     8
  no shadows        161.0  87.4  61.1    244.7 181.5 150.8   476
So: the PATCH is lit by the lamp-bounce, a little by the fill; the top
and Donnie's fill hardly reach it. The CHEEK is lit first by Donnie's top,
then the lamp-bounce. NOT READ, no kept still: the lamp's own spot, the
wide, the neon, the flare, Sal's and Vince's spots.

TERMS of the skin, all patched in lights.ts 1365 to 1516 on the head's own
material (its colour picture and roughness come from the head file):
- grade: colour times 1.92, 2.48, 2.28 under a mask of the picture's own
  colour, 158, 1452 to 1465. Reaches both sets (still "grade off").
- least roughness 0.91: 159, 1486.
- wrap 0.05 on every direct light: 890, 1346, 1506 to 1513.
- felt term 0.14, gated by shadow and facing: 160 to 166, 1504, 1527.
  Reaches both a little (still "felt term at 0").
- crown cap: 0, off, 167, 1392.
- place gates, by the ONE read (see miss 2): forehead knee 114 to 119,
  1420: 0 px of either. Brow band 1410: 0 of either. Lower lid shade 94
  to 108, 1415: PATCH 15, CHEEK 226. Lip knee 1424: PATCH 129, CHEEK 273.
  Mouth box 168: 0 of either, and 0 of the whole head.
AFTER the skin, the page: src/core/sampler.ts 88 to 106; exposure and
curve look.json 3, 4; gain look.json 182 (1.13, 0.93, 0.93).

## (iii) Why the cheek clips at 0.8 already

Prints: cheek's clipped px: Donnie's fill at 0: 466; A: 466; X (moved,
0.8): 996; Y (1.2): 1,187. Level before tone, reckoned back: A 0.5597; X
0.7022; Y 0.7714. Patch: 0.1353; 0.4113; 0.5533.

The two runs CAN tell:
- the moved light lands on the cheek: 0.1781 of level a unit up to 0.8
  (reckoned 0.1806), and on the patch about twice that, 0.345.
- at 0.8 a further 530 of the 1,061 clip (662.5 px a unit); from 0.8 to
  1.2 a further 191 (477.5 a unit). The count bends.
They CANNOT tell:
- which channel clips in X and Y: my read did not print it. (In A and
  three other kept stills all clip in red, none in green.)
- which term carries the moved light on the cheek (plain, wrap or shine).
- where between 0 and 0.8 the count leaves 466: no run there.
- the cheek's true level over its clipped px: lost at the clip; my
  reckoned level is a floor.
- whether the top or the moved light is to blame: both runs keep the top.

By file and kept stills, NOT by the two runs: the cheek stood at the edge
before any start. sampler.ts 103 multiplies by the gain AFTER the curve's
clamp at 95, and 106 clamps again; red reads 254 once the curve's red
passes 0.8771. With the top at 0 the cheek has 0 clipped; with the grade
off 8; with the gain at 1, 1, 1, by my model, 0. Three things hold it at
the edge together: Donnie's top (6.2), the grade, the red gain 1.13.

## (iv) The files, read, not judged

The join's tree 0743e0b4e (the stills' tree), by git log -1:
- src/core/sampler.ts   f78e57649  Brandon Church  Dec 9 2026 06:16 +0000
- config/look.json      b247e7113  Brandon Church  Dec 7 2026 19:38 +0000
- src/world/lights.ts   74b399665  Brandon Church  Dec 9 2026 16:21 +0000
- src/world/look.ts     6621652b6  Brandon Church  Dec 6 2026 18:16 +0000
My checkout (branch agent/head-donnie-second), by git log -1:
- src/core/sampler.ts   70667e9d6  Brandon Church  Dec 2 2026 04:57 +0000
- config/look.json      e215785ad  Brandon Church  Dec 4 2026 02:33 +0000
- src/world/lights.ts   e215785ad  Brandon Church  Dec 4 2026 02:33 +0000
- src/world/look.ts     e215785ad  Brandon Church  Dec 4 2026 02:33 +0000
Every author's name is the same; the name tells no builder apart.
Roads by file: R1 sampler.ts; R2, R3 look.json; R4 look.json and
lights.ts; R5, R6, R7, R8 lights.ts. look.ts 69 to 73: the seats' lines.

## (v) What no file can tell, and ONE start NAMED, not granted

No file can tell:
a. how the cheek's 996 at 0.8 splits between Donnie's top and the moved
   light;
b. whether the lamp's own spot, the wide, the neon and the other men's
   spots reach these px;
c. whether the place gates sit on this head (miss 2).
The ONE start, for a: same seat, tick, tool, two runs, the same one
replaced text. X: the moved fill at 0.8 with Donnie's top at 0. Y: the
moved fill at 0.8 with Donnie's top at 0.5. Read beside B7536's X (top
full, 996 clipped): does the moved light alone clip the cheek? Low 195 s,
high 240 s (my two last two-run starts: 226 and 221.7 s). NOT TRIED: whether
the top's strength can be typed in the same replaced text; if not, I mail
and wait. It does not read b or c. It shows no mend.
