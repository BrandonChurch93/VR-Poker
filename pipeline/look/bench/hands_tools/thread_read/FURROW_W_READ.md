# The bell narrower (way 3 of FURROW_WAYS.md) and the sheet's own rows on the fed pictures: reads, nothing built

Written 22:19 MT Dec 10 by the hands' builder. Reads on copies outside the tree (frw3_build.py, a copy of the standing
build_hands.py with three settings read from the environment). Tree at ad2d9f1e, 0 changed. Nothing is built into the hands.

## Words and forecast, written before any still of this run or any sheet row of the narrower pictures was read

Said plainly: the draw (frw4.sh) was started at 10:17 PM MT, before these lines; the rough pictures for 0.0040 and 0.0036
were made and their texel counts printed (17,813 and 19,281 texels changed against 0.0044; control 0) before these lines.
No still of the run and no row of the narrower pictures was read before them.

What is asked: (RF3)'s one row outside on both tiers with the dark at 0.65 (rough) and 0.80 with the thread's share 0.15
(film): the left cuff's first row, run under 0.95 = 0.040 W against the copies' greatest 0.038. One pixel is 0.0044 W, so
0.040 is 9 px and the bar is 8 px.

Settings: HANDS_FURROW_W 0.0044 (control, the former picture), 0.0040, 0.0036. Rough depth 0.65 share 0; film depth 0.80
share 0.15. Frame 400, both tiers, both cuffs. Same tools as before: cloth_rows.py (RF1 to RF4), thread_colour_bars.py
(T1, T2), hem_rows.py (the hem's steps).

Forecast (to be held against the read, and said where it missed):
- (RF3) left first row: 0.036 at 0.0040 (8 px) and 0.031 to 0.036 at 0.0036. The other rows fall by 0 or 1 px.
- (RF1) lowest: rises by 0.01 to 0.03 at each narrowing (the page's blur takes more from a narrower dark). All stay
  inside 0.59 to 0.81; the nearest to the edge is rough left's second row (0.77 before).
- (RF4) span over box: rises by 0.003 to 0.006; rough right (0.945 before) may reach the bar's edge 0.952.
- (T1): falls by 0.00 to 0.02 (the box's cloth falls less); all that were inside stay inside.
- (RF2): unchanged (the bell is still centred on the row).
- The sheet's own rows (tests/hands.cuff-stitch.test.ts on the fed pictures): read at 10:19 PM MT on the pictures at
  0.0044, before these lines and with no forecast (said so): the row's width is over its limit 0.028 from depth 0.50 up
  (0.0281 to 0.0299). For the narrower bell, not yet read, I forecast the width falls: by less than 0.001 at 0.0040 and
  by 0.001 to 0.002 at 0.0036; whether it comes under 0.028 I do not forecast.

## The sheet's own rows on the fed pictures (read 22:24 MT; t_sheet_rows.txt; tools sheet_rows.ts, sheet_rows_run.sh)

The tool: tests/hands.cuff-stitch.test.ts of ad2d9f1e, word for word, with vitest's describe, it and expect put by small ones
that print (every line of a row is read, not the first that fails alone) and the picture read from a fed folder in place of the
model's file. One picture a tier is fed, so "left" and "right" read the same picture here: 12 rows run are 6 reads (20 of 20
pairs print the same). Control: the pictures with no dark (tc/film_f000, tc/rough_f000): 12 run, 0 failed.

The row that fails is the first block's width line (ROW_WIDE, 0.019 to 0.028 of the cuff's length, each of the three rows).
Widths as wrist row, near twin, far twin:

| the dark (bell 0.0044 unless said) | film | rough |
|---|---|---|
| none (as it stands) | 0.0236 0.0258 0.0261 inside | 0.0231 0.0254 0.0245 inside |
| depth 0.35 | 0.0253 0.0275 0.0273 inside | 0.0252 0.0273 0.0259 inside |
| depth 0.50 | 0.0263 0.0284 0.0280 OVER | 0.0263 0.0285 0.0267 OVER |
| depth 0.65 | 0.0273 0.0293 0.0287 OVER | 0.0275 0.0296 0.0275 OVER |
| depth 0.80 (film) | 0.0283 0.0301 0.0294 OVER | - |
| depth 0.95 (film) | 0.0293 0.0309 0.0301 OVER | - |
| film 0.80, rough 0.65, thread's share 0.15 | 0.0281 0.0300 0.0293 OVER | 0.0273 0.0295 0.0274 OVER |
| the same, share 0.25 | 0.0279 0.0299 0.0292 OVER | 0.0272 0.0294 0.0273 OVER |
| rough 0.65, bell 0.0040 | - | 0.0271 0.0292 0.0272 OVER |
| rough 0.65, bell 0.0036 | - | 0.0266 0.0287 0.0267 OVER |

No other line of the 12 rows fails on any fed picture (place of the rows, twins apart, stitch's length, thread's colour).

What it says: the setting I offered at 10:17 PM MT for one scratch build (rough 0.65 with no share; film 0.80 with share
0.15) would FAIL a standing row of tests/hands.cuff-stitch.test.ts on both tiers (near twin 0.0296 and 0.0300 against 0.028),
so (RF7) would not hold. I did not read the sheet's rows before making the offer. The offer is withdrawn by me.
By this bell the greatest depth that passes lies between 0.35 and 0.50 (near twin 0.0275 and 0.0284 on film), and at 0.35
rough does not reach (RF1) (FURROW_PAGE_READ.md). The forecast for the narrower bell held at 0.0040 (fell 0.0004) and fell
just short at 0.0036 (fell 0.0009 against 0.001 to 0.002 forecast); neither comes under 0.028.

Why the width grows (from the tool's own lines, not a guess of the look): the width is read where red less blue, averaged
along the row, crosses half way between the cloth's median and the row's peak. The dark multiplies the cloth beside the
thread, whose red less blue is under 0, so it rises toward 0 there: a shoulder on each side of the hill.

## Way 3 on the page, rough tier (read 22:24 MT; t_frw4_rough.txt, t_frw4_tab_rough.txt)

Controls: 0.0044 by name against the former picture 0 texels of 983,040; the same draw twice 0 px; this run's as it stands
against the first run's 0 px. Changed against 0.0044: 17,813 texels (0.0040), 19,281 (0.0036).

| rough, depth 0.65, no share | cuff | (RF1) lowest, first and second row | (RF2) px off | (RF3) run under 0.95, W | (RF4) span over box | (T1) by the bar's tool |
|---|---|---|---|---|---|---|
| bell 0.0044 (read before) | right | 0.71, 0.71 | - | 0.031, 0.027 | 0.945 | 1.515 |
| bell 0.0044 (read before) | left | 0.68, 0.77 | - | 0.040, 0.036 | 0.941 | 1.516 |
| bell 0.0040 | right | 0.74, 0.73 | -2, 0 | 0.031, 0.022 | 0.953 OUT | 1.489 |
| bell 0.0040 | left | 0.72, 0.78 | -1, -1 | 0.040 OUT, 0.031 | 0.948 | 1.488 |
| bell 0.0036 | right | 0.77, 0.75 | -2, 0 | 0.018, 0.022 | 0.960 OUT | 1.479 |
| bell 0.0036 | left | 0.73, 0.80 | -1, -1 | 0.040 OUT, 0.027 | 0.955 OUT | 1.506 |

Against the forecast, line by line: (RF1) rose by 0.01 to 0.04 at each narrowing (forecast 0.01 to 0.03: missed on the
left's first row, 0.68 to 0.72); all stay inside. (RF4) rose by 0.007 to 0.008 at each narrowing (forecast 0.003 to
0.006: missed, and the right leaves the bar at 0.0040 already). (T1) by the bar's own tool fell 0.026 and then 0.010 on the right; on the left it
fell 0.028 and then rose 0.018 (forecast a fall of 0.00 to 0.02: missed at the first narrowing on both cuffs and on the
left at the second); all inside. [MENDED 22:32: the table's (T1) column and this line first held 1.500, 1.523, 1.482
and 1.475, which are the band tool's control by the box, not the bar's tool; the same slip as at 9:44 PM MT. The bar's
own numbers are in t_frw4_t2_rough.txt and stand in the table now. frw5_tab.py names the two apart from here on.] (RF2) inside.
(RF3): the right's first row fell 3 px at 0.0036 (forecast 0 or 1 px: missed); the left's second row fell 1 px at each;
the left's first row did NOT fall (forecast 0.036: missed). Why it did not, from the print's own lines: on the left cuff as
it stands the cloth 4 and 5 px to the far side of the first row is already at 0.940 and 0.903 of the box's cloth; with the
dark the run under 0.95 goes from 3 px before the row through those two lines (9 px), and the line between them reads
0.925 (0.0040) and 0.945 (0.0036). The row's ninth pixel is the standing cloth's own dark, not the bell's width.
Way 3 does not mend (RF3)'s row and costs (RF4): red, not offered.

## The thread narrower by what the shoulders add: words and forecast, written 22:26 MT before any picture of it was made

The way, on paper: the standing width row reads the thread and the dark's two shoulders as one hill. The copies' limit
(0.019 to 0.028) is the copies' own hill. To have a dark through the row's line and stay inside it, the thread's own half
width (STITCH_HALF, 0.00232 of v, whose hill is 1.824 of it) comes down by what the shoulders add. frw5_build.py is
frw3_build.py with that one number read from the environment (HANDS_STITCH_HALF); frw5_build.patch is the whole change.
It moves the thread's mask, which the other pictures of the cloth read too (the roughness and any that take the mask).

Read in two parts. First on the pictures alone, no draw: every sheet row (sheet_rows_run.sh) at 0.00232 (control: the
former picture back, 0 texels), 0.00212, 0.00202 and 0.00192, rough at depth 0.65 with no share, film at depth 0.80 with
share 0.15, bell 0.0044. Then on the page, frame 400, both tiers, for the two widest that pass the sheet rows:
(RF1) to (RF5) and the hem's steps, by the same tools.

Forecast:
- Sheet, near twin's width (now 0.0296 rough, 0.0300 film): the hill of the thread alone falls 0.0099 for each 0.001
  of half width, but the shoulder grows as the thread's edge moves in under the bell, so less than that:
  0.00212: rough 0.0278 to 0.0286, film 0.0282 to 0.0290; 0.00202: rough 0.0268 to 0.0278, film 0.0272 to 0.0282;
  0.00192: rough 0.0258 to 0.0270, film 0.0262 to 0.0274. No row under the least limit 0.019. No other sheet line fails.
- Page: (RF1) lowest falls by 0.00 to 0.03 (more of the dark cloth shows); (RF3) run rises by 0 or 1 px (so the rows at
  0.036 may leave the bar at 0.040); (RF4) span falls by 0.002 to 0.008; (T1) falls by 0.00 to 0.04; (T2) unchanged
  within 0.01 of r/g.

### Read, part one: the sheet's rows on the pictures alone (22:28 MT; t_sheet_rows_h.txt)

Controls: 0.00232 by name against the former picture: 0 texels of 983,040 (rough) and 0 of 1,048,576 (film).
What the number moves beside the colour (files that differ from 0.00232's by cmp): film denim_normal.png and
denim_rough.png; rough rough_sheet_normal.png and rough_sheet_orm.png (and the tiles they are made from).

| the row's half width, with the dark (rough 0.65; film 0.80 share 0.15) | film: wrist, near, far | rough: wrist, near, far | sheet rows failed of 12 |
|---|---|---|---|
| 0.00232 (as before) | 0.0281 0.0300 0.0293 OVER | 0.0275 0.0296 0.0275 OVER | 4 |
| 0.00212 | 0.0256 0.0275 0.0276 inside | 0.0251 0.0270 0.0257 inside | 0 |
| 0.00202 | 0.0243 0.0260 0.0268 inside | 0.0240 0.0260 0.0252 inside | 0 |
| 0.00192 | 0.0233 0.0248 0.0261 inside | 0.0230 0.0251 0.0249 inside | 0 |

Against the forecast: MISSED on the near twin at every step, and to the low side (0.00212: 0.0270 rough against 0.0278
to 0.0286 forecast, 0.0275 film against 0.0282 to 0.0290). The hill falls by more than the thread's own share: I had
the shoulder growing as the thread narrows and it does not by this measure. "No row under 0.019" and "no other line
fails" held. So by the sheet's rows 0.00212 is enough, with 0.0005 (film) to 0.0010 (rough) to spare under 0.028.

Limit of part two, said before it is drawn: the page's feeder puts in the COLOUR picture alone. The thread's relief and
its roughness stay at the standing width (0.00232) under a colour at 0.00212 or 0.00202. A build would move all three.
So part two reads less than a build would, and is said so with its numbers.

## Way 3 on the page, film tier (read 22:32 MT; t_frw4_film.txt, t_frw4_tab_film.txt, t_frw4_t2_film.txt, t_sheet_rows_w.txt)

Controls: 0.0044 by name against the former picture 0 texels of 1,048,576; the same draw twice 0 px; this run's as it
stands against the first run's 0 px. Changed against 0.0044: 51,932 texels (0.0040), 56,088 (0.0036).

| film, depth 0.80, share 0.15 | cuff | (RF1) lowest, first and second row | (RF2) px off | (RF3) run under 0.95, W | (RF4) span over box | (T1) by the bar's own tool | sheet's width, near twin |
|---|---|---|---|---|---|---|---|
| bell 0.0044 (read before) | right | 0.70, 0.73 | - | 0.036, 0.031 | 0.937 | 1.399 | 0.0300 OVER |
| bell 0.0044 (read before) | left | 0.69, 0.75 | - | 0.040 OUT, 0.031 | 0.931 | 1.508 | 0.0300 OVER |
| bell 0.0040 | right | 0.72, 0.74 | 0, 0 | 0.036, 0.031 | 0.947 | 1.395 | 0.0296 OVER |
| bell 0.0040 | left | 0.71, 0.79 | 0, -2 | 0.036, 0.031 | 0.941 | 1.508 | 0.0296 OVER |
| bell 0.0036 | right | 0.76, 0.81 | 0, -1 | 0.036, 0.031 | 0.957 OUT | 1.367 OUT | 0.0291 OVER |
| bell 0.0036 | left | 0.75, 0.81 | 0, -2 | 0.031, 0.031 | 0.950 | 1.473 | 0.0291 OVER |

Against the forecast: (RF3) on the left's first row fell to 0.036 at 0.0040 (forecast 0.036: held, on film). (RF1) rose
0.01 to 0.07 at each narrowing (forecast 0.01 to 0.03: missed on four of the eight steps, 0.04 three times and 0.07 on the
right's second row at 0.0036, 0.74 to 0.81); all inside, two on the bar's edge at 0.81. (RF4) rose 0.010 and then 0.009 to 0.010 (forecast 0.003 to 0.006: missed), and
the right leaves the bar at 0.0036. (T1) fell 0.004 and 0.000 at 0.0040 (held), then 0.028 and 0.035 at 0.0036 (missed),
and the right falls under the bar there (1.367 against 1.37). The sheet's width falls 0.0004 and 0.0005 (forecast: under
0.001, then 0.001 to 0.002: held at 0.0040, short at 0.0036) and stays over 0.028.

So on film alone the bell at 0.0040 puts (RF1) to (RF4) and (T1) inside on both cuffs, on the page; the sheet's standing
width row still fails with it, and on rough it leaves (RF3) and (RF4) outside. Way 3 by itself: red, not offered.

### Read, part two on the page, rough tier (22:35 MT; t_frw5_rough.txt, t_frw5_tab_rough.txt, t_frw5_t2_rough.txt)

Controls, all 0 px: the same draw twice; this run's as it stands against the first run's; this run's still of the
0.00232 picture against the former still of the same picture. Changed against 0.00232: 7,516 px (0.00212), 8,055 (0.00202).
Rough, depth 0.65, no share, bell 0.0044; the colour picture alone fed.

| the row's half width | cuff | (RF1) lowest, first and second row | (RF2) px off | (RF3) run under 0.95, W | (RF4) span over box | (T1), r/g by the bar's own tool | rim, last 3 px in steps (stands: 60.5, 38.2 right; 59.1, 36.9 left) |
|---|---|---|---|---|---|---|---|
| 0.00232 | right | 0.71, 0.71 | -2, -1 | 0.031, 0.027 | 0.945 | 1.515, 1.393 | 60.4, 38.5 |
| 0.00232 | left | 0.68, 0.77 | -1, -1 | 0.040 OUT, 0.036 | 0.941 | 1.516, 1.397 | 58.9, 36.7 |
| 0.00212 | right | 0.70, 0.69 | -2, -1 | 0.031, 0.027 | 0.941 | 1.507, 1.397 | 60.5, 38.4 |
| 0.00212 | left | 0.67, 0.76 | -1, -1 | 0.040 OUT, 0.036 | 0.937 | 1.517, 1.379 | 58.9, 36.6 |
| 0.00202 | right | 0.69, 0.69 | -2, -1 | 0.031, 0.027 | 0.939 | 1.500, 1.400 | 60.5, 38.4 |
| 0.00202 | left | 0.66, 0.75 | -1, -1 | 0.040 OUT, 0.036 | 0.935 | 1.544, 1.379 | 59.1, 36.8 |

Against the forecast: (RF1) fell 0.01 to 0.02 and then 0.00 to 0.01 (forecast 0.00 to 0.03: held); (RF3) did not move
(forecast 0 or 1 px up: held at 0); (RF4) fell 0.004 and then 0.002 (forecast 0.002 to 0.008 in all: held); (T1) fell
0.008 and 0.007 on the right, rose 0.001 and 0.027 on the left (forecast a fall of 0.00 to 0.04: missed on the left);
r/g moved by 0.004 to 0.018 (forecast within 0.01: missed on the left, 1.397 to 1.379); the bar's tool calls nothing
outside. The hem's steps move by 0.0 to 0.3 of a step against as it stands ((RF6): within 1 step; no hem line is called
MET, the rim's and the last 3 px's shares rose because the cuff's median fell).

On rough, with the thread at 0.00212 under the dark at 0.65: the sheet's 12 rows pass; (RF1), (RF2), (RF4), (T1), (T2)
inside on both cuffs; (RF3) inside on three rows and OUTSIDE on the left's first row (0.040 against 0.038, the ninth
pixel being the standing cloth's own dark 4 and 5 px to the row's far side).

## A fifth way on paper: the dark in the row's own line between two stitches, in the thread's hue (written 22:40 MT)

Where it comes from, two reads and no guess of the look. (1) t_cloth_hue.txt: on the four copies' cuffs the lowest line of
"cloth" by each twin row holds red 0.71 to 0.95, green 0.56 to 0.78, blue 0.54 to 0.76 of the box's cloth's, and its red
less blue stands 15.5 to 41.6 steps over the box's: warmer than the cloth. (2) THREAD_OWN_LINE_READ.md (a row already red
by name): the dark columns along a row on the copies lie at 0.59 to 0.89 of the cloth beside the row and mostly keep the
thread's colour; ours stand at the cloth's own luma and read as cloth. Both say the copies' dark sits ON the row's line,
where a stitch ends and the next begins, and is thread-coloured; the ways read so far put a cloth-coloured dark BESIDE it.

The way: on the row's own line, in the gap between two stitches (the band where the dash is off, 0.20 of a stitch's
length), the picture holds the thread's colour taken down to a share (HANDS_GAP_DARK of its linear colour) in place of
the cloth. No dark in the cloth, no bell, the thread's width as it stands. frw6_build.py (frw6_build.patch against
frw5_build.py); control: nothing given is the standing picture, 0 texels of 983,040 (MEASURED before these words).

