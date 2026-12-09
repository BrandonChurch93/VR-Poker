# NOTES b4929 (Sal's scene, second): bar L6 as five rows, P1 (the painted parting, the ONE trial), the poses, the close of O5

Scratch only. Nothing here is in src, nothing is placed. Every number MEASURED on my machine by the command named,
unless marked STATED or UNKNOWN. The keys of the sheets are not here and are not in any commit; they went to the lead
alone. Files named `b4929.*` lie in `scratch/`.

## What was asked (B4924 (5), B4929, B4968)
- L6: "on the wing's lower run a dark red-brown parting of Lum 0.13 to 0.27 of the wing's own and 0.013 to 0.046 W
  broad; none above the lower run". Cloth of my own: ONE trial with L6 first.
- B4929 (1): the rule stands with the threshold 0.30 named as mine and the copy's readings at 0.27 and 0.33 beside
  every number; the chin row's rule in words at the head of the file; both readings (by colour, by the kind map)
  until one is shown to be the outline's.
- B4929 (2): P1 is the ONE trial: scratch only, in the draw script, no geometry moved, head move at most 0.1 mm.
  Under P1, L6e stays NOT MET by name. There is no third gap form.
- B4929 (3): at tick 58, tick 124 and the laugh's peak, on both tiers, the band's px with no skin within 0.06 W.
- B4929 (4): the strips count with the band's px apart. B4929 (5): no edit of the felt bounce by me.
- B4968: O5 (the upright form) closed, not carried; the standing finds on the NOT MET list; one print and ONE form more.

## L6 as rows (`b4929.l6.py.txt`, bars `b4929.l6.bars.txt`; today `b4929.l6.today.txt`)
L6a: no parting higher than 0.23 W over the chin row. L6b: of the rows from 0.11 to 0.18 W over the chin row beside the
wing, 0.90 or more hold a parting. L6c: the parting's Lum 0.13 to 0.27 of the wing's own. L6d: its breadth 0.013 to
0.046 W. L6e: over 0.23 W, rows that hold 0.009 W or more of px under 0.55 of the wing's Lum. A px is of the parting
when its Lum is under THR of the wing's own; THR 0.30 is mine, the copy is read at 0.27, 0.30 and 0.33.
The copy at 0.27 / 0.30 / 0.33 (left, right): L6b 1.00, 1.00 at each; L6a 0.201 / 0.224, 0.220 / 0.224,
0.234 / 0.234 (NOT MET at 0.33); Lum 0.21 / 0.14, 0.23 / 0.16, 0.26 / 0.17; breadth 0.0140 / 0.0187, 0.0140 / 0.0234,
0.0187 / 0.0234 W.

## P1 as drawn (`b4929.draw36.mjs.txt` = the draw script of B4924 with one block added; `b4929.rimpx.py.txt`)
- A dark red-brown tint (0.090, 0.016, 0.015) multiplied on the wing's own paint before the lights, on the wing's px
  within a radius of a line through 19 places a side on the wing's inner end (rows y 509.5 to 545.5 of the close eye),
  2.7 px (0.0105 W) into the wing. Soft edge 0.30 mm. Radius 2.75 to 3.70 mm rough; 2.43 to 7.20 mm film (two
  places a side stand out; left as drawn), middle 2.83 to 2.89 mm.
- The band is kept in the mesh's own coordinates, so it goes with the cloth. A first draw with the band set in the
  room differs from it at rest by 13 px rough, 37 px film, at most 1 of 255.
- No geometry moved: the kind maps (wing, head, shirt, headnowing, headalone) differ from today's by 0 px in all 14
  draws (8 close, 2 seat, 4 side). Head move at the fit 0.000 mm in every draw (logs). The 13 eyes were not drawn again.

## P1 by L6 (`b4929.l6.table.p1.txt`; `python3 l6/table.py`), rough left / right; film left / right
| row | THR 0.27 | THR 0.30 (mine) | THR 0.33 | bar |
|---|---|---|---|---|
| L6a highest, W | 0.211 / 0.203; 0.184 / 0.184 | 0.211 / 0.203; 0.184 / 0.184 | 0.230 (NOT MET) / 0.203; 0.184 / 0.184 | at most 0.23 |
| L6b share | 0.67 / 0.72; 0.12 / 0.06 | 0.87 / 0.78; 0.24 / 0.17 | 0.93 (MET) / 0.83; 0.29 / 0.22 | at least 0.90 |
| L6c Lum | 0.19 / 0.21; 0.19 / 0.19 | 0.20 / 0.21; 0.20 / 0.19 | 0.22 / 0.21; 0.22 / 0.24 | 0.13 to 0.27 |
| L6d breadth, W | 0.0117 (NOT MET) / 0.0195; 0.0195 / 0.0234 | 0.0176 / 0.0195; 0.0234 / 0.0195 | 0.0156 / 0.0195; 0.0234 / 0.0352 | 0.013 to 0.046 |
| L6e rows | 30 of 59 / 23 of 36; 5 of 56 / 7 of 35 | the same | the same | NOT MET by name |

