#!/bin/bash
# upper_lip_addendum.sh -- writes ADDENDUM AG of the NOT MET file: the read upper_lip (its words whole, its two outputs whole, no line cut),
# the lines that settle by grep, and lines in words whose quoted pieces this script checks to stand in the outputs (grep -F); if one does not
# stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No picture is opened. No bar.
D=/tmp/vh/u1; W=$D/upper_lip_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
for t in rough film; do chk $D/ulr_close_$t.out '    1496:             const salUpperLipSnippet =' '    1497:               manKey === "sal"' "L close $t: L1: BY THE FILE'S NUMBERS THE ADDED LIGHT'S WRITTEN EDGE LIES OVER THE BAND" "the row nearest the line whose middle of R is over 0.05: -46 | the row nearest the line whose middle is over half of the greatest row middle" "rows of band_dark's output that hold k / k_s by row: 30 (from -30 to -1)"; done
chk $D/ulr_close_rough.out "    row  -30 |  -0.0944 |   0.0648 |  -0.0393   0.0187 | 0.000 | 0.000 | 0.171 | 1.169" "    row   -6 |  -0.1031 |   0.0619 |  -0.0392   0.0188 | 0.000 | 0.000 | 0.000 | 0.570" "    row  -46 |  -0.0891 |   0.0641 |  -0.0392   0.0185 | 0.000 | 0.056 | 0.576 | -"
chk $D/ulr_close_film.out "    row  -30 |  -0.0941 |   0.0655 |  -0.0392   0.0188 | 0.000 | 0.000 | 0.171 | 1.122" "    row  -46 |  -0.0889 |   0.0644 |  -0.0392   0.0185 | 0.000 | 0.058 | 0.629 | -"
[ $bad = 0 ] || exit 1
gm () { grep -E "^    row" $D/ulr_close_$1.out | awk -F'|' '{k = $1; sub(/^ *row */, "", k); k += 0; if (k >= -30 && k <= 0) {v = $6 + 0; if (v > m) m = v}} END {printf "%.3f", m}'; }
echo "ADDENDUM AG TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by upper_lip_addendum.sh. The read upper_lip, close view, both tiers: the"
echo "rest-place part of the added light that line 1498 of the export's src/world/lights.ts writes, run on the placed pair's own POSITION"
echo "(85a2bb58) at each sample of the columns' rows. A read by files alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS"
echo "CALLED MET. No file of any tree is changed. No word is said on how a still reads to the eye."
echo
echo "PART 1. THE LINES IN WORDS, each quoted piece checked by this script to stand in the outputs below:"
echo "1. THE BLOCK IS NOT VINCE'S, BY MY READING OF THE LINES THE RUN PRINTED: line 1496 reads 'const salUpperLipSnippet =' and line 1497 reads"
echo "   'manKey === \"sal\"' (STATED by the export). The block of line 1498 is written for Sal. So what the tool prints of it is the block's"
echo "   numbers on a head it is not written for."
echo "2. THE TOOL'S LINE IS L1 ON BOTH TIERS, AND IT IS VOID FOR VINCE'S HEAD. The words' test gives L1 by the numbers alone and does not ask"
echo "   whose block it is. THAT IS A SLIP OF MY WORDS: they were written from line 1498 alone (seen in addendum AF's print), before the line"
echo "   before it was read. The words are not reworded; this line says it. L1 NAMES NO STEP OF VINCE'S LIGHT."
echo "3. The numbers, for the record only: the rest-place part's row middle is over 0.05 from row -46 upward on both tiers (rest y -0.0891"
echo "   rough, -0.0889 film); over rows -30 to 0 its greatest row middle is $(gm rough) (rough) and $(gm film) (film), by awk on the outputs; k / k_s by band_dark's rows falls from 1.169 (rough) and 1.122 (film) at"
echo "   row -30 to 0.570 at row -6 (rough). The fall of k is read in rows -30 to -1."
echo "4. WHAT IT SETTLES: nothing for lines 9 or 11 of the placed pair. What gives the fall of k / k_s over the line: still UNKNOWN."
echo "5. The assumption of addendum AE is carried (addendum AF: P1 by the shader's text; the loader UNKNOWN)."
echo "6. I mend nothing; the file is the light's owner's; I name nothing to him."
echo
echo "PART 2. THE WORDS, whole: upper_lip_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep:"
for t in rough film; do grep -E "^upper_lip_read|^    149[5679]: |^    rows of|^\(2\) |^\(3\) |^    (all columns|left third|middle third|right third) |^L " $D/ulr_close_$t.out; done
echo
echo "PART 4. THE TWO OUTPUTS OF upper_lip_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for t in rough film; do o=ulr_close_$t; echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
