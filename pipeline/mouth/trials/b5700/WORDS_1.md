# WORDS_1.md: the lead's B5700 (1): a read alone of the three dark px of the 35-degree rough still. Written 11:49 PM MT, Dec 9 (the clock's print), before any draw

No trial, no mend, no bar; no head file and no material is changed; nothing is placed, named or carried. (T2s), (P6) on film, the rough's lower row and
(P3s) stay NOT MET by name. All draws and prints in /dev/shm; root takes commits of text alone. Before each draw the chain prints root's free MB (stop 350),
/dev/shm (900), the load (4) and the memory (1,500). One draw at a time; a failed draw stops the chain; no second try.

## The px
In the still lmB_r35 (rough VT95r 27ea6640, the laugh's peak, seat 1's eye and aim, 35 degrees upright, 1280 x 720, the base tree b581e6db): (641, 391) and
(637, 392), both [0, 0, 0], on the upper edge of the lower teeth; (682, 359), [28, 2, 3], at the mouth's corner.

## The angles and the draw sizes I take (said before the draws): FIVE draws, all rough, the laugh's peak, the same eye, aim and tree, by `drawk.sh`
(drawlit94c.sh's own call of proofb29.mjs for the laugh, with the upright angle, the width and the height as words; nothing else changed)
| draw | file | upright angle | size | what it tells |
|---|---|---|---|---|
| k1_r35b | VT95r 27ea6640 | 35 | 1280 x 720 | the same draw a second time: are the px there again, at the same places |
| k1_c35 | the carried rough ad91a0d7 | 35 | 1280 x 720 | are they in the carried file's draw too (VT95r differs from it by colour bytes alone; the tool checks that the rows' places and the triangles are the same) |
| k1_r30 | VT95r | 30 | 1280 x 720 | the same places a little larger |
| k1_r40 | VT95r | 40 | 1280 x 720 | the same places a little smaller |
| k1_r35x2 | VT95r | 35 | 2560 x 1440 | the same view with each px of the first still as 2 x 2 px |
In hand and read beside them, no draw: lmB_r35 (35), lmB_r70 (70), lmB_r13 (13.3), all VT95r at 1280 x 720.

## The read (`black1.py`, pushed before the draws), for each of the eight stills
- The lay: bar4s.py's own draw at the still's angle, 8 x 8 cells a px of the still, in the box that x 596..664, y 350..380 of the 70-degree view becomes
  at that angle (about (640, 360), times tan 35 / tan of half the angle; times 2 for the larger still).
- "The mouth's field": the px with a cell or more of a part of the mouth (skin behind the lips, teeth, gums, tongue, lining).
- Printed: the field's px; of them the px with luminance under 12 and the px of [0, 0, 0]; for each such px (the first 12) its place, colour, cells by part
  and the triangles under it; for each of the three px above, the place where its middle falls in this still, that px's colour, and the darkest px within
  one px of the first still about it (scaled), with its place and colour: "there" if that darkest px is under luminance 12, "not there" if not.
- From the file (once for VT95r; the carried file's rows named if they differ): for every triangle under a px of [0, 0, 0] in any still, and under
  (682, 359): its part, its rows, each row's stored colour, the length of its NORMAL and TANGENT, the TANGENT's fourth number, normal times tangent, the
  greatest angle between two of its three normals, the least length of the normal laid across the triangle (by its three corners' weights, a grid of 21 a
  side), its area in the posed head (square mm) and its area in each of the two texture layouts. And over the whole head: rows whose NORMAL or TANGENT is
  not of length 0.9..1.1 or is not a number, and rows whose normal and tangent lie within 8 degrees of one line, by part.

## What counts as the cause "in words if the files give it"
I name a cause only if (a) a number of the file is out of its own range at the triangles under the px (a normal or tangent of no length, or lying on one
line; a triangle of no area in a layout) AND (b) the five draws agree with it (the px stand on those triangles at every angle where a draw's px reaches
them). If the px are in the carried file's draw too, they are not of VT95r's colour bytes. If they move or go with the angle or the size and no number of
the file is out of range, the cause stays UNKNOWN and I say what was ruled out. The page's shading code is read for what it does with these numbers only if
(a) finds something; no file of the game is changed.
