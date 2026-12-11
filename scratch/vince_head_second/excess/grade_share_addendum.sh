#!/bin/bash
# grade_share_addendum.sh -- writes ADDENDUM Z of the NOT MET file: the text read tip_colour (its print whole) and the read grade_share (its
# words whole, its four outputs whole, no line cut), the lines that settle taken by grep, and lines in words whose numbers this script checks
# to stand in the outputs (grep -F) or takes from them by awk; if one does not stand it prints NOT FOUND and exits 1. Run times, disk and memory
# are copied from files the runs wrote. No bar.
D=/tmp/vh/u1; T=/tmp/vh/excess/tip_colour.print.txt; W=$D/grade_share_words.txt; W2=$D/tip_colour_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $T "its G/R 1.749, B/R 1.576" "the product's G/R inside that: YES | its B/R inside that: YES" "lines that hold MEN_SKIN_GRADE or headSkinGrade: 0" "143:     grade: [0.38, 0.84, 1.11]," "G/R from 1.743 to 1.757, B/R from 1.546 to 1.577"
chk $D/gsr_close_rough.out "the middle of m_g IN THE BAND 0.998 (asked under 0.90), OVER THE BAND 0.999 (asked 0.95 or more): NOT so" "px with m_g under 0.90: 2; under 0.50: 0; over 1.10: 1" "middle 8.0 px, least 0, greatest 20, columns with 0: 37 of 170" "H2 close rough: not read"
chk $D/gsr_close_film.out "the middle of m_g IN THE BAND 0.997 (asked under 0.90), OVER THE BAND 0.999 (asked 0.95 or more): NOT so" "px with m_g under 0.90: 0; under 0.50: 0; over 1.10: 17" "middle 7.0 px, least 0, greatest 18, columns with 0: 43 of 170" "H2 close film: not read"
chk $D/gsr_seat_rough.out "px with m_g under 0.90: 0; under 0.50: 0; over 1.10: 0" "H1 seat rough: not read" "middle 0.0 px, least 0, greatest 2, columns with 0: 18 of 28"
chk $D/gsr_seat_film.out "px with m_g under 0.90: 0; under 0.50: 0; over 1.10: 0" "H1 seat film: not read" "middle 0.0 px, least 0, greatest 2, columns with 0: 16 of 28"
[ $bad = 0 ] || exit 1
OUTS="gsr_close_rough gsr_close_film gsr_seat_rough gsr_seat_film"
echo "ADDENDUM Z TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by grade_share_addendum.sh. Two reads named to the lead in Report 285 and in"
echo "the at-once mail of 8:09 PM MT (Report 286): the TEXT read tip_colour (the tree the kept lit stills were drawn on, against my clone) and"
echo "the read grade_share (how much of that tree's skin grade each px of the kept lit stills shows, by row from the lips' line, and in the red"
echo "band's own px). The stills: the placed pair (85a2bb58) at the join's C rest, close view and seat view, rough and film. Reads by files and"
echo "kept stills alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET; nothing here judges a row. No file of any"
echo "tree is changed. No word is said on how a still reads to the eye. All MEASURED by the runs below unless marked."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below, or taken from them by grep or awk:"
echo "1. THE TWO TREES: the kept lit stills were drawn on the export of the joiner's tip (/tmp/vh/tip). Of the 9 files compared with my clone,"
echo "   $(grep -c ' | DIFFER$' $T) DIFFER and $(grep -c ' | ONE AND THE SAME$' $T) is one and the same (the (A) lines below). T1 (written before the read): NOT so: (B) shows no differing"
echo "   line of the grade's numbers or the curve's; the taking back of addenda X and Y used the numbers the stills' tree writes."
echo "2. THE SKIN GRADE: the export's src/world/lights.ts holds a table MEN_SKIN_GRADE whose line 143, under vince, is grade: [0.38, 0.84, 1.11],"
echo "   and a block world.lights:headSkinGrade that writes the head's own colour as mix(colour, colour x that triple, sgMask) before the page's"
echo "   light (the (E) lines below, whole). My clone's src/world/lights.ts holds neither word (0 lines)."
echo "3. THE SUM (F): that grade times the lamp's colour made linear has G/R 1.749, B/R 1.576; addendum Y's 12 set lines stand at G/R from 1.743"
echo "   to 1.757, B/R from 1.546 to 1.577; the product inside both: YES, YES. This sum was made by hand before its words (the words' second form"
echo "   says so): no test written before its number. So addendum Y's word 6 and addendum X's word 2 (UNKNOWN what stands between a px taken back"
echo "   and its own unlit colour) now read: it can be written as that grade times the lamp's colour."
echo "4. THE GRADE'S SHARE m BY ROW (the model of the words: 1 is the whole grade, 0 none), the least and greatest of the rows' middles, by awk:"
for o in $OUTS; do grep -E "^   row" $D/$o.out | awk -v o=$o '{g = $6 + 0; b = $8 + 0; if (NR == 1 || g < lo) lo = g; if (NR == 1 || g > hi) hi = g; if (NR == 1 || b < bl) bl = b; if (NR == 1 || b > bh) bh = b} END {printf "      %s: %d rows; m_g from %.3f to %.3f; m_b from %.3f to %.3f\n", o, NR, lo, hi, bl, bh}'; done
echo "   Px with m_g under 0.90, under 0.50, over 1.10: 2, 0, 1 of 27710 (close rough); 0, 0, 17 of 27710 (close film); 0, 0, 0 of 784 (seat"
echo "   rough); 0, 0, 0 of 784 (seat film). So in every row read, from the skin over the line through the line to the skin under it, the px"
echo "   show the whole grade by this model."
echo "5. H1 (written before any number: do the red band's px show less of the grade than the skin over them): NOT so, both tiers at the close"
echo "   view. Close rough: the band's height by column, middle 8.0 px; the middle of m_g IN THE BAND 0.998, OVER THE BAND 0.999. Close film: 7.0"
echo "   px; 0.997 and 0.999. By the words: the band does not stand where the grade falls, by this read. H2: not read (H1 is not so). At the seat"
echo "   view H1 is not read, as the words say: UNKNOWN there (the band's middle is 0.0 px, both tiers)."
echo "6. WHAT THIS LEAVES: addendum X's word 3 (by E2 the red band at the close view comes with the page's tone curve) is not gainsaid by this"
echo "   read: before the curve each px read stands at its own unlit colour times one triple, in the band as over it. What in the curve gives the"
echo "   band is not read here. The grade's file is the light's owner's and the tree is the joiner's tip; I mend nothing; whose it is the lead rules."
echo "7. NOT READ, UNKNOWN: which rows of the NOT MET file set a lit still against the unlit drawn colour as if the page lit that colour as drawn"
echo "   (it lights it times 0.38, 0.84, 1.11 on these px); the mouth ellipsoid's reach; px outside the columns' rows."
echo "A model that fits is no proof of what the page does on each sample. NOT UNDONE, as addendum X says: the 8-bit rounding; the cuts to 0..1;"
echo "the mean of the tier's samples and the lens's blur."
echo
echo "PART 2. THE WORDS, whole: grade_share_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; pushed before its tool existed), then tip_colour_words.txt"
echo "($(wc -l < $W2) lines, $(wc -c < $W2) B; two forms, the second added after the first run was read and says so):"
cat $W; echo; cat $W2
echo
echo "PART 3. THE LINES THAT SETTLE, by grep: the text read's (A) and (F) lines, then each grade_share run's head, count, band and H lines:"
grep -E " \| DIFFER$| \| ONE AND THE SAME$" $T; awk '/^\(F\)/,/^ended/' $T | grep -v "^ended"
for o in $OUTS; do grep -E "^grade_share_read|^px of the columns|^\(3\) |^   IN THE BAND|^   OVER THE BAND|^      of them|^H1 |^H2 " $D/$o.out; done
echo
echo "PART 4. THE TEXT READ'S PRINT, WHOLE (tip_colour.print.txt, $(wc -l < $T) lines, $(wc -c < $T) B; its second form's run; the first form's output is kept,"
echo "$(wc -l < $D/tip_colour.first.out) lines, and its (A) to (D) lines differ from the second form's in $(diff <(awk '/^\(A\)/,/^\(E\)/' $T | grep -v '^(E)') <(awk '/^\(A\)/,/^ended/' $D/tip_colour.first.out | grep -v '^ended') | wc -l) lines):"
cat $T
echo
echo "PART 5. THE FOUR OUTPUTS OF grade_share_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for o in $OUTS; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
