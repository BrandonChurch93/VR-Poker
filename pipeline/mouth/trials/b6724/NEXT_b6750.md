# B6750 (6): the least read for cells 1 to 4, on paper only. Nothing here is run or written as a drawer

Written at 9:17 PM MT, Dec 11 (the clock, read as this file was written). It names one read, K, for the question the
lead put: what is drawn more than 4 mm before the skin at cells 1 to 4 (which draw, which triangle, which sample).
It gives the form, the cost, a forecast (a forecast, not a bar) and what each outcome would let the builder say. It
names no cause and calls nothing MET.

## What stands under it (RESULT_A_b6724.md, RESULT_B_b6724.md, RESULT_b6697.md)

- Read B, MEASURED: at cells 1 to 4, with a green pane 4 mm before the lay's skin, the px does not take the pane's
  whole colour. So a sample of that px holds, in the store as it stands after the head's draw, a depth more than
  4 mm before the skin. B does not say which draw wrote it, nor how far before it lies.
- Read A, MEASURED: the triangle b6697 named at each px, drawn again alone, still shows with a pane 12.25, 15.07,
  15.85 or more, and 13.19 mm before the lay's skin (cells 1 to 4). That is the triangle drawn a second time over a
  pane; it is not the store as the head left it.
- b6697, MEASURED: the head is drawn once (one call, 12,646 triangles).
- So "which triangle" has one named guess at each px and no read that leaves that triangle out of the head's own draw.
  "Which draw" has the head as the guess and no read without it. "Which sample" has no read at all.

## Read K: the form

One page, rough, the tip, Vince's rough head by route, the scan of frames 0 to 52 as before, frame 46. Two cameras
only: c2_seat_r20 (cell 1) and c3_seat_l20 (cells 2, 3, 4). c4 holds none of the four and is not drawn. Nine stills at
each camera, 18 in all:
1. the plain still. Its sha256 must be b6374's, or the run is not read as a result.
2. (k1, the control) for this still alone the head's geometry is set to a second geometry object that shares every
   attribute and shape of the head's own and holds a copy of the head's own index, whole. The head's own geometry is
   put back after the still. No pane. The still's sha256 must be the plain's; if it is not, stills 3 to 5 are not
   read as results, and that is mailed.
3. (k2, which draw) the same, with an index of no triangles: the head's draw draws nothing; its three children and
   every other thing draw as they do. A green pane (as B's: 9 x 9 px, LEQUAL, no depth write) 4 mm before the lay's
   skin at each cell. Does the px hold the whole colour?
4. (k3, which triangle) the same, with the head's own index less the triangle b6697 named at each of the camera's
   cells (c2: 9462; c3: 8765, 8772, 11358). No pane. Read: the px's bytes against the plain's, and the count of px
   of the whole still that differ from the plain.
5. (k4, which triangle) as still 4, with B's green pane 4 mm before the lay's skin. Does the px hold the whole colour?
6. to 9. (k5, which sample) the head as it is. Four stills; in each, at the cell's px and at its eight neighbours, a
   green pane (LEQUAL, no depth write, 4 mm before the lay's skin at the cell's px) over one quarter of each px:
   upper left, upper right, lower left, lower right in turn. A quarter that holds a sample whose store depth is
   behind the pane moves the px; a quarter whose only sample holds the near depth leaves the px the plain's bytes.
   The neighbours that held the whole colour in B's 4 mm still are the control: there every quarter that holds a
   sample moves the px, and the bytes each quarter gives say how many samples it holds.
It sets no material, no light, no layer, no camera. It changes no file. On the page it sets the head's geometry
pointer for four stills a camera and puts it back in the same way the head's onAfterRender is put back; "put back"
is printed after each. The second geometry objects are disposed at the end.

## What is not tried and is said before it is asked

- Setting the head's geometry to a second object has not been done on the page. b6697's paint did the like on a
  mesh of its own (shared attributes and shapes, an index of its own) and drew at 2.84 to 3.79 s a still. Whether the
  head itself, so set, gives the plain's bytes is what still 2 tells.
- A pane over a quarter px has not been drawn. Where the page's four samples lie in a px is not read anywhere; I hold
  no number of it. If a quarter holds no sample or two, the control px say so by their bytes.
- There is no dry test with no page, as before.

## The cost

By A's and B's own logs (out/a/log.txt, out/b/log.txt): the stills begin at about 230 s (A's last line before them
is at 230.4 s; B's first still ends at 232.9 s after 3.55 s) and end at 326.7 s in A (33 stills) and 334.0 s in B
(36 stills), so about 2.9 s a still. 18 stills: forecast 275 to 295 s, under the 400 s stop. About 27 MB under /dev/shm (18 stills of
1.49 to 1.56 MB) and under 0.3 MB of text. Root: 0 MB during the run; under 0.3 MB of text after, if pushed, and about
1.5 MB for each still pushed to stills/mouth1. As a lesser form, stills 1 to 5 alone (which draw, which triangle;
no "which sample"): 10 stills, 255 to 270 s, 15 MB.

## The forecast, each line a guess

- (k1) the control gives the plain's bytes at 2 of 2 cameras.
- (k2) with none of the head's triangles drawn, the px holds the whole colour at 4 of 4.
- (k3) with the named triangle left out, the px's bytes are not the plain's at 4 of 4, and the px of the whole still
  that differ from the plain are 1 at c2 and 3 at c3.
- (k4) with the named triangle left out, the px holds the whole colour 4 mm before the skin at 4 of 4.
- (k5) at 3 or more of the 4 px, exactly one quarter leaves the px the plain's bytes and three move it; at the
  control px all four quarters move the px.

## What each outcome would let me say

- (k2) holds at a px: MEASURED, the near depth at that px is written by the head's own draw and by no other.
  (k2) falls: something that is not one of the head's triangles holds a depth there; it is not named by this read.
- (k3) and (k4) hold at a px: MEASURED, with that one triangle out of the head's draw the px no longer shows and no
  sample of it holds a depth more than 4 mm before the skin. The triangle is then the one drawn there, by the head's
  own draw. Why the page gives it that depth stays not read.
- (k3) holds and (k4) falls: the triangle is what shows, and something else also lies before the skin there.
- (k3) falls: the px shows without that triangle; b6697's naming does not stand for the head's own draw at that px.
- (k5) holds at a px: MEASURED, the quarter of the px in which the near depth sits. Set by sum beside the lay's
  triangle afterwards (by file, not in the run), it would say whether the lay puts the triangle over that quarter.
- (k5) with two or more quarters unmoved, or none: said by its numbers; the sample is then not told.

## The one line asked: can any of the six px be told at drawn size from the seat, by a number I hold

UNKNOWN. The numbers I hold: at drawn size (1080 x 1080, no scale) each showing is one px (b6697: the named triangle
alone moves 1, 4 and 1 px of the whole still at c2, c3 and c4), and the paint's share at the six px is 0.342 to 0.484
(R1 of b6696). I hold no number of how far each plain px's bytes lie from what they would be without the triangle
(still 4 of read K would give it), and no reader's word on any of the six. A number does not say whether an eye
tells it (B1489).
