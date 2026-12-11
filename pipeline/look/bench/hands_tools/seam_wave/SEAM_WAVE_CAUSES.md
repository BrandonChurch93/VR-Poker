# The seam build be0330db: the cause, by files, of each of the three missed forecasts

Written 03:52 MT Dec 11 by the hands' builder, on B6143 (1). A paper. **Nothing is built on it, nothing is drawn for it, no page was
opened and no picture was read.** The build stays CLOSED NOT MET on scratch, named, offered and placed nowhere.

Marks used here. BY FILE: read in a file's lines, named with the lines. BY SUM: arithmetic I ran now on dumps and prints that
were held before this paper (the page's corners by dump.mjs, the corners' seen places by proj.mjs, the hand files' corners by
glb_dump.py, the prints of the build's read); the scripts and their prints lie beside this paper. Neither is MEASURED on a
still. MEASURED is kept for what the build's read measured on its stills (3:18 AM MT). What a tracked hand in a headset does
stays UNKNOWN. Frames 833 and 1500 stay UNKNOWN by name.

## 0. Red first: one of my numbers on this build was short

I named the build's change at rest as "the hem's edge of both cuffs, by up to 1.50 mm along the arm", "at most 3.4 px from
the seat". The 1.50 mm was BY FILE (the hand files' corners); the 3.4 px was by sum from it. I did not read it on the page's
corners. BY SUM now (page_move.py, normals_turn.py, way_seen_b.py):

| cuff | moved by file, farthest | moved on the page, farthest | in the seat's still at frame 400, farthest, by the local map |
|---|---|---|---|
| film right | 1.50 mm | 1.50 mm | 3.35 px |
| rough right | 1.36 mm | 1.36 mm | 3.23 px |
| film left | 1.50 mm | **2.10 mm** | **5.01 px** |
| rough left | 1.36 mm | **2.04 mm** | **4.90 px** |

The same 171 corners a cuff move (film); no other corner moves by over 0.01 mm. The cause is BY FILE: the page draws each
cloth corner of the cuff forward along the arm at load, `z -= share * fill`, where `share` holds
`1 - smoothStep((z - here) / CUFF.blendM)` (src/hands/clay-pose.ts lines 622 to 632; CUFF.blendM 0.07, src/hands/sleeve.ts
line 90). The draw depends on the corner's own place along the arm, so a corner moved by d in the file moves by more than d
on the page where the draw is on. It is on at the left cuff (the lip dips back over the watch there; the page's move less
the file's is -0.01 to 0.69 mm, median 0.01) and next to off at the right (0.00 to 0.05 mm). The lip the page reads (the
least place in each of its 24 bins, clay-pose.ts lines 366 to 395) does not move with the build: 0.00 mm in every bin.

So the build's change at rest reads, said whole: **the hem's edge of both cuffs, by up to 1.50 mm along the arm by file; on
the page by up to 1.50 mm on the right cuff and up to 2.10 mm on the left; by sum up to 3.4 px (right) and 5.0 px (left)
from the seat at frame 400.** The stills' own count stands as mailed (11,579 and 10,069 px differ, MEASURED).

## 1. (SW1): the way from the hem to the first row, on the page's corners

- The bar: at most what ring_thirds.py read on the standing files from the flat ring at v 0.1860: 0.002 (right cuffs), 0.005
  (film left), 0.007 (rough left) of the ring's wide width.
- The forecast: MET on all four. The read (page's corners of the build): film right 0.000 to 0.002, inside; film left 0.008;
  rough right 0.003; rough left 0.009. NOT MET on three.
- The cause, in two parts.
  1. BY FILE, the bar was taken on a shorter way than the thing it bars. The flat ring at v 0.1860 lies at dy -0.0480 and
     the hem's ring at v 0.1880 at dy -0.0498 (pipeline/blender/hands/build_hands.py lines 1987 to 1989: the hem's rings are
     laid at -cuff_len - 0.0018 and on). The way to the first stitch row (v 0.1708) is 4.0 to 4.2 mm from the flat ring and
     5.8 to 6.1 mm from the hem's ring on the right cuffs (3.98 to 4.69 and 5.75 to 6.76 on the left), BY SUM on the page's
     corners (t_sw1.txt).
  2. What is left with the wave out is not zero and grows with the way's length. Two things in the files make it:
     (i) the left cuffs' lip is drawn back over the watch by `WATCH_LIP_BACK_M * dorsal_w * cuff_fade_y`, with
     `cuff_fade_y = 1 - (-dy) / 0.085` (build_hands.py lines 177, 2058, 2059): the fade is 0.4141 at the hem's ring, 0.4353
     at the flat ring and 0.4826 at the first row, so the draw differs between hem and row by 1.47 mm times dorsal_w, and
     between the flat ring and the row by 1.02 mm times dorsal_w: 1.44 times as much. (ii) the page's own draw forward of
     the lip (section 0 above; rulings B561 and B732 (4) in its note), which also depends on the place along the arm; it is
     why the right cuffs read 0.000 by file and 0.16 to 0.24 mm on the page.
  3. BY SUM the four cuffs' remainders on the build are the flat ring's times 1.38 to 1.43: 0.16 to 0.22 mm (film right),
     0.17 to 0.24 (rough right), 0.49 to 0.70 (film left), 0.59 to 0.82 (rough left); of 91 mm: 0.002, 0.003, 0.008, 0.009.
- So: with only the wave taken out, the hem's ring could not read at or under the flat ring's number on three cuffs. My
  forecast took the flat ring's number as the hem ring's floor without reading the two ways' lengths. That is mine.
- UNKNOWN: how the remainder splits between (i) and (ii) on each cuff (I summed the two together, not each alone); and
  whether a hem that keeps 0.008 and 0.009 on the left is seen as slanted from the seat: no blind read was made.

## 2. (SW2): the rows' slide against the hem's edge, from the seat

- The bar: at most 0.002 W in size on the four stretch pairs that keep the pattern's shape. The forecast: inside on three,
  rough left 0.003. The read (MEASURED, 3:18 AM MT): by the old tool -0.002, -0.003, -0.003, -0.004 W (rough right, film
  right, rough left, film left); by the one rule -0.003 on all four. NOT MET; two forecasts missed.
- The cause BY SUM (way_seen_b.py, t_way_seen_b.txt): from the seat a flat hem is not at one seen distance from the first row
  in the three stretches. The cuff is round and the seat sees its middle more face on than its sides. Each corner of the
  hem's ring that faces the eye (26 or 27 a cuff) is placed in the still, and the seen way to the first row is taken across
  the hem's own seen line:

  | cuff, pair | standing, by sum | standing, read (old tool; one rule) | build, by sum | build, read (old tool; one rule) |
  |---|---|---|---|---|
  | rough right, first against the middle | +0.0147 W | +0.015; +0.013 | **-0.0035 W** | -0.002; -0.003 |
  | film right, first against the middle | +0.0172 | +0.013; +0.014 | **-0.0029** | -0.003; -0.003 |
  | rough left, last against the middle | +0.0149 | +0.002; +0.004 | **-0.0033** | -0.003; -0.003 |
  | film left, last against the middle | +0.0159 | +0.005; +0.005 | **-0.0051** | -0.004; -0.003 |

  On the build the sum is within 0.0015 W (0.34 px) of the read on all four pairs, and of the same sign. The seen ways on the
  build, by sum: rough right 12.98, 13.76, 11.19 px (first, middle, last); film right 13.17, 13.83, 10.94; rough left 11.71,
  14.07, 13.33; film left 11.13, 14.34, 13.20. The bar's 0.002 W is 0.45 px. A flat ring one way's length from the row
  cannot be inside it from this seat, by this sum.
- Why the forecast missed: I took the page read of 18:55 MT Dec 10 (-0.002, -0.001, -0.003, +0.000) as the build's and
  allowed 0.002 about it. That page slid the rings on the page and kept the old normals; the build makes the hem's normals
  anew. BY SUM (normals_turn.py) the build turns the cloth's normals on the rings v 0.1860 to 0.1960 by 1.7 to 2.6 degrees
  at the median and by up to 13.8 (film right), 35.9 (film left), 7.9 (rough right), 18.9 (rough left) degrees; the ring
  v 0.1860 itself does not move and its normals turn by up to 35.4 degrees. The tool finds the hem's edge by the steepest
  fall of light, so a turned normal can move the found edge.
- What is NOT accounted for, said plainly:
  - On the STANDING tree the same sum fits the two right cuffs (within 0.004 W) and does not fit the two left cuffs: +0.015
    and +0.016 by sum against +0.002 to +0.005 read. Cause UNKNOWN. So the sum is a fit on the build's four pairs and on two
    of the standing four; it is a candidate cause, not a proven one.
  - On the four outer stretches (in no bar, likeness 0.35 to 0.69) the build's sum is -0.0115, -0.0128, -0.0105, -0.0143 W
    against -0.015, -0.018, -0.009, +0.001 read: three near, film left first not.
  - How much of the 0.001 to 0.004 W between the page read and the build is the normals and how much is the view: UNKNOWN.
  - The placing of the build's corners is by a local map (it misses a neighbour's seen place by up to 0.32 px), not by the
    page's bones.
