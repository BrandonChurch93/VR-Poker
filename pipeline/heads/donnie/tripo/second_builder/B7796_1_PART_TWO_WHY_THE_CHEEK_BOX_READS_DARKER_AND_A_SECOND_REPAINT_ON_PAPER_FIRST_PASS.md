# B7796 3 (i), (ii), (iii): part two in one line and the eight
# readings; why my cheek box reads darker than my jaw box; a second
# repaint on paper, first pass

Written 10:20 AM MT Dec 14. Reads, rules and forecasts F85 to F90 pushed
first at deb3b39ef; the tool b7796.parts.py at 5599ecd1e, before it
ran (once; exit 0; 20.8 s; b7796_parts.reads.json). On paper, by file
and by sum; no start; no test run; no line typed; no head file made;
no fetch; no copy opened. Nothing chosen. The working measure is the
lead's for paper work only: nothing is MET by it. No bar MET.

## (i) Part two, in one line

PART TWO (as I would write it): the cheek box's drawn lightness over
the jaw box's (lightness = 0.2126 r + 0.7152 g + 0.0722 b of each
box's drawn mean; the boxes are part one's blotch box and clean box;
px darker than 0.75 of their box's median green left out, as on the
copy) reads what my front copy reads: 1.054 at rest, 1.080 at the
laugh. Its range with the boxes moved 4 px is NOT HELD: it is summed
after this mail (4 (iv)).

What the eight read (first number: dark px left out; second: every
px; at rest no px is left out):

                  placed            with the repaint    under the
                                                        copy by
    film, rest    0.818  0.818      0.835  0.835        0.24, 0.22
    film, laugh   0.857  0.898      0.874  0.917        0.22, 0.21
    rough, laugh  0.865  0.903      0.879  0.918        0.22, 0.20
    rough, rest   0.818  0.818      0.833  0.833        0.24, 0.22

(The last column: placed, then with the repaint, dark px left out.)
0 of 8 read at the copy's number; all eight read the cheek box DARKER
than the jaw box where the copy reads it lighter. The repaint moves
part two by 0.014 to 0.019 only. Both parts together: 0 of 8.

## (ii) Why the cheek box reads darker than the jaw box

BY SUM the px before tone, cheek over jaw, parts into the PAINT under
the two boxes and THE REST (light, normals, the skin patch):

                  px before    the paint   the rest
                  tone
    film, rest      0.716        0.798      0.897
    film, laugh     0.817        0.798      1.023
    rough, laugh    0.829        0.799      1.038
    rough, rest     0.717        0.799      0.898

(as it stood; with the repaint the paint reads 0.797 and 0.799 and
the rest 0.896, 1.022, 1.036, 0.897: the repaint held the lightness.)

1. THE PICTURE, first: the colour picture under the cheek box is
   darker than under the jaw box by 0.80 in linear lightness, on both
   tiers alike. Red is the same (0.707 against 0.710); green is 0.66
   of the jaw's (0.197 against 0.297) and blue 0.74 (0.192 against
   0.261). It is the blotch itself: not more red, but less green and
   blue. At rest it carries about two thirds of the darkness (0.68
   by logs, by hand); at the laugh all of it. WHOSE: the head's file
   (public/assets/men/donnie-head.<tier>.glb, the face's colour
   picture): the head's builders'; of the two scratch files, mine.
2. THE REST, at rest 0.90 on both tiers, the same in each channel
   (0.897, 0.899, 0.895 film): a grey term, light and not colour. At
   the laugh it turns to 1.02 and 1.04. NOT PARTED further by sum (a
   start would part it). By file it can lie in:
   - the mesh normals (the head's file; the head's builders'): the two
     boxes' mean rest normals lie 8.0 deg apart on film and 7.8 on
     rough; the cheek box's faces level (-0.1 deg), the jaw box's 7.8
     deg down. Small. The shapes carry no normals (0 of 88 and 0 of
     75 targets), so the laugh moves points and not normals.
   - film's normal picture (the head's file): NOT SUMMED.
   - src/world/lights.ts, the light's builder's, READ ONLY: l.1504,
     the felt's light, added by how far a normal turns to the felt
     (feltLo 0.20, feltHi 0.64 at l.161, l.162; strength 0.14 at
     l.160): it favours the jaw box, which turns down; l.1511, the
     wrap (0.05, l.889 to 891) on the direct light by the normal;
     l.1424, the lip knee, which presses light over 0.55 in a region
     that holds part of the JAW box (x under 0.048 to 0.064, y -0.136
     to -0.074) and none of the cheek box: it works the other way.
   Which of these gives the 0.90 is NOT TOLD from here.