Forecast, written before any picture of it is made:
- Sheet rows: 12 of 12 pass at shares 0.08, 0.15 and 0.25. Widths within 0.001 of as it stands (no shoulder: nothing
  beside the thread changes). The stitch's length line (0.0753 to 0.0756 now) is the one I am least sure of: the gaps
  turn from cloth to a dark warm colour and the row's repeat by red less blue weakens; it may fail to count.
- Page, frame 400 (not drawn yet; said before drawing): (RF1) lowest 0.75 to 0.92, lower for a lower share; whether
  the tool reads those px as cloth or as thread I cannot say beforehand (they are warm), so (RF1) may not move at all.
  (RF3) under 0.027 W on every row; (RF4) within 0.01 of as it stands; (T1) and (T2) within 0.01; the hem's steps and
  the cuff's median over the sleeve's within 0.5 of a step.

### Read, part two on the page, film tier (22:49 MT; t_frw5_film.txt, t_frw5_tab_film.txt, t_frw5_t2_film.txt)

Controls, all 0 px: the same draw twice; this run's as it stands against the first run's; this run's still of the
0.00232 picture against the former still of the same picture. Film, depth 0.80, share 0.15, bell 0.0044; colour alone fed.

| the row's half width | cuff | (RF1) lowest, first and second row | (RF2) px off | (RF3) run under 0.95, W | (RF4) span over box | (T1), r/g by the bar's own tool | rim, last 3 px in steps (stands: 58.6, 35.9 right; 56.5, 35.2 left) |
|---|---|---|---|---|---|---|---|
| 0.00232 | right | 0.70, 0.73 | 0, 0 | 0.036, 0.031 | 0.937 | 1.399, 1.383 | 58.9, 37.5 |
| 0.00232 | left | 0.69, 0.75 | 0, -2 | 0.040 OUT, 0.031 | 0.931 | 1.508, 1.390 | 56.5, 35.8 |
| 0.00212 | right | 0.70, 0.73 | 0, -1 | 0.036, 0.031 | 0.933 | 1.379, 1.397 | 58.9, 37.6 (+1.7: over (RF6)'s 1 step) |
| 0.00212 | left | 0.71, 0.73 | -2, -2 | 0.040 OUT, 0.031 | 0.926 | 1.517, 1.397 | 56.4, 34.6 |
| 0.00202 | right | 0.69, 0.71 | 0, -1 | 0.036, 0.031 | 0.930 | 1.365 OUT, 1.404 OUT | 58.8, 37.5 |
| 0.00202 | left | 0.69, 0.72 | -2, -2 | 0.040 OUT, 0.031 | 0.924 | 1.498, 1.404 OUT | 56.4, 34.4 |

Against the forecast: (RF1) moved by -0.02 to +0.02 (forecast a fall of 0.00 to 0.03: missed on the left's first row at
0.00212, which rose 0.02); (RF3) did not move (held); (RF4) fell 0.004 to 0.005 and then 0.002 to 0.003 (held); (T1)
fell 0.020 and 0.014 on the right, rose 0.009 and fell 0.019 on the left (forecast a fall of 0.00 to 0.04: missed on the
left's first step); r/g rose 0.007 to 0.014 at the first step and 0.007 at the second (forecast within 0.01: missed on
the right) and leaves the bar at 0.00202.

So 0.00202 falls on film ((T1) and r/g outside). 0.00212 on film: (RF1), (RF2), (RF4), (T1), (T2) inside on both cuffs,
(T1) on the right by 0.009 and r/g by 0.003; (RF3) outside on the left's first row alone; and (RF6) OUTSIDE on the right:
the hem's last 3 px rise 1.7 steps of 255 (1.6 already at 0.00232), against 1 step.

### Beside it, no bar behind it yet: the cuff's median over the sleeve's (hem_rows.py and trg_abs.py; words after numbers, said so)

The hem tool's cuff median is taken in the band that holds the twin rows; the sleeve's beyond the hem. MEASURED:
the four copies' cuffs 0.921, 1.016, 1.078, 1.117 (t_copies_cuff_rows.txt, read for the first time). Ours as it stands:
rough right 0.948, left 1.017; film right 1.006, left 1.097. With the dark and the thread at 0.00212: rough right 0.830,
left 0.908; film right 0.861, left 0.960. The cuff's median falls 5.2 to 7.4 steps of 255 and three of the four cuffs
come under the copies' least. A dark laid as a bell in the cloth takes the whole band between and beside the rows down
with it; the copies' cuffs are not darker than their sleeves by more than 0.079.

### Frames 833 and 1500, rough tier, the thread at 0.00212 under the dark at 0.65 (22:52 MT; t_frw5_833_*, t_frw5_1500_*; lines833.txt, lines1500.txt by lines_frame.py)

The hem's line at each frame: frame 400's eight points, each moved as the hem ring's nearest corner moves in the page's
own geometry (row_own.py's way). Controls 0 px at both frames: the same draw twice; this run's as it stands against the
still drawn before at that frame. RIGHT cuff alone: on the LEFT cuff at 833 and 1500 the tool finds no cuff on the moved
line (it reads a "thread" of luma 146 to 149 there, t_try_833.txt and t_try_1500.txt): UNKNOWN, not read. (T1) and (T2)
by the bar's own tool are NOT read at these frames: its two boxes are frame 400's. The band tool's control is printed
and is not the bar.

| frame | (RF1) lowest, first and second row | (RF2) px off | (RF3) run under 0.95, W | (RF4) span over box | band tool's control (not the bar) | rim, last 3 px in steps: stands, then with it | cuff over sleeve: stands, then with it |
|---|---|---|---|---|---|---|---|
| 833 right | 0.66, 0.65 | 0, 0 | 0.036, 0.027 | 0.925 | 1.526 | 60.8, 38.2 then 60.3, 39.3 (+1.1) | 0.915 then 0.823 |
| 1500 right | 0.70, 0.62 | -1, 0 | 0.036, 0.031 | 0.929 | 1.523 | 60.2, 38.7 then 60.0, 38.6 | 0.950 then 0.838 |

Film at 833 and 1500 is not drawn: the setting already has a line outside at frame 400 on film ((RF6), right cuff), so
by B6047 (5) no build follows from it.

## B6047 (6), first read: where the width row's limit comes from, and the same method on the copies (22:52 MT; row_width_page.py, t_row_width_page.txt)

From the test's own lines (tests/hands.cuff-stitch.test.ts lines 1 to 16, and git log -L on its ROW_WIDE lines, which prints one commit here,
ca42f6eab, the join's rebuild; whether an earlier commit first wrote the row is UNKNOWN to me): MEASURED then on
/tmp copies of H3 and H4, "columns through seven cuffs; the rows are where red less blue stands over the cloth's", each
row "3 to 4 px wide (0.020 to 0.027)" on cuffs 147 to 153 px long. ROW_WIDE 0.019 to 0.028 is that with 0.001 each side.
So the limit is the copies' rows on the PAGE, by red less blue, in whole px of single columns. The tool it names
(stitch_measure.py) is not in the tree at ad2d9f1e, so the seven cuffs and their columns are not known to me.

The test's method (mean of red less blue for every 1 px line from the seen edge, peak over the median, width at half
height) on the four copies' cuffs of this bench and on ours' page, in px, over the cuff's length (twins' distance over
0.140) and over W:

