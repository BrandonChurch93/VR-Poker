# The hem tool's zero and the thread's mean, read on the copies: words and forecast (B6072 (4) and (5))

Written 00:00 MT, 11 December, BEFORE any read of it. On paper: no draw, the tree untouched, no bar moved, nothing called MET by it.
The copies are /tmp copies of the approved pictures (made again, never pushed); no file under references/approved is opened.

## How the copies' numbers behind the hem's bars were laid (STATED by the files, read today)

By /tmp/wp/hem2/hem_bars.py on the lines of hem_places.txt (H3 and H4 found by find.py; H5 by hand). Its lay is the one our hem_rows.py
carries: the same strip (1 px along, 0.5 px across), the same three steps (a curve of the second order through each column's steepest
fall; each column laid twice on the median of all within 14 px; last, 0 set at the steepest fall of the median across), and the SAME
line for the zero: the grid step of 0.5 px whose fall is the steepest, plus 0.25. So the copies' numbers stand on a 0.5 px grid too.

## What is read (hem_zero_two.py; hem_bars.py and hem_rows.py stay as they are)

1. The eleven copies' cuffs (the four the bars were written from and the seven others) by the tool as it stands and by the zero taken
   between the grid's lines (a curve of the second order through the fall's three steps, as hem_rows_g.py's HEM_ZERO=sub), side by
   side: the zero's place by each, the rim and the last 3 px, each over the cuff's median (the bars' form) and in levels.
   Control first: by the tool as it stands the tool gives the eleven recorded numbers of t_bars_print.txt back to the digit.
2. Ours, the four cuffs at frame 400 as it stands, both ways: from the record (HEM_LAY_READ.md), not measured again.
3. Two controls on each copy, made IN MEMORY (no file written): the copy's luma times 0.80 in a band on the cuff's side,
   (A) from 8 to 14 px off the hem's line as the tool lays it: nothing differs within 6 px of the line;
   (B) from 4 to 10 px off it: something differs within 6 px, nothing within 3 px.
   Each read both ways beside the copy itself. The count of the strip's samples that differ within 3 and within 6 px is printed.
4. (5): the four copies' cuffs whose parts are kept (parts_taken.txt), by thread_band.py's own px (the 3 in 100 with the highest red
   less blue, box band): the median (control: the recorded 1.394, 1.410, 1.376, 1.360) and the MEAN of the same px beside it.
   These are NOT the bar's own boxes of 9 December: those were not kept (px counts alone), and that stays said.

## Forecast

- Control: the eleven recorded rows come back to the digit.
- The zero between the lines lies within 0.25 px of the grid's on every cuff. On the copies the fall at the hem is steep (about 105
  levels on the lip to about 36 in the shade): by arithmetic about 15 levels a px on the last 3 px, so the last 3 px by the new zero
  differs from the tool's by up to 0.045 of the cuff's median (up to 4 levels), and by 0.010 to 0.030 on most. Ours, from the record:
  -0.3 to +1.1 levels. The rim differs by under 0.005 on H3 and H4 (it is a highest place, not a place by the zero); UNKNOWN on H5.
- Control (A), by the tool as it stands: on most cuffs the last 3 px moves by under 0.010; on 0 to 3 of the eleven the zero steps one
  grid line (0.5 px) and the last 3 px moves by 0.04 to 0.09. By the zero between the lines: under 0.015 on all eleven.
- Control (B): by the tool as it stands, steps of one grid line on 0 to 4 of the eleven; by the zero between the lines under 0.025 on
  all eleven. Where a dark 4 to 10 px off lies on the lip itself (H5, lip 8.5 px in), the rim falls: that is the picture's.
- If (A) by the zero between the lines moves the last 3 px by more than 0.015 on any copy, that rule does NOT give one number for two
  stills that do not differ near the line, and I say so.
- (5): the mean's r/g lies within 0.020 of the median's on each of the four. One level of green on the copies is 0.011 to 0.014 of r/g
  (thread near 172, 122 and 136, 100), about half of ours' 0.024.

## Added 00:04 MT: the read (MEASURED; on paper; no draw; no bar moved; nothing called MET by it)

Tools and prints in zero_copies/: hem_zero_two.py, rows_copies.py, thread_band_m.py, t_zero_copies.txt, t_zero_copies_controls.txt,
t_thread_mean_copies.txt. The /tmp copies' sha256 are those of the approved files. The controls were made in memory: no picture written.

