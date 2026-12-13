# B7743 5: the six owed stills; both tiers, at rest and at the laugh

Written 11:05 AM MT Dec 13 by Donnie's head's second builder, after the ONE
start of B7743 4 (336 s by the runner's count; no retry). Paper 3, the
runner and the tools were pushed before it (119d0c6df). Nothing typed
under src, config or tests; no state chosen or named.

## Misses first

1. PATCH OVER CHEEK AT THE LAUGH DID NOT FOLLOW MY SUMS. Three of the
   four new laugh cells miss by 0.014 to 0.028, one high and two low.
   The boxes are ridden to each laugh still anew (19 to 44 marks
   moving as one, a turn of 4.2 to 5.3 degrees), so at the laugh this
   number carries about 0.03 of the ride itself. It reads a place on
   his skull (B7718 1); I forecast it as if it read his skin.
2. F37 FELL at both laughs and F33 at the film laugh; F40 FELL in
   three of seven.
3. The page's cells are KEPT stills and their cheek red reads LOW (red
   clips: paper 3 (ii)); the table gives both readings.
4. On rough at rest 23 px (X2) and 35 px (the reach alone) of his skin
   clip under the head's mask; none lies in the two boxes.
5. The copy's cell is again cut from my kept sheet of B7669 (a jpeg of
   a jpeg); the copy was not opened.

## The start, by its own logs

  launch  what                       gates before (pgrep,   exit  s
                                     memory, root free)
  ZR      X2, rough, rest            0; 4,983; 2,054 MB     0     23.1
  WR      reach alone, rough, rest   0; 4,978; 2,054 MB     0     24.5
  ZRL     X2, rough, laugh           0; 4,980; 2,054 MB     0     25.6
  WRL     reach alone, rough, laugh  0; 4,974; 2,054 MB     0     25.6
  ZL      X2, film, laugh            0; 4,979; 2,054 MB     0     117.7
  WL      reach alone, film, laugh   0; 4,976; 2,054 MB     0     116.6
  Servers up in 2.4, 4.1, 4.1, 4.1, 4.1 and 3 s (15 s of room each).
  336 s in all. Least memory 2,091 MB (the watch), 2,088 MB (the
  tool's own, in ZL). Stop rule not met. After: pgrep 0; memory 4,970
  MB; the tree /tmp/w/j3 at 0743e0b4e, status 0.

## Every cell, MEASURED from a still (each but the last over the copy's)

  state        tier  pose   cheek   cheek  patch over  still
                            level   red    cheek
  the page     film  rest   1.412   1.066  0.242       kept
  the page     rough rest   1.418   1.064  0.241       kept
  the page     film  laugh  0.937   1.324  0.397       kept
  the page     rough laugh  0.891   1.358  0.408       kept
  reach alone  film  rest   0.998   1.247  0.708       kept
  reach alone  rough rest   1.001   1.246  0.758       NEW
  reach alone  film  laugh  0.808   1.437  0.933       NEW
  reach alone  rough laugh  0.788   1.464  0.988       NEW
  X2           film  rest   0.972   1.172  0.705       B7735's
  X2           rough rest   0.975   1.170  0.755       NEW
  X2           film  laugh  0.785   1.348  0.952       NEW
  X2           rough laugh  0.772   1.389  0.972       NEW
  X1 (closed)  film  rest   1.005   1.113  0.707       kept
  X1 (closed)  rough rest   1.008   1.112  0.757       kept
  X1 (closed)  film  laugh  0.809   1.277  0.969       kept
  X1 (closed)  rough laugh  0.799   1.296  0.973       kept
  The copy's own: cheek level 0.3963, cheek red over green 1.8205,
  patch over cheek 0.893 (kept, B7673; the copy is at rest).
  No px clips in a box of a new still. The page's cheek red with its
  clipped px left out: 1.142, 1.145 (rest), 1.461, 1.493 (laugh).

  THE TWO TIERS AGREE at rest: the reach alone 1.247 and 1.246; X2
  1.172 and 1.170; levels within 0.003. At the laugh rough reads
  redder than film by 0.027 (the reach alone) and 0.041 (X2).

  BESIDE THE PAGE WITH ITS CLIPPED PX LEFT OUT (film, rough):
    at rest   the reach alone +0.105, +0.101; X2 +0.030, +0.025
    at laugh  the reach alone -0.024, -0.029; X2 -0.113, -0.104
  (differences by hand from the rows above). At the laugh both read
  LESS red than the page's unclipped px; at rest both read more.

## Forecasts

  F33 X2 patch over cheek: film rest 0.705, rough rest 0.755, rough
      laugh 0.972: STOOD. Film laugh 0.952 (band from 0.964): FELL.
  F37 the reach alone: rough rest 0.758: STOOD. Film laugh 0.933
      (from 0.964): FELL. Rough laugh 0.988 (to 0.978): FELL.
  F38 X2 level and red within 0.015 of the sums: all four cells
      STOOD (widest: rough laugh's red 1.389 against 1.376).
  F39 the reach alone, the same: all three STOOD (widest: rough
      laugh's level 0.788 against 0.801).
  F40 patch over cheek within 0.008 of the sums: four STOOD (both
      states at rest on both tiers; X2 rough laugh). Three FELL: X2
      film laugh 0.952 against 0.966; the reach alone film laugh
      0.933 against 0.961, rough laugh 0.988 against 0.965.
  F42 the start: six launches, six at 0, six stills, servers inside
      15 s, 336 s, least memory 2,088 MB, no clipped px, tree 0: STOOD.
  F35, F36 (the tests under the reach alone): not run: NOT JUDGED.

## The sheet

  WHOLE (git-ignored; rides the mail): deliver/b7743/
    b7743_sheet.rest_laugh.film_rough.page_reach_X2_P3.jpg, 932,028
    bytes, 4332 x 2119, jpeg quality 70, sha256 042af72a772a...
  TO PUSH (no px of the copy): b7743_sheet.rest_laugh.film_rough.
    page_reach_X2.no_px_of_the_copy.jpg, 925,465 bytes.
  Twelve cells, film above and rough below, three at rest and three at
  the laugh, the copy's cell beside them, the boxes' strip under. I
  looked at it once drawn: twelve heads, no text cut. The PNG stills
  stay at /dev/shm/s1/b7743/ and /dev/shm/s1/b7735/.

Nothing named, offered or laid. No bar MET.
