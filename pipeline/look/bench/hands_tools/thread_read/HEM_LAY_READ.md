# The hem tool's lay: where it parts between two stills, and one rule that does not (B6066 (2); a read on paper, 23:31 MT Dec 10)

No draw. No bar is moved, no number of the copies is measured again, and hem_rows.py stays as it is. The reads are made on stills kept
in /tmp from the page reads at frame 400 (as it stands; the fifth way at shares 0.08, 0.15, 0.25; the thread's run at halves 0.00232 and
0.00212; the sixth way on rough). Tools: lay_steps.py, strip_near.py, near_sides.py, hem_rows_g.py (hem_rows.py's lines with the lay's
windows and the zero's rule behind env names; unset, it gives hem_rows.py's numbers back).

## 1. How the tool lays itself, and how the copies' numbers behind the bar were laid (STATED from hem_rows.py's own lines)

- Points along the hem are given by hand, within 10 px. A strip is read across the line, 0.5 px a step.
- Step 1: in each column the steepest fall, searched 16 px each way under a 2 px blur; a curve of the second order through them.
- Step 2, twice: each column is slid to lie on the median of all, matched over 14 px each way with slides up to 6 px.
- Step 3: the zero is the steepest fall of the median across, ON THE STRIP'S GRID of 0.5 px, within 8 px.
- The copies' numbers behind (H1n) to (H5n) and (RF6) were laid this way, each copy by its own fresh lay (a copy has no second still).
  So each of the copies' numbers carries the same grid of 0.5 px in its zero. What half a px of zero does to the copies' own numbers
  is UNKNOWN: it is not measured here.

## 2. Where the lay parted (MEASURED; lay_steps.py, t_lay_steps.txt)

| pair, cuff | step 1: columns that part, curve parts by | step 2: curve then parts by | step 3: the zero | the whole lay parts by (mean) |
|---|---|---|---|---|
| film, fifth way 0.08, left | 0, 0.00 px | 0.09 px | 2.75 and 2.75 px | +0.04 px |
| film, fifth way 0.08, right | 0, 0.00 px | 0.07 px | 2.25 and 1.75 px | -0.50 px |
| film, half 0.00212, left | 9, 1.67 px | 0.30 px | 2.75 and 2.75 px | +0.12 px |
| film, half 0.00212, right | 3, 0.22 px | 0.21 px | 2.25 and 1.75 px | -0.39 px |
| rough, sixth way, left | 6, 0.31 px | 0.43 px | 2.25 and 2.25 px | +0.16 px |
| rough, sixth way, right | 5, 0.08 px | 0.05 px | 2.25 and 2.25 px | +0.01 px |

The two moves I had mailed as (RF6) outside by the fresh lay (film's right cuff: +2.1 steps in the fifth way at 0.08, +1.7 in the thread's
run at 0.00212) are both ONE STEP OF THE ZERO'S GRID, 2.25 to 1.75 px, while the curve under it moved 0.07 and 0.21 px. Half a px of zero on
the hem's fall reads as about 2 steps of 255 in the last 3 px.

## 3. A hole in my count of px near the line (MEASURED; strip_near.py, t_strip_near.txt; near_sides.py, t_near_sides.txt)

hem_near.py's box is cut at the hand points' x range. The tool's own strips lean outside it at the ends. By the tool's own strips:

| pair, cuff | samples that differ within 3 px of the hand line | within 6 px | where | hem_near.py had said, within 6 px |
|---|---|---|---|---|
| film, fifth way 0.08, left | 0 | 4 in 3 columns, greatest step 0.05 | columns 0 to 2 of 215 | 0 |
| film, fifth way 0.08, right | 0 | 8 in 3 columns, greatest step 0.50 | columns 202 to 204 of 205 | 0 |
| film, half 0.00212, left | 0 | 26 in 8 columns, greatest step 1.70 | between columns 0 and 198 of 215 | 1 |
| film, half 0.00212, right | 0 | 20 in 8 columns, greatest step 2.47 | between columns 96 and 204 of 205 | 1 |
| rough, sixth way, left | 0 | 6 in 5 columns, greatest step 1.30 | between columns 0 and 214 of 215 | 0 |
| rough, sixth way, right | 0 | 9 in 4 columns, greatest step 2.23 | between columns 0 and 204 of 205 | 0 |

