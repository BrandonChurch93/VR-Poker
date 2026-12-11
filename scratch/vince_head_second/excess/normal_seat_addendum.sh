#!/bin/bash
# normal_seat_addendum.sh -- writes ADDENDUM AI of the NOT MET file: the read normal_seat (its words whole, its two outputs whole, no line cut),
# the lines that settle by grep, and lines in words whose quoted pieces this script checks to stand in the outputs (grep -F); if one does not
# stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No picture is opened. No bar.
D=/tmp/vh/u1; W=$D/normal_seat_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/nsr_seat_rough.out "N seat rough: S1: BY THE FILES' NUMBERS, AT THE SEAT VIEW TOO, THE HEAD'S OWN FORM TURNS DOWNWARD IN THE ROW JUST OVER THE LINE (N's y lower at row -1 by 0.613, 0.15 or more; hfDownCap there 0.724, under 0.95)" "(2) seat rough: N's y by the middle at row -1: -0.468; at row -2: -0.282 | its middle over rows -14 to -5: 0.145 | the upper rows less row -1: 0.613 | hfDownCap's middle at row -1: 0.724; at row -2: 0.903 | k / k_s at row -1: 0.724; at row -2: 0.919 | the rank correlation of N's y with k / k_s over rows -14 to -1 (no test): 0.622" "    row    0 |  -0.668 |  -0.705 |   0.592 | 0.999 | 0.596 | 0.581 | -" "shape targets: 68, of them holding NORMAL: 0"
chk $D/nsr_seat_film.out "N seat film: S1: BY THE FILES' NUMBERS, AT THE SEAT VIEW TOO, THE HEAD'S OWN FORM TURNS DOWNWARD IN THE ROW JUST OVER THE LINE (N's y lower at row -1 by 0.653, 0.15 or more; hfDownCap there 0.739, under 0.95)" "(2) seat film: N's y by the middle at row -1: -0.460; at row -2: -0.158 | its middle over rows -14 to -5: 0.193 | the upper rows less row -1: 0.653 | hfDownCap's middle at row -1: 0.739; at row -2: 0.968 | k / k_s at row -1: 0.675; at row -2: 0.904 | the rank correlation of N's y with k / k_s over rows -14 to -1 (no test): 0.912" "    row    0 |  -0.695 |  -0.705 |   0.491 | 0.997 | 0.605 | 0.584 | -" "shape targets: 68, of them holding NORMAL: 0"
[ $bad = 0 ] || exit 1
echo "ADDENDUM AI TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by normal_seat_addendum.sh. The read normal_seat, SEAT view (the view"
echo "that decides, B5066), both tiers: addendum AH's read made on the 28 columns of the seat view of the placed pair (85a2bb58). A read by"
echo "files alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET. No file of any tree is changed. No word is"
echo "said on how a still reads to the eye. Numbers are MEASURED by the runs below; what a line of the export says is STATED by that file."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below:"
echo "1. S1 ON BOTH TIERS (the words' test, written before any number of the normal at this view; I was NOT blind to k there and the words"
echo "   say so): the normal's y by the middle at row -1 is -0.468 (rough) and -0.460 (film) against 0.145 and 0.193 over rows -14 to -5:"
echo "   lower by 0.613 and 0.653, 0.15 or more; hfDownCap at row -1 is 0.724 and 0.739, under 0.95. BY THE FILES' NUMBERS, AT THE SEAT VIEW"
echo "   TOO, THE HEAD'S OWN FORM TURNS DOWNWARD IN THE ROW JUST OVER THE LINE. On the line's own row the normal's y is -0.668 and -0.695."
echo "2. SET SIDE BY SIDE, WITHOUT A TEST OF ITS OWN: hfDownCap's row middle at rows -1 and -2 is 0.724 and 0.903 (rough), 0.739 and 0.968"
echo "   (film); k / k_s in the same rows is 0.724 and 0.919 (rough), 0.675 and 0.904 (film). That the two stand close there is MEASURED; that"
echo "   the one gives the other is NOT shown (the lamps' own shade falls with the same normal and is not run): UNKNOWN."
echo "3. The rank correlation of the normal's y with k / k_s over rows -14 to -1, printed without a test: 0.622 (rough), 0.912 (film)."
echo "4. FOR B6014 (3) AT THE VIEW THAT DECIDES, in one line: the fall of the light's share in the row just over the line goes with the form of"
echo "   the lip in the placed pair's own files; k is read on px taken back through the colour step and the curve, so the fall stands before"
echo "   those two steps. Which written term of the light gives how much of it: UNKNOWN."
echo "5. NOT READ: whether the form at the lip is as it should be. No approved picture is opened for it and no bar is offered. I mend nothing"
echo "   and name nothing to an owner; the lead rules whose it is."
echo
echo "PART 2. THE WORDS, whole: normal_seat_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed). One thing in"
echo "them said plainly here: their line on seat film ('I have seen its rows on my screen now') was written in the same command that printed"
echo "those rows; I read them on my screen after that command and before any number of the normal was made."
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep:"
for t in rough film; do grep -E "^normal_seat_read|^\(2\) |^N " $D/nsr_seat_$t.out; done
echo
echo "PART 4. THE TWO OUTPUTS OF normal_seat_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for t in rough film; do o=nsr_seat_$t; echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
