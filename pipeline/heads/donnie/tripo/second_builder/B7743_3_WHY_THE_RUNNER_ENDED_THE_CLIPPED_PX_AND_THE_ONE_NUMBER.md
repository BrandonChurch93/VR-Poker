# B7743 3: why the runner ended; the clipped px left out; the one number

Written 10:57 AM MT Dec 13 by Donnie's head's second builder, on paper,
BEFORE the one start of B7743 4. Tools at 673233ad9 and 858c2cdc4,
pushed before they were run. The copy was NOT opened. Nothing typed
under src, config or tests; no state chosen or named.

## Misses first

1. THE PAGE'S CHEEK RED WAS FLATTERED, and my papers of B7729 and
   B7735 ranked the states on it. With the clipped px left out the page
   reads 1.142, not 1.066. On the SAME 1,061 px for every state X1
   (closed) reads UNDER the page; X2 stands 0.041 over it, not 0.106.
2. Leaving px out is no clean cure: the 466 px are the brightest third
   of the box, and their true red is over what a picture holds, so
   1.142 is still a floor for the page, not its red.
3. The runner's end was mine alone (below): 5 s of room for a server.
4. (iii): two tests that DRAW his head through the grade and name
   lights.ts no line of it were not opened line by line: UNKNOWN.

## (i) Why the runner ended, by file and line

  b7735_start.sh line 26   rough: CAP=40 (film: CAP=127)
  b7735_start.sh line 27   TO=$CAP (or what is left of the bound)
  b7735_start.sh line 29   the tool's 4th argument, its wall: TO - 5
                           (rough 35 s, film 122 s)
  b7704_one_start_at_rest_or_at_a_named_tick.tool.mjs line 168
                           if (wall - secs() < 30) throw "... s left of
                           the wall; not loaded"

  Rough's wall was 35 s, so the server and browser had 5 s to come up.
  They took 5.3 s (ZR's record: startedSeconds 5.3; B7709's rough took
  2.5 s). 35 - 5.3 = 29.7 by hand: under 30. Not loaded; exit 1.

  THE CHANGE (made in a NEW runner, b7743_start.sh line 27; the old one
  is not touched; no file under src, config or tests): rough CAP 50,
  film CAP 145. Every launch's own bound beside the tool's 30 s rule:

  launch  what                       bound  wall   room over  kept
                                                   the rule   times, s
  ZR      X2, rough, rest            50 s   45 s   15 s       21.5-23.1
  WR      reach alone, rough, rest   50 s   45 s   15 s       21.5-23.1
  ZRL     X2, rough, laugh           50 s   45 s   15 s       21.3-22.0
  WRL     reach alone, rough, laugh  50 s   45 s   15 s       21.3-22.0
  ZL      X2, film, laugh            145 s  140 s  110 s      110.5-117.3
  WL      reach alone, film, laugh   145 s  140 s  110 s      110.5-117.3
  Sum of the bounds 490 s by hand, under the 500 s less 2 the runner
  keeps (line 28); a launch with under its bound less 7 s left is not
  begun (line 29). The rough four go first.

  F42 (forecast): six launches, each exit 0, six stills; each server
      up inside 15 s; 300 to 400 s in all; least memory not under
      2,000 MB; no clipped px in a new still's boxes; the tree 0.

## (ii) The red read again with the clipped px left out

  Every clipped px is clipped in RED alone, and all but 8 lie in the
  CHEEK box. Cheek red and cheek level, each over the copy's:

  still                 px     clipped  all px        clipped left out
  the page film rest    1,527  466      1.066  1.412  1.142  1.194
  the page rough rest   1,527  485      1.064  1.418  1.145  1.189
  the page film laugh   1,465  226      1.324  0.937  1.461  0.775
  the page rough laugh  1,479  195      1.358  0.891  1.493  0.746
  the reach film rest   1,527  0        1.247  0.998  the same
  X2 film rest          1,527  0        1.172  0.972  the same
  X1 film rest (closed) 1,527  0        1.113  1.005  the same
  With every px at 250 or over left out (773 px, film rest): 1.182,
  1.069. The patch does not clip at rest (2 and 6 px at the laugh).

  LIKE WITH LIKE, film at rest, the 1,061 cheek px the page does not
  clip, read in every still (red, level):
    the page         1.142  1.194
    the reach alone  1.263  0.959
    X2               1.183  0.936
    X1 (closed)      1.122  0.968
  So on one set of px the reach costs 0.121 of red (not 0.181); X2
  stands 0.041 over the page; X1 stands 0.020 UNDER the page. B7735 1's
  "no way on paper eases his cheek's red" does not hold on these px for
  X1; it holds for the reach alone and for X2.

## (iii) The one number (the grade's red at 1.401): tests of record

  READS IT BY NAME:
  tests/scene.donnie.mouth-tone.test.ts line 29 (MEN_SKIN_GRADE.donnie),
    line 31 (spec.grade handed to pipeline/mouth/paint_tone.py);
    asserts line 47 (the grade's share over 0.9: the mask's, not the
    number's) and line 48 (teeth over chin 0.96 or more). FORECAST NOT
    RED: by sum 0.970, 1.019, 0.999, 1.051 (rough upper 0.010 over the
    limit; the chin's red stays cut at 1 down to 1.397 rough, 1.403
    film: at 1.401 film sits 0.002 past its cut).
  NAMES THE TABLE, NOT THE NUMBER:
  tests/world.skin.grade.test.ts line 8 (import), lines 105 and 108
    (crownSoftCap alone); its boxes are typed numbers. NOT RED.
  tests/world.vince.sockets.test.ts line 14: Vince's row. NOT RED.
  DRAW HIS HEAD THROUGH IT (src/world/lights.ts line 1343,
  skinSpec.grade), naming no number:
  tests/world.donnie.forehead-r240.browser.test.ts, asserts lines 219
    to 221. Forecast NOT RED under the reach with red at 1.401 (less
    red lowers the share at 240 or over; the two ratios moved 0.002 at
    most between X1 and X2), but NOT BY SUM: UNKNOWN until run.
  tests/world.donnie.laugh-lip-r255.browser.test.ts and
  tests/world.head.forehead-collateral.browser.test.ts (line 62 routes
    lights.ts): NOT OPENED line by line: UNKNOWN.
  The 1.401 was reckoned to meet 1.066, a mark that (ii) shows was
  flattered. To meet the page's 1.142 instead the red number would be
  higher than 1.401: by paper 5's tenths 1.50 gives 1.108 and 1.60
  gives 1.146 on all px. Not offered; not chosen.

Nothing named, offered or laid. No bar MET.