| cuff | first row px, second row px | over the cuff's length | over W |
|---|---|---|---|
| copy H3 third (cards), W 319 | 3.89, 3.81 | 0.0259, 0.0254 | 0.0122, 0.0119 |
| copy H3 second (ring), W 316 | 4.18, 3.86 | 0.0279, 0.0257 | 0.0132, 0.0122 |
| copy H4 third (lighter), W 313 | 5.30, 4.80 | 0.0353, 0.0320 | 0.0169, 0.0153 |
| copy H5 right, W 290 | 6.17, 5.93 | 0.0392, 0.0377 | 0.0213, 0.0204 |
| ours rough as it stands, right, left (W 225) | 3.46, 3.51; 3.95, 4.12 | 0.0346, 0.0351; 0.0307, 0.0321 | 0.0154, 0.0156; 0.0176, 0.0183 |
| ours rough, dark 0.65 | 3.85, 3.89; 4.41, 4.68 | 0.0385, 0.0389; 0.0343, 0.0364 | 0.0171, 0.0173; 0.0196, 0.0208 |
| ours rough, dark 0.65, thread 0.00212 | 3.75, 3.82; 4.31, 4.53 | 0.0375, 0.0382; 0.0335, 0.0352 | 0.0167, 0.0170; 0.0192, 0.0201 |
| ours film as it stands | 3.10, 3.48; 3.26, 3.65 | 0.0310, 0.0348; 0.0268, 0.0300 | 0.0138, 0.0155; 0.0145, 0.0162 |
| ours film, dark 0.80 share 0.15 | 3.48, 3.82; 3.76, 4.43 | 0.0348, 0.0382; 0.0309, 0.0364 | 0.0155, 0.0170; 0.0167, 0.0197 |

