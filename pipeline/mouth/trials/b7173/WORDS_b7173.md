# WORDS_b7173.md: B7173 (3), the two NOT READs: (a) why 19 px change in the lift still; (b) why a px takes two parts' paint. Before any tool

Written 1:06 PM MT, Dec 12. Root's free 1966 MB. Tip 166c76bcb. Hand reads before these words (own fault, said): my drawers
sheetdraw_b6374.mjs (lines 75 to 122) and idraw_b7118.mjs (lines 690, 707); the tip's src by grep (src/capture/api.ts 169, 366,
367; src/core/sampler.ts 216, 251); b6374's print.json (setup); the names inside b7118's arrays files; samp_b7058.py's sample places.

## What the files say already (STATED from those lines, to be MEASURED below)

- b6374's paint fills the triangles whose THREE corners are of the part (sheetdraw_b6374.mjs line 82), flat green, drawn after the
  head at the head's own depth. A triangle with corners of two parts is in no painted still. The head has 451 such triangles; 165
  have a corner of parts 1 to 5 (b6374's print).
- b7118's lift gives part 5's POINTS the colour. A triangle with one or two corners of part 5 takes some of it across its face.
- The rough tier draws 4 samples a px (api.ts 367, sampler.ts 216); the still's px is their mean, toned after.
- b7118's corner file holds each of the 7,439 points as the page's own vertex text placed it at frame 46, c1 (4 numbers a point).

## The way: by file first

lay_b7173.py (pushed before it runs) reads b7118's corner file and the head's file (parts), lays every triangle on the still's px by
those corners, and at each of the 4 sample places of a px names the front triangle (least depth; the head's own side kept). It
reads the places both ways (as laid, and with 1 - x, which C7 read on the page) and says which agrees with the painted stills. Then
it prints rows (K1) to (K6). It starts no page, makes no still, changes nothing.

The lead's thought (draw the plain twice, count the px that differ): answered by file already, MEASURED: b6374's start and b7118's
start gave c1's plain with the same bytes (9da0ca59754e210a), and the still after the lift has them too. 0 px differ start to start.

Starts: none asked for now. If (K3) or (K5) falls, I name the one start I rank first in the paper, with its forecast and bound
(under 360 s), and spend it only after the words for it are pushed.

## Forecasts

- (K0) exit 0, under 90 s.
- (K1) The lay against part 5's painted still, c1: the px with a sample or more whose front triangle is all of part 5, and the px
  that differ at all in part 5's painted still (180): 170 or more are in both, by the better of the two ways.
- (K2) By the head's file: 451 triangles have corners of two parts or more; more than 20 of them have a corner of part 5 and a
  corner of part 0.
- (K3), for (a): each of the 19 px has a sample or more whose front triangle has one or two corners of part 5, and no sample whose
  front triangle is all of part 5: 19 of 19.
- (K4) Of the 198 px that differ in the lift still, 190 or more have a sample whose front triangle has a corner of part 5. Px not
  among the 198 that have such a sample: 6 or fewer.
- (K5), for (b): of c1's 31 px that pass in two painted stills, 25 or more have a sample whose front triangle is all of the one
  part and another sample whose front triangle is all of the other.
- (K6) In part 4's painted still, of the px whose 4 samples all lie on triangles all of part 4, more than half are 124, 210, 63.

What each outcome names, and no more: (K3) HELD: the 19 px lie on triangles the paint leaves out and the lift colours; by file,
by the lay. (K5) HELD: a px is the mean of 4 samples and its samples lie on triangles of two parts; each part's paint fills its own.
(K5) FELL: the px that fail are listed with each sample's front triangle, the next one behind it and the depth between; no cause
named past that. Any FELL is said first, as it came.

## Added 1:09 PM MT, after lay_1.out (exit 0, 3 s), before the second run. (K3) fell 18 of 19; (K6) fell; said first in the paper

The reader gets one option (`other`: the places the other way) and three rows more. Nothing else in it changes. Read from
lay_1.out before these words (so the level rule below is made after seeing its table, said): the full paint is 156, 221, 86; a px
with 1, 2, 3 samples of paint shows G near 146, 191, 210 to 214.
- The level rule, mine, for this read alone: samples of paint in a painted px by its G: 1 under 175; 2 from 175; 3 from 206; 4 from 218.
- (K7) for (b): at each of the 31 px the two parts' samples by that rule sum to 4 or fewer: 31 of 31; 27 or more sum to 4.
- (K8) for (a): with the places the other way (1 - x), 17 or more of the 19 px have a sample on a triangle with one or two corners
  of part 5; (581, 530) is one of them.
- (K9) Of the 19 px, more rose in luma in the lift still than fell (print: how many of each).
