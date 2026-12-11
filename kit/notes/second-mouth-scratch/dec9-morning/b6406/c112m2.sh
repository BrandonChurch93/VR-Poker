#!/bin/bash
# c112m2.sh: c112m.sh's part (2) again, narrower (its pattern took every row with the word "holds" and its print
# stopped at 44 lines before my own files). At rest, by git in my main clone at bcbbbe7c: no fetch, no test run, no
# line changed. Prints at most 70 lines.
#  (1) the rows (it( / test( / describe() of Donnie's scene and world tests, the mouth's pipeline tests and the men's
#      holds test whose line names a hold (the word alone, or hold's) or a laugh: file:line and the line, cut at 250.
#  (2) the count of such rows by file.
cd /home/user/workspace/vr-poker || exit 2
L=$(GIT_NO_LAZY_FETCH=1 timeout 25 git grep -n -E "^\s*(it|test|describe)(\.each\([^)]*\))?\(" bcbbbe7c -- 'tests/scene.donnie.*' 'tests/world.donnie.*' 'tests/pipeline.mouth.*' 'tests/scene.men.holds*' 2>&1 | sed 's/^bcbbbe7c://' | grep -E "[^a-z]hold[^a-z]|hold's|[Ll]augh")
echo "== (1) rows naming a hold or a laugh: $(echo "$L" | grep -c .) in all; the first 56:"
echo "$L" | cut -c1-250 | head -56
echo "== (2) by file"
echo "$L" | cut -d: -f1 | sort | uniq -c | head -10
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