So "0 px differ within 6 px of the hem's line" was true of hem_near.py's box and NOT of all the tool reads: a few samples of the strips
do differ between 3 and 6 px, all of them on the cuff's side (on the sleeve's side within 6 px: 0 on every pair). Within 3 px of the hand
line none differs on any pair.

The stronger count, on the last 3 px itself (strip_sides.py, t_strip_sides.txt): the kept lay sits 0.07 to 5.98 px off the hand line by the
column, so the last 3 px runs from 2.93 px on the cuff's side to 5.98 px on the sleeve's side of it. Of the strip's samples INSIDE the
last 3 px as the kept lay places it (1,290 on the left cuff, 1,230 on the right), those that differ: 0 on all six pairs. So on these pairs
the last 3 px did not move in the picture at all. The rim is sought up to 10 px in on the cuff's side, where samples do differ (41 to 583
within 10 px), so the rim can move in the picture.

## 4. Rules for the lay, tried on the kept stills (MEASURED; hem_rows_g.py; t_lay_rule_*.txt). Control: with nothing set it gives the
## tool's numbers back (film's right: 35.9, and 38.0 at the fifth way's 0.08, 37.6 at half 0.00212: the +2.1 and +1.7 as recorded)

A narrower match in step 2 is NOT the rule. The last 3 px, of 255, by a fresh lay on each still:

| step 2's window, slides | film right: stands, fifth 0.08, half 0.00212 | film left | rough right: stands, fifth 0.08, half 0.00212, sixth | rough left |
|---|---|---|---|---|
| 14 px, 6 px (as it stands) | 35.9, 38.0, 37.6 | 35.2, 35.0, 34.6 | 38.2, 38.6, 38.4, 38.1 | 36.9, 36.7, 36.6, 36.4 |
| 6 px, 2 px | 37.4, 37.4, 37.3 | 35.5, 35.5, 34.5 | 37.6, 39.2, 37.3, 38.9 | 36.9, 36.8, 36.7, 36.7 |
| 4 px, 2 px | 37.4, 37.4, 37.2 | 40.9, 40.8, 41.9 | 38.7, 38.8, 38.8, 38.4 | 37.1, 36.8, 37.1, 37.1 |
| 4 px, 1 px | 36.2, 36.2, 37.8 | 34.1, 34.1, 35.0 | 37.5, 37.7, 37.9, 39.3 | 36.8, 36.6, 35.8, 35.8 |

Each narrower window still parts by 1.0 to 1.8 steps on some pair, and one moves film's left cuff as it stands by 5.7 steps.

THE ZERO TAKEN BETWEEN THE GRID'S LINES (a curve of the second order through the three lines of the median's fall; all else as it stands)
is the one rule tried that holds. The last 3 px and the rim, of 255, by a fresh lay on each still:

| still | film left: last 3 px, rim | film right | rough left | rough right |
|---|---|---|---|---|
| as it stands | 35.4, 56.5 | 37.0, 58.6 | 36.6, 59.0 | 38.3, 60.6 |
| fifth way 0.08 | 35.4, 56.6 | 37.0, 58.6 | 36.6, 59.0 | 38.5, 60.4 |
| fifth way 0.15 | 35.3, 56.5 | 37.1, 58.7 | not read | not read |
| fifth way 0.25 | 35.3, 56.5 | 37.0, 58.7 | 36.6, 58.9 | 38.3, 60.5 |
| half 0.00232 | 35.1, 56.4 | 37.3, 58.7 | not read | not read |
| half 0.00212 | 35.3, 56.4 | 37.4, 58.7 | 36.4, 58.7 | 38.5, 60.5 |
| sixth way | not drawn at this hour | not drawn at this hour | 36.3, 58.7 | 38.3, 60.4 |

Greatest move from as it stands: last 3 px 0.4 step (film right, half 0.00212), rim 0.3 step. It needs no kept lay, so it can be laid on
another frame and on a copy. Against the tool as it stands it moves ours' standing numbers by -0.3 to +1.1 steps (film right 35.9 to 37.0).

## 5. What is UNKNOWN

- What this rule does to the copies' numbers behind (H1n), (H3n) and (RF6): not measured (no recorded number is measured again without
  the lead's word).
- Frames 833 and 1500, and film's sixth way: not read by it.
- Whether a curve of the second order is the right form for the zero: one form was tried, no other.
