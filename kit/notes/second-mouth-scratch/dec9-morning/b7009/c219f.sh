#!/bin/bash
# c219f.sh <print limit>  -- B7009 (2) (c), by file, no start: the words of the hold's first row in my kept test (the
# lay c213blay, ff1c142afa0f), word for word with their line; the lines of that test that name a ruling beside the
# hold (B4443 and the lines 975 to 999 above the hold's read); and on which trees the same file stands: its blob
# against the blob of tests/world.donnie.mouthpage.test.ts at my main clone's HEAD, at the draw tree bcbbbe7c, at the
# run tree's 4afd7ee6 and at the tip of agent/mouth-inside as my clone holds it (no fetch).
# READ ONLY. No draw, no npx. Nothing deleted. It meets nothing.
L=${1:?print limit}; D=/tmp/l99; O=$D/c219f.full.txt; M=/home/user/workspace/vr-poker
T=$D/c213blay/laid.after/tests/world.donnie.mouthpage.test.ts
G(){ GIT_NO_LAZY_FETCH=1 timeout 20 git -C $M "$@" 2>/dev/null; }
{
echo "c219f: the test of the kept lay c213blay, sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines, git blob $(git hash-object $T | cut -c1-10)"
echo "THE SAME FILE'S NAME ON THE TREES (blob, or none):"
for c in HEAD bcbbbe7cec31e2bd19432646fd0917d77837c39b 4afd7ee6e origin/agent/mouth-inside; do
  echo "   $c ($(G rev-parse --short=8 $c || echo unknown)): blob $( (G rev-parse $c:tests/world.donnie.mouthpage.test.ts || echo none) | cut -c1-10); lines that hold 'the hold: no px under Lum': $(G show $c:tests/world.donnie.mouthpage.test.ts | grep -c 'the hold: no px under Lum')"
done
echo "THE ROW'S WORDS, line 1170, whole:"; sed -n '1170p' $T | fold -w 190
echo "THE BLOCK'S WORDS, line 1163, whole:"; sed -n '1163p' $T | fold -w 190
echo "LINES 972 TO 999, each folded at 190:"; sed -n '972,999p' $T | cat -n | awk '{n=$1+971; sub(/^ *[0-9]+\t/,""); print n": "$0}' | fold -w 190
echo "LINES OF THE TEST THAT NAME B4443 OR 'pit row' (line: first 190 letters):"; grep -nE "B4443|pit row" $T | cut -c1-190
echo "Read only. No line changed. Nothing started. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