- The read that would settle it (named, not made): proj.mjs on the scratch build, frame 400, both tiers (one page each;
  it writes the corners and three stills, about 20 MB a tier as it did on the standing tree; with 5,046 MB free and 5,000
  to keep, a tier's stills would be cleared before the next, the corners alone being under 2 MB), giving the build's
  corners their seen places by the page's own bones.

## 3. (SW6): three stretches of the hem read lower by over 0.02

- The bar: no standing row of the hem read lower. The forecast: none lower by more than 0.02. The read (MEASURED): six
  numbers on three stretches lower by 0.023 to 0.035 (film left first, film left middle, rough right middle).
- The cause of the miss, BY SUM on the held prints (t_sw6.txt): my allowance of 0.02 was not taken from any repeat of the
  measure on a hem whose line is found anew. On these same stills:
  - the old tool and the one rule, reading the same stretch of the same still, are apart by up to 0.029 on the standing
    still and 0.030 on the build's; on the move (build less standing) by up to 0.031 (rough right middle: -0.003 by the old
    tool, -0.034 by the one rule). On 7 of the 12 stretches the two are apart by over 0.02 on the move;
  - of the 48 numbers (12 stretches, rim and last 3 px, two tools) 6 fell by over 0.02, 20 rose by over 0.02 and 22 stayed
    within 0.02. The moves run -0.035 to +0.082;
  - the hem's line was found again on the build's still: it lies -3 to +8 px from the standing line on the left cuffs, where
    the finder's own scatter was -4 to +5 px; the known-answer print (section 40 of RF3_LEFT_ROW_READ.md) read a 0.3 px move
    of a still as up to 0.5 steps by the one rule.
  So an allowance of 0.02 was tighter than what the two tools differ by on one still. By B6122 (2) the old tool is no measure
  of the row, and the one rule is a candidate: these six numbers are quoted "by the old tool" and "by the one rule" and
  call nothing.
