# Forecast, written 04:11 MT Dec 11, before the sum zero_stretch.py is run

The sum (held files only, no page, no picture opened): on the standing still at rest, frame 400, for each of the 12 stretches,
X = the first stitch row's place in px from that stretch's OWN zero, taken from the held print of the (SW2) read by the old tool
(/tmp/wp/seam/st_rough and st_film, raw_as_it_stands.txt); Y = the seen way from the foot's ring (v 0.1960) to the first row's
place (v 0.1708) along the tool's normal in that stretch's columns, from the standing corners' seen places. Then the foot's ring
lies Y - X px to the sleeve's side of that stretch's own zero.

Forecast:
- (Z1) Y - X lies between -1.5 and +5.0 px on at least 10 of the 12 stretches (the whole line's kept zero gave -0.4 to +3.4).
- (Z2) within one cuff, Y - X differs between its three stretches by 1.0 to 4.5 px, on all four cuffs.
- (Z3) X(first or last) - X(middle) from the print's rows agrees with the slide skew_lag.py printed within 0.005 W on at least
  six of the eight pairs.
Not a forecast, because I hold the numbers already from section 7's print: Y(first) - Y(middle) is +3.5 px rough right and
+4.2 px film right; Y(last) - Y(middle) is +1.4 px rough left and +1.6 px film left.

What it cannot tell: the row's read place is the top of red less blue in the picture, the row's place by sum is v 0.1708 between
two rings; a shift between the two that is the same on all stretches goes into Y - X whole. So (Z1) carries that shift; (Z2) does not.
It is a sum on a print and on corners: BY SUM, not MEASURED, and it calls no bar.

## Added 04:14 MT, before the second sum (zero_stretch_b.py) is run

The first sum is in (t_zero_stretch.txt); its reading is written in the paper's section 8, misses by name. It showed one thing I must
test before I write more: sections 2 and 6 took the median over the ring's CORNERS in each stretch, and the corners bunch where the
cuff turns from the eye (12 in one stretch, 6 in the next), while the tool weighs each 1 px COLUMN alike. By columns the standing
tree's first row lies, from the foot's ring, first against the middle +0.0163 W rough right and +0.0176 W film right, last against
the middle +0.0102 W rough left and +0.0102 W film left (seen already; no forecast).

The second sum: the same by columns on the seam build be0330db, its corners placed by arithmetic as way_seen_e.py places them
(the standing seen place moved by the corner's move on the page through the cloth's local map). Forecast for the build's four pairs:
- (Z4) each lies between -0.008 and +0.004 W;
- (Z5) each lies below the standing tree's number above by 0.006 W or more.
The build's read was -0.002, -0.003, -0.003, -0.004 W by the old tool. BY SUM, not MEASURED; it calls no bar.