### 1. The eleven copies' cuffs, the tool as it stands beside the zero between the grid's lines

Control: by the tool as it stands all eleven rims and last 3 px come back as t_bars_print.txt holds them, to the digit.

| cuff | the new zero, px from the grid's | last 3 px, tool as it stands | last 3 px, zero between the lines | differ | rim, tool | rim, between |
|---|---|---|---|---|---|---|
| H3 third (bars written from it) | -0.165 | 1.083 = 105.1 | 1.111 = 107.5 | +0.028 = +2.4 | 1.354 | 1.351 |
| H3 second (bars written from it) | -0.120 | 1.164 = 104.8 | 1.189 = 107.1 | +0.025 = +2.3 | 1.403 | 1.396 |
| H4 third (bars written from it) | +0.127 | 1.168 = 114.7 | 1.154 = 112.9 | -0.013 = -1.8 | 1.307 | 1.311 |
| H5 right (bars written from it) | -0.193 | 0.936 = 55.3 | 0.945 = 56.5 | +0.009 = +1.2 | 1.279 | 1.256 |
| H3 first | +0.096 | 1.141 = 110.7 | 1.121 = 108.8 | -0.020 = -1.9 | 1.340 | 1.341 |
| H3 fourth | +0.172 | 1.107 = 104.4 | 1.088 = 102.3 | -0.019 = -2.1 | 1.365 | 1.353 |
| H3 fifth | +0.022 | 1.129 = 110.9 | 1.133 = 110.9 | +0.004 = 0.0 | 1.328 | 1.326 |
| H4 second | -0.108 | 1.214 = 113.3 | 1.233 = 115.0 | +0.020 = +1.7 | 1.393 | 1.381 |
| H4 fourth | +0.056 | 1.179 = 108.3 | 1.172 = 107.7 | -0.007 = -0.6 | 1.390 | 1.386 |
| H4 fifth | +0.051 | 1.244 = 112.5 | 1.234 = 111.7 | -0.011 = -0.8 | 1.365 | 1.361 |
| H5 left (line and W by hand) | +0.187 | 1.001 = 78.6 | 0.982 = 76.5 | -0.020 = -2.1 | 1.267 | 1.261 |

