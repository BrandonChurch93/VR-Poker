#!/bin/bash
# band_rise_addendum.sh -- writes ADDENDUM AB of the NOT MET file: the read band_rise (its words whole, its four outputs whole, no line cut),
# the twelve lines of band_dark_rise.print.txt whole, the lines that settle taken by grep, and lines in words whose numbers this script checks
# to stand in the outputs (grep -F); if one does not stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files
# the runs wrote. No bar.
D=/tmp/vh/u1; W=$D/band_rise_words.txt; R=/tmp/vh/excess/band_dark_rise.print.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/brr_close_rough.out "OVER THE ROWS -8 to -1, close rough: the mean of the rows' middles of the rise: lit still 3.59 | BOTH 3.43 | PAINT 1.11 | LIGHT 2.32 | PAINT plus LIGHT 3.44 (against BOTH: +0.01) | PAINT's share 0.324 | R2: THE LIGHT'S FALL IS THE LARGER PART of it, by this model" "row   -1 |   6.3 |   6.3 |   3.4 |   2.3 |   5.7" "row   -8 |   2.1 |   2.0 |  -0.0 |   2.2 |   2.2"
chk $D/brr_close_film.out "OVER THE ROWS -7 to -1, close film: the mean of the rows' middles of the rise: lit still 3.17 | BOTH 2.99 | PAINT 0.81 | LIGHT 2.14 | PAINT plus LIGHT 2.95 (against BOTH: -0.04) | PAINT's share 0.275 | R2: THE LIGHT'S FALL IS THE LARGER PART of it, by this model" "row   -1 |   4.6 |   4.1 |   1.6 |   2.2 |   3.7" "row   -7 |   2.3 |   2.3 |   0.4 |   2.1 |   2.5"
chk $D/brr_seat_rough.out "(2) seat rough: not read at the seat view" "row   -1 |  -0.1 |  -0.1 |  -0.9 |   1.5 |   0.6"
chk $D/brr_seat_film.out "(2) seat film: not read at the seat view"
[ $bad = 0 ] || exit 1
OUTS="brr_close_rough brr_close_film brr_seat_rough brr_seat_film"
echo "ADDENDUM AB TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by band_rise_addendum.sh. The read band_rise on line 9's kept stills, which follows"
echo "addendum AA: by row from the lips' line, the rise of q over the column's skin q on the kept lit still of the placed pair (85a2bb58; the"
echo "join's C rest) and on addendum AA's three made pictures, and PAINT's share of that rise in the band's rows. Reads by files and kept stills"
echo "alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET; nothing here judges a row. No file of any tree is"
echo "changed. No word is said on how a still reads to the eye. All MEASURED by the runs below."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below:"
echo "1. R0 NOT so, both tiers: PAINT's mean rise plus LIGHT's stands +0.01 (close rough) and -0.04 (close film) from BOTH's; the words ask no"
echo "   further than 1.5."
echo "2. R2, BOTH TIERS: close rough, over the rows -8 to -1: the mean rise on the lit still 3.59, BOTH 3.43, PAINT 1.11, LIGHT 2.32; PAINT's"
echo "   share 0.324. Close film, over the rows -7 to -1: lit still 3.17, BOTH 2.99, PAINT 0.81, LIGHT 2.14; PAINT's share 0.275. By the words:"
echo "   THE LIGHT'S FALL IS THE LARGER PART of the rise of q in the band's rows, by this model. Said beside it: rough's 0.324 stands 0.006 under"
echo "   the words' edge of 0.33."
echo "3. BY ROW: at the px next over the line the rise on PAINT is 3.4 (rough) and 1.6 (film), on LIGHT 2.3 and 2.2, on BOTH 6.3 and 4.1, on the"
echo "   lit still 6.3 and 4.6. At the band's far row (-8 rough, -7 film) PAINT's rise is -0.0 and 0.4, LIGHT's 2.2 and 2.1. (These are middles"
echo "   of px's differences; band_dark_rise.print.txt, below, gives differences of two middles, and its numbers differ from these for that.)"
echo "4. THE SEAT VIEW: (2) is not read there, as the words say; rows printed whole below."
echo "5. WHAT IT SETTLES AND WHAT NOT: with addenda X, Z and AA: by the model X = k x a x lamp x grade and the page's curve as the files write"
echo "   it, the rise of q in the band's rows at the close view comes for the larger part from the fall of the light's share k toward the line"
echo "   (R2, both tiers), with the paint's own darkness and colour a part of it that grows toward the line. Addendum AA's count by the rule's"
echo "   edge (BETWEEN at rough, D4 at film) stands as printed. What k holds (shade, the lamp's fall, a dimming map) is NOT split: UNKNOWN."
echo "   This read was not blind at row -1 (the words say so). The paint of the placed pair is the game's; the light and the curve are their"
echo "   owners'; I mend nothing and offer no bar."
echo "A share is a number of a model's split; it is no proof of what the page does on each sample."
echo
echo "PART 2. THE WORDS, whole: band_rise_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. band_dark_rise.print.txt, whole ($(wc -l < $R) lines, $(wc -c < $R) B; the print of band_dark_rise.sh, a tool added after addendum AA's runs were read):"
cat $R
echo
echo "PART 4. THE LINES THAT SETTLE, by grep:"
for o in $OUTS; do grep -E "^band_rise_read|^\(2\) " $D/$o.out; done
echo
echo "PART 5. THE FOUR OUTPUTS OF band_rise_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for o in $OUTS; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