What it says: on H3's two cuffs, seen square-on, the method gives 0.0254 to 0.0279, the test's own span. On H4's and
H5's cuffs of this bench it gives 0.0320 to 0.0392: a line's mean along a hem that bends, or a cuff seen aslant, reads a
wider hill, so the page's number is not the sheet's. The hill is read by red less blue, and on the copies the dark line
is warm (red less blue 15.5 to 41.6 steps over the cloth's): so the copies' 3 to 4 px DO hold whatever of their dark
line stands over half the hill's height. The limit holds the copies' thread and the warm part of their dark together.
A cloth-coloured dark beside the thread is not in it; a thread-coloured dark on the row's line is.

## B6047 (6), second read: what puts the standing dark 4 and 5 px to the far side of the left cuff's first row (22:52 MT; frw6a.sh, t_frw6a_rows_rough.txt)

Rough, frame 400, colour picture fed; controls 0 px (the same draw twice; against the first run's as it stands).
The cloth over the box's cloth (thread left out) on the lines 4 and 5 px to the far side of the left cuff's first row:
as it stands 0.940, 0.903; with the needle's trough at 0: 0.960, 0.904; with the cuff's band laid in its own mean colour
(no weave, no grain, trough 0, thread as it stands): 1.015, 1.012. On that flat picture every line from 4 px before the
row to 8 px after it reads 0.989 to 1.039 on the left and 0.988 to 1.072 on the right.
So it is the cloth's COLOUR picture, and in it not the trough: the cuff band's own pattern (its weave and grain lines),
which on the page gives a dark line about every 3 px on the right cuff (0.924, 0.896, 0.904 at -2, +3, +6 px) and every
4 to 5 px on the left (0.948, 0.903, 0.930 at -1, +5, +8). Not the relief and not the light: both stay on the flat
picture and the dark does not.

## Added 23:14 MT: the fifth way on the page, frame 400, both tiers (MEASURED; reads only; nothing built)

Tools frw6.sh, frw6_read.sh, frw6_tab.py, rdg.sh (row_own.py and row_dips_d.py), hem_near.py, hem_rows_f.py; prints
t_frw6_*.txt. The colour picture alone was fed. Stills are kept in /tmp alone.

Controls: the same draw twice 0 px on each tier; rough's as it stands against the first run's 0 px; film's as it stands
against the kept still of the thread's run 0 px (the first run's film still I had cleared for disk while this drew: my
doing, so that one control was made against another kept still of the same page). The dark columns' tool on this run's as
it stands gives the standing print's numbers back to the digit.

| share in the gaps | tier | (RF1) lowest line, right; left | (RF2) px off the row | (RF3) run under 0.95, W | (RF4) span over box | (T1) | r/g |
|---|---|---|---|---|---|---|---|
| as it stands | rough | 0.90, 0.94; 0.90, 0.91 | +3, +1; +5, -1 | 0.004, 0.013; 0.009, 0.009 | 0.998, 0.992 | 1.392, 1.427 | 1.387, 1.367 |
| 0.08 | rough | 0.87, 0.86; 0.85, 0.86 | 0, +1; +1, 0 | 0.013, 0.013; 0.013, 0.013 | 0.989, 0.985 | 1.400, 1.460 | 1.410 OUT, 1.375 |
| 0.15 | rough | 0.90, 0.89; 0.86, 0.89 | -1, 0; -1, -1 | 0.013, 0.013; 0.004, 0.009 | 0.991, 0.987 | 1.400, 1.460 | 1.410 OUT, 1.375 |
| 0.25 | rough | 0.90, 0.92; 0.89, 0.90 | +3, 0; -1, -1 | 0.004, 0.013; 0.004, 0.009 | 0.994, 0.989 | 1.400, 1.450 | 1.410 OUT, 1.367 |
| as it stands | film | 0.91, 0.95; 0.93, 0.95 | +4, -2; +5, +5 | 0.004, 0.000; 0.009, 0.000 | 1.004, 1.000 | 1.442, 1.554 | 1.362, 1.373 |
| 0.08 | film | 0.92, 0.95; 0.94, 0.93 | +4, -2; +5, 0 | 0.004, 0.004; 0.004, 0.009 | 0.997, 0.992 | 1.451, 1.546 | 1.382, 1.394 |
| 0.15 | film | 0.91, 0.95; 0.94, 0.93 | +4, -2; +5, 0 | 0.004, 0.000; 0.009, 0.009 | 0.998, 0.993 | 1.451, 1.539 | 1.382, 1.394 |
| 0.25 | film | 0.91, 0.95; 0.94, 0.96 | +4, -2; +5, +5 | 0.004, 0.000; 0.009, 0.000 | 0.999, 0.995 | 1.451, 1.539 | 1.382, 1.394 |

Bars: (RF1) 0.59 to 0.81; (RF2) within 2 px; (RF3) 0.017 to 0.038; (RF4) 0.903 to 0.952; (T1) 1.37 to 1.61; r/g 1.34 to 1.40.

- (RF1), (RF3) and (RF4) read OUTSIDE at every share on both tiers. On rough the lowest line comes to the row's own line
  (0 and +1 px) at 0.85 to 0.87; on film the row's own line falls from 1.15, 1.10 and 1.16, 1.00 to 0.95, 0.98 and 0.98,
  0.93 and is not the lowest line. r/g of the thread reads 1.410 on rough's right cuff against 1.40.
- The row this way comes from (what the dark columns ALONG a row are; no bar behind it). Copies: thread by colour
  0.17 to 1.00 (median 0.79), luma over the cloth beside 0.59 to 0.89 (median 0.72), under the cloth's: median 1.00 of
  them. Ours as it stands: rough 0.45, 0.95, 0.62; film 0.44, 1.05, 0.38. Share 0.08: rough 0.81, luma 0.60 to 0.81
  (median 0.72), 0.97; film 0.94, luma 0.79 to 0.97 (median 0.87), 0.78. Share 0.15: rough 0.86, 0.75, 0.97; film 0.92,
  0.90, 0.78. Share 0.25: rough 0.88, 0.81, 0.97; film 0.92, 0.94, 0.69. On rough at 0.08 the three numbers lie in the
  copies' spans; on film the luma does not come under 0.87 on the median.
- So the gaps' dark is read by the row's own columns and NOT by (RF1): (RF1)'s tool leaves the thread's px out and takes
  the gaps' warm px with them. On the copies both read at once.
- The hue of the lowest line, rough at 0.08: red 0.94, 0.92, green 0.86, 0.83, blue 0.82, 0.80 of the box's cloth; red
  less blue +9.3, +9.1 steps over the box's (copies: red 0.71 to 0.95, green 0.56 to 0.78, blue 0.54 to 0.76; +15.5 to
  +41.6). Film's lowest line is another line and is unmoved.