- BY SUM the normals turn at the hem (section 2): the light on the hem's rim can change by that alone. Which way and by how
  much on each stretch: UNKNOWN. Whether the six falls are a change of light or the measure's scatter: UNKNOWN.
- The read that would settle it (named, not made): the two stills that are held, read again on ONE set of lines (the
  standing lines carried to the build by each corner's own move, not found anew), by the one rule; arithmetic on held
  stills, no draw. I make it on the lead's word, since B5791 (5) lets no recorded number be measured again without it.

## 4. What a second build would need first (the lead's to rule; I offer none and build none)

1. (SW1): a build that only takes the wave out reads what be0330db read; no second such build can read lower. The left's
   0.008 and 0.009 sit in the lip's fade (build_hands.py line 2058) and in the page's draw (clay-pose.ts line 630). Either
   one moved changes what is seen at rest on the whole left cuff, not the hem alone. So either the bar is read on the
   hem's own way (a bar is the lead's; "No bar moves"), or (SW1) stays NOT MET on the left by build.
2. (SW2): by the sum a flat hem reads -0.003 to -0.005 W from the seat and the standing wave +0.015 to +0.017 on the right;
   between them the sum crosses zero with about 0.81 to 0.86 of the wave out on the right cuffs. That is a sum from one eye
   at one frame; on the left the sum does not fit the standing read, so no share is known there; and a wave fitted to the
   seat's eye is not fitted to any other eye. I do not propose it: it would be a mend by a number I have not read
   (B3313), and what a headset sees is UNKNOWN.
3. (SW6): no build's hem can be read "no lower" until the measure's own repeat on a hem found anew is known and ruled.
4. Before any of it: the correction of section 0 stands beside the build's name. No blind read at rest was made of this
   build; none is drawn.

## 5. The files beside this paper

way_seen.py, t_way_seen.txt (the standing tree: the hem's ring and the flat ring); way_seen_b.py, t_way_seen_b.txt (standing
and build); normals_turn.py, t_normals_turn.txt; page_move.py, t_page_move.txt. Held and read, not made again: the page's
corners of the standing tree (dump.mjs, 11:44 MT Dec 10) and of the build (03:09 MT Dec 11); the seen places of the standing
tree's corners at frame 400 (proj.mjs); the hand files' corners of both; t_sw1.txt, t_sw2.txt, t_sw6.txt.

## 6. Added 04:03 MT: a check that weakens section 2. The (SW2) cause is NOT established

