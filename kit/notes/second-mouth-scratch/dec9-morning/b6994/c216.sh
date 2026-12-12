#!/bin/bash
# c216.sh <print limit> <from line> <to line>  -- B6982 (2), by file, no start: what in my test sets the place of the
# hold's two corner boxes, and what the test keeps of the px in them. READ ONLY: the test in the three lays I kept
# (c213clay, c213blay, c213tlay; laid.after/tests/world.donnie.mouthpage.test.ts) and my three draw logs of Road H.
# No draw, no npx. Nothing deleted. It meets nothing. It names no value for any file.
L=${1:?print limit}; A=${2:?from}; Z=${3:?to}; S0=$(date +%s); D=/tmp/l99; O=$D/c216.$A.full.txt
T=$D/c213blay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "c216: the test of the three kept lays, sha256: $(for l in c213clay c213blay c213tlay; do echo -n "$l $(sha256sum $D/$l/laid.after/tests/world.donnie.mouthpage.test.ts | cut -c1-12), $(find $D/$l -type f | wc -l) file; "; done)"
echo "WHAT THE DRAWS KEPT: files in the three lays that are a picture (png, jpg, webp, raw, bin): $(find $D/c213clay $D/c213blay $D/c213tlay -type f | grep -ciE '\.(png|jpe?g|webp|raw|bin)$'); lines of the three logs that begin [mouthhold]: $(cat $D/page_c213c.film.log $D/page_c213b.film.log $D/page_c213t.film.log | grep -cE '^\s*\[mouthhold\]'); of them lines that give px by column (the words 'by column' or 'column x'): $(cat $D/page_c213c.film.log $D/page_c213b.film.log $D/page_c213t.film.log | grep -E '^\s*\[mouthhold\]' | grep -ciE 'by column|column x')"
echo "LINES $A TO $Z of the test, each folded at 180 letters:"
sed -n "${A},${Z}p" $T | cat -n | sed 's/^ *\([0-9]*\)\t/\1 /' | awk -v a="$A" '{n=$1+a-1; sub(/^[0-9]+ /,""); print n": "$0}' | fold -w 180
echo "Read only. No line changed. Nothing started. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