- The width by the sheet row's method on the page: rough 3.35 to 4.12 px (stands 3.46 to 4.12); film 3.08 to 3.60 px
  (stands 3.10 to 3.65); the hill stands 2 to 4 steps higher.
- The cuff's median by the hem tool falls 1.1 to 2.0 steps (rough 49.1 to 47.1 and 48.8 to 47.5; film 50.8 to 49.7 and
  49.7 to 48.5 at 0.08); the cuff over the sleeve: rough 0.948 to 0.911 and 1.017 to 0.990; film 1.006 to 0.988 and
  1.097 to 1.075. The hem tool's cuff is the median from 0.06 W to 0.18 W in from the edge (hem_rows.py), and both twin
  rows lie in that window: this number moves with any dark on or by the rows.

Forecast against the read: HELD: (RF1) on rough inside 0.75 to 0.92 (0.85 to 0.92), film unmoved; (RF4) within 0.01.
MISSED: (T1) moved by up to +0.033 and r/g by up to +0.023 where I said within 0.01; the cuff's median fell 1.1 to 2.0
steps where I said within 0.5; the hem's last 3 px by the tool as it stands rose 2.1 steps on film's right cuff where I
said within 0.5 (see below: by the picture it did not).

## Added 23:14 MT: (RF6), the hem's last 3 px: the PICTURE did not move, the tool's lay did (MEASURED)

