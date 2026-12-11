#!/bin/bash
# under_rise_addendum.sh -- writes ADDENDUM AD of the NOT MET file: the read under_rise (its words whole, its four outputs whole, no line cut),
# the lines that settle taken by grep, and lines in words whose numbers this script checks to stand in the outputs (grep -F); if one does not
# stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No bar.
# SECOND FORM, before any run of it: word 5 says rows 2 to 12 where the first form said the 12 px next to the line (film's row 1 is not so).
D=/tmp/vh/u1; W=$D/under_rise_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/urr_close_rough.out "U close rough: the lit still 3.0 px | BOTH 3.0 px | PAINT (the light held even) 38.0 px | LIGHT (the paint held even) 0.0 px | U1: THE LIGHT UNDER THE LINE, THROUGH THE PAGE'S CURVE, CAN BE WRITTEN AS NARROWING THE LOWER BAND" "px 13260, read whole 13260" "row    2 | 2.301 | 0.625 |   3.3 |   3.7 |   9.3 |  -3.1" "row   12 | 1.435 | 0.878 |   1.9 |   2.0 |   3.9 |  -1.3" "row   32 | 0.597 | 0.838 |   4.7 |   4.7 |   2.5 |   1.7"
chk $D/urr_close_film.out "U close film: the lit still 7.5 px | BOTH 9.0 px | PAINT (the light held even) 37.0 px | LIGHT (the paint held even) 0.0 px | U0: the model does not give the lower band back (BOTH 9.0 px against 7.5 px); U1 to U3 are not read: UNKNOWN" "px 13260, read whole 13260" "row    2 | 1.520 | 0.655 |   5.6 |   6.3 |   8.3 |  -1.5" "row   12 | 1.294 | 0.885 |   2.5 |   2.6 |   3.7 |  -0.9" "row   32 | 0.576 | 0.843 |   5.1 |   5.2 |   2.9 |   1.8"
chk $D/urr_seat_rough.out "U seat rough: not read at the seat view" "on LIT   | middle 1.0 px" "on BOTH  | middle 1.0 px" "on PAINT | middle 6.0 px" "on LIGHT | middle 0.0 px"
chk $D/urr_seat_film.out "U seat film: not read at the seat view" "on LIT   | middle 2.0 px" "on BOTH  | middle 2.0 px" "on PAINT | middle 6.0 px" "on LIGHT | middle 0.0 px"
[ $bad = 0 ] || exit 1
OUTS="urr_close_rough urr_close_film urr_seat_rough urr_seat_film"
echo "ADDENDUM AD TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by under_rise_addendum.sh. The read under_rise on line 9's kept stills, named to the"
echo "lead in Report 287 as read (ii): addenda AA's and AB's split, on the rows UNDER the lips' line of the kept lit stills of the placed pair"
echo "(85a2bb58; the join's C rest; close and seat; rough and film). Reads by files and kept stills alone: no make, no draw, no build, no test."
echo "NO BAR IS MOVED AND NO ROW IS CALLED MET; nothing here judges a row. No file of any tree is changed. No word is said on how a still reads"
echo "to the eye. All MEASURED by the runs below."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below:"
echo "1. CLOSE ROUGH: the band under the line by the row's own rule: the lit still 3.0 px; BOTH (the model) 3.0 px; PAINT (the px's own paint,"
echo "   the light held even) 38.0 px; LIGHT (the px's own light, the paint held even) 0.0 px. By the words: U1: THE LIGHT UNDER THE LINE,"
echo "   THROUGH THE PAGE'S CURVE, CAN BE WRITTEN AS NARROWING THE LOWER BAND from what the paint alone would show under an even light."
echo "2. CLOSE FILM: the lit still 7.5 px; BOTH 9.0 px; PAINT 37.0 px; LIGHT 0.0 px. By the words: U0: the model does not give the lower band"
echo "   back within 1.0 px (9.0 against 7.5); U1 to U3 are NOT read: UNKNOWN. The numbers stand as printed and are called nothing."
echo "3. BY ROW at the close view (middles over the columns): at 2 px under the line the light's share k stands at 2.301 (rough) and 1.520"
echo "   (film) of the column's skin under the line, the paint's Lum at 0.625 and 0.655; the rise of q there: PAINT 9.3 and 8.3, LIGHT -3.1"
echo "   and -1.5, BOTH 3.7 and 6.3, the lit still 3.3 and 5.6. At 12 px: k 1.435 and 1.294; PAINT 3.9 and 3.7; LIGHT -1.3 and -0.9; BOTH 2.0"
echo "   and 2.6. At 32 px: k 0.597 and 0.576; PAINT 2.5 and 2.9; LIGHT 1.7 and 1.8; BOTH 4.7 and 5.2."
echo "4. THE SEAT VIEW: U is not read there, as the words say; the band under the line: the lit still 1.0 px (rough) and 2.0 px (film); BOTH"
echo "   1.0 and 2.0; PAINT 6.0 and 6.0; LIGHT 0.0 and 0.0."
echo "5. WHAT IT SETTLES AND WHAT NOT: under the line the two parts pull against each other in rows 2 to 12 from the line: the paint's own"
echo "   colour and darkness raise q, the light's share (over 1 there, both tiers, rows 2 to 12 of word 3) lowers it through the curve as the"
echo "   files write it; over the line (addendum AB) both raise it. At rough the words' test names the light as narrowing the lower band (U1);"
echo "   at film the test is NOT read (U0). What the light's share k holds is NOT split: UNKNOWN. The paint of the placed pair is the game's;"
echo "   the light and the curve are their owners'; I mend nothing and offer no bar."
echo "A model that fits is no proof of what the page does on each sample. NOT in the model: the other lights' colours, any shine, the mean of the"
echo "tier's samples, the lens's blur, the 8-bit rounding."
echo
echo "PART 2. THE WORDS, whole: under_rise_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep, each run's head, band and U lines:"
for o in $OUTS; do grep -E "^under_rise_read|^\(1\) |^    on |^U " $D/$o.out; done
echo
echo "PART 4. THE FOUR OUTPUTS OF under_rise_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for o in $OUTS; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
