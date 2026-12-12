#!/bin/bash
# c224gen.sh <print limit>  -- B7037 (3), BEFORE the one start, no page: makes
#   c224.gen.mjs = the first 280 lines of my made tool c218.gen.mjs (dbdfa08c5e4b; readHold as it stands) + c224.end.mjs
#   c224.sh      = c218.sh through c224.sed (the same guards, two added)
# and checks what can be checked with no vite, no browser and no page: node --check, bash -n, the lines that differ, a DRY load.
# It writes c224.gen.mjs, c224.gen.sha and c224.sh in my tool folder only. Nothing deleted. It meets nothing.
L=${1:?print limit}; D=/tmp/l99; O=$D/c224gen.full.txt; G=$D/c224.gen.mjs
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
{
echo "c224gen at $(CK): c218.gen.mjs $(sha256sum $D/c218.gen.mjs | cut -c1-12) (as c218gen.sh wrote it: $(cat $D/c218.gen.sha)); line 281 of it begins: $(sed -n '281p' $D/c218.gen.mjs | cut -c1-40)"
if [ -e $G ] || [ -e $D/c224.sh ]; then echo "c224.gen.mjs or c224.sh stands already; made nothing"
else
 head -n 280 $D/c218.gen.mjs > $G; cat $D/c224.end.mjs >> $G
 node --check $G 2>&1 | head -5 | cut -c1-300; echo "node --check rc ${PIPESTATUS[0]}"
 sha256sum $G | cut -c1-12 > $D/c224.gen.sha; echo "the made tool: $(wc -l < $G) lines, sha256 $(cat $D/c224.gen.sha); its first 280 lines the same as c218.gen.mjs's: $([ "$(head -n 280 $G | sha256sum)" = "$(head -n 280 $D/c218.gen.mjs | sha256sum)" ] && echo yes || echo NO)"
 sed -f $D/c224.sed $D/c218.sh > $D/c224.sh; bash -n $D/c224.sh; echo "c224.sh: bash -n rc $?; $(wc -l < $D/c224.sh) lines (c218.sh $(wc -l < $D/c218.sh)); sha256 $(sha256sum $D/c224.sh | cut -c1-12)"
 echo "lines of c224.sh that differ from c218.sh or are new: $(diff $D/c218.sh $D/c224.sh | grep -c '^>')"
 diff $D/c218.sh $D/c224.sh | grep '^>' | cut -c1-240
 echo "c218 left in c224.sh: $(grep -c 'c218' $D/c224.sh) lines; C224_OUT lines $(grep -c 'C224_OUT=' $D/c224.sh); guards of the two files $(grep -c 'is not 6a754a5a\|is not 561730da' $D/c224.sh)"
 echo "the run tree: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l)"
 (cd /tmp/wtJ && C224_DRY=1 timeout 60 node $G) 2>&1 | head -6 | cut -c1-300; echo "the dry load's rc ${PIPESTATUS[0]} (the run tree stands at 4afd7ee6 for it)"
 echo "after: the run tree HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); processes of the draw's kind $(pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite|ms-playwright/chromium|vite --port|c224.gen.mjs|c218.gen.mjs' | wc -l)"
fi
echo "No vite, no browser, no page. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-300; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