- hem_near.py: of the px that differ between a fed still and as it stands, none lies within 6 px of the hem's line
  (way 5, both tiers, both cuffs: the nearest 8.8 to 9.7 px, the greatest step within 10 px: 1 of 255). The thread's
  run on film, dark with half 0.00212: 0 px within 3 px, 1 px within 6 px.
- Yet hem_rows.py reads the last 3 px on film's right cuff 35.9 as it stands and 38.0, 38.1 at shares 0.08, 0.15 (and
  37.6 with the dark and half 0.00212). The tool lays each column and its zero anew on each still, by the luma within
  14 px of the line, where px do differ.
- hem_rows_f.py (the tool word for word, with the lay kept from this run's as it stands and laid on the other stills;
  control: the kept lay on its own still gives hem_rows.py's numbers, 35.2, 35.9, 36.9, 38.2): every still, both tiers,
  both cuffs, way 5 at its three shares and the thread's run at 0.00232 and 0.00212: the last 3 px move by 0.1 step at
  most, the rim by 0.2 at most.
- So my 10:53 PM words "(RF6) OUTSIDE on film's right cuff, +1.7 steps" under the thread's run were the tool's own lay,
  not the picture. By the kept lay (RF6) reads inside there at frame 400. Rough at frame 833 (+1.1) is NOT read again:
  I had cleared those stills; it is UNKNOWN until they are drawn again.

## Added 23:16 MT: a sixth way ON PAPER: the gaps' dark and the cloth's dark together. Forecast before any picture is made

What it is: frw6_build.py with what the two ways already read had, at once: the cloth's dark through the row's line as in
the thread's run (rough depth 0.65, no share; film depth 0.80, share 0.15; bell 0.0044), the thread's half width 0.00212,
and in the gaps between stitches the thread's colour at share 0.08. Nothing new is made up for it. Why read it: the
cloth's dark is what (RF1), (RF3) and (RF4) read (inside at frame 400 but for (RF3)'s one row); the gaps' dark is what
the row's own columns read (the copies' numbers on rough at 0.08). On the copies both read at once.

