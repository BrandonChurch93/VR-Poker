# The thread: its colour and its place, by a read (ruling B5943 (6)); written 12:45 MT, Dec 10

Hands' builder (hands_unit_twentyfive). On ad2d9f1e, 0 changed. A read: nothing is built, no bar is moved, no row
is moved. The copies are /tmp copies; no picture is pushed.

## Red first

- My mail of 11:38 named the thread's standing read as 1.71 to 1.90 of its cloth's luma. That was wrong for
  ad2d9f1e: it is the read of 9 December on 93ed14fd, before the thread's colour was changed and carried (film
  #916a63, rough #836260, in build_hands.py at ad2d9f1e). Read today on ad2d9f1e the thread stands 1.392 to 1.554.
- The colour reads inside every bar written for it. The place does not match the copies when it is counted in W
  from the hem's seen edge: ours' twin rows lie 0.04 to 0.05 W further in than H3's and H4's.

## The colour (thread_colour_bars.py on stills drawn by st400e.sh; t_thread_colour.txt): MEASURED

Seed 1987, frame 400, 2720 x 1530, both cuffs, both tiers; the box of each cuff holds the twin rows and cloth
alone; the thread is the 3 in 100 px with the highest red less blue, the cloth the box's median. The bars are those
written on 9 December from the copies H3, H4 and H5's right cuff (thr/BARS.md): (T1) the thread's luma over its
cloth's 1.37 to 1.61; (T2) hue 0 to 21 degrees, saturation 0.27 to 0.44, red over green 1.34 to 1.40, green over
blue 1.00 to 1.27.

| | thread's luma over the cloth's | hue, deg | saturation | red over green | green over blue | thread's luma | cloth's luma |
|---|---|---|---|---|---|---|---|
| rough left | 1.427 | 5.0 | 0.293 | 1.367 | 1.034 | 64.5 | 45.2 |
| rough right | 1.392 | 4.6 | 0.302 | 1.387 | 1.033 | 67.0 | 48.1 |
| film left | 1.554 | 4.4 | 0.293 | 1.373 | 1.031 | 72.2 | 46.4 |
| film right | 1.442 | 4.4 | 0.287 | 1.362 | 1.030 | 74.2 | 51.4 |
| the copies (9 December's read) | 1.37 to 1.61 | 0 to 21 | 0.27 to 0.44 | 1.34 to 1.40 | 1.00 to 1.27 | 103 to 135 | 75 to 87 |

- All four inside (T1) and (T2). The least room: rough right, 0.022 over (T1)'s foot.
- What still differs from the copies: the thread's own luma, 64.5 to 74.2 against 103 to 135, with its cloth's
  (45.2 to 51.4 against 75 to 87). The cloth's luma is the light builder's row; I ask for no number there.
- Ours' hue and green over blue lie at H5's end of the copies (H3 and H4 read hue 21, green over blue 1.22 to
  1.27); tests/hands.cuff-stitch.test.ts holds green over blue on the sheet at 0.9 to 1.15.
- Frames 833 and 1500 are not read for colour: UNKNOWN there.

## The place of the twin rows from the hem's edge (thr_place.py, hem_rows.py; t_thr_place.txt): MEASURED

By the hem's own walk and slides (hem_bars.py's), red less blue is read across the hem, 0.20 W in; a row is a peak
of it. W as pinned (ours 225 by hand; the copies as in hem_places.txt).

| cuff | first row, W in | second row, W in |
|---|---|---|
| H3's five cuffs | 0.050 to 0.051 | 0.116 to 0.119 |
| H4's four cuffs | 0.050 to 0.053 | 0.119 to 0.122 |
| H5 right, left | 0.069, 0.060 | 0.145, 0.138 |
| ours, frame 400, both cuffs, both tiers | 0.091 to 0.113 | 0.158 to 0.191 |

- Ours' rows read as two peaks each on three of the four cuffs (the hem's seen edge turns over the walk at frame
  400); the spans above hold both peaks.
- Ours' first row lies 0.022 to 0.063 W further in than the copies', the second 0.013 to 0.075.
- This is what read (a) named as the copies' dark line 0.055 to 0.070 W in: on H3 and H4 the cloth just inside
  the first row reads 0.74 to 0.95 of the cuff's luma at 0.060 W in and 0.81 to 0.88 at 0.070 W in, and the pale
  rim lies between the edge and that row (1.12 to 1.37 at 0.010 to 0.030 W in). Ours at those steps holds its pale
  band (1.05 to 1.23 at 0.040 to 0.060 W in) and its first row lies past it.
- Why, by file read and the page's own corners (cuff_shape.py on dump.mjs's files): build_hands.py lays the twin
  rows at 0.745 and 0.885 of the cuff's length, as the copies were measured for ruling B2479 (3) (0.745 to 0.76 and
  0.89 to 0.905): by the cuff's length the rows match. Counted in W they do not, for two reasons. Ours' cuff is 50
  mm long (lip to seam) on 90 by 66 to 71 mm across (0.56 to 0.76 of its width); the copies' is 147 to 153 px long on 313 to 319 px
  (0.46 to 0.49). And ours' seen edge is the hem's foot, 3 mm past the seam the rows are counted from (0.03 W).
- By a sum, not read: 0.115 of 50 mm and 3 mm more is 8.8 mm, 0.097 of 90 mm; the read is 0.091 to 0.113.
- From the seat the cuff is seen along the arm, not square on: how much of the difference is the seat's view is
  UNKNOWN (the copies' cuffs are seen square on).

## What I do with it

- Nothing is built. The thread's colour needs no trial by this read.
- The rows' place hangs on the cuff's length and on where the hem's seen edge lies; both are the hem trial's
  ground. I name it to the lead beside the hem trial's bars and take no step on it.
