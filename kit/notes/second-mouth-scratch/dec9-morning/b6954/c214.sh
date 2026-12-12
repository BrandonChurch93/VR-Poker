#!/bin/bash
# c214.sh <print limit>  -- B6954, after Mail 545, the next item by file: what readHold sets and counts at the hold, so
# that the copy's 38 and 27 px of row 15 can be told by their rule. READ ONLY: my kept copy of my laid test (c165lay,
# ff1c142afa0f). No draw, no npx. Nothing deleted. It meets nothing. It names no value for any file.
L=${1:?print limit}; S0=$(date +%s); D=/tmp/l99; O=$D/c214.full.txt; T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "c214: my kept test, what readHold sets and counts. sha $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines."
echo "A. the lines of the whole file that set a name beginning HOLD_ :"
grep -nE '^\s*const HOLD_[A-Z_]+' $T | cut -c1-200
echo "B. lines 1034 to 1160 that speak of a shape, the tick, the eye, the loop, a corner, a box, the dark, a lum or the parts (line: text, cut at 200):"
sed -n '1034,1160p' $T | cat -n | sed 's/^ *\([0-9]*\)\t/\1 /' | awk '{n=$1+1033; $1=""; print n":"$0}' | grep -iE 'shape|influence|tick|eye|aim|fov|loop|corner|side|box|dark|lum|parts|PIECE|render|pits|line\b|columns|top' | cut -c1-200
echo "C. lines 1034 to 1160 in all: $(sed -n '1034,1160p' $T | wc -l); of them shown under B: $(sed -n '1034,1160p' $T | grep -ciE 'shape|influence|tick|eye|aim|fov|loop|corner|side|box|dark|lum|parts|PIECE|render|pits|line\b|columns|top')"
echo "Read only. No line changed. Nothing started. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
