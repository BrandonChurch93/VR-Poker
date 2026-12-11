#!/bin/bash
# page_steps_addendum.sh -- writes ADDENDUM X of the NOT MET file: the words of the sum of B6014 (2) whole, the four whole outputs of
# page_steps_read.py's second form (close rough, close film, seat rough, seat film; no line cut), the first form's kept output of close rough named,
# the lines that settle taken by grep from those outputs, and four lines in words whose numbers this script checks to stand in the outputs
# (grep -F); if one does not it prints NOT FOUND and exits 1. Run times, disk and memory are copied from files the runs wrote. No bar.
D=/tmp/vh/u1; W=$D/page_steps_words.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $D/psr_close_rough.out "of G's q less the unlit q -6.4 (from -4.4 to -10.8) | of GC's q less the unlit q -0.6 (from -8.5 to -9.2)" "the MEASURED fall -6.9 (from -0.7 to -7.6)" "light WHITE, FULL: its fall -14.1 (from 12.7 to -1.4): GIVES the fall | its greatest distance from the measured over those steps 13.4: not within 1.0" "light LAMP #ffe6c2, FULL: its fall -18.7 (from 20.1 to 1.4): GIVES the fall | its greatest distance from the measured over those steps 20.8: not within 1.0" "the lit still 8.0 px; G (the colour step taken back) 7.0 px; GC (both taken back) 1.0 px; half the lit still's 4.00 | by E2's words: the band COMES WITH the steps: with the curve" "taken back whole: 27710"
chk $D/psr_close_film.out "of G's q less the unlit q -6.0 (from -4.6 to -10.6) | of GC's q less the unlit q -0.7 (from -8.5 to -9.1)" "the MEASURED fall -6.5 (from -0.9 to -7.4)" "its greatest distance from the measured over those steps 13.4: not within 1.0" "its greatest distance from the measured over those steps 20.7: not within 1.0" "the lit still 7.0 px; G (the colour step taken back) 6.0 px; GC (both taken back) 0.0 px; half the lit still's 3.50 | by E2's words: the band COMES WITH the steps: with the curve" "taken back whole: 27710"
chk $D/psr_seat_rough.out "of G's q less the unlit q -4.8 (from -5.8 to -10.6) | of GC's q less the unlit q -0.4 (from -8.7 to -9.1)" "the MEASURED fall -5.1 (from -2.3 to -7.4)" "its greatest distance from the measured over those steps 12.5: not within 1.0" "its greatest distance from the measured over those steps 19.2: not within 1.0" "E2 seat rough: the lit still's own band has a middle of 0.0 px by this rule; E2 is not read here: UNKNOWN" "taken back whole: 784"
chk $D/psr_seat_film.out "of G's q less the unlit q -4.6 (from -6.0 to -10.6) | of GC's q less the unlit q -0.4 (from -8.8 to -9.2)" "the MEASURED fall -4.9 (from -2.5 to -7.4)" "its greatest distance from the measured over those steps 12.7: not within 1.0" "its greatest distance from the measured over those steps 19.3: not within 1.0" "E2 seat film: the lit still's own band has a middle of 0.0 px by this rule; E2 is not read here: UNKNOWN" "taken back whole: 784"
[ $bad = 0 ] || exit 1
echo "ADDENDUM X TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by page_steps_addendum.sh. The sum the lead asked in B6014 (2): the page's colour step and"
echo "tone curve, as src/core/sampler.ts and config/look.json write them, run backward on the kept lit stills of the placed pair (85a2bb58) at the"
echo "join's C rest, close view and seat view, rough and film, and forward on the kept unlit values. A read by files and kept stills alone: no make,"
echo "no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET; line 11 stays NOT MET by name on placed film and placed rough. No file of"
echo "the tree is changed. No word is said on how a still reads to the eye. All MEASURED by the four runs below unless marked."
echo
echo "PART 1. THE FOUR LINES THAT B6014 (3) AND (4) ASK, in words, each number checked by this script to stand in the outputs below:"
echo "1. THE FALL OF q WITH BRIGHTNESS: MEASURED, by the backward read (d) (named after the first run was read; the words say so): in set OVER, from the"
echo "   dimmest to the brightest step of 20 px or more, the lit q less the unlit q falls by -6.9 (close rough), -6.5 (close film), -5.1 (seat rough),"
echo "   -4.9 (seat film). With the colour step alone taken back the fall is -6.4, -6.0, -4.8, -4.6. With the tone curve taken back too it is -0.6,"
echo "   -0.7, -0.4, -0.4. So the fall comes with the TONE CURVE and not with the colour step (gain 1.13, 0.93, 0.93)."
echo "2. THE FORWARD MODEL (c), E1: it does NOT explain my read by E1's words. FULL's greatest distance from the measured is 13.4 with a white light"
echo "   and 20.8 with the lamp's colour (close rough); 13.4 and 20.7 (close film); 12.5 and 19.2 (seat rough); 12.7 and 19.3 (seat film); the words"
echo "   asked within 1.0. The model takes a px as its unlit colour times one light. Beside it, by (d): the px taken back through both steps stands"
echo "   UNDER its own unlit q, at the dimmest and at the brightest such step, by -8.5 and -9.2 (close rough), -8.5 and -9.1 (close film), -8.7 and"
echo "   -9.1 (seat rough), -8.8 and -9.2 (seat film). So before the two steps the px is already less red than its unlit colour by those numbers."
echo "   WHY (the light's colour, or what else the page adds before its last pass) is NOT read: UNKNOWN."
echo "   (SECOND FORM of this writer: word 2 said \"the bar of the words\" and \"by about that at every brightness\"; E1 is no bar, and the numbers now"
echo "   stand in place of \"about\"; done before any print of it was pushed; no number changed, nothing run again.)"
echo "3. THE RED BAND, E2: at the CLOSE view its middle is 8.0 px on the lit still, 7.0 px with the colour step taken back, 1.0 px with the curve"
echo "   taken back too (rough); 7.0, 6.0, 0.0 (film). By E2's words the band COMES WITH the steps: with the curve; it does not stand before them."
echo "   At the SEAT view the rule brought by 6.05 (not the reader of record) reads a middle of 0.0 px on the lit still itself, both tiers, so E2 is"
echo "   not read there: UNKNOWN."
echo "4. For B6014 (4), in one line: by this sum the red band over the lips' line at the close view comes with the page's tone curve (the aces of"
echo "   src/core/sampler.ts at config/look.json's exposure 1.0); those files are not mine, I mend nothing there, and whose it is the lead rules."
echo "NOT UNDONE, as the words say: the 8-bit rounding; the cuts to 0..1 (no px of the columns' rows met one: taken back whole 27710 of 27710 at"
echo "the close view and 784 of 784 at the seat's, both tiers); the mean of the tier's samples and the lens's blur, which stand before the curve."
echo "That the kept stills were drawn through this pass with these numbers is STATED by the files' words; this sum did not test it."
echo
echo "PART 2. THE WORDS, whole, as pushed before the tool (first form) and before the tool's second form (second form): $(wc -l < $W) lines, $(wc -c < $W) B"
cat $W
echo
echo "PART 3. THE LINES THAT SETTLE, by grep from the four outputs (the (a) and (b) lines but for q by row, the E1, (d) and E2 lines):"
for o in psr_close_rough psr_close_film psr_seat_rough psr_seat_film; do grep -E "^\(a\)|^\(b\)|^\(d\)|^E1 |^   E1 |^E2 " $D/$o.out; done
echo
echo "PART 4. THE FOUR OUTPUTS, WHOLE, each with what its run wrote of disk, memory, exit and times (one run at a time, nothing beside it):"
for o in psr_close_rough psr_close_film psr_seat_rough psr_seat_film; do echo "##### $o.out: $(wc -l < $D/$o.out) lines, $(wc -c < $D/$o.out) B | before the run: $(tr '\n' ';' < $D/$o.pre) | $(cat $D/$o.run)"; cat $D/$o.out; echo; done
echo "THE FIRST FORM'S RUN, close rough (before (d) was added): $(cat $D/psr_close_rough.first.run); its output is kept, $(wc -l < $D/psr_close_rough.first.out) lines, $(wc -c < $D/psr_close_rough.first.out) B;"
echo "lines of it that differ from the second form's output when the (d) lines, the ended line and the head line's seconds are left out: $(diff <(grep -v '(d)\|^ended\|raster and pictures' $D/psr_close_rough.first.out) <(grep -v '(d)\|^ended\|raster and pictures' $D/psr_close_rough.out) | wc -l)"