Controls to be made first: gap 0 with the rest gives the thread's run's picture back (0 texels); depth 0 and half
0.00232 with gap 0.08 gives the fifth way's picture back (0 texels).

Forecast, the sheet's 12 rows on the fed pictures: 0 failed. Widths about 0.0005 under the thread's run's (which were
film 0.0256, 0.0275, 0.0276 and rough 0.0251, 0.0270, 0.0257): film's near twin 0.0268 to 0.0273, rough's 0.0263 to
0.0268, under 0.028.

Forecast, the page at frame 400 (not drawn; it will be named to the lead before it is):
- (RF1), (RF3), (RF4): as the thread's run read them, within 0.02, 0.005 W and 0.005: (RF1) 0.67 to 0.76; (RF3)'s left
  first row still 0.036 to 0.040 and so on or outside its bar; (RF4) 0.925 to 0.945.
- (T1): up by 0.01 to 0.03 from the thread's run's (film right 1.379): 1.39 to 1.41, inside.
- r/g of the thread: I EXPECT A RED HERE. The thread's run read 1.397 and 1.379 on rough, 1.397 and 1.397 on film; the
  gaps' dark alone raised r/g by 0.020 to 0.023 at every share. Together: 1.40 to 1.42 on three or four cuffs, against
  the bar's 1.40. If so the way falls on (T2) as it is and is not offered.
- The row's own columns: as the fifth way's at 0.08 on rough (thread by colour about 0.8, luma about 0.7); on film the
  luma lower than the fifth way's 0.87 since the cloth beside is darker: about 0.9 to 1.0 of the cloth BESIDE (the
  divisor falls with the cloth's dark, so this number may read WORSE while the picture is darker: said beforehand).
- The hem's rim and last 3 px by the kept lay: within 0.2 step.

## Added 23:21 MT: the sixth way, its pictures and the sheet's rows (MEASURED; no draw yet)

- Controls (t_frw7_controls.txt): gap 0 with the rest gives the thread's run's picture back, 0 texels of 983,040 (rough)
  and of 1,048,576 (film). The sixth against the thread's run's: 1,844 and 5,138 texels differ. On film the colour
  picture alone differs between the two.
- The sheet's 12 rows on the fed pictures: 0 failed. Widths (wrist, near, far): film 0.0250, 0.0267, 0.0271; rough 0.0244,
  0.0261, 0.0252. Forecast: 0 failed HELD; the near twin's width MISSED low by 0.0001 (film, said 0.0268 to 0.0273) and
  by 0.0002 (rough, said 0.0263 to 0.0268).
- B6060 (4) done on scratch: the new page row's film limit is 360 s with the measured reason beside it; its 8 rows read
  again on the page as it stands: 8 failed of 8, rough's draw 27.3 s, film's 198.3 s; the tree back at ad2d9f1e, 0 changed.

## Added 23:24 MT: MY SLIP on the order, and the sixth way on the page at frame 400, rough (MEASURED; a read only)

MY SLIP: the forecast above was written at 23:16 MT, before any picture of the sixth way was made, but it was NOT pushed
then. My mail of 11:21 PM MT said it was pushed; that was wrong. Rough was drawn at 23:21 to 23:22 MT and read before
this push. So the push does not show that the forecast stood before rough's draw: that order is STATED by me alone. The
forecast for film is pushed with this section, before film is drawn.

