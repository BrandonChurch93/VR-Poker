#!/bin/bash
# band_dark_addendum.sh -- writes ADDENDUM AA of the NOT MET file: the read band_dark (its words whole, its four outputs whole, no line cut),
# the lines that settle taken by grep, and lines in words whose numbers this script checks to stand in the outputs (grep -F); if one does not
# stand it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No bar.
D=/tmp/vh/u1; W=$D/band_dark_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/bdr_close_rough.out "D close rough: H 8.0 px (half 4.00) | BOTH 7.0 px | PAINT (the light held even) 2.0 px | LIGHT (the paint held even) 9.0 px | BETWEEN: UNKNOWN" "IN THE BAND | 1342 | 0.538 | 0.855 | 16.1, 16.0, 12.5, 14.1" "OVER THE BAND | 12938 | 1.059 | 1.070 | 10.6, 10.5, 11.2, 12.3" "px 14280, read whole 14280" "row   -1 | 0.593 | 0.747" "row  -20 | 0.991 | 1.168"
chk $D/bdr_close_film.out "D close film: H 7.0 px (half 3.50) | BOTH 7.0 px | PAINT (the light held even) 0.0 px | LIGHT (the paint held even) 1.0 px | D4: ONLY THE TWO TOGETHER give it" "IN THE BAND | 1184 | 0.564 | 0.874 | 16.0, 15.9, 12.4, 14.3" "OVER THE BAND | 13096 | 1.065 | 1.063 | 10.7, 10.7, 11.3, 12.3" "px 14280, read whole 14280" "row   -1 | 0.586 | 0.833" "row  -20 | 0.989 | 1.167"
chk $D/bdr_seat_rough.out "D seat rough: not read at the seat view" "IN THE BAND | 13 | 0.523 | 0.913 | 14.9, 15.4, 11.0, 13.7" "on BOTH : middle 0.0 px" "on PAINT: middle 0.0 px" "on LIGHT: middle 0.0 px"
chk $D/bdr_seat_film.out "D seat film: not read at the seat view" "IN THE BAND | 15 | 0.581 | 0.905 | 15.0, 15.4, 12.9, 13.2" "on BOTH : middle 0.5 px" "on PAINT: middle 0.0 px" "on LIGHT: middle 0.5 px"
[ $bad = 0 ] || exit 1
OUTS="bdr_close_rough bdr_close_film bdr_seat_rough bdr_seat_film"
echo "ADDENDUM AA TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by band_dark_addendum.sh. The read band_dark on line 9's kept stills, named"
echo "under B6014 (6) as the next read I could name: the red band over the lips' line on the kept lit stills of the placed pair (85a2bb58; the"
echo "join's C rest; close view and seat view; rough and film), set beside three made pictures run forward through the page's curve and colour"
echo "step. Reads by files and kept stills alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET; nothing here"
echo "judges a row. No file of any tree is changed. No word is said on how a still reads to the eye. All MEASURED by the runs below."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below:"
echo "1. THE MODEL GIVES THE BAND BACK within the 1.0 px the words ask (D0 not so): close rough, the lit still 8.0 px, BOTH 7.0 px; close film,"
echo "   7.0 px and 7.0 px. All 14280 px over the line in the columns were read whole, each tier."
echo "2. WHAT THE WORDS' TEST GIVES, and the two tiers do not give one answer:"
echo "   close rough: PAINT (the px's own paint, the light held even) 2.0 px; LIGHT (the px's own light, the paint held even) 9.0 px: by the"
echo "     words BETWEEN, UNKNOWN (PAINT stands over the 1.0 px that D1 asks; LIGHT stands over half of H, 4.00)."
echo "   close film: PAINT 0.0 px; LIGHT 1.0 px: by the words D4: ONLY THE TWO TOGETHER give it."
echo "3. THE BAND'S PX AGAINST THEIR COLUMN'S SKIN (middles): the light's share k / k_s IN THE BAND 0.538 (close rough), 0.564 (close film), 0.523"
echo "   (seat rough, 13 px), 0.581 (seat film, 15 px); the paint's Lum against the column's skin there 0.855, 0.874, 0.913, 0.905. OVER THE BAND"
echo "   the light's share 1.059, 1.065 (close) and the paint's 1.070, 1.063."
echo "4. BY ROW at the close view: at 20 px over the line the light's share stands at 0.991 (rough) and 0.989 (film) of the column's skin and"
echo "   the paint's Lum at 1.168 and 1.167; at the px next over the line the light's share 0.593 and 0.586, the paint's Lum 0.747 and 0.833."
echo "5. THE SEAT VIEW: D is not read there, as the words say; the band's middle is 0.0 px on the lit still, 0.0 or 0.5 px on BOTH, 0.0 px on"
echo "   PAINT, 0.0 or 0.5 px on LIGHT (rough, film)."
echo "6. WHAT IT SETTLES AND WHAT NOT: with addenda X and Z: before the curve the band's px stand at their own unlit colour times one triple, at"
echo "   0.52 to 0.58 of their column's skin light by the middles of word 3 and 0.86 to 0.91 of its paint's Lum; through the curve as the files"
echo "   write it the model's px carry a band of 7.0 px at the close view. Which of the two gives the band is NOT settled as one answer for both"
echo "   tiers: BETWEEN at rough, D4 at film. What the light's share k holds (shade, the lamp's fall, a dimming map) is NOT split: UNKNOWN."
echo "   The paint of the placed pair is the game's; the light and the curve are their owners'; I mend nothing and offer no bar."
echo "A model that fits is no proof of what the page does on each sample. NOT in the model: the other lights' colours, any shine, the mean of the"
echo "tier's samples, the lens's blur, the 8-bit rounding."
echo
echo "PART 2. THE WORDS, whole: band_dark_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep, each run's head, band, group and D lines:"
for o in $OUTS; do grep -E "^band_dark_read|^\(1\) |^    on |^    IN THE BAND|^    OVER THE BAND|^D " $D/$o.out; done
echo
echo "PART 4. THE FOUR OUTPUTS OF band_dark_read.py, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time,"
echo "nothing beside it):"
for o in $OUTS; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
