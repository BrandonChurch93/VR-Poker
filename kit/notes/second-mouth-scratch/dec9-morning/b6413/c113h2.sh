#!/bin/bash
# c113h2.sh [limit, default 10]: second read for B6406 (3): where 6 rows at the laugh's hold (4 film, 2 rough, bar 0)
# could stand. At rest: git at bcbbbe7c in my main clone (no fetch) and the text files of /tmp/r69 alone. No test run.
# Every part prints at most <limit> lines, then the count left out.
LIM=${1:-10}
cap(){ awk -v n="$LIM" 'NR<=n{print substr($0,1,300)} END{ if (NR>n) print "   ... " NR-n " lines left out of " NR " (limit " n ")"; else print "   (all " NR " lines printed)" }'; }
cd /home/user/workspace/vr-poker || exit 2
G(){ GIT_NO_LAZY_FETCH=1 timeout 25 git grep "$@" 2>&1 | sed 's/^bcbbbe7c://'; }
echo "== (1) test files at bcbbbe7c with a line naming the laugh's hold (laugh.hold, laugh-hold, laugh's hold, laughHold): file: lines"
G -c -i -E "laugh.?s? ?-?hold|laughHold" bcbbbe7c -- tests | cap
echo "== (2) rows (it/test/describe) of tests/faces.* and tests/world.* that name a laugh"
G -n -i -E "^\s*(it|test|describe)(\.each\([^)]*\))?\(.*laugh" bcbbbe7c -- 'tests/faces.*' 'tests/world.*' | grep -v "world.donnie.mouthpage" | cap
echo "== (3) files of /tmp/r69 naming the laugh's hold together with 'closed', 'shut' or 'open mouth' on one line: file, clock, lines"
cd /tmp/r69 && for f in $(grep -l -i -E "laugh.?s? ?-?hold" *.txt 2>/dev/null | head -400); do c=$(grep -i -E "laugh.?s? ?-?hold" $f | grep -c -i -E "closed|shut|open mouth|against 0"); [ "$c" -gt 0 ] && echo "$f $(date -r $f '+%b %d %H:%M UTC') $c"; done | sort -k2,4 | cap
echo "== (4) the first such line of the last 4 of them (300 letters)"
for f in $(for g in $(grep -l -i -E "laugh.?s? ?-?hold" *.txt 2>/dev/null | head -400); do grep -i -E "laugh.?s? ?-?hold" $g | grep -q -i -E "closed|shut|open mouth|against 0" && echo "$(date -r $g +%s) $g"; done | sort -n | tail -4 | cut -d' ' -f2); do echo "$f: $(grep -i -E "laugh.?s? ?-?hold" $f | grep -i -E "closed|shut|open mouth|against 0" | head -1 | cut -c1-300)"; done | cap
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
