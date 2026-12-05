# Sheet R: the upper lip seen from its back, mended where a shape is carried through the sculpt

All MEASURED on Dec 2, 2026, 8:05 to 8:27 PM MT, by head_builder_twelve. A and B are the sheet's letters; the key is in
`lip_pair_sheet_R.key.txt`, apart from the sheet. Both heads' stills were made with `--lamp-in-eyes=0`.
The count is `trials/lip_back.py`: pixels where a line from the camera meets a face of the skin from its BACK first,
0.23 mm a pixel (`--size=1740 --height=0.40`). The laugh's other weights: mouthSmile 0.847, jawOpen 0.714,
cheekSquint 0.988, sal_cigarClench 1, mouthFrown 0.063, mouthShrugLower 0.09.

## The cause (the middle column, both mouthUpperUp at 1)

Between the nose and the lip the template's skin is about 10 mm tall (common frame z -53 to -63); the sculpt makes it
3.4 mm tall on the built head (z -52.9 to -56.3). The template lifts the points of that band 5.2 to 8.2 mm. Carried
through the squeezed band they come out with as little as 1.5 mm (at common z -58.6 to -60.9), while the lip's edge under
them keeps 6 to 7.5 mm. The lip's edge passes the skin above it, and the lip is seen from its back.
The mend: in that band a named shape's lift is no less than a share of the template's own lift (`sculpt.carryFloor`).

## What got worse on A against B (first)

| what | B | A |
|---|---|---|
| shapes changed | - | 12: mouthUpperUpLeft / Right (at most 2.22 / 2.35 mm a point) and the ten speech shapes that mix them: FF 1.23, SS 1.06, DD 0.88, TH 0.70, CH 0.70, E 0.70, I 0.70, aa 0.53, nn 0.42, kk 0.35 mm |
| the cigar's side of the lip, player's eye: pixels where the skin stands 0.5 mm or less behind the cigar. clench 1, jawOpen 0.2, mouthUpperUp 0.3 | 75 px | 80 px |
| the same, clench 1, mouthUpperUp 1 | 15 px | 25 px |
| the same, the laugh's biggest pulse (0.51) | 49 px | 52 px |
| the same from the front, clench 1, mouthUpperUp 1 | 27 px | 28 px |
| stretch p99 of a speech shape alone: viseme_TH / viseme_E | 1.681 / 2.065 | 1.683 / 2.070 |
| least squeeze, viseme_aa | 0.213 | 0.212 |
| share 0.55 (NOT the letter A): the build's own table counts 1 point of the upper teeth (of 280) through the soft face in mouthUpperUpLeft at 1; the point stands 9.93 mm from the nearest soft face. At 0.5, 0.6, 0.65 and 0.8 it counts 0. UNKNOWN why. | 0 | 0 at 0.6 |

## The count (player's eye / front)

| mouthUpperUp (both sides) with the laugh's other weights | B | A |
|---|---|---|
| 0.2 | 24 / 11 px | 0 / 0 px |
| 0.3 | 127 / 132 px | 0 / 0 px |
| 0.51 (the laugh's biggest pulse) | 445 / 311 px | 0 / 0 px |
| 0.6 | 585 / 252 px | 0 / 0 px |
| 0.8 | 907 / 130 px | 0 / 0 px |
| 1.0 | 798 / 4 px | 0 / 0 px |
| mouthUpperUp alone at 1 (clench 0) | 695 / 0 px | 0 / 0 px |
| mouthUpperUp alone at 1, clench 1 | 714 / 0 px | 0 / 0 px |
| clench 1, jawOpen 0.1, mouthUpperUp 0.5 | 2 / 2 px | 0 / 0 px |
| clench 1, jawOpen 0.2, mouthUpperUp 0.3 | 0 / 0 px | 0 / 0 px |
| the smile (row X) | 5 / 0 px | 5 / 0 px |
| viseme_FF at 1; viseme_SS at 1 | 0 / 0 px | 0 / 0 px |
| rest | 0 / 0 px | 0 / 0 px |

The brief's "87 px at 0.3 today" is the eleventh's trial u1; B reads 127 px here, as in the eleventh's own table.

By share (player's eye, 0.2 / 0.3 / 0.51 / 0.6): 0.5 gives 0 / 0 / 1 / 45 px; 0.55, 0.6, 0.65 and 0.8 give 0 / 0 / 0 / 0.
The front reads 0 at every share. 0.6 is the smallest share built that reads 0 everywhere with nothing new in the build's
through table.

## What else moves

| what | B | A |
|---|---|---|
| points moved at rest (of 17,069 in the dump) | - | 0 |
| every other shape (56 of 68) | - | no point differs by 1e-9 m |
| stretch p99 of the shape alone, mouthUpperUpLeft / Right | 1.691 / 1.657 | 1.665 / 1.624 |
| least squeeze, mouthUpperUpLeft / Right | 0.078 / 0.084 | 0.195 / 0.094 |
| stretch p99, viseme_FF / viseme_CH | 1.295 / 2.210 | 1.275 / 2.176 |
| the build's through table (all rows) | the same | the same |
| the cigar's side of the lip, player's eye, clench 1, jawOpen 0.1, mouthUpperUp 0.5: skin 0.5 mm or less behind the cigar | 48 px | 32 px |
| the same, viseme_FF at 1 with clench 1 | 75 px | 68 px |
| the same from the front: jawOpen 0.2 / upperUp 0.3; jawOpen 0.1 / upperUp 0.5; FF | 30; 22; 49 px | 26; 20; 41 px |
| the gate (3 files, 14 tests) on A's head | passed | passed |
| points of the film / rough head | 17,777 / 7,902 | 17,777 / 7,902 |

The cigar's side is NOT the faces' owner's own measure (its 82 px at 0.533 s of D1.14 was read on its take); it is
`lip_back.py --cigar=1`: the pixels where the cigar is met first and the skin stands 0.5 mm or less behind it on the same line.
