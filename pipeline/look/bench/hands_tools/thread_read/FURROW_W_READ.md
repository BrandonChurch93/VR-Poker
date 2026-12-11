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
| bell 0.0040 | right | 0.74, 0.73 | -2, 0 | 0.031, 0.022 | 0.953 OUT | 1.500 |
| bell 0.0040 | left | 0.72, 0.78 | -1, -1 | 0.040 OUT, 0.031 | 0.948 | 1.523 |
| bell 0.0036 | right | 0.77, 0.75 | -2, 0 | 0.018, 0.022 | 0.960 OUT | 1.482 |
| bell 0.0036 | left | 0.73, 0.80 | -1, -1 | 0.040 OUT, 0.027 | 0.955 OUT | 1.475 |

Against the forecast, line by line: (RF1) rose by 0.01 to 0.04 at each narrowing (forecast 0.01 to 0.03: missed on the
left's first row, 0.68 to 0.72); all stay inside. (RF4) rose by 0.007 to 0.008 at each narrowing (forecast 0.003 to
0.006: missed, and the right leaves the bar at 0.0040 already). (T1) fell by 0.015 and 0.018 on the right; on the left
it rose 0.007 and then fell 0.048 (forecast a fall of 0.00 to 0.02: missed on the left); all inside. (RF2) inside.
(RF3): the right's first row fell 3 px at 0.0036 (forecast 0 or 1 px: missed); the left's second row fell 1 px at each;
the left's first row did NOT fall (forecast 0.036: missed). Why it did not, from the print's own lines: on the left cuff as
it stands the cloth 4 and 5 px to the far side of the first row is already at 0.940 and 0.903 of the box's cloth; with the
dark the run under 0.95 goes from 3 px before the row through those two lines (9 px), and the line between them reads
0.925 (0.0040) and 0.945 (0.0036). The row's ninth pixel is the standing cloth's own dark, not the bell's width.
Way 3 does not mend (RF3)'s row and costs (RF4): red, not offered.
