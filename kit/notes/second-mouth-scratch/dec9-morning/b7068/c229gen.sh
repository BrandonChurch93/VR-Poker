#!/bin/bash
# c229gen.sh <print limit>  -- B7068 (3), BEFORE the one start, no page: makes
#   c229.end.mjs = c224.end.mjs through c229.end.sed (one file read, the second copy, in place of two)
#   c229.gen.mjs = the first 280 lines of my made tool c218.gen.mjs (dbdfa08c5e4b; readHold as it stands) + c229.end.mjs
#   c229.sh      = c224.sh (1295d68b71a0, the runner of 8:39 AM) through c229.sed (the same guards, one added; wall 300 s)
# and checks what can be checked with no vite, no browser and no page: node --check, bash -n, the lines that differ, a DRY load.
# It writes c229.end.mjs, c229.gen.mjs, c229.gen.sha and c229.sh in my tool folder only. Nothing deleted. It meets nothing.
L=${1:?print limit}; D=/tmp/l99; O=$D/c229gen.full.txt; G=$D/c229.gen.mjs
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
ST(){ GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l; }
{
echo "c229gen at $(CK): c218.gen.mjs $(sha256sum $D/c218.gen.mjs | cut -c1-12) (as c218gen.sh wrote it: $(cat $D/c218.gen.sha)); c224.sh $(sha256sum $D/c224.sh | cut -c1-12) (the runner of 8:39 AM: 1295d68b71a0); c224.end.mjs $(sha256sum $D/c224.end.mjs | cut -c1-12)"
if [ -e $G ] || [ -e $D/c229.sh ] || [ -e $D/c229.end.mjs ]; then echo "c229.gen.mjs, c229.end.mjs or c229.sh stands already; made nothing"
else
 sed -f $D/c229.end.sed $D/c224.end.mjs > $D/c229.end.mjs
 echo "c229.end.mjs: $(wc -l < $D/c229.end.mjs) lines (c224.end.mjs $(wc -l < $D/c224.end.mjs)); lines with C229_FILE $(grep -c 'C229_FILE' $D/c229.end.mjs); lines with c224, C224, _TRIAL or _COPY left $(grep -cE 'c224|C224|_TRIAL|_COPY' $D/c229.end.mjs); lines that differ from c224.end.mjs $(diff $D/c224.end.mjs $D/c229.end.mjs | grep -c '^>')"
 grep -n 'const list' $D/c229.end.mjs | cut -c1-200
 head -n 280 $D/c218.gen.mjs > $G; cat $D/c229.end.mjs >> $G
 node --check $G 2>&1 | head -5 | cut -c1-300; echo "node --check rc ${PIPESTATUS[0]}"
 sha256sum $G | cut -c1-12 > $D/c229.gen.sha; echo "the made tool: $(wc -l < $G) lines, sha256 $(cat $D/c229.gen.sha); its first 280 lines the same as c218.gen.mjs's: $([ "$(head -n 280 $G | sha256sum)" = "$(head -n 280 $D/c218.gen.mjs | sha256sum)" ] && echo yes || echo NO)"
 sed -f $D/c229.sed $D/c224.sh > $D/c229.sh; bash -n $D/c229.sh; echo "c229.sh: bash -n rc $?; $(wc -l < $D/c229.sh) lines (c224.sh $(wc -l < $D/c224.sh)); sha256 $(sha256sum $D/c229.sh | cut -c1-12)"
 echo "lines of c229.sh that differ from c224.sh or are new: $(diff $D/c224.sh $D/c229.sh | grep -c '^>'). Those without the bare change of name (c224 to c229):"
 diff $D/c224.sh $D/c229.sh | grep '^>' | grep -E 'SC=|C229_FILE|for t in second|300|second copy' | cut -c1-240
 echo "c224 or C224 left in c229.sh: $(grep -cE 'c224|C224' $D/c229.sh) lines; C229_FILE lines $(grep -c 'C229_FILE=' $D/c229.sh); lines with 800 left $(grep -c '800' $D/c229.sh); lines with 300 $(grep -c '300' $D/c229.sh); the gates 1640 $(grep -c 'ge 1640' $D/c229.sh), 3250 $(grep -c 'ge 3250' $D/c229.sh), 3050 $(grep -c 'lt 3050' $D/c229.sh), 1600 $(grep -c 'lt 1600' $D/c229.sh); guard of the second copy $(grep -c 'the second copy is not as c228.py wrote it' $D/c229.sh)"
 echo "the run tree: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(ST)"
 (cd /tmp/wtJ && C229_DRY=1 npm_config_logs_max=1000 timeout 60 node $G) 2>&1 | head -6 | cut -c1-300; echo "the dry load's rc ${PIPESTATUS[0]} (the run tree stands at 4afd7ee6 for it)"
 echo "after: the run tree HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(ST); processes of the draw's kind $(pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite|ms-playwright/chromium|vite --port|c229.gen.mjs' | wc -l)"
fi
echo "No vite, no browser, no page. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-300; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
