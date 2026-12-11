#!/bin/bash
# tip_mouth_read.sh -- the text read of tip_mouth_words.txt (pushed before this tool existed). It reads one text file of the export of the
# joiner's tip and writes nothing. No picture is opened. No line is cut; where lines are given by number alone, the print says so.
F=/tmp/vh/tip/src/world/lights.ts
echo "tip_mouth_read.sh | $F | $(wc -l < $F) lines, $(wc -c < $F) B | blob $(git hash-object $F)"
echo "(A) COUNTS AND LINE NUMBERS, all of them:"
for w in mouthBox MouthKeep vinceMouthOn vHeadRestPos headRest uMouth; do echo "    $w: $(grep -c -- "$w" $F) lines: $(grep -n -- "$w" $F | cut -d: -f1 | tr '\n' ' ')"; done
for w in occlusion aoMap shadow darken vignette; do echo "    $w (without regard to case): $(grep -ci -- "$w" $F) lines: $(grep -ni -- "$w" $F | cut -d: -f1 | tr '\n' ' ')"; done
echo "(B) WHOLE, with numbers: every line that holds mouthBox, MouthKeep, vinceMouthOn, vHeadRestPos, headRest or uMouth, with the 3 lines before and the 3 after (runs that touch are joined; -- parts two runs):"
grep -n -B3 -A3 -E -- "mouthBox|MouthKeep|vinceMouthOn|vHeadRestPos|headRest|uMouth" $F
n=$(grep -ciE -- "occlusion|aoMap|darken|vignette" $F)
if [ "$n" -le 40 ]; then echo "(C) WHOLE, with numbers: the $n lines that hold occlusion, aoMap, darken or vignette (without regard to case):"; grep -niE -- "occlusion|aoMap|darken|vignette" $F
else echo "(C) the lines that hold occlusion, aoMap, darken or vignette are $n, more than 40: THEIR NUMBERS ALONE are given in (A); the lines are NOT printed here"; fi
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p')"
