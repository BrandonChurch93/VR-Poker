# The one rule's fall on the rough left cuff at frame 1500: the read, 06:00 MT Dec 11

B6187 (6), B6195 (6), B6201 (6). No draw, nothing built, nothing mended, no bar called MET or NOT MET, no row moved.
The tools' files not touched (hem_rows_g.py sha256 begins adf229ea before and after). Forecasts pushed first: 50935a99
at 5:57 and 15797e94 at 5:59. One process at a time. Frames 833 and 1500 are read here as kept stills of a known
answer, not as reads of the row: the row stays read at frame 400 alone, and what stands at 833 and 1500 stays UNKNOWN.

RED AND MISSES FIRST
- THE CAUSE IS NOT FOUND. My mark (the zero moves with what is put in, and a bright cuff with no lit rim turns that
  into whole steps) does not tell (C) from the two stills on which the rule holds.
- (Q2) MISSED. By the print's own column the rule's zero moved 0.04 to 0.43 px on (C)'s seven value copies (3 of 7
  inside my 0.01 to 0.10, 4 over); on (A) it moved 0.003 to 0.56 px and on (B) 0.24 to 0.84 px (under 0.01 on 1 of 7
  and 0 of 7, where I said 6 or more).
- (Q3) MISSED on (C): the fall across the edge is 51.3 steps, not over 60. HELD on (A) 33.4 and (B) 32.1.
- (Q4) MISSED on (C): by sum the lay's net move gives 0.1 to 1.0 steps, not 1 to 3. Held on (A) and (B), under 1.
- The second forecast MISSED on both lines: the second difference is 0.251 on (A) and 0.462 on (B), not over 0.5; the
  steepest line stands 0.25 and 0.29 over its farther neighbour, not 0.3 or more.
- Held: (Q1); (Q5) in kind.

WHAT WAS READ
1. BY FILE, hem_rows_g.py lines 55 to 58: the zero is the steepest line of the median across the hem (1 px blur,
   searched 8 px each way); the one rule moves it between the grid's lines by a curve of the second order through
   that line and its two neighbours. It is fitted from the luma on the edge's own px. (Q1): YES.
2. The kept prints t_known_{A,B,C}.txt (made 03:36): for each copy the zero's move on the grid, between the lines, and
   the columns' mean slide.
3. One profile of each kept still by hem_rows_g.py --prof as it is (prints t_prof_{A,B,C}.txt; my sums prof_abc.py,
   t_prof_abc.txt). Controls, against the record: (A) last 3 px 0.715, rim 1.141; (B) 0.782, 1.252; (C) 0.940, 1.000:
   3 of 3 as recorded.

| MEASURED on the kept still | (A) film 400 left | (B) rough 833 right | (C) rough 1500 left |
|---|---|---|---|
| the cuff, steps | 49.5 | 48.6 | 119.2 |
| fall to the least outside, steps | 33.4 | 32.1 | 51.3 |
| steepest line, steps per px | 5.4 | 7.0 | 10.7 |
| five lines of the fall per half px | 2.53 2.69 2.69 2.45 1.92 | 2.71 3.23 3.52 3.34 2.60 | 4.99 5.28 5.33 5.19 4.80 |
| the steepest over its two neighbours | 0.00, 0.25 | 0.29, 0.18 | 0.05, 0.14 |
| the second difference the curve divides by | 0.251 | 0.462 | 0.191 |
| last 3 px if the zero moves 0.1 px in; out | +0.38; -0.43 | +0.38; -0.47 | +0.54; -0.77 |
| the same as shares of the cuff | 0.0076; 0.0087 | 0.0077; 0.0098 | 0.0045; 0.0064 |
| lit rim | 1.141 | 1.252 | 1.000 (none) |

WHAT THE NUMBERS SAY
- The zero is weakly set on (C): the fall is an even ramp, five lines within 0.53 of each other. It is nearly as
  weakly set on (A) (the steepest line ties its neighbour), where the rule held on 18 of 19.
- A moved zero costs 1.4 to 1.8 times as many steps on (C) as on (A) and (B), and FEWER shares of the cuff.
- On all three stills the zero moves with a value put in and the columns' slides give most of it back (STATED from
  the 03:36 print). Net of the two: (A) 0.01 to 0.18 px, (B) 0.00 to 0.04 px, (C) 0.01 to 0.18 px.
- BY SUM, net move times the profile's own slope: on (A) it gives the rule's distance from the control within 0.1
  step on the five dark values (+0.69 for +0.61, +0.41 for +0.36, +0.30 for +0.28, +0.06 for +0.13, -0.09 for 0.00).
  On (C) it gives +0.11 to +0.96 where the rule stands +0.78 to +2.89 from the control.
- THE PART NOT FOUND: on (C) every one of the seven value copies reads 0.6 to 1.9 steps higher by the rule than that
  sum gives, and so does the copy moved there and back with no value put in (+2.10 from its control, the sum +0.35).
  A copy that is the still again, sampled twice, reads about 2 steps higher than the still. That is the fall, and its
  cause is UNKNOWN. A mark, not a finding: the odd one may be the as-it-stands lay itself and not the copies. Beside
  it, MEASURED and not shown to be the cause: (C) has 157 columns against 215 and 195, and a dip of 10 to 13 steps
  5.0 to 5.5 px in from the edge (106.4 between 116.7 and 119.1).

WHAT STANDS AFTER IT
The one rule stays a candidate for frame 400 alone, with the UNKNOWN of B6195 (4) beside it. The tool is not a measure
of the row (B6122 (2)). Nothing is mended on it. The hem's last 3 px rests NOT MET by name.
CHEAPEST NEXT READ inside this cause, not run: the there-and-back copy of (C) made once and removed, its columns'
slides and its profile set beside the still's (2 minutes, 6.4 MB while it lives, no draw). Forecast: the copy's
profile within 0.5 px of the edge lies 0.5 to 2 steps over the still's, by the resampling's blur on the ramp.
