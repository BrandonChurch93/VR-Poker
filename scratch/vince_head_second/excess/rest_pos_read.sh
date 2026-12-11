#!/bin/bash
# rest_pos_read.sh -- the text read rest_pos (words: rest_pos_words.txt). Reads text under /tmp/vh/tip/src only; changes nothing; opens no
# picture. Every line is printed whole with its file and number; no line is cut.
T=/tmp/vh/tip; F=$T/src/world/lights.ts
[ -f $F ] || { echo "the export's lights.ts is not there"; exit 1; }
echo "rest_pos_read.sh | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | the export's src/world/lights.ts: $(wc -l < $F) lines, $(wc -c < $F) B, blob $(git hash-object $F)"
L=$(find $T/src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.glsl' \) | sort)
echo "files under src taken in: $(echo "$L" | wc -l)"
echo "(1) lines of src/world/lights.ts that hold vHeadRestPos: $(grep -c 'vHeadRestPos' $F)"
grep -n 'vHeadRestPos' $F
echo "(2) lines in other files under src that hold headRestPos or HeadRestPos, by file:"
n=0; for f in $L; do [ $f = $F ] && continue; c=$(grep -c -E 'headRestPos|HeadRestPos' $f); if [ $c -gt 0 ]; then n=$((n+1)); echo "  ${f#$T/}: $c"; grep -n -E 'headRestPos|HeadRestPos' $f | sed "s|^|    ${f#$T/}:|"; fi; done; echo "  files with such a line: $n"
echo "(3) lines of src/world/lights.ts that hold attribute, setAttribute or getAttribute: $(grep -c -E 'attribute|setAttribute|getAttribute' $F)"
grep -n -E 'attribute|setAttribute|getAttribute' $F
echo "(4) lines under src that hold applyMatrix4, .translate(, .center(, .scale.set or .scale.setScalar and the word head or Head on the same line, by file:"
n=0; for f in $L; do c=$(grep -E 'applyMatrix4|\.translate\(|\.center\(|\.scale\.set|\.scale\.setScalar' $f | grep -c -E 'head|Head'); if [ $c -gt 0 ]; then n=$((n+1)); echo "  ${f#$T/}: $c"; grep -n -E 'applyMatrix4|\.translate\(|\.center\(|\.scale\.set|\.scale\.setScalar' $f | grep -E 'head|Head' | sed "s|^|    ${f#$T/}:|"; fi; done; echo "  files with such a line: $n"
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