(Each last 3 px: over the cuff's median = levels. The divisor moves a little with the zero too, so the two forms do not move alike.)

Ours at frame 400 as it stands, from the record (HEM_LAY_READ.md, t_lay_rule_zsub.txt; not measured again):

| cuff | last 3 px, tool as it stands | last 3 px, zero between the lines | rim, tool | rim, between |
|---|---|---|---|---|
| rough right | 0.777 = 38.2 | 0.784 = 38.3 | 60.5 | 60.6 |
| rough left | 0.757 = 36.9 | 0.753 = 36.6 | 59.1 | 59.0 |
| film right | 0.707 = 35.9 | 0.722 = 37.0 | 58.6 | 58.6 |
| film left | 0.709 = 35.2 | 0.715 = 35.4 | 56.5 | 56.5 |

What the hem's bars would read if laid again from the same four copies by the zero between the lines (a number, no bar moved):
(H3n) last 3 px 0.945 to 1.189 (it stands 0.936 to 1.168); (H1n) rim 1.256 to 1.396 (it stands 1.279 to 1.403). Ours' last 3 px, 0.707
to 0.784, stands under both.

### 2. Two stills that do not differ near the line, on the copies: control (A), dark 8 to 14 px off the line

By the copy's own lay, 0 of the strip's samples differ within 6 px of the line on all eleven (the nearest 6.5 to 7.0 px off).

| cuff | last 3 px moves, tool as it stands | last 3 px moves, zero between the lines | the line's place moves, tool; between |
|---|---|---|---|
| H3 third | +0.001 = +0.2 levels | +0.001 = +0.1 | -0.02; 0.00 px |
| H3 second | -0.007 = -0.3 | +0.006 = +0.3 | +0.02; -0.01 |
| H4 third | 0.000 = +0.1 | 0.000 = 0.0 | +0.01; 0.00 |
| H5 right | +0.013 = +1.2 | +0.010 = 0.0 | -0.31; -0.14 |
| H3 first | -0.021 = -2.0 | 0.000 = 0.0 | +0.12; +0.01 |
| H3 fourth | -0.015 = -1.7 | +0.005 = +0.4 | +0.23; +0.07 |
| H3 fifth | -0.019 = -2.2 | -0.001 = -0.1 | +0.13; 0.00 |
| H4 second | -0.010 = -1.2 | +0.002 = +0.3 | +0.04; -0.03 |
| H4 fourth | -0.009 = -0.6 | +0.005 = +0.6 | +0.06; -0.02 |
| H4 fifth | +0.001 = +1.5 | 0.000 = +0.9 | +0.05; +0.08 |
| H5 left | -0.019 = -2.0 | +0.001 = -0.1 | +0.17; +0.01 |

- By the tool as it stands the last 3 px moves by more than 1 level on 7 of the eleven copies' cuffs (1.2 to 2.2 levels), with nothing
  differing within 6 px of the line. So the copies' numbers, laid by this tool, carry the same play as ours: it is the tool's.
- By the zero between the lines the last 3 px moves by at most 0.9 level (H4 fifth), 0.6 or less on the ten others; at most 0.010 over
  the cuff's median. The rim moves at most 0.027 by the tool and 0.010 by the zero between the lines.
- Ours, from the record: by the zero between the lines the last 3 px moved at most 0.4 step and the rim 0.3 over the stills read
  (film's hold 20 to 26 samples that differ within 6 px, the nearest 3.5 px off; rough's 6 to 9).

### 3. Control (B), dark 4 to 10 px off the line

My forecast of "nothing within 3 px" MISSED: 6 to 99 of the strip's samples differ within 3 px (the nearest 2.5 to 3.0 px off), 1,262 to
1,636 within 6 px. So (B) is a still that DOES differ near the line, and what it reads is partly the picture's.
- By the tool as it stands the last 3 px moves 1.6 to 4.7 levels on ten cuffs; by the zero between the lines 0.0 to 0.7 level on ten.
- H5 right: both rules move the line itself by about 3 px (+2.93 and +3.17 px) and the last 3 px by 13.3 and 14.8 levels: the tool
  takes the dark's own edge for the hem there. Neither rule holds on that cuff under (B). By name: the zero between the lines is not
  a mend for a dark that lies within 4 px of a hem whose own fall is the shallowest of the eleven.

### 4. One rule that gives one number for two stills that do not differ near the line

The zero taken between the grid's lines, all else in the lay as it stands: on the copies under (A) and on ours it holds the last 3 px
within 1 level (0.9 at most on a copy, 0.4 on ours). The tool as it stands does not: over 1 level on 7 of 11 copies and on film's right
cuff of ours in three ways. Where it does not hold is said above (H5 right under (B)). UNKNOWN: frames 833 and 1500, a tracked hand,
and any still whose dark reaches within 3 px of the line.

### 5. The thread on the copies by the mean (B6072 (5)); the band tool's kept parts, NOT the bar's own boxes of 9 December

Control: the medians come back as recorded (1.394, 1.410, 1.376, 1.360).

| cuff | px taken | r/g by the median | r/g by the mean of the same px | one level of the median's green, in r/g |
|---|---|---|---|---|
| H3 third | 282 | 1.394 | 1.398 | 0.011 |
| H3 second | 291 | 1.410 | 1.404 | 0.011 |
| H4 third | 331 | 1.376 | 1.374 | 0.011 |
| H5 right | 181 | 1.360 | 1.362 | 0.013 |

The mean lies within 0.006 of the median on each (forecast within 0.020: held). By the mean the four span 1.362 to 1.404. The copies
take 181 to 331 px against ours' 58 to 83, and one level of green is about half of ours' 0.024. What the bar's own boxes of 9
December read by the mean stays UNKNOWN: their corners were not kept.

### Forecasts that missed, by name

- The rim by the new zero on H3 and H4: I said under 0.005; it moves up to 0.012 (H3 fourth, H4 second). On H5 right 0.023.
- Control (A) by the tool as it stands: I said under 0.010 on most and a step of 0.04 to 0.09 on 0 to 3. It read 0.013 to 0.021 on five
  cuffs and 0.010 or less on six: no whole grid step, but a part of one, since the columns' lay before the zero moves too.
- Control (B): my band reached within 3 px (said above); by the tool as it stands 7 of 11 move over 3.5 levels where I said 0 to 4
  step; by the zero between the lines H5 right moves 0.243 where I said under 0.025 on all.
- Held: the control to the digit; the new zero within 0.25 px of the grid's (0.022 to 0.193); the last 3 px by the new zero within
  0.045 of the tool's (0.004 to 0.028; 7 of 11 between 0.010 and 0.030); control (A) by the zero between the lines under 0.015 on all
  eleven; the thread's mean within 0.020.
