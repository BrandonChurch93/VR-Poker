#!/bin/bash
# c218gen.sh <print limit>  -- B6994 (1), BEFORE the one start, no page: makes my page-reading tool c218.gen.mjs from
# the kept lay's test (c213blay, ff1c142afa0f) by c218gen.mjs, and checks what can be checked with no vite, no browser
# and no page: the four changes counted, node --check, the page helper and playwright there, chromium's file there,
# and a DRY load (C218_DRY=1: the tool's imports and constants load, then it ends before any start).
# It writes c218.gen.mjs and c218.gen.sha in my tool folder only. Nothing deleted. It meets nothing.
L=${1:?print limit}; D=/tmp/l99; O=$D/c218gen.full.txt; G=$D/c218.gen.mjs
T=$D/c213blay/laid.after/tests/world.donnie.mouthpage.test.ts
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
{
echo "c218gen at $(CK): the test of the kept lay c213blay, sha256 $(sha256sum $T | cut -c1-12); node $(node --version)"
node $D/c218gen.mjs $T $G 2>&1 | cut -c1-300; echo "the maker's rc ${PIPESTATUS[0]}"
node --check $G 2>&1 | head -5 | cut -c1-300; echo "node --check rc ${PIPESTATUS[0]}"
sha256sum $G | cut -c1-12 > $D/c218.gen.sha; echo "the made tool: $(wc -l < $G) lines, sha256 $(cat $D/c218.gen.sha)"
echo "the run tree: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l)"
for c in bcbbbe7cec31e2bd19432646fd0917d77837c39b 4afd7ee6e; do GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ cat-file -e $c:tools/lib/page.mjs 2>/dev/null && echo "tools/lib/page.mjs stands in ${c:0:8}" || echo "tools/lib/page.mjs: NOT in ${c:0:8}"; done
(cd /tmp/wtJ && node -e 'const r=require("node:module").createRequire("/tmp/wtJ/package.json"); const {chromium}=r("playwright"); const p=chromium.executablePath(); console.log("playwright "+r("playwright/package.json").version+"; chromium file there: "+require("node:fs").existsSync(p))') 2>&1 | head -3 | cut -c1-300
(cd /tmp/wtJ && C218_DRY=1 timeout 60 node $G) 2>&1 | head -6 | cut -c1-300; echo "the dry load's rc ${PIPESTATUS[0]} (the run tree stands at 4afd7ee6 for it, not at the draw's tree)"
echo "after: the run tree HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); processes of the draw's kind: $(pgrep -f 'node_modules/.bin/vite|ms-playwright/chromium|vite --port|c218.gen.mjs' | wc -l)"
echo "No vite, no browser, no page. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-300; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
