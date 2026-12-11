# How far the whole line's hem numbers move with the line's lay. Read 04:54 MT, Dec 11 (MEASURED on the two held standing stills, frame 400; no draw; no bar called, no row moved; by B6122 (2) no number of the old tool here is a reading of the row)

Forecast WHOLE_LINE_LAY_FORECAST.md, pushed 04:52 MT before the sum. Script lay_read.py, print t_lay_read.txt. The tools' files
(hem_rows.py, hem_rows_g.py) are not touched. Stills of_rough and of_film (ad2d9f1e). Disk 5,042 MB before, low and after.
Each cuff's line: as skew_read.py finds it, 8 points, W 225; fed whole, 16 changed lays beside the one as found.

## Misses first

1. (W1), moved whole, by the one rule: forecast every number within 0.015. MISSED on rough left: rim +0.024 at -0.75 px, last 3
   px +0.019 at +0.75 px. The other three cuffs held (rim 0.007 to 0.014, last 3 px 0.006 to 0.014).
2. (W1), by the old tool, the rim: forecast within 0.010. MISSED: up to 0.019 (rough left), 0.017 (rough right), 0.013 (film
   right). The last 3 px: 12 of 32 over 0.015 and one cuff with the jump I forecast (film left +0.042): held as written, but
   "most" was 20 of 32.
3. (W2), tilted: forecast within 0.015 by both. MISSED by the old tool (rim 0.017, last 3 px 0.028) and by the one rule on the
   rim (0.019, rough right); the one rule's last 3 px held (0.015 at most).
4. The line as found is not the best of its own neighbours: on film left by the old tool all eight moved lays read +0.018 to
   +0.042 over the line as found (0.700); the line as found is the odd one. Not forecast.

## The whole line as found (the base)

| cuff | old tool: rim, last 3 px | one rule: rim, last 3 px |
|---|---|---|
| rough left | 1.198, 0.772 | 1.191, 0.752 |
| rough right | 1.247, 0.791 | 1.249, 0.789 |
| film left | 1.140, 0.700 | 1.131, 0.720 |
| film right | 1.165, 0.776 | 1.166, 0.774 |

These are whole-line reads on the found line, not the record's whole-line numbers (0.707 to 0.784, read on lines400.txt's own
points): rough left on lines400.txt's points reads 0.757 and 1.211 by the old tool, 0.015 and 0.013 from the found line's.

## The moves from the base (the greatest size by cuff: rough left, rough right, film left, film right)

| change of lay | numbers | old tool, rim | old tool, last 3 px | one rule, rim | one rule, last 3 px |
|---|---|---|---|---|---|
| moved whole, -1.0 to +1.0 px | 32 | 0.019, 0.017, 0.010, 0.013 | 0.024, 0.024, 0.042, 0.020 | 0.024, 0.011, 0.007, 0.014 | 0.019, 0.007, 0.014, 0.006 |
| tilted, 0.7 px at the ends | 8 | 0.012, 0.017, 0.002, 0.010 | 0.028, 0.005, 0.025, 0.018 | 0.008, 0.019, 0.008, 0.011 | 0.004, 0.003, 0.015, 0.005 |
| wobbled, 0.7 px a point, six seeds | 24 | 0.007, 0.027, 0.008, 0.006 | 0.040, 0.023, 0.036, 0.019 | 0.013, 0.017, 0.014, 0.018 | 0.008, 0.009, 0.014, 0.009 |

Over all 64 changed lays of each number:
- old tool, last 3 px: the moves run -0.040 to +0.042; 27 over 0.015, 6 over 0.030; median size 0.012 (moved), 0.009 (tilted),
  0.016 (wobbled). Rim: -0.027 to +0.019; 6 over 0.015.
- one rule, last 3 px: -0.009 to +0.019; 1 over 0.015, none over 0.030; median size 0.003, 0.003, 0.005. Rim: -0.019 to +0.024;
  5 over 0.015, none over 0.030; median size 0.005, 0.008, 0.006.

## The forecast against the read

| line | forecast | read | |
|---|---|---|---|
| (W0) control, the stretches give the held prints again | 24 of 24 | 24 of 24 | held |
| (W1) moved whole, one rule | within 0.015 | rim 0.024, last 3 px 0.019 at most | MISSED on rough left |
| (W1) moved whole, old tool, rim | within 0.010 | 0.019 at most | MISSED |
| (W1) moved whole, old tool, last 3 px | most within 0.015; a jump of 0.04 to 0.10 on one cuff or more | 20 of 32 within; film left +0.042 | held |
| (W2) tilted | within 0.015 by both | old tool 0.028; one rule rim 0.019, last 3 px 0.015 | MISSED but for the one rule's last 3 px |
| (W3) wobbled, one rule | last 3 px within 0.030, median 0.012 or under; rim within 0.020 | 0.014, median 0.005; 0.018 | held |
| (W3) wobbled, old tool | within 0.10, with jumps | 0.040 at most, 3 over 0.030 | held |
| (W4) one rule, whole line under the wobble against the stretches' 0.066 | 0.033 or under | 0.018 rim, 0.014 last 3 px | held |

## What the read says, and no more

- On the whole line the one rule's last 3 px moved 0.019 at most under every lay I gave it (63 of 64 within 0.015), its rim
  0.024 at most. By stretches the same rule's numbers lay up to 0.066 apart on lines up to 1.4 px apart (read (b); that 0.066
  is a rim). So by the one rule the whole line's greatest moves are under half the stretches' greatest.
- The old tool's last 3 px moved up to 0.042 on the whole line and over 0.015 on 27 of 64: a move of the line that changes
  nothing in the picture moves its number by more than twice what it moves the one rule's.
- Against the bars, for size only and calling nothing: the standing last 3 px by the one rule reads 0.720 to 0.789 here against
  the one rule's print of the bar 0.945 to 1.189, 0.156 or more under, eight times this read's greatest move of 0.019. The rim
  reads 1.131 to 1.249 here against 1.256 to 1.396, 0.007 to 0.125 under, and its greatest move 0.024 is larger than the least
  of those gaps (rough right, 1.249 against 1.256). Which line the rim's bar was set on I have not checked for this page: the
  bar is STATED from the digest, and I call nothing by it.
- What this read is not: one still of each tier, frame 400, lays within 1 px. A lay farther off, the build's stills, frames 833
  and 1500, a second draw of the same tree: UNKNOWN. It is a read of the lay alone; the draw's own repeat (0 px between two
  draws of the standing tree, MEASURED 04:44) adds nothing to it.

Nothing is built, drawn, laid, named or offered. No bar is moved and none is called; the row stays NOT MET by name.
