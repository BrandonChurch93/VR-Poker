#!/bin/bash
# c218f.sh <print limit>  -- B6994 (1), by file, no start: where in my test (the kept lay c213blay, ff1c142afa0f) the
# names stand that my page-reading tool must repeat: the imports, W, H, SEAT_EYE, AIM, FOV, LAUGH_HOLD, the HOLD bars,
# PIECE_INDEX, partsSaid, freePort, ROOT, Hold and Pit. READ ONLY. No draw, no npx. Nothing deleted. It meets nothing.
L=${1:?print limit}; D=/tmp/l99; O=$D/c218f.full.txt
T=$D/c213blay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "c218f: the test of the kept lay c213blay, sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines"
echo "THE LINES, each cut at 400 letters:"
grep -nE '^import |^(export )?(const|let|type|interface|function|async function) +(W|H|SEAT_EYE|AIM|FOV|LAUGH_HOLD|HOLD_[A-Z_]+|PIECE_INDEX|PART_NAMES|partsSaid|freePort|ROOT|Hold|Pit)\b' $T | cut -c1-400
echo "Read only. No line changed. Nothing started. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-400; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