By sum again on the same held files, nothing run on a page, no picture read (way_seen_e.py, edge_ring.py and their prints; the
line 9 paper ROWS_PLACE_BY_SUM.md on the words' scratch).

- Section 2's fit takes the hem's widest ring v 0.1880 as the edge the tool reads the rows against. Two sums made since say
  the tool's own zero is not on that ring: (i) lines400.txt's line lies 1.9 to 4.5 px from the ring v 0.1880 and 1.0 to 4.0
  px from the ring v 0.1920 (medians over the 12 stretches), and 11.7 to 18.5 px from the ring beside the first row, where
  the tool reads that row 18.9 to 28.6 px in: hem_rows.py sets its zero again at the steepest fall of light, 4 to 8 px
  farther toward the sleeve; (ii) the rows' MEASURED places fit the corners with the zero 8.8 to 9.6 px outside the widest
  ring, which is the ring v 0.1960, the foot of the hem's step.
- With the ring v 0.1960 as the edge the same sum does NOT fit the read, on either tree:

  | cuff, pair | standing, by sum from v 0.1960 | standing, read | build, by sum from v 0.1960 | build, read |
  |---|---|---|---|---|
  | rough right, first against the middle | -0.0026 W | +0.015; +0.013 | -0.0131 W | -0.002; -0.003 |
  | film right, first against the middle | -0.0035 | +0.013; +0.014 | -0.0138 | -0.003; -0.003 |
  | rough left, last against the middle | -0.0079 | +0.002; +0.004 | -0.0114 | -0.003; -0.003 |
  | film left, last against the middle | -0.0132 | +0.005; +0.005 | -0.0129 | -0.004; -0.003 |

  It is off by 0.008 to 0.018 W on all eight.
- So the fit of section 2 (within 0.0015 W on the build's four pairs) holds with one ring as the edge and fails with the
  ring the other sums point to. Four numbers fitting by one choice of ring is not a cause. **I withdraw "the cause BY SUM" of
  section 2 as a cause; it stays a guess, named as one.**
- What stands of (SW2), and no more: MEASURED, the build's slide is -0.002 to -0.004 W where the bar wants 0.002 in size and
  the standing tree reads +0.002 to +0.015; BY SUM, the hem is flat against the rows in the files and within 0.002 to 0.009 of
  the wide width on the page; BY SUM, the build turns the hem's normals (section 2). Why a hem that flat does not read 0.000
  from the seat is **UNKNOWN**: the view of a round cuff, the normals made anew, or where the tool's zero falls by the light
  on each stretch; I cannot split them from held files.
- Section 4, line 2 falls with it: the "0.81 to 0.86 of the wave out" was read off the withdrawn fit. It is withdrawn.
- What would settle it (named, not made): the tool's own zero on each stretch of the two held stills, printed against the
  rings' seen places (arithmetic on held stills and corners, no draw; it reads recorded stills again, so on the lead's word,
  B5791 (5)); with it, read (a) of the mail of 3:53 AM MT for the build's corners.

## 7. Added 04:07 MT: where the tool sets its zero, by file, and where its kept zero lies on the cloth, by sum

No still was read: the lay is a held file (hem_rows_f.py's kept lay of the standing hem at rest, frame 400, on lines400.txt's
whole lines, saved 23:11 MT Dec 10; that it is the standing hem's lay is STATED by the print made with it, t_frw6_frozen_rows.txt,
whose lines "as_it_stands_saved" read the last 3 px 0.709, 0.707, 0.757 and 0.777 by the old tool, inside the standing 0.707 to
0.784; I did not check it against a still again). No forecast was pushed before this sum: that is my own rule broken, and I say so.

BY FILE (hem_rows.py, the tool as it stands, on the words' scratch):
- line 35: in each 1 px column along the hand's line, the steepest fall of light across, searched 16 px each way, 2 px blur;
- line 38: a curve of the second order through those places along the stretch (four rounds, outliers left out);
- lines 46 to 50: twice, each column slid up to 6 px to lie on the median of all, those slides smoothed by the same curve;
- lines 51 and 52: the zero is then set at the steepest fall of the median across, searched 8 px each way, in half px steps;
- line 60: the last 3 px is the mean of the 3 px in from that zero; line 55: the rim is the highest within 0.045 W in from it;
- skew_read.py line 25 calls the tool once for each stretch of three points, so each stretch gets its own curve and its own
  zero; skew_lag.py lines 16 and 17 then slide the rows' pattern of one stretch against another's, each from its own zero.
So the zero is a place of light, set stretch by stretch. It is not a ring of the cloth, and nothing in the tool ties the
zero of one stretch to the zero of the next.

BY SUM (zero_ring.py, t_zero_ring.txt), the whole line's kept zero against the standing tree's rings as the seat sees them:

| cuff | zero from lines400.txt's line, toward the sleeve | the lip's ring v 0.1920 from the zero (first; middle; last) | the foot's ring v 0.1960 from the zero | the widest ring v 0.1880 from the zero | first row from the zero, W in |
|---|---|---|---|---|---|
| rough right | +0.3 to +4.2 px | -1.3; -2.8; -1.6 px | +2.3; +0.8; +2.1 | -6.9; -8.3; -6.7 | 0.096; 0.088; 0.088 |
| rough left | +0.1 to +4.2 | -0.9; -2.7; -2.4 | +3.4; +1.0; +1.5 | -5.7; -8.7; -8.2 | 0.081; 0.093; 0.097 |
| film right | +0.7 to +4.7 | -1.9; -3.5; -2.0 | +1.8; +0.1; +1.6 | -7.4; -9.1; -7.1 | 0.101; 0.090; 0.086 |
| film left | +2.6 to +6.0 | -1.3; -4.1; -2.5 | +3.0; -0.4; +1.5 | -6.0; -10.1; -8.4 | 0.077; 0.100; 0.099 |

(- = the ring lies on the cuff's side of the zero, + = on the sleeve's side.)

What it says:
1. The kept zero lies on the face of the hem's step, between the lip's ring and the foot's ring: 0.9 to 4.1 px past the lip,
   0.4 px past the foot to 3.4 px short of it. It is on neither ring. Sections 2 and 6 took a ring each; both were wrong grounds.
2. Its place between lip and foot is not the same in the three stretches: against the foot it differs between stretches by
   1.5 to 3.4 px on a cuff, 0.007 to 0.015 W. The bar of (SW2) is 0.002 W, 0.45 px. So on the whole line's lay the zero itself
   wanders against the cloth by 3 to 8 times the bar. Whether that is the light on the step's face or the one stiff curve
   laid over a hem that waves by up to 1.5 mm: UNKNOWN from this file; and the lays of the single stretches, which (SW2)
   read, were not kept, so where THEIR zeros lie is UNKNOWN.
3. From this zero the first row's seen way gives, first against the middle and last against the middle: rough right +0.009,
   +0.001 W; film right +0.011, -0.004; rough left -0.013, +0.004; film left -0.023, -0.001. On the bar's four pairs:
   +0.009, +0.011, +0.004, -0.001 against the standing read's +0.015/+0.013, +0.013/+0.014, +0.002/+0.004, +0.005/+0.005:
   within 0.006 W on all four, the sign right on three. On the other four pairs it misses: rough left first -0.013 against
   +0.005, film left first -0.023 against +0.011, rough right last +0.001 against -0.007 (likeness 0.35), film right last
   -0.004 against +0.056 (likeness 0.62): off by 0.008 to 0.060 W, the sign wrong on all four. So four of eight, and those the
   four the bar reads: not a fit, and it is the whole line's lay set against reads made stretch by stretch.
4. For the hem's last 3 px, a fact by sum that the record held in words only: the 3 px in from this zero lie past the hem's
   widest ring on every stretch (that ring is 5.7 to 10.1 px in), on the step's face and the last of the lip. The step's face
   (v 0.1920 to 0.1960: 0.7 mm along the arm and 1.6 mm down, build_hands.py lines 1987 to 1989) is seen 3.6 to 4.3 px wide
   from the seat. It names no road: the one-lip form is closed (B5943) and no other form of the hem's normals is opened.

So for (SW2) the cause stays UNKNOWN, and one thing is now known by file that was not said before: the bar reads a slide
between zeros that the tool sets by light, each stretch alone. A bar of 0.45 px on that needs the zeros' own repeat known
first. That is a word about the measure, yours to rule; no bar moves and I call nothing by it.

## 8. Added 04:16 MT: two more sums on held files; a fault in the weights of sections 2 and 6

Forecasts: ZERO_STRETCH_FORECAST.md, each part pushed before its sum. No still read, nothing drawn.

First sum (zero_stretch.py, t_zero_stretch.txt): each stretch's OWN zero against the foot's ring, from the first row's place in
the held print of the (SW2) read and the corners' seen places.
- (Z1) forecast -1.5 to +5.0 px on 10 of 12 stretches: MISSED, 7 of 12. On eight stretches the foot's ring lies +0.2, +1.5,
  +1.9, +1.2, +0.8, +1.3, +2.2 and -2.1 px to the sleeve's side of the stretch's own zero. On four (rough right last, film
  right last, rough left first, film left first) the print holds no top within 9 px of the first row's place by sum, so the
  sum reads another top there (-6.6 to -14.9 px): where those four zeros lie is UNKNOWN. They are the four pairs the bar does not read.
- (Z2) forecast 1.0 to 4.5 px between the stretches of a cuff: MISSED as written (8.1 to 17.2 px with the four above in). On the
  two stretches of each pair the bar reads: 1.3 px rough right, 0.5 film right, 0.7 rough left, 4.3 film left; the bar is 0.45 px.
- (Z3) forecast the first row's top agrees with skew_lag.py's slide within 0.005 W on six of eight pairs: MISSED, none of eight
  (off by 0.007 to 0.053 W). The slide is of the whole pattern from 0.040 to 0.200 W in, both rows; one row's top is not it.

The fault. Sections 2 and 6 (way_seen.py, way_seen_b.py, way_seen_e.py) took the median over the ring's CORNERS in each stretch.
The corners bunch where the cuff turns from the eye (12 or 13 in one stretch, 4 to 7 in the next). The tool weighs each 1 px
column alike. So those medians were not the tool's. Section 6's table and its "off by 0.008 to 0.018 W on all eight" came from
that weight, and so did section 2's fit. Both are wrong as sums of what the tool reads.

Second sum (zero_stretch_b.py, t_zero_stretch_b.txt; t_zsb_e0.188.txt, t_zsb_e0.192.txt, t_zsb_row2.txt): the same way by COLUMNS,
the standing tree and the seam build (the build's corners placed by arithmetic through the cloth's local map, as before).

| cuff, pair | standing, by sum | standing, read (old tool; one rule) | build, by sum | build, read |
|---|---|---|---|---|
| rough right, first against the middle | +0.0163 W | +0.015; +0.013 | -0.0029 W | -0.002; -0.003 |
| film right, first against the middle | +0.0176 | +0.013; +0.014 | -0.0026 | -0.003; -0.003 |
| rough left, last against the middle | +0.0102 | +0.002; +0.004 | -0.0046 | -0.003; -0.003 |
| film left, last against the middle | +0.0102 | +0.005; +0.005 | -0.0055 | -0.004; -0.003 |

- (Z4) forecast the build's four between -0.008 and +0.004 W: as forecast. (Z5) forecast each below the standing tree's by
  0.006 W or more: as forecast (0.015 to 0.020).
- The build's four lie within 0.003 W of its read; the standing right cuffs within 0.005; the standing left cuffs miss by
  0.005 to 0.008.
- The free choices, checked: with the lip's ring v 0.1920 as the edge the build gives -0.0028, -0.0027, -0.0062, -0.0067; with the
  widest ring v 0.1880: -0.0022, -0.0021, -0.0056, -0.0062. The sign holds on all; the left cuffs lie 0.002 to 0.004 from the read.
  With the second row (v 0.1451) in the first's place: -0.0057, -0.0048, -0.0073, -0.0112: farther from the read.
- The other four pairs do not fit: standing off by 0.013 to 0.051 W, the build by 0.002 to 0.018.
- On the page, the first row's way from the foot's ring in mm (straight, corner to place) on the build: rough right 8.77, 9.05,
  9.02; film right 8.74, 9.01, 8.67; rough left 10.00, 9.73, 9.52; film left 9.79, 9.65, 9.45. So between the two stretches of
  each pair the build still differs by 0.27 to 0.28 mm right and 0.20 to 0.21 mm left; the standing tree by 1.30 to 1.45 mm right
  and 0.83 to 0.91 mm left. On the left the px to a mm also differ between the stretches (2.48 to 2.52 against 2.43 to 2.44):
  the view. Whether the build's 0.2 to 0.3 mm is in the file's own form (the hem's step across the arm) or the page's draw: UNKNOWN;
  the file's corners are not numbered as the page's, and I did not match them.

What this is and is not: BY SUM, on a build whose corners were never placed in a still. It says the build's slide of -0.002 to
-0.004 W is about what the corners give when weighed as the tool weighs, so the zero's wander need not be the whole of it. It is
four numbers again, with one ring chosen and one row; it is not a cause until read (a) places the build's corners and the
zeros' repeat is read. Nothing is called by it.

## 9. Added 04:19 MT: the tool's own zero by stretch on the two held stills (B6158 (3)); MEASURED on stills, the rings BY SUM

zero_print.py, t_zero_print.txt; forecast ZERO_PRINT_FORECAST.md pushed first. The old tool, each stretch as the (SW2) read cut
it; control: every stretch's print equals the held print of that read (24 of 24). The standing tree's rings are the seen places
of its corners; the build's rings are placed by arithmetic (the local map misses a neighbour by up to 0.5 px), so the build's
lines carry that. + = the ring lies to the sleeve's side of the zero; medians over the stretch's 1 px columns.

| still | the lip's ring from the zero, 12 stretches | the foot's ring from the zero | between the three stretches of a cuff (rough right, rough left, film right, film left) |
|---|---|---|---|
| standing | -1.7 to -2.8 px | +1.1 to +2.3 px | 0.2, 0.9, 0.5, 1.2 px = 0.001, 0.004, 0.002, 0.005 W |
| build | -1.8 to -2.9 px | +1.0 to +1.8 px | 0.6, 0.4, 0.4, 0.6 px = 0.003, 0.002, 0.002, 0.003 W |

On the two stretches of each pair the bar reads (rough right, film right: first less middle; rough left, film left: last less
middle), the zero's place against the foot's ring differs by: standing -0.1, +0.5, +0.5, -0.1 px; build -0.1, +0.1, -0.2, +0.1 px.
The bar is 0.45 px.

The repeat: the same still read twice differs 0.0 px on all 24 stretches (the tool draws no lot; this repeat tells nothing of
a second draw of one tree, and I hold no second draw). One stretch across the two stills (build less standing): 0.8 px at most,
0.3 px the median of sizes; the two stills differ by the build itself.

Against the forecast: (P1), (P2), (P4), (P6), (P7) as forecast. (P3) MISSED on one cuff (rough right 0.2 px, under my 0.5) and
(P5) MISSED on two (0.4 px, under my 0.5): the zero wanders LESS than I forecast.

What it changes:
1. On every one of the 24 stretches the zero lies on the step's face, between the lip's ring and the foot's ring, 1.0 to 2.3 px
   short of the foot. Section 7's line 1 holds for the stretches too.
2. Section 7's line 2 does NOT carry to the stretches. The whole line's lay wandered 1.5 to 3.4 px against the cloth; the
   stretches' own zeros wander 0.2 to 1.2 px, and on the bar's pairs 0.1 to 0.5 px. So my word of 4:09 AM MT, "3 to 8 times the
   bar", was true of the whole line's lay and is not true of what (SW2) reads: there it is up to 1.1 times the bar standing and
   up to 0.4 times on the build.
3. With section 8: the build's read of -0.002 to -0.004 W is not the zero's wander (0.2 px = 0.001 W at most on its pairs). BY
   SUM it is in the corners as seen (-0.003 to -0.006 W by columns). That stays a sum until read (a) places the build's corners.
What stays UNKNOWN: a second draw of one tree (none held); the build's rings by a still.

## 10. Added 04:33 MT: read (a) (B6158 (4)): the seam build's corners placed in a still, frame 400, both tiers

proj.mjs as it stands on be0330db checked out with nothing changed, one tier at a time; the tree back at ad2d9f1e, 0 changed.
Forecast READ_A_FORECAST.md pushed first. Prints: t_prjb_rough.txt and t_prjb_film.txt (nulls), t_read_a_columns.txt
(zero_stretch_c.py), t_read_a_zero.txt (zero_print_c.py). Disk: 5,045 MB before, 5,019 MB at the low, 5,031 MB after; then the
read's own stills cleared (each equal to a held still at 0 px), the corners kept.

| line | forecast | read | |
|---|---|---|---|
| (A1) nulls | 0 px | posed and after against before 0 px; before against the build's held still 0 px; both tiers | as forecast |
| (A2) the arithmetic's placing against the still's, the hem's three rings | 0.6 px at most, median 0.2 at most | 0.04 to 0.08 px at most, median 0.01, four cuffs | as forecast |
| (A3) the build moves those corners in the still | within 0.5 px of the arithmetic's | 3.27 px rough right, 4.92 rough left, 3.51 film right, 5.05 film left (arithmetic 3.24, 4.90, 3.52, 5.01) | as forecast |
| (A4) the first row from the foot's ring by columns, the bar's four pairs | -0.0070 to -0.0011 W, within 0.0015 of the arithmetic's | -0.0031, -0.0025, -0.0046, -0.0055 W (arithmetic -0.0029, -0.0026, -0.0046, -0.0055) | as forecast |
| (A5) the tool's zero by stretch against the still's rings | foot +0.5 to +2.5 px, lip -1.3 to -3.4 px, pairs within 0.5 px | foot +1.0 to +1.8, lip -1.8 to -2.9 on all 12; pairs -0.1, +0.1, -0.2, +0.1 px | as forecast |

In the forecast I wrote 4.86 px for rough left's arithmetic; that was the foot's ring alone. Over the three rings it is 4.90.

What it settles and what it does not:
1. The build's change of what is seen at rest, now by corners placed in a still: the hem's rings move by up to 3.3 px (rough)
   and 3.5 px (film) on the right cuff, 4.9 px and 5.1 px on the left, from the seat at frame 400. (My mail of 3:18 AM MT said
   at most 3.4 px; the paper of 3:53 AM MT said 3.4 right and 5.0 left by sum.)
2. Sections 8 and 9 stand on a still now, not on arithmetic: the build's corners give -0.0025 to -0.0055 W by columns on the
   bar's four pairs, and the tool's zero wanders 0.1 to 0.2 px (0.001 W at most) on them. The read was -0.002 to -0.004 W.
   With the zero's own shift taken off, the sum gives -0.0027, -0.0029, -0.0037, -0.0059 W against the read's -0.002, -0.003,
   -0.003, -0.004 by the old tool: within 0.002 W.
3. So the cause of the missed (SW2) forecast, as far as these reads carry: the hem is flat against the rows in the FILE along
   the arm, but as SEEN the first row still lies 0.6 to 1.2 px nearer the foot's ring in the pair's outer stretch than in the
   middle. On the page that is 0.27 to 0.28 mm (right) and 0.20 to 0.21 mm (left) of straight way, and on the left also the
   view (2.48 to 2.52 px a mm in the middle against 2.43 to 2.44 at the last). I forecast 0.000 from the file's way along the
   arm alone. Which of the page's draw and the file's form across the arm makes the 0.2 to 0.3 mm: UNKNOWN, not matched.
4. Not settled: the standing left cuffs (the sum misses the read by 0.006 W with the zero's shift taken off); the four pairs
   the bar does not read; a second draw of one tree.
It calls no bar. (SW2) stays NOT MET by name.

## 11. Added 04:36 MT: read (b) (B6158 (4)): the build's held still read on lines carried over, not found anew

read_b.py, t_read_b.txt (rb_raw_*.txt, rb_rawg_*.txt: the tools' own prints); forecast READ_B_FORECAST.md pushed first.
Arithmetic on held stills and placed corners; nothing drawn. Disk 5,043 MB before, at the low and after. The old tool's numbers
are "by the old tool" and no measure of the row (B6122 (2)); the one rule is a candidate. Nothing is called by either.

Against the forecast:
- (B1) control, the standing still read here equals the held print: 24 of 24 stretch prints. As forecast.
- (B2) forecast: carried against anew within 0.010 on 36 of 48 and within 0.030 on all. MISSED: within 0.010 on 17, within
  0.030 on 36, the greatest 0.066 (rough right first, the rim by the one rule: 1.326 anew, 1.392 carried).
- (B3) forecast: at least four of the six falls stay over 0.02. MISSED: one stays.
- (B4) forecast: 4 to 8 fall and 16 to 24 rise by over 0.02. MISSED: 2 fall, 29 rise. (Found anew this script counts 6 and
  19; section 3 said 20: one number sits at 0.020.)

The six falls, standing -> build, line found anew, then line carried:
| stretch, number, tool | found anew | carried |
|---|---|---|
| film left first, last 3 px, by the old tool | -0.029 | -0.026 |
| film left first, last 3 px, by the one rule | -0.035 | -0.020 |
| film left first, rim, by the one rule | -0.029 | -0.019 |
| film left middle, rim, by the old tool | -0.023 | -0.015 |
| film left middle, rim, by the one rule | -0.024 | +0.007 |
| rough right middle, rim, by the one rule | -0.034 | +0.004 |
One new fall over 0.02 on carried lines: rough left last, last 3 px, by the old tool, -0.022 (found anew it read +0.019).

What it says:
1. The same still, read on two lines, gives numbers up to 0.066 apart. Median size of that difference: rim 0.017 by the old
   tool and 0.030 by the one rule; last 3 px 0.016 and 0.012. On the right cuffs the two lines lie 1.4 px apart at most (0.7 px
   at most on 15 of 16 points in y; mended 04:44 MT, I had written 14; the points differ by up to 1.1 px in x as well) and the numbers still differ by up to 0.066. So the read by stretches hangs on where the line is
   laid by more than the 0.02 I allowed and more than every fall read. The one rule does not mend that: it is the worse on the rim.
2. Of the six falls, two (film left middle and rough right middle, by the one rule) turn to rises on carried lines: they were
   the line. Film left first reads lower on both lines by both tools, all four numbers, -0.019 to -0.035: that one stretch
   is lower by about 0.02 to 0.03 however the line is laid. Whether that is the build's light on the hem there (the normals
   turn most on film left, section 2) or still the measure: UNKNOWN; 0.02 is inside the 0.066.
3. So (SW6) cannot be read MET or NOT MET by this measure on a build that moves the hem: the line's part is as large as the
   thing read. It stays NOT MET by name, as ruled. The measure's repeat on a line laid again is now a number: up to 0.066 on
   a stretch of about 60 px. The whole line's read (rim and last 3 px on about 210 px) was not read here.
What stays UNKNOWN: the same on the whole lines; a second draw of one tree; why 0.7 px of line moves a rim by 0.066 (the
curve of the second order through three points, the normal's turn, or the 0.045 W window's end: not looked into).
