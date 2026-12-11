#!/bin/bash
# box_reach_addendum.sh -- writes ADDENDUM AE of the NOT MET file: the read box_reach (its words whole, its two outputs whole, no line cut),
# lines 29 to 32 of the export's lights.ts whole, the lines that settle taken by grep, and lines in words whose numbers this script checks to
# stand in the outputs (grep -F) or takes from them by awk; if one does not stand it prints NOT FOUND and exits 1. Run times, disk and memory
# are copied from files the runs wrote. No picture is opened. No bar.
D=/tmp/vh/u1; W=$D/box_reach_words.txt; M=$D/tip_mouth.out; F=/tmp/vh/tip/src/world/lights.ts; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/box_close_rough.out "B close rough: B1: BY THE FILE'S NUMBERS THE MOUTH'S BOX DOES NOT REACH THE PX OF THE COLUMNS' ROWS" "px 27710 (without a head sample: 0) | px with out under 0.99: 0; under 0.50: 0 | rows whose middle of out is under 0.99: 0 | the least row middle of out 1.000" "p's y on the line's own px over the 170 columns: middle -0.1054, least -0.1067, greatest -0.1039 | p's z there: middle 0.0590, least 0.0410, greatest 0.0623" "POSITION: 7439 points, number kind float32" "its translation not written, rotation not written, scale not written, matrix not written" "(so y from -0.1158 to -0.0882 at the centre's x and z), centre z 0.010, reach in z 0.0207" "row    0 |  -0.1054 |   0.0590 |  2.764 | 1.000 | 0.997"
chk $D/box_close_film.out "B close film: B1: BY THE FILE'S NUMBERS THE MOUTH'S BOX DOES NOT REACH THE PX OF THE COLUMNS' ROWS" "px 27710 (without a head sample: 0) | px with out under 0.99: 0; under 0.50: 0 | rows whose middle of out is under 0.99: 0 | the least row middle of out 1.000" "p's y on the line's own px over the 170 columns: middle -0.1052, least -0.1059, greatest -0.1024 | p's z there: middle 0.0586, least 0.0419, greatest 0.0636" "POSITION: 28273 points, number kind float32" "its translation not written, rotation not written, scale not written, matrix not written" "row    0 |  -0.1052 |   0.0586 |  2.744 | 1.000 | 0.997"
chk $M "139:    mouthBox: [0.0, -0.072, 0.048, 0.058, 0.032, 0.075]," "155:    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018]," "168:    mouthBox: [0.0, -0.084, 0.010, 0.036, 0.012, 0.018],"
[ $bad = 0 ] || exit 1
rng () { grep -E "^    row" $D/box_close_$1.out | awk -F'|' '{d = $4 + 0; if (NR == 1 || d < lo) lo = d; if (NR == 1 || d > hi) hi = d} END {printf "%d rows printed; the rows\047 middles of d from %.3f to %.3f", NR, lo, hi}'; }
echo "ADDENDUM AE TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by box_reach_addendum.sh. The read box_reach, close view, both tiers: the mouth's box"
echo "that the export's src/world/lights.ts writes for vince (line 155), run on the placed pair's own POSITION (85a2bb58; the two glb files of my"
echo "clone, read and not changed) at each sample of the columns' rows. A read by files alone: no make, no draw, no build, no test. NO BAR IS"
echo "MOVED AND NO ROW IS CALLED MET; nothing here judges a row. No file of any tree is changed. No word is said on how a still reads to the eye."
echo "The numbers are MEASURED by the runs below; what a line of the export says is STATED by that file."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below, or taken from them by awk:"
echo "1. B1, BOTH TIERS (the words' test, written before any number): no row from 84 px over the lips' line to 78 px under it has a middle of"
echo "   the box's term under 0.99; px with the term under 0.99: 0 of 27710, each tier. BY THE FILE'S NUMBERS THE MOUTH'S BOX DOES NOT REACH THE"
echo "   PX OF THE COLUMNS' ROWS, the lips' line among them."
echo "2. WHERE THE LINE LIES AGAINST THE BOX, by the file's numbers: on the line's own px the rest place's y stands at -0.1054 (rough) and"
echo "   -0.1052 (film) by the middle, inside the box's reach in y (-0.1158 to -0.0882); its z stands at 0.0590 and 0.0586 by the middle, least"
echo "   0.0410 and 0.0419, against the box's centre z 0.010 and reach in z 0.0207. The distance d in the box's own radii (the edges are 0.75"
echo "   and 1.15): rough, $(rng rough); film, $(rng film)."
echo "3. WHAT STANDS WITHOUT THE ASSUMPTION: addendum Z, read from the page's own stills, has the grade whole on the px of the lips' line and of"
echo "   the 12 rows under it (the row's middles of m_g at row 0: 0.997 and 0.997). Lines 29 to 32 of the export, printed whole in part 3, STATE"
echo "   what is masked out of the grade. So on these stills the grade is NOT kept off the px at the lips' line, by addendum Z's model; this"
echo "   read gives a reason for it by the file's numbers (the box's z), IF the assumption of the words holds (the page's position is the glb's"
echo "   POSITION, number for number). Printed beside it: POSITION is float32 in both files; the head node writes no translation, rotation,"
echo "   scale or matrix. The loader's lines are NOT read: the assumption stays an assumption. This read cannot tell the assumption from its"
echo "   failing by the agreement alone, since the box's term is 1 in every row."
echo "4. The same step of the page (line 1504, hfMouthOut; addendum AC) keeps the felt fill off inside the box; by this read the fill is then"
echo "   not kept off these px either, under the same assumption."
echo "5. The three boxes as the export writes them (addendum AC's print): line 139 [0.0, -0.072, 0.048, 0.058, 0.032, 0.075]; line 155 (vince)"
echo "   [0.0, -0.102, 0.010, 0.036, 0.012, 0.018]; line 168 [0.0, -0.084, 0.010, 0.036, 0.012, 0.018]. Whose block lines 139 and 168 are is in"
echo "   that print. For which head and frame vince's box was written, and whether its place is meant: NOT read: UNKNOWN."
echo "6. The file is the light's owner's, on the joiner's tip; the placed pair is the game's. I mend nothing, name nothing to their owners, and"
echo "   offer no bar; the lead rules whose it is."
echo
echo "PART 2. THE WORDS, whole: box_reach_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. LINES 29 TO 32 OF THE EXPORT'S src/world/lights.ts, whole, with their numbers ($(wc -l < $F) lines, $(wc -c < $F) B, blob $(git hash-object $F)):"
awk 'NR >= 29 && NR <= 32 {print NR ": " $0}' $F
echo
echo "PART 4. THE LINES THAT SETTLE, by grep:"
for t in rough film; do grep -E "^box_reach_read|^    the points|^\(2\) |^\(3\) |^B " $D/box_close_$t.out; done
echo
echo "PART 5. THE TWO OUTPUTS OF box_reach_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for t in rough film; do o=box_close_$t; echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
