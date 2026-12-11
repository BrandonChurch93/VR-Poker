# A dark through the twin rows' own line, on a page fed from /tmp; written 21:42 MT, Dec 10

A read (B5780 (2)): a page fed from /tmp. No bar is called MET on it and no row is moved by it. Nothing is built into
the hands; the tree stands at ad2d9f1e with 0 changed. Every number is MEASURED by the tool named unless it says STATED,
a sum or UNKNOWN. Scripted hands, seed 1987, frame 400, 2720 x 1530. A tracked hand: UNKNOWN.

## Why

Tonight's read with the thread left out (THREAD_BAND_READ.md) put the copies' dark by the rows in a run of lines
through each row's own line: lowest 0.59 to 0.81 of the box's cloth, within 2 px of the line, under 0.95 over 0.017
to 0.038 W; on H3 and H4 on both banks (0.70 to 0.89 at 2 and 3 px off) and deepest on the line (0.61 to 0.82). Ours
hold none (lowest 0.90 to 0.95). By file the script lays its trough OUTSIDE the thread's band and nothing dark in the
gap between stitches. This read asks what the still shows when the colour picture carries a dark through the line.

## What was fed

`frw_build.py` is build_hands.py of the standing commit with eight lines added (`frw_build.patch`): after the
trough, the cloth's colour is multiplied by 1 less DEPTH times exp(-((v - row) / 0.0044)^2) at the three stitch rows
(0.0044 of v is the trough's own width, 1.3 mm on the cloth); the thread is laid over it by the script's next line,
so the dark shows where no stitch lies and on the stitch's two banks. The colour picture alone: the bend picture
and the roughness are not touched. Pictures made outside Blender (tex.py). `frw.sh`, `frw_read.sh`, `frw_tab.py`.

Controls, both tiers: the null picture (depth 0) against the standing one, 0 texels; the same draw twice, 0 px; the
null picture fed against the page as it stands, 0 px (`t_frw_rough.txt`, `t_frw_film.txt`). The parts of the hem
lines are those of `parts_taken.txt`; as it stands, every recorded number of the 17:40 print came back.
Texels changed against the null: rough 20,287, 21,462 and 22,166 of 983,040 (greatest step 39, 60, 85 of 255); film
56,872, 60,042 and 62,280 of 1,048,576 (41, 62, 87). Px changed in the still: rough 13,825, 14,379 and 14,804; film
14,391, 14,928 and 15,333.

## Rough (cloth_rows.py, cr_sum.py, cr_sides.py; the cloth with the thread left out, over the box's cloth)

| depth | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row's line | hem's side, 2 and 3 px off | far side |
|---|---|---|---|---|---|---|---|---|
| none (stands) | right | 0.998 | 0.90, 0.94 | +3, +1 | 0.004, 0.013 | 1.04, 0.94 | 0.94, 0.96 | 0.96, 1.06 |
| none (stands) | left | 0.992 | 0.90, 0.91 | +5, -1 | 0.009, 0.009 | 1.08, 0.93 | 1.00, 0.99 | 1.03, 1.02 |
| 0.35 | right | 0.971 | 0.82, 0.83 | -2, -1 | 0.018, 0.022 | 0.93, 0.84 | 0.86, 0.91 | 0.92, 1.01 |
| 0.35 | left | 0.966 | 0.82, 0.84 | -1, -1 | 0.018, 0.027 | 0.94, 0.88 | 0.93, 0.92 | 0.96, 0.98 |
| 0.50 | right | 0.959 | 0.77, 0.79 | -2, -1 | 0.018, 0.022 | 0.86, 0.79 | 0.82, 0.89 | 0.90, 0.98 |
| 0.50 | left | 0.954 | 0.75, 0.81 | -1, -1 | 0.040, 0.027 | 0.87, 0.85 | 0.89, 0.89 | 0.92, 0.96 |
| 0.65 | right | 0.945 | 0.71, 0.71 | -2, -1 | 0.031, 0.027 | 0.80, 0.72 | 0.78, 0.86 | 0.88, 0.96 |
| 0.65 | left | 0.941 | 0.68, 0.77 | -1, -1 | 0.040, 0.036 | 0.78, 0.82 | 0.85, 0.85 | 0.88, 0.94 |

The copies, STATED from tonight's read: span over box 0.903 to 0.952; lowest line 0.59 to 0.81, within 2 px of the row; under
0.95 over 0.017 to 0.038 W; on the line 0.61 to 0.82 (H3, H4); both banks 0.70 to 0.89 (H3, H4).

| depth | cuff | the tool's span over box (thread and all) | (T1)'s own measure by the box | thread over cloth, thread left out: box, span | the cuff's median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |
|---|---|---|---|---|---|---|---|
| none (stands) | right | 1.033 | 1.394 | 1.476, 1.489 | 49.1 | 1.232 = 60.5 | 0.777 = 38.2 |
| none (stands) | left | 1.025 | 1.413 | 1.505, 1.530 | 48.8 | 1.211 = 59.1 | 0.757 = 36.9 |
| 0.35 | right | 1.006 | 1.470 | 1.537, 1.604 | 46.0 | 1.315 = 60.5 | 0.837 = 38.5 |
| 0.35 | left | 0.985 | 1.464 | 1.537, 1.650 | 46.3 | 1.268 = 58.7 | 0.782 = 36.2 |
| 0.50 | right | 1.002 | 1.482 | 1.559, 1.668 | 44.8 | 1.349 = 60.4 | 0.861 = 38.6 |
| 0.50 | left | 0.983 | 1.494 | 1.570, 1.747 | 45.3 | 1.298 = 58.8 | 0.803 = 36.4 |
| 0.65 | right | 0.983 | 1.514 | 1.595, 1.713 | 43.5 | 1.388 = 60.4 | 0.885 = 38.5 |
| 0.65 | left | 0.976 | 1.558 | 1.610, 1.774 | 43.8 | 1.344 = 58.9 | 0.837 = 36.7 |

## Film (the same tools)

| depth | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row's line | hem's side, 2 and 3 px off | far side |
|---|---|---|---|---|---|---|---|---|
| none (stands) | right | 1.004 | 0.91, 0.95 | +4, -2 | 0.004, 0.000 | 1.15, 1.10 | 0.99, 0.97 | 1.01, 1.01 |
| none (stands) | left | 1.000 | 0.93, 0.95 | +5, +5 | 0.009, 0.000 | 1.16, 1.00 | 1.00, 0.99 | 1.02, 1.01 |
| 0.35 | right | 0.979 | 0.92, 0.89 | +4, -2 | 0.009, 0.004 | 0.98, 1.01 | 0.93, 0.92 | 0.95, 0.95 |
| 0.35 | left | 0.974 | 0.91, 0.91 | -3, -2 | 0.009, 0.009 | 1.02, 0.93 | 0.92, 0.92 | 0.95, 0.96 |
| 0.50 | right | 0.967 | 0.88, 0.86 | -2, -2 | 0.009, 0.031 | 0.89, 0.93 | 0.90, 0.90 | 0.93, 0.93 |
| 0.50 | left | 0.962 | 0.88, 0.87 | -3, -2 | 0.009, 0.031 | 0.94, 0.89 | 0.88, 0.88 | 0.91, 0.93 |
| 0.65 | right | 0.954 | 0.80, 0.83 | +0, -2 | 0.036, 0.031 | 0.80, 0.87 | 0.87, 0.88 | 0.90, 0.91 |
| 0.65 | left | 0.949 | 0.83, 0.82 | -2, -2 | 0.036, 0.031 | 0.85, 0.86 | 0.84, 0.85 | 0.87, 0.90 |

| depth | cuff | the tool's span over box (thread and all) | (T1)'s own measure by the box | thread over cloth, thread left out: box, span | the cuff's median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |
|---|---|---|---|---|---|---|---|
| none (stands) | right | 1.043 | 1.442 | 1.499, 1.496 | 50.8 | 1.154 = 58.6 | 0.707 = 35.9 |
| none (stands) | left | 1.045 | 1.530 | 1.594, 1.596 | 49.7 | 1.137 = 56.5 | 0.709 = 35.2 |
| 0.35 | right | 1.010 | 1.466 | 1.523, 1.578 | 48.6 | 1.213 = 59.0 | 0.779 = 37.9 |
| 0.35 | left | 1.006 | 1.552 | 1.618, 1.692 | 47.4 | 1.195 = 56.6 | 0.740 = 35.1 |
| 0.50 | right | 1.002 | 1.492 | 1.554, 1.636 | 47.3 | 1.243 = 58.8 | 0.794 = 37.6 |
| 0.50 | left | 0.989 | 1.564 | 1.633, 1.738 | 46.5 | 1.213 = 56.4 | 0.748 = 34.8 |
| 0.65 | right | 0.985 | 1.512 | 1.554, 1.664 | 46.1 | 1.277 = 58.9 | 0.815 = 37.6 |
| 0.65 | left | 0.962 | 1.594 | 1.671, 1.820 | 45.7 | 1.235 = 56.4 | 0.756 = 34.5 |

## What the tables say

Red first:
- The hem's numbers move with the dark, and not because the hem changes. The cuff's median, which the hem's tool
  divides by, falls 10 and 11 in 100 on rough (48.8 and 49.1 to 43.8 and 43.5) and 8 and 9 in 100 on film at depth
  0.65: that tool takes the cuff's body where the rows lie. The rim's number rises to 1.344 and 1.388 on rough, inside
  (H1n)'s 1.279 to 1.403, while the rim in steps of 255 stands still (58.7 to 60.5). The last 3 px rise the same way.
  This is NOT a mend of the hem and is not offered as one.
- On film's right cuff the last 3 px move in steps too, 35.9 to 37.9 at depth 0.35. Why: UNKNOWN, not read.
- The same depth answers less on film than on rough: at 0.65 the lowest line reads 0.80 to 0.83 on film and 0.68 to
  0.77 on rough. Why: UNKNOWN, not read.
- By the 17:40 tool (thread and all) no depth read reaches the copies' 0.921 to 0.961: rough 0.976 and 0.983, film
  0.962 and 0.985 at 0.65.
- The dark is laid alike on both banks in the picture, and the still shows it deeper on the hem's side: at 0.65 rough
  reads 0.78 to 0.86 there and 0.88 to 0.96 on the far side. The copies' H3 and H4 read 0.70 to 0.89 on both. Why
  ours' two banks differ: UNKNOWN.
- It is paint: the colour alone. Whether the copies' dark is paint or a form is UNKNOWN.

What is reached, against the copies' own numbers (STATED above):

| | rough, depth 0.35 | 0.50 | 0.65 | film, 0.35 | 0.50 | 0.65 |
|---|---|---|---|---|---|---|
| span over box, thread left out (0.903 to 0.952) | outside | outside | inside (0.941, 0.945) | outside | outside | left inside (0.949), right 0.002 over |
| lowest line by a row (0.59 to 0.81) | outside (0.82 to 0.84) | inside (0.75 to 0.81) | inside (0.68 to 0.77) | outside | outside (0.86 to 0.88) | one row of four inside (0.80; the rest 0.82, 0.83) |
| its place (within 2 px of the row) | inside | inside | inside | two of four | three of four (one at -3) | inside |
| run under 0.95 (0.017 to 0.038 W) | inside | three of four (one 0.040) | three of four (one 0.040) | outside | two of four | inside (0.031 to 0.036) |
| on the row's line (0.61 to 0.82) | outside | one of four (0.79) | inside (0.72 to 0.82) | outside | outside | one of four (0.80) |

- [MENDED 21:46: wrong name and, on film's left cuff, wrong. These are the band tool's box along the hem's line, not the
  bar's own tool and boxes; by those film's left reads 1.625 at depth 0.65, outside. See the section at the foot.]
  (T1) by its own measure stays inside its bar, 1.37 to 1.61, at every depth read: rough 1.394 to 1.558, film 1.442
  to 1.594. It rises with the depth, by 0.12 to 0.15 on rough and 0.06 to 0.07 on film at 0.65; film's left stands 0.016 under
  the bar's top there.
- The thread over the cloth with the thread left out, by the span: inside the copies' 1.500 to 1.785 at every depth
  but film's left at 0.65 (1.820).

## What stays UNKNOWN

- What tests/hands.cuff-stitch.test.ts and the fold rows read on such a picture: no build, no test run.
- Any frame but 400; a tracked hand.
- What the bend picture would add if the furrow were a form.

No trial is offered here beyond the words mailed to the lead. No bar is moved.

## Mended 21:46 MT: (T1) and (T2) by the bars' own tool and boxes

The tables' column "(T1)'s own measure by the box" is cloth_rows.py's control: a box laid along the hem's line by that
tool. It is not the bar's tool. The bar's tool is thread_colour_bars.py with its two boxes set by hand for frame 400
(left 1045..1105, 1132..1172; right 1715..1765, 1130..1168). Run on the same stills (frw_t2.sh, print t_frw_t2.txt):

Control: on the four stills as they stand it gives the recorded lines back to the last figure (rough right 1.392,
rough left 1.427, film right 1.442, film left 1.554).

| tier, cuff | (T1) as it stands | depth 0.35 | 0.50 | 0.65 | bar 1.37 to 1.61 |
|---|---|---|---|---|---|
| rough, right | 1.392 | 1.467 | 1.482 | 1.515 | inside |
| rough, left | 1.427 | 1.475 | 1.510 | 1.516 | inside |
| film, right | 1.442 | 1.473 | 1.488 | 1.520 | inside |
| film, left | 1.554 | 1.576 | 1.605 | 1.625 | OUTSIDE at 0.65 by 0.015; 0.005 under the top at 0.50 |

(T2)'s four on all sixteen reads: hue 2.5 to 6.7 degrees (bar 0 to 21), saturation 0.287 to 0.314 (0.27 to 0.44),
r/g 1.362 to 1.400 (1.34 to 1.40; film's left at 0.65 reads 91 over 65, 1.400, on the bar's top), g/b 1.018 to 1.051
(1.00 to 1.27). None outside.

Red: the thread stands still (film's left 72.2 to 70.4 steps) and the box's cloth falls (46.4 to 43.3), so (T1) rises
with every depth. On film's left cuff, which stands 0.056 under the bar's top before any dark is laid, the depth that
brings one row of four inside the copies' lowest line already puts (T1) outside.

## Added 21:58 MT: film carried two depths further, 0.80 and 0.95 (frw2.sh; a step beyond the three named, said to the lead first)

Controls (MEASURED): the same draw twice, 0 px; the null fed against the page as it stands, 0 px; this run's frame as it
stands against the first run's, 0 px, and cloth_rows.py reads the same lines on it. Texels changed against the null:
63,615 and 64,707 of 1,048,576, greatest steps 120 and 175. Px changed: 15,627 and 15,863.

| depth | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row's line | hem's side, 2 and 3 px off | far side |
|---|---|---|---|---|---|---|---|---|
| none (stands, this run) | right | 1.004 | 0.91, 0.95 | +4, -2 | 0.004, 0.000 | 1.15, 1.10 | 0.99, 0.97 | 1.01, 1.01 |
| none (stands, this run) | left | 1.000 | 0.93, 0.95 | +5, +5 | 0.009, 0.000 | 1.16, 1.00 | 1.00, 0.99 | 1.02, 1.01 |
| 0.80 | right | 0.941 | 0.72, 0.76 | +0, +0 | 0.036, 0.031 | 0.72, 0.76 | 0.84, 0.85 | 0.87, 0.87 |
| 0.80 | left | 0.934 | 0.73, 0.77 | +0, -2 | 0.040, 0.031 | 0.73, 0.83 | 0.78, 0.81 | 0.83, 0.86 |
| 0.95 | right | 0.929 | 0.65, 0.64 | +0, +0 | 0.036, 0.031 | 0.65, 0.64 | 0.80, 0.82 | 0.83, 0.85 |
| 0.95 | left | 0.920 | 0.61, 0.72 | +0, -2 | 0.040, 0.031 | 0.61, 0.81 | 0.73, 0.77 | 0.78, 0.84 |

| depth | cuff | the tool's span over box (thread and all) | (T1)'s own measure by the box | thread over cloth, thread left out: box, span | the cuff's median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |
|---|---|---|---|---|---|---|---|
| none (stands, this run) | right | 1.043 | 1.442 | 1.499, 1.496 | 50.8 | 1.154 = 58.6 | 0.707 = 35.9 |
| none (stands, this run) | left | 1.045 | 1.530 | 1.594, 1.596 | 49.7 | 1.137 = 56.5 | 0.709 = 35.2 |
| 0.80 | right | 0.963 | 1.521 | 1.564, 1.737 | 44.8 | 1.314 = 58.9 | 0.838 = 37.5 |
| 0.80 | left | 0.959 | 1.609 | 1.689, 1.894 | 44.5 | 1.266 = 56.3 | 0.774 = 34.4 |
| 0.95 | right | 0.940 | 1.545 | 1.587, 1.771 | 44.0 | 1.339 = 58.9 | 0.854 = 37.6 |
| 0.95 | left | 0.952 | 1.658 | 1.712, 1.955 | 43.8 | 1.290 = 56.5 | 0.813 = 35.6 |

(T1) and (T2) by the bars' own tool and boxes (t_frw_t2.txt): right 1.529 and 1.545, inside; left 1.657 and 1.674,
OUTSIDE by 0.047 and 0.064. (T2): inside at 0.80; at 0.95 the left's r/g reads 1.406, 0.006 over the bar's top.

The fall of the two banks from the frame as it stands (frw_fall.py, t_frw_fall.txt): on film the banks fall alike,
0.00 to 0.03 apart at the first three depths and 0.01 to 0.05 at the two further; on rough 0.00 to 0.08 apart, the
hem's side the lower on two rows of four at 0.65 (0.06 and 0.08). In the picture itself the dark's middle lies 0.01
to 0.07 texels from the thread's on all three rows of both tiers (frw_banks.py, t_frw_banks.txt): the paint is even
about the row. Why rough's still is not on two rows: UNKNOWN; the tool counts in whole px.

A word mended: the bell laid is exp(-(v/0.0044)^2). 0.0044 of the sheet's v is 1.28 mm, its half width at 1/e of its
depth; at half its depth the bell is 2.1 mm wide. Where a mail of mine says "1.3 mm wide" it is that half width.
