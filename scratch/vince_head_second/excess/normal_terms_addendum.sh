#!/bin/bash
# normal_terms_addendum.sh -- writes ADDENDUM AH of the NOT MET file: the read normal_terms (its words whole, its two outputs whole, no line
# cut), the lines that settle by grep, and lines in words whose quoted pieces this script checks to stand in the outputs (grep -F); if one does
# not stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No picture is opened. No bar.
# SECOND FORM, before any run: line 4 of part 1 reworded (the first form said the fall needs none of the page's colour steps, which is
# wider than what was read; k is read on px taken back through them, and the count through the curve is other addenda's).
D=/tmp/vh/u1; W=$D/normal_terms_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/ntr_close_rough.out "N close rough: N1: BY THE FILES' NUMBERS THE HEAD'S OWN FORM TURNS DOWNWARD TOWARD THE LINE IN THE ROWS WHERE k FALLS (rank correlation 0.980, 0.80 or more; N's y lower in the band by 0.633, 0.15 or more)" "the rank correlation of N's y with k / k_s: 0.980 | of F with k / k_s: 0.937 | N's y by the middle over the band's 8 rows (rows -8 to -1): -0.665; over rows -30 to -21: -0.032; the upper less the band: 0.633 | F at row -6 against F at row -30: 0.639; k / k_s at row -6 against row -30: 0.488" "    row  -30 |   0.047 |   0.058 |   0.304 | 0.912 | 1.000 | 0.912 | 1.169" "    row   -4 |  -0.673 |  -0.711 |   0.630 | 1.000 | 0.583 | 0.580 | 0.580" "    row   -3 |  -0.689 |  -0.724 |   0.636 | 1.000 | 0.581 | 0.580 | 0.581" "    row   -2 |  -0.713 |  -0.741 |   0.643 | 1.000 | 0.580 | 0.580 | 0.590" "    row   -1 |  -0.732 |  -0.801 |   0.644 | 1.000 | 0.580 | 0.580 | 0.593" "    row    2 |   0.741 |   0.773 |  -0.278 | 0.551 | 1.000 | 0.550 | -" "shape targets: 68, of them holding NORMAL: 0" "lengths of its three columns: 1.0000 1.0000 1.0000" "    151:     downCap: 0.42,"
chk $D/ntr_close_film.out "N close film: N1: BY THE FILES' NUMBERS THE HEAD'S OWN FORM TURNS DOWNWARD TOWARD THE LINE IN THE ROWS WHERE k FALLS (rank correlation 0.988, 0.80 or more; N's y lower in the band by 0.850, 0.15 or more)" "the rank correlation of N's y with k / k_s: 0.988 | of F with k / k_s: 0.618 | N's y by the middle over the band's 7 rows (rows -7 to -1): -0.674; over rows -30 to -21: 0.176; the upper less the band: 0.850 | F at row -6 against F at row -30: 0.739; k / k_s at row -6 against row -30: 0.528" "    row  -30 |   0.213 |   0.126 |   0.152 | 0.785 | 1.000 | 0.785 | 1.122" "    row   -4 |  -0.671 |  -0.786 |   0.495 | 0.999 | 0.584 | 0.580 | 0.601" "    row   -3 |  -0.753 |  -0.825 |   0.502 | 0.999 | 0.580 | 0.580 | 0.610" "    row   -2 |  -0.796 |  -0.830 |   0.509 | 1.000 | 0.580 | 0.580 | 0.608" "    row   -1 |  -0.800 |  -0.811 |   0.516 | 1.000 | 0.580 | 0.580 | 0.586" "    row    2 |   0.535 |   0.588 |   0.031 | 0.689 | 0.994 | 0.580 | -" "shape targets: 68, of them holding NORMAL: 0" "lengths of its three columns: 1.0000 1.0000 1.0000"
[ $bad = 0 ] || exit 1
echo "ADDENDUM AH TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by normal_terms_addendum.sh. The read normal_terms, close view, both tiers:"
echo "the world normal's y of the placed pair (85a2bb58; the pose's world matrix of the kept stills on the glb's NORMAL) and the felt fill's two"
echo "terms by the normal as line 1504 and lines 141 to 156 of the export's src/world/lights.ts write them, by row of the columns, beside k / k_s"
echo "of band_dark (addendum AA). A read by files alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET. No file"
echo "of any tree is changed. No word is said on how a still reads to the eye. Numbers are MEASURED by the runs below; what a line of the"
echo "export says is STATED by that file."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below:"
echo "1. N1 ON BOTH TIERS (the words' test, written before any number): over rows -30 to -1 the rank correlation of the normal's y with"
echo "   k / k_s is 0.980 (rough) and 0.988 (film), 0.80 or more; the normal's y by the middle is -0.665 (rough) and -0.674 (film) over the"
echo "   band's rows against -0.032 and 0.176 over rows -30 to -21: lower by 0.633 and 0.850, 0.15 or more. BY THE FILES' NUMBERS THE HEAD'S"
echo "   OWN FORM TURNS DOWNWARD TOWARD THE LINE IN THE ROWS WHERE k FALLS. At 1 px over the line the normal's y is -0.732 (rough) and -0.800"
echo "   (film); at 2 px under the line it is 0.741 (rough) and 0.535 (film)."
echo "2. SET SIDE BY SIDE, WITHOUT A TEST OF ITS OWN: line 1504 writes hfDownCap = 1.0 - 0.42 * smoothstep(-0.10, -0.70, N.y) (downCap 0.42,"
echo "   line 151), so its least value is 0.580. In rows -4 to -1 its row middle is 0.583, 0.581, 0.580, 0.580 (rough) and 0.584, 0.580,"
echo "   0.580, 0.580 (film); k / k_s in the same rows is 0.580, 0.581, 0.590, 0.593 (rough) and 0.601, 0.610, 0.608, 0.586 (film). That the"
echo "   two stand close in those rows is MEASURED; that the one gives the other is NOT shown: k is the share of all the light, the fill is one"
echo "   part of it, and the lamps' own shade falls with the same normal: UNKNOWN."
echo "3. THE FILL'S TWO TERMS ALONE DO NOT GIVE THE WHOLE FALL BY THEIR RATIOS: F = hfFelt * hfDownCap at row -6 against row -30 is 0.639"
echo "   (rough) and 0.739 (film); k / k_s at row -6 against row -30 is 0.488 and 0.528. The rank correlation of F with k / k_s is 0.937"
echo "   (rough) and 0.618 (film). What the rest is (the lamps' own shade, hfShadow, hfPitchCap, the strength by rest y): not run: UNKNOWN."
echo "4. FOR B6014 (3), in one line: the fall of the light's share k over the line goes with the form of the lip (the normal) in the placed"
echo "   pair's own files; k is read on px taken back through the colour step and the curve (addendum AA's words), so the fall stands before"
echo "   those two steps, and the mouth's box does not give it (addendum AE). What the row's count makes of that fall once the curve is laid"
echo "   on it is addenda X, AA and AB's and is not read again here. Whether the lamps' own shade or the fill's hfDownCap gives the greater"
echo "   part of the fall: UNKNOWN."
echo "5. CHECKS PRINTED: the shape targets hold no NORMAL (68 targets, 0 with NORMAL), so their change of the normal, left out by the words, is"
echo "   none in the files; the pose's world matrix has columns of length 1.0000; a second normal made by me from the posed world triangles is"
echo "   printed beside the first in every row (at 1 px over the line -0.801 rough, -0.811 film)."
echo "6. NOT READ: whether the form at the lip is as it should be. No approved picture is opened for it and no bar is offered. The form is the"
echo "   placed pair's; the terms are the light's owner's file. I mend nothing and name nothing to an owner; the lead rules whose it is."
echo
echo "PART 2. THE WORDS, whole: normal_terms_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep:"
for t in rough film; do grep -E "^normal_terms_read|^\(2\) |^N " $D/ntr_close_$t.out; done
echo
echo "PART 4. THE TWO OUTPUTS OF normal_terms_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for t in rough film; do o=ntr_close_$t; echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
