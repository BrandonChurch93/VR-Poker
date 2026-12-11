#!/bin/bash
# c113h.sh [limit, default 12]: for B6406 (3) / B6413 (4), the 6 rows at the laugh's hold (4 film, 2 rough, against 0).
# At rest: git in my main clone at bcbbbe7c (no fetch) and my own sent mails in /tmp/r69. No test run, no line changed.
# Every part prints at most <limit> lines and then the count of lines left out (B6413 (3)).
LIM=${1:-12}
cap(){ awk -v n="$LIM" 'NR<=n{print substr($0,1,330)} END{ if (NR>n) print "   ... " NR-n " lines left out of " NR " (limit " n ")"; else print "   (all " NR " lines printed)" }'; }
cd /home/user/workspace/vr-poker || exit 2
G(){ GIT_NO_LAZY_FETCH=1 timeout 25 git grep "$@" 2>&1 | sed 's/^bcbbbe7c://'; }
echo "== (1) files under tests/, src/, pipeline/, config/ at bcbbbe7c that name holds.measured or lips.measured (file: lines)"
G -c -E "holds\.measured|lips\.measured" bcbbbe7c -- tests src pipeline config package.json | cap
echo "== (2) rows (it/test/describe) of the tests that name them"
for f in $(G -l -E "holds\.measured|lips\.measured" bcbbbe7c -- tests | head -6); do G -n -E "^\s*(it|test|describe)(\.each\([^)]*\))?\(" bcbbbe7c -- "$f"; done | cap
echo "== (3) rows anywhere under tests/ whose line names a hold AND (closed OR shut OR lips OR gap)"
G -n -E "^\s*(it|test|describe)(\.each\([^)]*\))?\(.*[^a-z]hold[^a-z]" bcbbbe7c -- tests | grep -i -E "closed|shut|lips|gap|open" | cap
echo "== (4) my sent mails in /tmp/r69 that name B5228, holds.measured or men:holds (file, its clock, count of such lines)"
cd /tmp/r69 && for f in $(grep -l -E "B5228|holds\.measured|men:holds" mail*.txt part*.txt 2>/dev/null); do echo "$f $(date -r $f '+%b %d %H:%M UTC') $(grep -c -E 'B5228|holds\.measured|men:holds' $f)"; done | sort -k2,4 | cap
echo "== (5) the lines of those mails that name holds.measured with a commit or 'no commit' (first 400 letters)"
grep -n -E "holds\.measured" mail*.txt part*.txt 2>/dev/null | grep -i -E "commit|/tmp/s92|made again" | cut -c1-400 | cap
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