3. So: the picture is the first cause and is the head's; the light
   and the normals add a tenth at rest and take it back at the laugh.
   That 0.13 between rest and laugh is the same term that keeps rest
   and laugh apart in part one (NOT PARTED since B7776).

## (iii) A second repaint on paper, NOT MADE: first pass

A. THE RED CAP ALONE, a strength for each tier: film at 1.35, rough
   at 1.56. By sum (WEAK; the model is checked on film at rest alone):

                    part one   range              part two
    film, rest      1.092      1.073 to 1.108     0.840
    film, laugh     1.039      1.027 to 1.093     0.923
    rough, laugh    1.035      1.027 to 1.093     0.925
    rough, rest     1.101      1.073 to 1.108     0.840
    [B7863 3, added 2:11 PM MT Dec 14: every LAUGH range here stands on
    boxes laid by MY LOOK (four marks by my look on the copy; W3 of
    B7847_4_2), so said beside each.]

   4 of 4 inside part one, with 0.007 to 0.016 of room at the nearest
   edge. Part two does not move (the cap holds lightness): 0 of 4.
   (Part two here with every px; the model keeps the still's px.)
   [MENDED 11:34 AM MT Dec 14: "4 of 4 inside part one" is by two ways
   MIXED only. Summed one way in B7796_4_1 (602020e27): a window
   for each tier; one strength for four only on a knife edge.]
   [B7820_4_1: the word "only" in the bracket above is WRONG. The
   figures of this table are by the mixed way; but one way on both
   (B7796_4_1) the same pair reads 4 of 4 with dark px out, least
   room 0.0075, and 3 of 4 on every px.]
B. A LIFT of the patch's paint by one factor f on its three channels,
   to reach the copy's part two: f 1.67 at rest (both tiers), 1.43
   and 1.42 at the laugh. ONE f does not serve rest and laugh: at f
   1.5 (cap at 1) rest reads 1.007 and 1.005 and the laughs 1.094 and
   1.095, 0.087 and 0.090 apart where the copy's two lie 0.026 apart.
   At those lifts part one falls UNDER its range in all four (0.96 to
   0.98): a lifted patch wants a WEAKER cap, under 1, not summed in
   this pass. And the patch's red paint comes to 0.95 to 0.96 of full
   at rest (over 1.0 with the cap at 1.25 or less on rough): the
   picture has little room left in red.
C. WHAT THE CHANGE SHOULD BE, by (ii): not a lift of all three, but
   green and blue raised towards the jaw's paint with red kept: that
   lowers red over green AND lightens. It is what piece 3 (cheeks
   lifted, B7291) did and was set aside. A search over that change
   and a weaker cap follows this mail, forecast and tool first.

## The forecasts

F85 (held): 0 of 8 at the copy's numbers; 0.82 to 0.92.
F86 FELL: the paint's ratio is 0.798 linear (I said 0.80 to 0.95) and
the rest at rest is 0.897 (I said 0.93 to 1.07): the paint carries
two thirds, not most of all.
F87 STOOD: the repaint moves the paint's lightness ratio by 0.0006.
F88 FELL: the normals lie 8 deg apart, not 25 to 50; the jaw box's is
the one turned down.
F89 FELL: the rest is 0.126 (film) and 0.140 (rough) higher at the
laugh; I said 0.05 to 0.12.
F90 STOOD: a strength for each tier puts four inside part one and
leaves part two under 0.95; the lift is 1.41 to 1.70 and part one
leaves its range there in all four.
[B7820_4_1: F90's "four inside part one" was judged on the mixed
read. One way on both (B7796_4_1, 602020e27): 4 of 4 with dark px
out, least room 0.0075; 3 of 4 on every px. F90 stands by the
working measure, not by the figures above.]

## My misses

1. Three of six forecasts FELL.
2. Part two's range is not held; "at the copy's number" is judged
   against two numbers from boxes placed by my look.
3. The rest term is NOT PARTED between normals and the light's lines.
4. (iii) is a first pass: the weaker cap and the green-and-blue lift
   are not summed yet.
5. The lines of lights.ts were found by rg for eight words between
   l.1355 and l.1530, not read line by line.