The second control named above was made only now: gap 0.08 alone (no cloth's dark, the half as it stands) gives the
fifth way's picture back, 0 texels of 983,040 (rough) and of 1,048,576 (film).

Rough, frame 400 (frw7.sh, frw7_read.sh, frw7_more.sh; t_frw7_rough.txt, t_frw7_tab_rough.txt, t_frw7_t2_rough.txt,
t_frw7_rough_hem.txt, t_frw7_rough_frozen_hem.txt, t_frw7_rough_hem_near.txt, t_frw7_hue_rough.txt, t_frw7_width_rough.txt):

- Controls: the same draw twice 0 px; as it stands against the kept still of the thread's run 0 px; the sixth against
  as it stands 16,000 px differ, 6,092 by more than 8 of 255.
- (RF1) lowest line by the first, second row: right 0.69, 0.67; left 0.64, 0.75 (bar 0.59 to 0.81: inside). Forecast
  0.67 to 0.76: the left's first row MISSED low by 0.03.
- (RF2): right -2, -1 px; left -1, -1 px (bar 2 px: inside).
- (RF3) under 0.95 over: right 0.031, 0.027 W; left 0.040, 0.036 W (bar 0.017 to 0.038: the left's first row OUTSIDE by
  0.002, as forecast).
- (RF4) span over box: right 0.940, left 0.937 (bar 0.903 to 0.952: inside; forecast held).
- (RF5) by the bar's own tool: (T1) right 1.500, left 1.544 (bar 1.37 to 1.61); r/g right 1.400, left 1.379 (bar 1.34 to
  1.40); the tool calls nothing outside. Forecast 1.40 to 1.42 on three or four cuffs: on rough one cuff reads 1.400, on
  the bar's edge and not over it, and the other 1.379: the red I forecast did NOT read on rough.
- (RF6), said twice. By the tool as it stands: last 3 px right 38.2 to 38.1, left 36.9 to 36.4; rim right 60.5 to 60.5,
  left 59.1 to 58.7. By the kept lay: last 3 px right 38.2 to 38.1, left 36.9 to 37.0; rim right 60.5 to 60.5, left 59.1
  to 59.1. Px that differ within 6 px of the hem's line: 0 and 0 (the nearest 7.8 px right, 8.6 px left).
- The cuff's median by the hem tool (no bar): right 49.1 to 42.5, left 48.8 to 43.3 (falls 6.6 and 5.5 steps). The last
  3 px over that median reads 0.777 to 0.897 and 0.757 to 0.854: the number rose because its divisor fell; not MET.
- The cloth's hue by the first row, thread left out: red less blue steps +5.0 (right), +8.0 (left) from the box's (the
  copies +15.5 to +41.6); blue's fall over red's 0.95, 1.08.
- The sheet's method on the page (no bar): right 0.0367, 0.0382; left 0.0328, 0.0350 (as it stands 0.0346, 0.0351;
  0.0307, 0.0321; the copies 0.0254 to 0.0392).

## Added 23:35 MT: the sixth way on the page at frame 400, film (MEASURED; a read only; drawn after the forecast's push of 23:25 MT)

Files: t_frw7_film.txt, t_frw7_tab_film.txt, t_frw7_t2_film.txt, t_frw7_film_hem.txt, t_frw7_film_frozen_hem.txt,
t_frw7_film_hem_near.txt, t_frw7_hue_film.txt, t_frw7_width_film.txt, t_frw7_dips_c008.txt, t_strip_sides_film7.txt,
t_strip_near_film7.txt, t_lay_steps_film7.txt, t_lay_rule_zsub_film7.txt.

- Controls: the same draw twice 0 px; as it stands against the kept still of the thread's run 0 px; the sixth against
  as it stands 17,031 px differ, 8,525 by more than 8 of 255. The tree after: ad2d9f1e, 0 changed.
- (RF5), THE RED I FORECAST: r/g of the thread by the bar's own tool right 1.414, left 1.421 against 1.40: OUTSIDE on
  both of film's cuffs (forecast 1.40 to 1.42: the left is 0.001 over its top). With rough (1.400 on the edge, 1.379):
  two cuffs of four outside, not the three or four I forecast. (T1) right 1.392, left 1.503: inside (forecast 1.39 to
  1.41 on the right: held). THE WAY FALLS ON (T2) ON FILM AND IS NOT OFFERED.
- (RF1): right 0.71, 0.72; left 0.69, 0.72 (inside; forecast held). (RF2): right +0, -1; left -2, -2 px (inside).
- (RF3): right 0.036, 0.031 W; left 0.040, 0.031 W: the left's first row OUTSIDE by 0.002, as forecast.
- (RF4): right 0.933, left 0.927 (inside; forecast held).
- (RF6), said twice. By the tool as it stands: last 3 px right 35.9 to 37.5 (+1.6: over the bar's 1 step), left 35.2 to
  34.6; rim right 58.6 to 58.8, left 56.5 to 56.4. By the kept lay: last 3 px right 35.9 to 35.9, left 35.2 to 35.3; rim
  right 58.6 to 58.7, left 56.5 to 56.4. Px that differ within 6 px of the hem's line by hem_near.py: 1 and 1 (nearest
  5.1 and 5.9 px); by the tool's own strips 26 and 20 samples, all on the cuff's side, none within 3 px; inside the last
  3 px as the kept lay places it 0 of 1,290 and 0 of 1,230 samples. The zero stepped one line of its grid on the right
  cuff again (2.25 to 1.75 px). So the +1.6 is said as the TOOL's and not the picture's. With the zero taken between the
  grid's lines (HEM_LAY_READ.md): right 37.0 to 37.4, left 35.4 to 35.2.
- The cuff's median by the hem tool (no bar): right 50.8 to 43.0, left 49.7 to 43.5.
- The row's own columns (no bar), dark columns' medians: thread by colour 0.97 (0.65 to 1.00), colour kept 0.80, luma
  over the cloth beside 0.70 (0.58 to 0.80), under the cloth's 1.00. Rough: 0.87, 0.72, 0.66 (0.54 to 0.69), 1.00.
  As it stands: film 0.44, 0.57, 1.05, 0.38; rough 0.45, 0.67, 0.95, 0.62. The copies' three pictures' medians: thread
  0.61, 0.67, 0.99; kept 0.77, 0.81, 0.84; luma 0.71, 0.70, 0.76; under 1.00. MY FORECAST MISSED on film's luma: I said
  0.9 to 1.0; it read 0.70.
- The cloth's hue by the first row, thread left out: red less blue steps +11.5 (right), +10.1 (left) from the box's (the
  copies +15.5 to +41.6).
- The sheet's method on the page (no bar): right 0.0338, 0.0373; left 0.0297, 0.0338 (as it stands 0.0310, 0.0348;
  0.0268, 0.0300).
