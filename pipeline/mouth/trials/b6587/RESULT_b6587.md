# B6587 (c): the result of the sum, as measured. No draw.

Written Dec 11, 4:46 PM MT (clock read). The print is edge.out (sha256 begins 95361c9c5c660100), made by edge_b6587.py as pushed at 1d97ea446, one run.
**The eye is made from setCamera's arguments, not read from the page; every px number here rests on it.**

| cell | the lay's front at the px's middle | px from the middle to the nearest edge | from the px's square | beside 1.21 px | how the nearest edge meets | the front triangle's three edges |
|---|---|---|---|---|---|---|
| c2 (504, 545) | skin 3990 (3,721 of 4,096 cells; 3989 the rest) | 0.401 | 0.000 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |
| c3 (497, 527) | skin 1535 (2,343; 3985 1,676; five more 77) | 0.070 | 0.000 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |
| c3 (502, 562) | skin 2556 (3,772; 2496 the rest) | 0.426 | 0.000 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |
| c3 (528, 556) | skin 1559 (4,096) | 0.696 | 0.042 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |
| c3 (529, 526) | skin 2554 (4,096) | 0.747 | 0.055 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |
| c4 (540, 566) | skin 1566 (2,379; 4040 1,356; 4031 361) | 0.169 | 0.000 | nearer: not told apart from an edge px | both corners shared by row | 3 of 3 by row |

## The forecast against the print

- (v1) 6 of 6 within 1.21 px of an edge: **HELD**, 6 of 6 (0.070 to 0.747 px by the px's middle).
- (v2) 0 of 6 at a corner lying on an edge: **HELD**, 0 by the nearest edge and 0 by any edge of the front triangle (told at rest within 0.001 mm; none within the looser 0.1 mm either).
- (v3) at least 1 of 6 nearest edges met by place alone: **FELL**, 0 of 6. All 18 edges of the six front triangles are shared by row.
- (v4) the ground over 90 per cent: **HELD**: of the skin px within 30 px of the cells, 93.6 per cent (c2, 2,602 px), 90.8 per cent (c3, 7,807 px) and
  93.0 per cent (c4, 2,775 px) lie nearer than 1.21 px to an edge of their own triangle. So (v1) tells the six cells apart from nothing.
- (v5) skin first at the middle of 6 of 6: **HELD**.

## For the head's builder

- The rows of each front triangle's corners and of its neighbours' third corners are in edge.out, each with its part, rest place, move
  at frame 46, and the other rows at its rest place. Of the 18 corner rows 2 share a rest place with another row (6795 with 1751; 1712
  with 6862), each pair with moves that differ by 0.0000 mm.
- The whole rough head: 6,598 rest places for 7,439 rows; 677 places hold more than one row (1,518 rows); in 2 of those places the rows
  carry moves that differ at frame 46, the greatest by 4.1186 mm. Which rows: twins_b6587.py, pushed with this paper before its run.
- About the cells the skin edges in front meet by row 559, 1,139, 406 and by place alone 50, 117, 43 (c2, c3, c4); in c3 18 are open.

## What it does not say

Why a part behind the skin is drawn in the six cells: NOT READ. No drawn px was read by this sum.

## Dated line, Dec 11, 4:47 PM MT (clock read): the second reader's print, twins.out (sha256 begins 0ed61cdc85b26af0), one run of twins_b6587.py as pushed at abcac5d71

The eye is made, not read; every px number rests on it.

- (w1) 2 places: **HELD**.
- (w2) neither within 30 px of a cell: **FELL** for place 2 in c4 (26.6 px from (540, 566)); held for place 1 (94.0 to 127.2 px) and for place 2 in c2 (57.6 px) and c3 (32.4 px).
- PLACE 1, rest (56.263, 27.108, 24.046) mm: rows 1058 and 3500, both skin. Their moves at frame 46 differ by 0.7924 mm, 0.49 to 0.51 px apart
  in the three views. Both rows are corners of triangles 329 and 2187, so those two triangles have no width at rest and open at this instant.
  The shapes whose own move differs between the two rows: eyeBlinkLeft, eyeLookOutLeft, eyeLookUpLeft, eyeSquintLeft, browInnerUp, cheekSquintLeft, noseSneerLeft.
- PLACE 2, rest (-1.958, -192.641, -107.196) mm: 68 rows, 6090 to 6157, all marked skin, **on 0 triangles** (no triangle of the head names
  any of them, so nothing is drawn from them). Their moves differ from row 6090's by up to 4.1186 mm (jawOpen, mouthSmile, mouthStretch,
  cheekSquint, noseSneer and others).
- Of the 18 third corners of the six front triangles' neighbours, 4 share a rest place with another row, each with moves that differ by 0.0000 mm.
- So at this instant no pair of rows that shares a rest place and moves apart is a corner of the six front triangles or of their neighbours.