Today at 0.30: L6b 0.06 / 0.00 rough, 0.00 / 0.00 film. Rough by colour at 0.30: L6b 0.85 / 0.78.
L6b is NOT MET on both tiers. Cause: where the wing's inner edge stands steep the band is 2 px along a row (0.009 W is
2.3 px), and on film rows y 518 to 521 left and 524 to 527 right it is 0 px (the cream's inner end jumps at the edge's
teeth). No second trial was drawn.

## The poses (`b4929.poses.print.txt`; `python3 p1/poses.py`)
Tick 58 of D2.10: Sal laughs, the head's whole turn 13.7 deg, moved 201 mm. Tick 124: idle, yaw -20.6 deg, 98.6 mm.
The laugh's peak (my reading): tick 285 of F1.03's take (night.later, seed 1987), the greatest whole turn of the head
from tick 0 in 400 ticks, 16.6 deg, jawOpen 0.28, 223.4 mm (`b4929.scan.mjs.txt`). Band px = wing px where P1's still
differs from today's. With no skin within 0.06 W on its row (of the band px); in any direction:
rough rest 27 of 521; 0. tick 58 9 of 250; 0. tick 124 34 of 533; 0. laugh 3 of 312; 0.
film rest 66 of 686; 0. tick 58 6 of 262; 0. tick 124 299 of 1009; 0. laugh 9 of 258; 0.
Band px mean Lum of the wing's: rough 0.32, 0.43, 0.30, 0.41; film 0.48, 0.54, 0.44, 0.57.
My own look at tick 124 film (`b4929.look_t124_film.png`, today left, P1 right): a broken dark line along the wing's
toothed inner edge and a second stretch under it toward the tie.

## Strips with the band apart (`b4929.strips_p1.print.txt`) and by colour (`b4929.bycolour.p1.txt`)
Dark px (under 0.5 of the wing's Lum) 2 px or more inside the wing's closed outline, band + rest (today):
close rough 37 + 0 (0), film 109 + 35 (36); seat 0 + 0 (0), 5 + 18 (18); left 43 + 0 (0), 110 + 33 (34);
right 38 + 0 (0), 133 + 35 (35).
By colour the leaf end of P1 reads the same as today's on both tiers and sides; chin row y 548 / 517, W 256 / 261.
The rough still's skin count by the copy's rule rises from 46052 to 46359 with P1 (film 47104 both); cause UNKNOWN.

## The sheets
- m400 (`sheet_sal_collar_b4924.png`): two readers answered. STATED by the lead (B4968): lean and breadth, the upright
  form nearer; tip, neither; bow, the readers part; inner edge, the standing form nearer weakly; a dark line 1 to 2 px
  inside the LEFT wing, 2 to 7 px from its outer edge, 52 to 93 px long, on the upright form alone.
- `sheets/sal2` commit 6614758ccec6b926445db85c06d79b2b36a1654b, `sheets/sal2/sheet_sal_collar_b4929.png`
  (3,202,085 bytes, 1352 x 4470, sha256 1ffabdb61b66df0bd0a0835ba785e93ed82ac0ec48733c83f151209424f88b16): today
  against P1, eleven rows (three from the seat, two close at rest, six close at the three poses), built by
  `b4929.sheet12.py.txt` (the lot is drawn by the system's random source at run time; the file holds no lot).
  To the clerk 5:50 AM with six questions, the width rule word for word. No reading yet.

## NOT MET, by name
- As in NOTES.b4856 section 7 and NOTES.b4924's verdict (L4 both tiers, L7 rough left, L8 both tiers).
- O5, the upright form: CLOSED, not carried (B4968). It brings a line the standing collar does not have (1 to 2 px,
  inside the left wing, 2 to 7 px from the outer edge, 52 to 93 px); neither form has the copy's lower end (the copy's
  17 px broad and blunt; ours 11 to 13 px ending in 1 to 3 px). The standing collar stays.
- Standing finds, named by the second reader on both cells alike (STATED, B4968): the jagged edge under the jaw (a
  6 px jump at x 121 in row 4; seen in rows 3, 6, 8); the flat collar tone with a brown rim line; the strip beside the
  jaw; the sharp points.
- P1: L6b NOT MET on both tiers at 0.27 and 0.30 (rough left alone meets it at 0.33, where L6a is NOT MET there);
  L6e NOT MET by name. No third gap form.
- Facing: CARRIED, NOT PLACED. T1, J1: not carried.
