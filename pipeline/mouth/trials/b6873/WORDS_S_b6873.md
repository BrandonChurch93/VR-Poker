# B6873 (1): the sum over a fine grid of the px. Words and forecast, pushed before the one start

Written by the first mouth's builder before any start. No page, no draw, no make, no still. No src line changed, no head file changed,
nothing placed, offered, laid or deleted. No cause is named here.

## What stands before it (from the pushed papers)

- RESULT_P_b6837.md: with the named triangle alone left out of the head's own list, the px changes, at 4 of 4 (MEASURED).
- RESULT_W_b6837.md, W1: with corners as the lay holds them, at 1/16 px and at 1/256 px, the named triangle covers a MADE sample place
  before the lay's skin at 0 of 4 (MEASURED by sum).
- Read A: the named triangle drawn alone lay 12.25, 15.07, 15.85 or more, and 13.19 mm before the lay's skin (MEASURED on the page).
- The four sample places are MADE (px5_b6832.py, the line `SUB = [`), not read from the page. The page says SUBPIXEL_BITS 4 and samples 4
  (MEASURED, RESULT_P_b6837.md); it gives no sample places (NOT READ).

## What the sum reads

Tool: `grid_b6873.py`, started once by `run_b6873.sh`, ended from outside at 60 s. The lay is px5_b6832.py's own lines, taken by content.

1. For each of the four named triangles (9462, 8765, 8772, 11358; frame 46), with corners as the lay holds them and moved to 1/16 px:
   - over 64 by 64 places of the px: how many the triangle covers and where in the px they lie; the triangle's depth there against the
     lay's nearest facing skin; how many of them are within 1 mm of read A's mm (for 8772: 15.85 mm or more);
   - the triangle's plane carried over the whole px, covering or not, against the skin; where that is within 1 mm of read A's mm;
   - the same at nine places: the px's middle, the four MADE places a (.375, .125), b (.875, .375), c (.125, .625), d (.625, .875), and
     the four mirrored top to bottom: a (.375, .875), b (.875, .625), c (.125, .375), d (.625, .125);
   - a map of the px in 16 by 16 squares of 1/16 px.
2. For each of the five px ((472, 535), frame 20, c1, among them): the facing faces of the px's own part within 1 px of the middle, read
   together: grid places covered by any; covered with one of them before the skin.
3. A check: the skin's depth by this tool's sum against px5's ray at the nine places of each px.

STATED limits: the page's sample places are not read; the fill rule on a shared side is not modelled (a place on a side counts as
covered); the skin's depth is the lay's exact one; a moved corner keeps its own depth; "within 1 mm" is MADE, as in w1_b6832.py.

## Forecast (written before the start; each row is said HELD or FELL after, none reworded)

- (S1) one start, exit 0, 3 s (band 1 to 10 s); bound 60 s, ended from outside.
- (S2) corners at 1/16 px: the named triangle has a covered grid place that lies before the skin at 0 of 4.
- (S3) corners at 1/16 px: the named triangle covers one of the four mirrored places at 2 or more of 4.
- (S4) corners at 1/16 px: the triangle's plane carried over the px is within 1 mm of read A's mm before the skin at some grid place at 4 of 4.
- (S5) frame 20, (472, 535), corners at 1/16 px: grid places covered by a facing lining face that lies before the skin there: 0.
- (S6) the check: greatest difference under 0.001 mm; places where one gives a skin and the other none: 0.

No forecast is given for the plane at the px's middle or at the MADE places: px5.out holds the plane at those five places already.

## What each outcome would leave standing (STATED, no cause named)

- If (S2) holds and (S3) falls: no sample place of the eight read is covered before the skin; the rest of W1 stays not read by sum.
- If (S3) holds and (S2) holds: a mirrored place is covered, but the triangle's own depth there is behind the skin; cover alone would not
  give the px by the lay's depths.
- If (S4) holds: the page's stored depth of read A is a depth the triangle's plane has somewhere in the px; where, against the covered
  places, is what the print says.
- Whatever comes, the page's own sample places and its stored depth at (472, 535) stay NOT READ until B6873 (3)'s one page run.

## Limits kept

One process at a time. No start under 1,640 MB free on root, under 1,500 MB of memory available or over load 4 (the runner reads them).
The runner will not start twice (it stops if out/grid.out is there). Before the push: a parse of the tool's text for syntax only
(`ast.parse`, nothing of the tool runs), and `bash -n` of the runner.
