#!/bin/bash
# c112m.sh: a read at rest for B6406 (3), by git in my main clone at bcbbbe7c and in my own sent mails. No fetch, no
# file written, no line changed, no test run. Prints at most 90 lines.
#  (1) the test files of bcbbbe7c that name the laugh's hold, with their counts of such lines.
#  (2) in those files, the lines that open a row (it( or test( or describe() and name a hold, cut at 230 letters.
#  (3) my own sent mails and reports in /tmp/r69 that name both a hold and "against 0" or "open mouth": names only.
cd /home/user/workspace/vr-poker || exit 2
echo "== (1) test files of bcbbbe7c naming the laugh's hold (file: lines)"
GIT_NO_LAZY_FETCH=1 timeout 25 git grep -c -i -E "laugh's hold|laughHold|laugh\.hold|hold of (his|the) laugh" bcbbbe7c -- tests 2>&1 | sed 's/^bcbbbe7c://' | head -24
echo "rc ${PIPESTATUS[0]}"
echo "== (2) the rows that name a hold (file:line: the line)"
GIT_NO_LAZY_FETCH=1 timeout 25 git grep -n -i -E "^\s*(it|test|describe)(\.each\([^)]*\))?\(.*hold" bcbbbe7c -- tests 2>&1 | sed 's/^bcbbbe7c://' | cut -c1-230 | head -44
echo "== (3) my sent mails and reports naming a hold with 'against 0' or 'open mouth' (names, newest last)"
cd /tmp/r69 && ls -tr $(grep -l -i "hold" mail*.txt report*.txt part*.txt 2>/dev/null) 2>/dev/null | while read f; do grep -q -i -E "px against 0|against 0 px|open mouth|lips (stand )?apart|the lips' gap" "$f" && echo "$f"; done | tail -12 | tr '\n' ' '
echo
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
