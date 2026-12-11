#!/bin/bash
# before_curve_addendum.sh -- writes ADDENDUM Y of the NOT MET file: the words of before_curve_read.py whole (three forms), the four whole outputs
# of its third form (no line cut), the second form's kept outputs named, the lines that settle taken by grep, and lines in words whose numbers this
# script checks to stand in the outputs (grep -F) or takes from them by awk; if one does not stand it prints NOT FOUND and exits 1. Run times, disk
# and memory are copied from files the runs wrote. No bar.
# SECOND FORM, and a slip said: the first form was run once to a try file (Y.try.txt, not a print, pushed nowhere) BEFORE it was pushed; that try
# showed word 3's awk took the wrong field for R (it printed 0.000 to 0.000). This form takes field 10 and adds the words on the bytes' order.
D=/tmp/vh/u1; W=$D/before_curve_words.txt; K=/home/user/workspace/VR-Poker/config/look.json; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/bcr_close_rough.out "the ratio's G/R from 1.741 to 1.760, its B/R from 1.569 to 1.573" "white 0.0739, the lamp's colour 0.0424" "X's own G/R 0.572 to 0.678, B/R 0.438 to 0.503 | a's G/R 0.328 to 0.384, B/R 0.278 to 0.321" "X / t's G/R 1.741 to 1.760, B/R 1.569 to 1.573" "both within 0.05 of the lamp's in every step: NO" "by the words: NEITHER: UNKNOWN" "within 0.05 of white's in every step: NO | within 0.05 of the lamp's in every step: NO"
chk $D/bcr_close_film.out "the ratio's G/R from 1.736 to 1.752, its B/R from 1.565 to 1.574" "white 0.0736, the lamp's colour 0.0423" "X's own G/R 0.589 to 0.683, B/R 0.450 to 0.511 | a's G/R 0.340 to 0.391, B/R 0.287 to 0.326" "X / t's G/R 1.736 to 1.752, B/R 1.565 to 1.574" "both within 0.05 of the lamp's in every step: NO" "by the words: NEITHER: UNKNOWN" "within 0.05 of white's in every step: NO | within 0.05 of the lamp's in every step: NO"
chk $D/bcr_seat_rough.out "the ratio's G/R from 1.739 to 1.751, its B/R from 1.568 to 1.580" "white 0.0721, the lamp's colour 0.0389" "X's own G/R 0.609 to 0.668, B/R 0.462 to 0.498 | a's G/R 0.348 to 0.382, B/R 0.294 to 0.317" "X / t's G/R 1.739 to 1.751, B/R 1.568 to 1.580" "both within 0.05 of the lamp's in every step: NO" "by the words: NEITHER: UNKNOWN" "within 0.05 of white's in every step: NO | within 0.05 of the lamp's in every step: NO"
chk $D/bcr_seat_film.out "the ratio's G/R from 1.743 to 1.754, its B/R from 1.567 to 1.580" "white 0.0737, the lamp's colour 0.0369" "X's own G/R 0.618 to 0.683, B/R 0.460 to 0.512 | a's G/R 0.351 to 0.391, B/R 0.292 to 0.325" "X / t's G/R 1.743 to 1.754, B/R 1.567 to 1.580" "both within 0.05 of the lamp's in every step: NO" "by the words: NEITHER: UNKNOWN" "within 0.05 of white's in every step: NO | within 0.05 of the lamp's in every step: NO"
[ $bad = 0 ] || exit 1
OUTS="bcr_close_rough bcr_close_film bcr_seat_rough bcr_seat_film"
SETS=$(for o in $OUTS; do grep -E "^===== " $D/$o.out; done | grep -o -E "all its px: the ratio X / a: R [0-9.]+, G [0-9.]+, B [0-9.]+; its G/R [0-9.]+, B/R [0-9.]+")
RNG=$(echo "$SETS" | awk '{gsub(",", ""); gsub(";", ""); r = $10; g = $(NF - 2); b = $NF; if (NR == 1) { r0 = r1 = r; g0 = g1 = g; b0 = b1 = b }; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b} END {printf "%d set lines: the ratio\047s R from %.3f to %.3f; its G/R from %.3f to %.3f; its B/R from %.3f to %.3f", NR, r0, r1, g0, g1, b0, b1}')
echo "ADDENDUM Y TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by before_curve_addendum.sh. The read named in Report 284 as done while"
echo "waiting on nothing: what stands BEFORE the page's tone curve on the kept lit stills of the placed pair (85a2bb58) at the join's C rest, close"
echo "view and seat view, rough and film. It follows addendum X, whose word 2 left UNKNOWN why a px taken back through the colour step and the curve"
echo "stands under its own unlit q. A read by files and kept stills alone: no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED"
echo "MET; nothing here judges a row. No file of the tree is changed. No word is said on how a still reads to the eye. All MEASURED by the four"
echo "runs below unless marked. X is a px of the lit still taken back through both steps (linear); a is the same px's unlit drawn colour made linear."
echo
echo "PART 1. THE LINES IN WORDS, each number checked by this script to stand in the outputs below, or taken from them by awk:"
echo "1. F1 (written before any number): NOT so, in all four runs. In set OVER, over the steps of 20 px or more, the ratio X / a stands at a G/R"
echo "   from 1.741 to 1.760 and a B/R from 1.569 to 1.573 (close rough); 1.736 to 1.752 and 1.565 to 1.574 (close film); 1.739 to 1.751 and 1.568"
echo "   to 1.580 (seat rough); 1.743 to 1.754 and 1.567 to 1.580 (seat film). White's is 1.000, 1.000; the lamp's is 0.791, 0.539. Within 0.05 of"
echo "   white's in every step: NO; of the lamp's: NO; all four."
echo "2. F2 (written before any number): NOT so, in all four runs: the leftover's share, greatest of the steps' middles, is 0.0739 with white and"
echo "   0.0424 with the lamp's colour (close rough); 0.0736 and 0.0423 (close film); 0.0721 and 0.0389 (seat rough); 0.0737 and 0.0369 (seat"
echo "   film); the words asked under 0.02. By the words: NEITHER: UNKNOWN."
echo "3. WHAT THE RATIO IS, in numbers and no more: over all the px of each set (OVER, UNDER, BEHIND) of each run, $RNG."
echo "   So in these sets the px before the curve stands at its own unlit colour, channel by channel, times one triple whose G/R and B/R are those,"
echo "   while the triple's size (its R) changes with the set and the view. The steps' own lines stand in part 4."
echo "4. (3), named after the first run was read: X's own G/R and B/R (not divided by a), set OVER, steps of 20 px or more: 0.572 to 0.678 and"
echo "   0.438 to 0.503 where a's are 0.328 to 0.384 and 0.278 to 0.321 (close rough); 0.589 to 0.683 and 0.450 to 0.511 where a's are 0.340 to"
echo "   0.391 and 0.287 to 0.326 (close film); 0.609 to 0.668 and 0.462 to 0.498 where a's are 0.348 to 0.382 and 0.294 to 0.317 (seat rough);"
echo "   0.618 to 0.683 and 0.460 to 0.512 where a's are 0.351 to 0.391 and 0.292 to 0.325 (seat film)."
echo "5. (4), named after the four runs of the second form were read: with the texel alone in place of a (a without the file's COLOR_0), the"
echo "   G/R and B/R of X / t, set OVER, steps of 20 px or more: 1.741 to 1.760 and 1.569 to 1.573 (close rough); 1.736 to 1.752 and 1.565 to 1.574"
echo "   (close film); 1.739 to 1.751 and 1.568 to 1.580 (seat rough); 1.743 to 1.754 and 1.567 to 1.580 (seat film). Both within 0.05 of the"
echo "   lamp's in every step: NO, all four. The middle of COLOR_0 over the px of each set, as the (4) lines print it:"
for o in $OUTS; do grep -E "^      \(4\) set " $D/$o.out | grep -o -E "set [A-Z]+, all its px: left out for a channel of P under 1 of 255: [0-9]+ \| P, the px's mean of COLOR_0, the middle: R [0-9.]+, G [0-9.]+, B [0-9.]+ of 255" | sed "s/^/      $o: /"; done
echo "   (those lines are parts of the (4) lines, taken by grep -o; the whole lines stand in part 4)."
echo "6. THE LIGHTS' COLOURS AS config/look.json WRITES THEM, lines 7 to 96 (its lightGroups, by my read of the keys' line numbers; only the"
echo "   matched words are printed, not the whole lines), with whether the G byte is above the R byte:"
n=0; y=0
while IFS= read -r l; do hx=$(echo "$l" | grep -o -E "#[0-9a-fA-F]{6}"); r=$((16#${hx:1:2})); g=$((16#${hx:3:2})); b=$((16#${hx:5:2})); n=$((n + 1)); if [ $g -gt $r ]; then a=YES; y=$((y + 1)); else a=NO; fi; echo "      look.json line $l | R $r, G $g, B $b of 255 | G above R: $a"; done < <(sed -n 7,96p $K | grep -n -o -E '"(colour|sky|ground|shadeInside|bulb|tube)": "#[0-9a-fA-F]{6}"' | awk -F: '{printf "%d: %s:%s\n", $1 + 6, $2, $3}')
echo "   $n colours; with the G byte above the R byte: $y. So by these numbers the triple of word 3, whose G/R is above 1, is the colour of none"
echo "   of the lights written there, alone or mixed (a mix of colours whose G is not above their R has no G above its R;"
echo "   the bytes' order holds when they are made linear)."
echo "7. WHAT GIVES THE TRIPLE: UNKNOWN. Not read here: whether the page's light on the head is those lights alone; whether the page multiplies"
echo "   the texel by a colour of its own before its light; whether another pass stands between the head's own colour and the page's last pass."
echo "   A read that could part these, by kept stills alone, named for the lead and not begun: the same taking back on px of another thing of"
echo "   the same still whose drawn colour the file writes plainly, to see whether its ratio stands at the same G/R and B/R."
echo "8. NO ROW IS JUDGED BY THIS; a ratio that stands is no proof of what the page does. The files that write the light and the page's steps are"
echo "   not mine; I mend nothing there."
echo "NOT UNDONE, as addendum X says: the 8-bit rounding; the cuts to 0..1; the mean of the tier's samples and the lens's blur."
echo
echo "PART 2. THE WORDS, whole, in their three forms (the first pushed before the tool existed; the second and third each pushed before the"
echo "tool's form that runs them, each after numbers were read, and each says so): $(wc -l < $W) lines, $(wc -c < $W) B"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep from the four outputs (the set lines, the F1, F2, (3) and (4) lines of each run):"
for o in $OUTS; do grep -E "^===== |^F1 |^F2 |^\(3\) |^\(4\) " $D/$o.out; done
echo
echo "PART 4. THE FOUR OUTPUTS OF THE THIRD FORM, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time, nothing"
echo "beside it):"
for o in $OUTS; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
echo "THE EARLIER FORMS' RUNS, kept: the first form ran seat rough alone ($(cat $D/bcr_seat_rough.first.run); $(wc -l < $D/bcr_seat_rough.first.out) lines, $(wc -c < $D/bcr_seat_rough.first.out) B). The second form ran all four:"
for o in $OUTS; do echo "   $o.second.out: $(wc -l < $D/$o.second.out) lines, $(wc -c < $D/$o.second.out) B | $(cat $D/$o.second.run) | lines of it that differ from the third form's output when the (4) lines, the ended line and the head line's seconds are left out: $(diff <(grep -v '(4)\|^ended\|raster and pictures' $D/$o.second.out) <(grep -v '(4)\|^ended\|raster and pictures' $D/$o.out) | wc -l)"; done
echo "   and of the first form's seat rough against the second form's, the (3) lines left out likewise: $(diff <(grep -v '(3)\|^ended\|raster and pictures' $D/bcr_seat_rough.first.out) <(grep -v '(3)\|^ended\|raster and pictures' $D/bcr_seat_rough.second.out) | wc -l)"
